import FloatingDonateButton from "@/components/FloatingDonateButton";
import { useTheme } from "@/contexts/ThemeContext";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
    const { mode } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.container}>
            <Tabs
                key={mode}
                screenOptions={{
                    headerShown: false,
                    animation: "shift",
                    transitionSpec: {
                        animation: "timing",
                        config: {
                            duration: 260,
                        },
                    },
                    tabBarShowLabel: true,
                    tabBarStyle: [
                        styles.tabBar,
                        {
                            backgroundColor:
                                mode === "dark"
                                    ? COLORS.surface
                                    : COLORS.card,

                            borderColor: COLORS.border,
                            bottom: insets.bottom,
                            marginHorizontal: 8,
                            borderRadius: 50,
                        },
                    ],
                    tabBarItemStyle: {
                        height: 100,
                        justifyContent: "center",
                        alignItems: "center",
                        paddingVertical: 5,
                    },
                    tabBarActiveTintColor: COLORS.primary,
                    tabBarInactiveTintColor: COLORS.mutedForeground,
                }}
            >
                <Tabs.Screen
                    name="home"
                    options={{
                        title: "Inicio",
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="home" size={size} color={color} />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="cliente"
                    options={{
                        title: "Clientes",
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="people" size={size} color={color} />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="pdv"
                    options={{
                        title: "",
                        tabBarIcon: ({ color, size }) => (
                            <View style={[styles.pdvButton, { backgroundColor: COLORS.primary }]}>
                                <Ionicons name="cart" size={32} color="white" />
                            </View>
                        ),
                    }}
                />

                <Tabs.Screen
                    name="produto"
                    options={{
                        title: "Produtos",
                        tabBarIcon: ({ color, size }) => (
                            <View style={styles.pedidoIconContainer}>
                                <Ionicons name="cube" size={size} color={color} />
                            </View>
                        ),
                    }}
                />

                <Tabs.Screen
                    name="pagamento"
                    options={{
                        title: "Pagto.",
                        tabBarIcon: ({ color, size }) => (
                            <Ionicons name="card" size={size} color={color} />
                        ),
                    }}
                />
            </Tabs>
            <FloatingDonateButton />
        </View>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        position: "absolute",
        elevation: 10,
        height: 65,
        borderWidth: 1,
        shadowColor: "transparent",
    },

    pdvButton: {
        width: 62,
        height: 62,
        borderRadius: 31,
        justifyContent: "center",
        alignItems: "center",
        marginTop: -28,
        elevation: 8,
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 8,
    },

    pdvLabel: {
        marginTop: 4,
        fontSize: 12,
        color: "white",
        fontWeight: "600",
        textAlign: "center",
    },

    pedidoIconContainer: {
        position: "relative",
        justifyContent: "center",
        alignItems: "center",
    },

    badge: {
        position: "absolute",
        top: -8,
        right: -8,
        backgroundColor: "#EF4444",
        borderRadius: 10,
        paddingHorizontal: 6,
        paddingVertical: 2,
        minWidth: 20,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#fff",
    },

    badgeText: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "bold",
        textAlign: "center",
    },

    container: {
        flex: 1,
        position: "relative",
    },
});