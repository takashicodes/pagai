import { database } from "..";
import { NovoPagamento, Pagamento } from "../types/pagamento";

export const PagamentoRepository = {
    criar(novoPagamento: NovoPagamento) {
        try {
            if (!novoPagamento.cliente) {
                throw new Error("Cliente é obrigatório");
            }

            const result = database.runSync(
                `insert into pagamentos (
                    usuario,
                    cliente,
                    mes,
                    subtotal,
                    desconto,
                    total,
                    criado_em
                ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    novoPagamento.usuario,
                    novoPagamento.cliente,
                    novoPagamento.mes,
                    novoPagamento.subtotal || 0,
                    novoPagamento.desconto || 0,
                    novoPagamento.total || 0,
                    new Date().toISOString(),
                ]
            );

            return result.lastInsertRowId as number;
        } catch (err) {
            console.error("Erro ao criar pagamento:", err);
            throw err;
        }
    },

    listar(): Pagamento[] {
        try {
            return database.getAllSync(
                `select p.*, c.nome as cliente_nome, c.email as cliente_email, c.celular as cliente_celular, u.nome as usuario_nome
                from pagamentos p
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
                mes: row.mes,
                subtotal: row.subtotal,
                desconto: row.desconto,
                total: row.total,
                criado_em: row.criado_em,
                atualizado_em: row.atualizado_em,
            })) as Pagamento[];
        } catch (err) {
            console.error("Erro ao listar pagamentos:", err);
            throw err;
        }
    },

    obterPorId(id: number): Pagamento | null {
        try {
            const pagamento = database.getFirstSync(
                `select p.*, c.nome as cliente_nome, c.email as cliente_email, c.celular as cliente_celular, u.nome as usuario_nome
                from pagamentos p
                left join clientes c on p.cliente = c.id
                left join usuarios u on p.usuario = u.id
                where p.id = ?`,
                [id]
            ) as any;

            if (!pagamento) return null;

            return {
                id: pagamento.id,
                usuario: {
                    id: pagamento.usuario,
                    nome: pagamento.usuario_nome,
                } as any,
                cliente: {
                    id: pagamento.cliente,
                    nome: pagamento.cliente_nome,
                    email: pagamento.cliente_email,
                    celular: pagamento.cliente_celular,
                } as any,
                mes: pagamento.mes,
                subtotal: pagamento.subtotal,
                desconto: pagamento.desconto,
                total: pagamento.total,
                criado_em: pagamento.criado_em,
                atualizado_em: pagamento.atualizado_em,
            } as Pagamento;
        } catch (err) {
            console.error("Erro ao obter pagamento:", err);
            throw err;
        }
    },

    listarPorCliente(clienteId: number): Pagamento[] {
        try {
            return database.getAllSync(
                `select p.*, c.nome as cliente_nome, c.email as cliente_email, c.celular as cliente_celular, u.nome as usuario_nome
                from pagamentos p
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
                mes: row.mes,
                subtotal: row.subtotal,
                desconto: row.desconto,
                total: row.total,
                criado_em: row.criado_em,
                atualizado_em: row.atualizado_em,
            })) as Pagamento[];
        } catch (err) {
            console.error("Erro ao listar pagamentos por cliente:", err);
            throw err;
        }
    },

    obterTotalRecebido(): number {
        try {
            const result = database.getFirstSync(
                `select sum(total) as total from pagamentos`
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter total recebido:", err);
            throw err;
        }
    },

    obterTotalRecebidoDoMes(mes: string): number {
        try {
            const result = database.getFirstSync(
                `select sum(total) as total from pagamentos where mes = ?`,
                [mes]
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter total recebido do mês:", err);
            throw err;
        }
    },

    deletar(id: number): void {
        try {
            database.runSync(`delete from pagamentos where id = ?`, [id]);
        } catch (err) {
            console.error("Erro ao deletar pagamento:", err);
            throw err;
        }
    },
};
