import CryptoJS from "crypto-js";
import { database } from "..";
import { Auth } from "../types/auth";
import { NovoUsuarioDto, Usuario } from "../types/usuario";

const hashSenha = (password: string): string => {
    return CryptoJS.SHA256(password).toString();
};

export const UsuarioRepository = {
    async criar(NovoUsuarioDto: NovoUsuarioDto) {
        if (!NovoUsuarioDto.email?.trim()) {
            throw new Error("Email é obrigatório");
        }

        const usuarioExiste = database.getFirstSync(
            `select * from usuarios where email = ?`,
            [NovoUsuarioDto.email.trim()]
        );

        if (usuarioExiste) {
            console.log("Usuário com este email já existe:", NovoUsuarioDto.email.trim());
            return null;
        }

        try {
            if (!NovoUsuarioDto.nome?.trim()) {
                throw new Error("Nome é obrigatório");
            }

            if (!NovoUsuarioDto.senha?.trim()) {
                throw new Error("Senha é obrigatória");
            }

            const senhaString = NovoUsuarioDto.senha.trim();

            if (senhaString.length < 6) {
                throw new Error("Senha deve ter no mínimo 6 caracteres");
            }

            const hashedSenha = hashSenha(senhaString);

            const result = database.runSync(
                `insert into usuarios (
                    nome,
                    email,
                    senha,
                    criado_em
                ) VALUES (?, ?, ?, ?)`,
                [
                    NovoUsuarioDto.nome.trim(),
                    NovoUsuarioDto.email.trim(),
                    hashedSenha,
                    new Date().toISOString(),
                ]
            );

            return result.lastInsertRowId as number;
        } catch (err) {
            console.error("Create user error:", err);
            throw err;
        }
    },

    async autenticar(auth: Auth) {
        if (!auth.email?.trim()) {
            throw new Error("Email é obrigatório");
        }

        if (!auth.senha?.trim()) {
            throw new Error("Senha é obrigatória");
        }

        const usuario: Usuario | null = database.getFirstSync(
            `select * from usuarios where email = ?`,
            [auth.email.trim()]
        );

        if (!usuario) {
            console.log("Conta de usuário não encontrada para email:", auth.email.trim());
            return null;
        }

        try {
            const senhaString = auth.senha.trim();
            const hashedSenha = hashSenha(senhaString);

            if (hashedSenha !== usuario.senha) {
                console.log("Senha incorreta");
                return null;
            }

            return usuario;
        } catch (err) {
            console.error("Erro ao autenticar:", err);
            throw err;
        }
    },

    async encontrarPorId(id: number) {
        try {
            const usuario: Usuario | null = database.getFirstSync(
                `select * from usuarios where id = ?`,
                [id]
            );
            return usuario;
        } catch (err) {
            console.error("Falha ao encontrar usuário pelo ID:", err);
            return null;
        }
    },
};