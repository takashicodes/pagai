import { AuthProvider } from "@/contexts/AuthContext";
import { StatusProvider } from "@/contexts/StatusContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { runMigrations } from "@/database/migrations";
import { Stack } from "expo-router";
import { useEffect } from "react";

export default function RootLayout() {
  useEffect(() => {
    runMigrations();
  }, []);

  return (
    <ThemeProvider>
      <StatusProvider>
        <AuthProvider>
          <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="auth" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="donate" options={{ headerShown: false, presentation: "modal" }} />
          </Stack>
        </AuthProvider>
      </StatusProvider>
    </ThemeProvider>
  );
}