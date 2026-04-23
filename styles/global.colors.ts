export type ThemeMode = "light" | "dark";

export const LIGHT_COLORS = {
    black: "#0B1220",
    white: "#FFFFFF",
    background: "#F2F5FB",
    backgroundSoft: "#F8FAFF",
    backgroundMuted: "#E8EDF8",
    surface: "#FFFFFF",
    surfaceElevated: "#F5F8FF",

    textPrimary: "#132036",
    textSecondary: "#32445F",
    textMuted: "#7A889C",
    textInverted: "#FFFFFF",
    foreground: "#132036",
    mutedForeground: "#7A889C",

    primary: "#2563EB",
    primarySoft: "#E8F0FF",
    primaryDark: "#1D4ED8",
    primaryForeground: "#FFFFFF",

    accent: "#0EA5E9",
    accentSoft: "#E0F2FE",
    accentDark: "#0284C7",
    accentForeground: "#FFFFFF",

    border: "#D9E2F1",
    borderSoft: "#E9EEF7",
    card: "#FFFFFF",
    cardBorder: "#D9E2F1",

    success: "#16A34A",
    warning: "#D97706",
    error: "#DC2626",
    destructive: "#DC2626",
    destructiveForeground: "#FFFFFF",

    decorativePrimary: "rgba(37, 99, 235, 0.1)",
    decorativeAccent: "rgba(14, 165, 233, 0.1)",

    brand: "#2563EB",
    accentLight: "#38BDF8",
    accentDarkLegacy: "#0284C7",
    highlight: "#2563EB",
    hot: "#EA580C",
};

export const DARK_COLORS = {
    black: "#020617",
    white: "#FFFFFF",
    background: "#0A1220",
    backgroundSoft: "#111C30",
    backgroundMuted: "#15213A",
    surface: "#111C30",
    surfaceElevated: "#16243D",

    textPrimary: "#E2E8F0",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
    textInverted: "#0B1220",
    foreground: "#E2E8F0",
    mutedForeground: "#94A3B8",

    primary: "#60A5FA",
    primarySoft: "#1E3A8A",
    primaryDark: "#3B82F6",
    primaryForeground: "#0A1220",

    accent: "#22D3EE",
    accentSoft: "#0E7490",
    accentDark: "#06B6D4",
    accentForeground: "#0A1220",

    border: "#22314E",
    borderSoft: "#1B2942",
    card: "#111C30",
    cardBorder: "#22314E",

    success: "#4ADE80",
    warning: "#F59E0B",
    error: "#F87171",
    destructive: "#F87171",
    destructiveForeground: "#0A1220",

    decorativePrimary: "rgba(96, 165, 250, 0.16)",
    decorativeAccent: "rgba(34, 211, 238, 0.16)",

    brand: "#60A5FA",
    accentLight: "#22D3EE",
    accentDarkLegacy: "#06B6D4",
    highlight: "#60A5FA",
    hot: "#FB923C",
};

export const COLORS = { ...LIGHT_COLORS };

export const applyTheme = (mode: ThemeMode) => {
    Object.assign(COLORS, mode === "dark" ? DARK_COLORS : LIGHT_COLORS);
};