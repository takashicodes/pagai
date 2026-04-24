import { ThemeMode, applyTheme } from "@/styles/global.colors";
import * as SecureStore from "expo-secure-store";
import { ReactNode, createContext, useContext, useEffect, useMemo, useState } from "react";

interface ThemeContextType {
    mode: ThemeMode;
    toggleTheme: () => Promise<void>;
}

const STORAGE_KEY = "pagai_theme_mode";
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<ThemeMode>("light");

    useEffect(() => {
        const restoreTheme = async () => {
            try {
                const savedMode = await SecureStore.getItemAsync(STORAGE_KEY);
                if (savedMode === "dark" || savedMode === "light") {
                    setMode(savedMode);
                    applyTheme(savedMode);
                    return;
                }
            } catch (err) {
                console.error("Falha ao restaurar tema:", err);
            }
            applyTheme("light");
        };

        restoreTheme();
    }, []);

    const toggleTheme = async () => {
        const nextMode: ThemeMode = mode === "light" ? "dark" : "light";
        setMode(nextMode);
        applyTheme(nextMode);
        try {
            await SecureStore.setItemAsync(STORAGE_KEY, nextMode);
        } catch (err) {
            console.error("Falha ao salvar tema:", err);
        }
    };

    const value = useMemo(() => ({ mode, toggleTheme }), [mode]);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme deve ser usado com ThemeProvider");
    }
    return context;
}
