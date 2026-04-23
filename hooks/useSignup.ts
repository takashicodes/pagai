import { useStatus } from "@/contexts/StatusContext";
import { UsuarioRepository } from "@/database/repository/usuario.repository";
import { NovoUsuarioDto, Usuario } from "@/database/types/usuario";
import { useState } from "react";

export const useSignup = () => {
    const status = useStatus();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState<NovoUsuarioDto>({
        nome: "",
        email: "",
        senha: "",
    });

    const handleChange = (field: keyof NovoUsuarioDto, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const clearError = () => {
        setError("");
    };

    const handleSignup = async (): Promise<Usuario | null> => {
        setError("");

        if (!form.nome.trim()) {
            status.error("Por favor, insira seu nome completo");
            return null;
        }

        if (form.nome.trim().length < 3) {
            status.error("O nome deve ter pelo menos 3 caracteres");
            return null;
        }

        if (!form.email.trim()) {
            status.error("Por favor, insira seu e-mail");
            return null;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            status.error("Por favor, insira um e-mail válido");
            return null;
        }

        if (!form.senha) {
            status.error("Por favor, insira uma senha");
            return null;
        }

        if (form.senha.length < 6) {
            status.error("A senha deve ter pelo menos 6 caracteres");
            return null;
        }

        setLoading(true);

        try {
            const idUsuario = await UsuarioRepository.criar(form);

            if (!idUsuario) {
                status.error("Este e-mail já está cadastrado");
                return null;
            }

            const createdUser = await UsuarioRepository.encontrarPorId(idUsuario);

            return createdUser || null;
        } catch (err: any) {
            const errorMessage = err?.message || "Ocorreu um erro ao criar a conta. Tente novamente.";
            status.error(errorMessage);
            console.error("Signup error:", err);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return {
        form,
        loading,
        error,
        handleChange,
        handleSignup,
        clearError,
    };
};