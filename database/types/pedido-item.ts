import { Pedido } from "./pedido";
import { Produto } from "./produto";

export interface PedidoItem {
    id: number;
    pedido: Pedido;
    produto: Produto;
    quantidade: number;
    unitario: number;
    total: number;
    criado_em: string;
    atualizado_em?: string;
}

export type NovoPedidoItemDto = Omit<PedidoItem, 'id' | 'pedido' | 'produto' | 'criado_em' | 'atualizado_em'> & { pedido?: number; produto: number };
export type AtualizarPedidoItemDto = Partial<NovoPedidoItemDto>;