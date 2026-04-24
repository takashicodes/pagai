export interface Cliente {
    id: number;
    nome: string;
    email?: string;
    celular?: string;
    whatsapp?: string;
    limite?: number;
    debito?: number;
    ativo?: number;
    situacao?: number;
    ultima_compra?: string;
    criado_em: string;
    atualizado_em?: string;
}

export type NovoClienteDto = Omit<Cliente, 'id' | 'criado_em' | 'atualizado_em'>;
export type AtualizarClienteDto = Partial<NovoClienteDto>;