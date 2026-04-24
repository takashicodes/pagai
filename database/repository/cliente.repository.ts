import { database } from "..";
import { AtualizarClienteDto, Cliente, NovoClienteDto } from "../types/cliente";

export const ClienteRepository = {
    criar(NovoClienteDto: NovoClienteDto) {
        try {
            if (!NovoClienteDto.nome?.trim()) {
                throw new Error("Nome é obrigatório");
            }

            const result = database.runSync(
                `insert into clientes (
                            nome,
                            email,
                            celular,
                            whatsapp,
                            limite,
                            debito,
                            ativo,
                            situacao,
                            criado_em
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    NovoClienteDto.nome.trim(),
                    NovoClienteDto.email?.trim() || null,
                    NovoClienteDto.celular?.trim() || null,
                    NovoClienteDto.whatsapp?.trim() || null,
                    NovoClienteDto.limite || null,
                    NovoClienteDto.debito || null,
                    NovoClienteDto.ativo === 0 ? 0 : 1,
                    NovoClienteDto.situacao === 1 ? 1 : 0,
                    new Date().toISOString(),
                ]
            );

            return result.lastInsertRowId as number;
        } catch (err) {
            console.error("Erro ao criar cliente:", err);
            throw err;
        }
    },

    listar(): Cliente[] {
        try {
            return database.getAllSync(
                `select
                    c.*,
                    (
                        select max(p.criado_em)
                        from pedidos p
                        where p.cliente = c.id
                    ) as pedido_criado_em
                from clientes c
                order by c.criado_em desc`
            ).map((row: any) => ({
                id: row.id,
                nome: row.nome,
                email: row.email,
                celular: row.celular,
                whatsapp: row.whatsapp,
                limite: row.limite,
                debito: row.debito,
                ativo: row.ativo ?? 1,
                situacao: row.situacao ?? 0,
                ultima_compra: row.pedido_criado_em,
                criado_em: row.criado_em,
                atualizado_em: row.atualizado_em,
                pedidos: []
            }) as Cliente);
        } catch (err) {
            console.error("Erro ao listar clientes:", err);
            throw err;
        }
    },

    atualizar(id: number, atualizarCliente: AtualizarClienteDto) {
        try {
            const campos: string[] = [];
            const valores: any[] = [];

            if (atualizarCliente.nome !== undefined) {
                campos.push("nome = ?");
                valores.push(atualizarCliente.nome.trim());
            }

            if (atualizarCliente.email !== undefined) {
                campos.push("email = ?");
                valores.push(atualizarCliente.email?.trim() || null);
            }

            if (atualizarCliente.celular !== undefined) {
                campos.push("celular = ?");
                valores.push(atualizarCliente.celular?.trim() || null);
            }

            if (atualizarCliente.whatsapp !== undefined) {
                campos.push("whatsapp = ?");
                valores.push(atualizarCliente.whatsapp?.trim() || null);
            }

            if (atualizarCliente.limite !== undefined) {
                campos.push("limite = ?");
                valores.push(atualizarCliente.limite || null);
            }

            if (atualizarCliente.debito !== undefined) {
                campos.push("debito = ?");
                valores.push(atualizarCliente.debito || null);
            }

            if (atualizarCliente.ativo !== undefined) {
                campos.push("ativo = ?");
                valores.push(atualizarCliente.ativo === 0 ? 0 : 1);
            }

            if (atualizarCliente.situacao !== undefined) {
                campos.push("situacao = ?");
                valores.push(atualizarCliente.situacao === 1 ? 1 : 0);
            }

            if (campos.length === 0) return;

            campos.push("atualizado_em = ?");
            valores.push(new Date().toISOString());
            valores.push(id);

            database.runSync(
                `update clientes set ${campos.join(", ")} where id = ?`,
                valores
            );
        } catch (err) {
            console.error("Erro ao atualizar cliente:", err);
            throw err;
        }
    },

    obterComPendencia(): Cliente[] {
        try {
            return database.getAllSync(
                `select * from clientes where debito > 0 order by debito desc`
            ) as Cliente[];
        } catch (err) {
            console.error("Erro ao obter clientes com pendência:", err);
            throw err;
        }
    },

    obterTotalDebito(): number {
        try {
            const result = database.getFirstSync(
                `select sum(debito) as total from clientes where debito > 0`
            ) as any;
            return result?.total || 0;
        } catch (err) {
            console.error("Erro ao obter total de débito:", err);
            throw err;
        }
    },

    deletar(id: number) {
        try {
            database.runSync(`delete from clientes where id = ?`, [id]);
        } catch (err) {
            console.error("Erro ao deletar cliente:", err);
            throw err;
        }
    },

    obterPorId(id: number): Cliente | null {
        try {
            return database.getFirstSync(
                `select * from clientes where id = ?`,
                [id]
            ) as Cliente | null;
        } catch (err) {
            console.error("Erro ao obter cliente:", err);
            throw err;
        }
    },
}