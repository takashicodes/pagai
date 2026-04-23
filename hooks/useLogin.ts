import { useStatus } from "@/contexts/StatusContext";
import { UsuarioRepository } from "@/database/repository/usuario.repository";
import { Auth } from "@/database/types/auth";
import { Usuario } from "@/database/types/usuario";
import { useState } from "react";

export const useLogin = () => {
    const status = useStatus();
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState<Auth>({
        email: "",
        senha: "",
    });

    const handleChange = (field: keyof Auth, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const clearError = () => {
        setError("");
    };

    const handleLogin = async (): Promise<Usuario | null> => {
        if (!form.email.trim()) {
            status.error("Por favor, insira seu e-mail");
            return null;
        }

        if (!form.senha.trim()) {
            status.error("Por favor, insira sua senha");
            return null;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            status.error("Por favor, insira um e-mail válido");
            return null;
        }

        setLoading(true);

        try {
            const user = await UsuarioRepository.autenticar(form);

            if (!user) {
                status.error("E-mail ou senha incorretos");
                return null;
            }

            return user;
        } catch (err: any) {
            const errorMessage = err?.message || "Ocorreu um erro ao fazer login. Tente novamente.";
            status.error(errorMessage);
            console.error("Login error:", err);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return {
        form,
        showPassword,
        loading,
        error,
        setShowPassword,
        handleChange,
        handleLogin,
        clearError,
    };
};