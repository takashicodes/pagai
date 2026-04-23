import { Cliente } from "./cliente";
import { Usuario } from "./usuario";

export interface Pagamento {
    id: number;
    usuario: Usuario;
    cliente: Cliente;
    mes: string;
    subtotal: number;
    desconto: number;
    total: number;
    criado_em: string;
    atualizado_em?: string;
}

export type NovoPagamento = Omit<Pagamento, "id" | 'usuario' | 'cliente' | "criado_em" | "atualizado_em"> & { usuario: number; cliente: number };
export type AtualizarPagamento = Partial<NovoPagamento>;