import { database } from "..";
import { AtualizarProdutoDto, NovoProdutoDto, Produto } from "../types/produto";

export const ProdutoRepository = {
    criar(novoProduto: NovoProdutoDto) {
        try {
            if (!novoProduto.nome?.trim()) {
                throw new Error("Nome do produto é obrigatório");
            }

            if (!novoProduto.valor_unitario || novoProduto.valor_unitario <= 0) {
                throw new Error("Valor unitário deve ser maior que 0");
            }

            const result = database.runSync(
                `insert into produtos (
                    nome,
                    descricao,
                    estoque,
                    estoque_minimo,
                    controla_estoque,
                    valor_unitario,
                    custo_mercadoria,
                    preco_sugerido,
                    criado_em
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    novoProduto.nome.trim(),
                    novoProduto.descricao?.trim() || null,
                    novoProduto.estoque || 0,
                    novoProduto.estoque_minimo || 0,
                    novoProduto.controla_estoque ? 1 : 0,
                    novoProduto.valor_unitario,
                    novoProduto.custo_mercadoria || null,
                    novoProduto.preco_sugerido || null,
                    new Date().toISOString(),
                ]
            );

            return result.lastInsertRowId as number;
        } catch (err) {
            console.error("Erro ao criar produto:", err);
            throw err;
        }
    },

    listar(): Produto[] {
        try {
            return database.getAllSync(
                `select * from produtos order by criado_em desc`
            ) as Produto[];
        } catch (err) {
            console.error("Erro ao listar produtos:", err);
            throw err;
        }
    },

    obterPorId(id: number): Produto | null {
        try {
            return database.getFirstSync(
                `select * from produtos where id = ?`,
                [id]
            ) as Produto | null;
        } catch (err) {
            console.error("Erro ao obter produto:", err);
            throw err;
        }
    },

    atualizar(id: number, atualizarProduto: AtualizarProdutoDto) {
        try {
            const campos: string[] = [];
            const valores: any[] = [];

            if (atualizarProduto.nome !== undefined) {
                campos.push("nome = ?");
                valores.push(atualizarProduto.nome.trim());
            }

            if (atualizarProduto.descricao !== undefined) {
                campos.push("descricao = ?");
                valores.push(atualizarProduto.descricao?.trim() || null);
            }

            if (atualizarProduto.estoque !== undefined) {
                campos.push("estoque = ?");
                valores.push(atualizarProduto.estoque);
            }

            if (atualizarProduto.estoque_minimo !== undefined) {
                campos.push("estoque_minimo = ?");
                valores.push(atualizarProduto.estoque_minimo);
            }

            if (atualizarProduto.controla_estoque !== undefined) {
                campos.push("controla_estoque = ?");
                valores.push(atualizarProduto.controla_estoque ? 1 : 0);
            }

            if (atualizarProduto.valor_unitario !== undefined) {
                campos.push("valor_unitario = ?");
                valores.push(atualizarProduto.valor_unitario);
            }

            if (atualizarProduto.custo_mercadoria !== undefined) {
                campos.push("custo_mercadoria = ?");
                valores.push(atualizarProduto.custo_mercadoria || null);
            }

            if (atualizarProduto.preco_sugerido !== undefined) {
                campos.push("preco_sugerido = ?");
                valores.push(atualizarProduto.preco_sugerido || null);
            }

            if (campos.length === 0) return;

            campos.push("atualizado_em = ?");
            valores.push(new Date().toISOString());
            valores.push(id);

            database.runSync(
                `update produtos set ${campos.join(", ")} where id = ?`,
                valores
            );
        } catch (err) {
            console.error("Erro ao atualizar produto:", err);
            throw err;
        }
    },

    deletar(id: number) {
        try {
            database.runSync(`delete from produtos where id = ?`, [id]);
        } catch (err) {
            console.error("Erro ao deletar produto:", err);
            throw err;
        }
    },

    obterComEstoqueBaixo(): Produto[] {
        try {
            return database.getAllSync(
                `select * from produtos where controla_estoque = 1 and estoque <= estoque_minimo order by estoque asc`
            ) as Produto[];
        } catch (err) {
            console.error("Erro ao obter produtos com estoque baixo:", err);
            throw err;
        }
    },
};
