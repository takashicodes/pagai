import { Cliente } from "./cliente";
import { PedidoItem } from "./pedido-item";
import { Usuario } from "./usuario";

export interface Pedido {
    id: number;
    usuario: Usuario;
    cliente: Cliente;
    mes: string;
    situacao: number;
    subtotal: number;
    desconto: number;
    total: number;
    criado_em: string;
    atualizado_em?: string;

    itens?: PedidoItem[];
}

export type NovoPedidoDto = Omit<Pedido, 'id' | 'usuario' | 'cliente' | 'criado_em' | 'atualizado_em' | 'itens'> & {
    usuario: number;
    cliente: number;
    itens: Array<{ produto: number; quantidade: number; unitario: number; total: number }>
};
export type AtualizarPedidoDto = Partial<NovoPedidoDto>;