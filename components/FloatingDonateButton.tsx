import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Animated, StyleSheet, TouchableOpacity, View } from "react-native";

export default function FloatingDonateButton() {
    const router = useRouter();
    const [isMinimized, setIsMinimized] = useState(false);
    const scaleAnim = new Animated.Value(1);

    const handlePress = () => {
        router.push("/donate");
    };

    const handleToggleMinimize = () => {
        setIsMinimized(!isMinimized);
        Animated.spring(scaleAnim, {
            toValue: isMinimized ? 1 : 0.4,
            useNativeDriver: true,
        }).start();
    };

    return (
        <View style={styles.container} pointerEvents="box-none">
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <TouchableOpacity
                    style={[styles.button, isMinimized && styles.minimizedButton]}
                    onPress={isMinimized ? handleToggleMinimize : handlePress}
                    activeOpacity={0.8}
                >
                    {isMinimized ? (
                        <Ionicons name="ellipsis-vertical" size={20} color="white" />
                    ) : (
                        <Ionicons name="heart" size={24} color="white" />
                    )}
                </TouchableOpacity>
            </Animated.View>
            
            {!isMinimized && (
                <TouchableOpacity
                    style={styles.minimizeButton}
                    onPress={handleToggleMinimize}
                    activeOpacity={0.8}
                >
                    <Ionicons name="close" size={16} color="white" />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        bottom: 90,
        left: 20,
        zIndex: 100,
    },
    button: {
        width: 54,
        height: 54,
        borderRadius: 30,
        backgroundColor: COLORS.primary,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 12,
    },
    minimizedButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    minimizeButton: {
        position: "absolute",
        top: -10,
        right: -10,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.primary,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
        elevation: 8,
    },
});