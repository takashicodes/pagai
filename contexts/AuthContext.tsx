
import { Usuario } from "@/database/types/usuario";
import * as SecureStore from "expo-secure-store";
import { ReactNode, createContext, useCallback, useContext, useEffect, useState } from "react";

interface AuthContextType {
    usuario: Usuario | null;
    setUsuario: (usuario: Usuario | null) => void;
    sair: () => Promise<void>;
    estaRestaurando: boolean;
    restaurarUsuario: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "miilist_user";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuarioState] = useState<Usuario | null>(null);
    const [estaRestaurando, setEstaRestaurando] = useState(true);

    const setUsuario = useCallback(async (novoUsuario: Usuario | null) => {
        setUsuarioState(novoUsuario);
        if (novoUsuario) {
            try {
                await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(novoUsuario));
            } catch (err) {
                console.error("Falha ao salvar usuário no SecureStore:", err);
            }
        }
    }, []);

    const sair = useCallback(async () => {
        setUsuarioState(null);
        try {
            await SecureStore.deleteItemAsync(STORAGE_KEY);
        } catch (err) {
            console.error("Falha ao remover usuário do SecureStore:", err);
        }
    }, []);

    const restaurarUsuario = useCallback(async () => {
        try {
            setEstaRestaurando(true);
            const storedUser = await SecureStore.getItemAsync(STORAGE_KEY);
            if (storedUser) {
                const parsedUser: Usuario = JSON.parse(storedUser);
                setUsuarioState(parsedUser);
            }
        } catch (err) {
            console.error("Falha ao restaurar usuário do SecureStore:", err);
        } finally {
            setEstaRestaurando(false);
        }
    }, []);

    useEffect(() => {
        restaurarUsuario();
    }, [restaurarUsuario]);

    return (
        <AuthContext.Provider value={{ usuario, setUsuario, sair, estaRestaurando, restaurarUsuario }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth deve ser usado com AuthProvider");
    }
    return context;
}