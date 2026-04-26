import { useTheme } from "@/contexts/ThemeContext";
import { COLORS } from "@/styles/global.colors";
import { Dimensions, Image, StyleSheet, Text, View, ViewStyle } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

interface ScreenProps {
    children: React.ReactNode;
    style?: ViewStyle | ViewStyle[];
}

export default function Screen({ children, style }: ScreenProps) {
    const { mode } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: COLORS.background }, style]}>
            <View style={styles.background} pointerEvents="none">
                <Image source={require("../assets/images/icon.png")} style={styles.bgIcon} resizeMode="contain" />
                <Text style={[styles.bgText, { color: mode === "dark" ? COLORS.foreground : COLORS.black }]}>Pag.ai</Text>
            </View>

            <View style={[styles.content, { paddingBottom: insets.bottom > 0 ? insets.bottom + 20 : insets.bottom }]}>{children}</View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    background: {
        position: "absolute",
        left: 0,
        top: 0,
        width,
        height,
        alignItems: "center",
        justifyContent: "center",
        opacity: 0.00,
        zIndex: 0,
    },
    bgIcon: {
        width: Math.min(300, width * 0.7),
        height: Math.min(300, width * 0.7),
    },
    bgText: {
        marginTop: 8,
        fontSize: 42,
        fontWeight: "800",
        color: "#000",
        letterSpacing: 1,
    },
    content: {
        flex: 1,
        padding: 12,
        zIndex: 1,
    },
});