export interface Produto {
    id: number;
    nome: string;
    descricao?: string;
    estoque?: number;
    estoque_minimo?: number;
    controla_estoque: number;
    valor_unitario: number;
    custo_mercadoria?: number;
    preco_sugerido?: number;
    criado_em: string;
    atualizado_em?: string;
}

export type NovoProdutoDto = Omit<Produto, 'id' | 'criado_em' | 'atualizado_em'>;
export type AtualizarProdutoDto = Partial<NovoProdutoDto>;