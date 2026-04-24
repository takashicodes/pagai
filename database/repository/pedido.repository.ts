import { normalizarMesReferencia } from "@/helpers/global";
import { database } from "..";
import { AtualizarPedidoDto, NovoPedidoDto, Pedido } from "../types/pedido";
import { Produto } from "../types/produto";

export const PedidoRepository = {
    ajustarEstoquePorDelta(produtoId: number, deltaQuantidade: number): void {
        if (!deltaQuantidade) return;

        const produto = database.getFirstSync(
            `select id, estoque, controla_estoque from produtos where id = ?`,
            [produtoId]
        ) as { id: number; estoque: number | null; controla_estoque: number } | null;

        if (produto?.controla_estoque !== 1) return;

        const estoqueAtual = Number(produto.estoque || 0);
        let novoEstoque = estoqueAtual;

        if (deltaQuantidade > 0) {
            if (estoqueAtual <= 0) return;
            novoEstoque = Math.max(0, estoqueAtual - deltaQuantidade);
        } else {
            novoEstoque = estoqueAtual + Math.abs(deltaQuantidade);
        }

        database.runSync(
            `update produtos set estoque = ?, atualizado_em = ? where id = ?`,
            [novoEstoque, new Date().toISOString(), produto.id]
        );
    },

    aplicarBaixaEstoqueAoCriar(novoPedido: NovoPedidoDto): void {
        for (const item of novoPedido.itens) {
            this.ajustarEstoquePorDelta(Number(item.produto), Number(item.quantidade || 0));
        }
    },

    aplicarAjusteEstoqueAoAtualizar(pedidoId: number, atualizarPedido: AtualizarPedidoDto): void {
        if (!atualizarPedido.itens) return;

        const itensAnteriores = database.getAllSync(
            `select produto, quantidade from pedido_itens where pedido = ?`,
            [pedidoId]
        ) as Array<{ produto: number; quantidade: number }>;

        const quantidadeAntigaPorProduto = new Map<number, number>();
        for (const item of itensAnteriores) {
            const produtoId = Number(item.produto);
            const atual = quantidadeAntigaPorProduto.get(produtoId) || 0;
            quantidadeAntigaPorProduto.set(produtoId, atual + Number(item.quantidade || 0));
        }

        const quantidadeNovaPorProduto = new Map<number, number>();
        for (const item of atualizarPedido.itens) {
            const produtoId = Number(item.produto);
            const atual = quantidadeNovaPorProduto.get(produtoId) || 0;
            quantidadeNovaPorProduto.set(produtoId, atual + Number(item.quantidade || 0));
        }

        const produtoIds = new Set<number>([
            ...quantidadeAntigaPorProduto.keys(),
            ...quantidadeNovaPorProduto.keys(),
        ]);

        for (const produtoId of produtoIds) {
            const antiga = quantidadeAntigaPorProduto.get(produtoId) || 0;
            const nova = quantidadeNovaPorProduto.get(produtoId) || 0;
            const delta = nova - antiga;
            this.ajustarEstoquePorDelta(produtoId, delta);
        }
    },

    normalizarMesesLegados(): void {
        try {
            const pedidos = database.getAllSync(`select id, mes from pedidos`) as Array<{ id: number; mes: string }>;
            for (const pedido of pedidos) {
                const mesNormalizado = normalizarMesReferencia(pedido.mes);
                if (mesNormalizado && mesNormalizado !== pedido.mes) {
                    database.runSync(
                        `update pedidos set mes = ?, atualizado_em = ? where id = ?`,
                        [mesNormalizado, new Date().toISOString(), pedido.id]
                    );
                }
            }
        } catch (err) {
            console.error("Erro ao normalizar meses legados:", err);
            throw err;
        }
    },

    criar(novoPedido: NovoPedidoDto) {
        try {
            if (!novoPedido.cliente) {
                throw new Error("Cliente é obrigatório");
            }

            if (!novoPedido.itens || novoPedido.itens.length === 0) {
                throw new Error("Pedido deve conter pelo menos um item");
            }

            const result = database.runSync(
                `insert into pedidos (
                    usuario,
                    cliente,
                    mes,
                    situacao,
                    subtotal,
                    desconto,
                    total,
                    criado_em
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    novoPedido.usuario,
                    novoPedido.cliente,
                    novoPedido.mes,
                    novoPedido.situacao || 0,
                    novoPedido.subtotal || 0,
                    novoPedido.desconto || 0,
                    novoPedido.total || 0,
                    new Date().toISOString(),
                ]
            );

            const pedidoId = result.lastInsertRowId as number;

            // Adicionar itens do pedido
            for (const item of novoPedido.itens) {
                database.runSync(
                    `insert into pedido_itens (
                        pedido,
                        produto,
                        quantidade,
                        unitario,
                        total
                    ) VALUES (?, ?, ?, ?, ?)`,
                    [
                        pedidoId,
                        item.produto,
                        item.quantidade,
                        item.unitario,
                        item.quantidade * item.unitario,
                    ]
                );
            }

            this.aplicarBaixaEstoqueAoCriar(novoPedido);

            return pedidoId;
        } catch (err) {
            console.error("Erro ao criar pedido:", err);
            throw err;
        }
    },

    listar(): Pedido[] {
        try {
            this.normalizarMesesLegados();
            return database.getAllSync(
                `select p.*, c.nome as cliente_nome, c.email as cliente_email, c.celular as cliente_celular, u.nome as usuario_nome
                from pedidos p
                left join clientes c on p.cliente = c.id
                left join usuarios u on p.usuario = u.id
                order by p.criado_em desc`
            ).map((row: any) => ({
                id: row.id,
                usuario: {
                    id: row.usuario,
                    nome: row.usuario_nome,
                } as any,
                cliente: {
                    id: row.cliente,
                    nome: row.cliente_nome,
                    email: row.cliente_email,
                    celular: row.cliente_celular,
                } as any,
                mes: normalizarMesReferencia(row.mes),
                situacao: row.situacao,
                subtotal: row.subtotal,
                desconto: row.desconto,
                total: row.total,
                criado_em: row.criado_em,
                atualizado_em: row.atualizado_em,
            })) as Pedido[];
        } catch (err) {
            console.error("Erro ao listar pedidos:", err);
            throw err;
        }
    },

    obterPorId(id: number): Pedido | null {
        try {
            this.normalizarMesesLegados();
            const pedido = database.getFirstSync(
                `select p.*, c.nome as cliente_nome, c.email as cliente_email, c.celular as cliente_celular, u.nome as usuario_nome
                from pedidos p
                left join clientes c on p.cliente = c.id
                left join usuarios u on p.usuario = u.id
                where p.id = ?`,
                [id]
            ) as any;

            if (!pedido) return null;

            const itens = database.getAllSync(
                `select pi.*, pr.nome as produto_nome, pr.descricao as produto_descricao
                from pedido_itens pi
                left join produtos pr on pi.produto = pr.id
                where pi.pedido = ?`,
                [id]
            );

            return {
                id: pedido.id,
                usuario: {
                    id: pedido.usuario,
                    nome: pedido.usuario_nome,
                } as any,
                cliente: {
                    id: pedido.cliente,
                    nome: pedido.cliente_nome,
                    email: pedido.cliente_email,
                    celular: pedido.cliente_celular,
                } as any,
                mes: normalizarMesReferencia(pedido.mes),
                situacao: pedido.situacao,
                subtotal: pedido.subtotal,
                desconto: pedido.desconto,
                total: pedido.total,
                criado_em: pedido.criado_em,
                atualizado_em: pedido.atualizado_em,
                itens: itens.map((item: any) => ({
                    id: item.id,
                    pedido: item.pedido,
                    produto: {
                        id: Number(item.produto),
                        nome: item.produto_nome || `Produto #${item.produto}`,
                        controla_estoque: 0,
                        valor_unitario: item.unitario,
                        criado_em: item.criado_em || "",
                    } as Produto,
                    quantidade: item.quantidade,
                    unitario: item.unitario,
                    total: item.total,
                    criado_em: item.criado_em,
                    atualizado_em: item.atualizado_em,
                })),
            } as Pedido;
        } catch (err) {
            console.error("Erro ao obter pedido:", err);
            throw err;
        }
    },

    listarPorCliente(clienteId: number): Pedido[] {
        try {
            this.normalizarMesesLegados();
            return database.getAllSync(
                `select p.*, c.nome as cliente_nome, c.email as cliente_email, c.celular as cliente_celular, u.nome as usuario_nome
                from pedidos p
                left join clientes c on p.cliente = c.id
                left join usuarios u on p.usuario = u.id
                where p.cliente = ?
                order by p.criado_em desc`,
                [clienteId]
            ).map((row: any) => ({
                id: row.id,
                usuario: {
                    id: row.usuario,
                    nome: row.usuario_nome,
                } as any,
                cliente: {
                    id: row.cliente,
                    nome: row.cliente_nome,
                    email: row.cliente_email,
                    celular: row.cliente_celular,
                } as any,
                mes: normalizarMesReferencia(row.mes),
                situacao: row.situacao,
                subtotal: row.subtotal,
                desconto: row.desconto,
                total: row.total,
                criado_em: row.criado_em,
                atualizado_em: row.atualizado_em,
            })) as Pedido[];
        } catch (err) {
            console.error("Erro ao listar pedidos por cliente:", err);
            throw err;
        }
    },

    obterTotalVendas(): number {
        try {
            const result = database.getFirstSync(
                `select sum(total) as total from pedidos`
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter total de vendas:", err);
            throw err;
        }
    },

    obterTotalVendasDoMes(mes: string): number {
        try {
            const mesNormalizado = normalizarMesReferencia(mes);
            const result = database.getFirstSync(
                `select sum(total) as total from pedidos where mes = ?`,
                [mesNormalizado]
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter total de vendas do mês:", err);
            throw err;
        }
    },

    listarPorClienteEMes(clienteId: number, mes: string): Pedido[] {
        try {
            this.normalizarMesesLegados();
            const mesNormalizado = normalizarMesReferencia(mes);
            return database.getAllSync(
                `select p.*, c.nome as cliente_nome, c.email as cliente_email, c.celular as cliente_celular, u.nome as usuario_nome
                from pedidos p
                left join clientes c on p.cliente = c.id
                left join usuarios u on p.usuario = u.id
                where p.cliente = ? and p.mes = ? and p.situacao = 0
                order by p.criado_em desc`,
                [clienteId, mesNormalizado]
            ).map((row: any) => ({
                id: row.id,
                usuario: {
                    id: row.usuario,
                    nome: row.usuario_nome,
                } as any,
                cliente: {
                    id: row.cliente,
                    nome: row.cliente_nome,
                    email: row.cliente_email,
                    celular: row.cliente_celular,
                } as any,
                mes: normalizarMesReferencia(row.mes),
                situacao: row.situacao,
                subtotal: row.subtotal,
                desconto: row.desconto,
                total: row.total,
                criado_em: row.criado_em,
                atualizado_em: row.atualizado_em,
            })) as Pedido[];
        } catch (err) {
            console.error("Erro ao listar pedidos por cliente e mês:", err);
            throw err;
        }
    },

    atualizarSituacao(pedidoId: number, situacao: number): void {
        try {
            database.runSync(
                `update pedidos set situacao = ?, atualizado_em = ? where id = ?`,
                [situacao, new Date().toISOString(), pedidoId]
            );
        } catch (err) {
            console.error("Erro ao atualizar situação do pedido:", err);
            throw err;
        }
    },

    atualizarSituacaoEmLote(clienteId: number, mes: string, situacao: number): void {
        try {
            const mesNormalizado = normalizarMesReferencia(mes);
            database.runSync(
                `update pedidos set situacao = ?, atualizado_em = ? where cliente = ? and mes = ? and situacao = 0`,
                [situacao, new Date().toISOString(), clienteId, mesNormalizado]
            );
        } catch (err) {
            console.error("Erro ao atualizar situação dos pedidos em lote:", err);
            throw err;
        }
    },

    obterDebitoAtual(clienteId: number): number {
        try {
            const result = database.getFirstSync(
                `select sum(total) as total from pedidos where cliente = ? and situacao = 0`,
                [clienteId]
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter débito atual do cliente:", err);
            throw err;
        }
    },

    atualizar(pedidoId: number, atualizarPedido: AtualizarPedidoDto): void {
        try {
            this.aplicarAjusteEstoqueAoAtualizar(pedidoId, atualizarPedido);

            const campos: string[] = [];
            const valores: any[] = [];

            if (atualizarPedido.mes !== undefined) {
                campos.push("mes = ?");
                valores.push(normalizarMesReferencia(atualizarPedido.mes));
            }

            if (atualizarPedido.situacao !== undefined) {
                campos.push("situacao = ?");
                valores.push(atualizarPedido.situacao);
            }

            if (atualizarPedido.subtotal !== undefined) {
                campos.push("subtotal = ?");
                valores.push(atualizarPedido.subtotal);
            }

            if (atualizarPedido.desconto !== undefined) {
                campos.push("desconto = ?");
                valores.push(atualizarPedido.desconto);
            }

            if (atualizarPedido.total !== undefined) {
                campos.push("total = ?");
                valores.push(atualizarPedido.total);
            }

            if (campos.length > 0) {
                campos.push("atualizado_em = ?");
                valores.push(new Date().toISOString());
                valores.push(pedidoId);

                database.runSync(
                    `update pedidos set ${campos.join(", ")} where id = ?`,
                    valores
                );
            }

            if (atualizarPedido.itens) {
                database.runSync(`delete from pedido_itens where pedido = ?`, [pedidoId]);

                for (const item of atualizarPedido.itens) {
                    database.runSync(
                        `insert into pedido_itens (pedido, produto, quantidade, unitario, total) VALUES (?, ?, ?, ?, ?)`,
                        [
                            pedidoId,
                            item.produto,
                            item.quantidade,
                            item.unitario,
                            item.total,
                        ]
                    );
                }
            }
        } catch (err) {
            console.error("Erro ao atualizar pedido:", err);
            throw err;
        }
    },

    deletar(pedidoId: number): void {
        try {
            database.runSync(`delete from pedido_itens where pedido = ?`, [pedidoId]);
            database.runSync(`delete from pedidos where id = ?`, [pedidoId]);
        } catch (err) {
            console.error("Erro ao deletar pedido:", err);
            throw err;
        }
    },

    obterTotalAReceber(mes?: string): number {
        try {
            this.normalizarMesesLegados();
            if (mes) {
                const mesNormalizado = normalizarMesReferencia(mes);
                const result = database.getFirstSync(
                    `select sum(total) as total from pedidos where situacao = 0 and mes = ?`,
                    [mesNormalizado]
                ) as any;
                return result?.total || 0;
            }
            const result = database.getFirstSync(
                `select sum(total) as total from pedidos where situacao = 0`
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter total a receber:", err);
            throw err;
        }
    },

    obterClientesComDebitoEmAtraso(mesAtual: string): number {
        try {
            this.normalizarMesesLegados();
            const result = database.getFirstSync(
                `select count(distinct cliente) as total from pedidos where situacao = 0 and mes <> ?`,
                [normalizarMesReferencia(mesAtual)]
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter clientes com débito em atraso:", err);
            throw err;
        }
    },
};
