import { COLORS } from "@/styles/global.colors";
import LottieView from "lottie-react-native";
import { StyleSheet, Text, View } from "react-native";

interface Props {
    title: string;
    subtitle?: string;
}

export default function GlobalEmpty({ title, subtitle }: Props) {
    return (
        <View style={styles.container}>
            <LottieView
                source={require("@/assets/images/empty.json")}
                autoPlay
                loop
                style={styles.animation}
            />

            <Text style={styles.title}>{title}</Text>

            {subtitle && (
                <Text style={styles.subtitle}>{subtitle}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1, // 🔥 importante pra centralizar
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 30,
    },
    animation: {
        width: 180,
        height: 180,
    },
    title: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.textPrimary,
        textAlign: "center",
    },
    subtitle: {
        marginTop: 6,
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: "center",
    },
});