export interface Usuario {
    id: number;
    nome: string;
    email: string;
    senha: string;
    criado_em: string;
    atualizado_em: string;
}

export type NovoUsuarioDto = Omit<Usuario, "id" | "criado_em" | "atualizado_em">;
export type AtualizarUsuarioDto = Partial<NovoUsuarioDto>;