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
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "slide_from_right",
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="auth" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="donate" options={{ presentation: "modal", animation: "fade_from_bottom" }} />
          </Stack>
        </AuthProvider>
      </StatusProvider>
    </ThemeProvider>
  );
}