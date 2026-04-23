import { useAuth } from "@/contexts/AuthContext";
import { COLORS } from "@/styles/global.colors";
import { useRouter } from "expo-router";
import LottieView from "lottie-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Image, StyleSheet, Text, View } from "react-native";

const { width } = Dimensions.get("window");

export default function SplashScreen() {
    const [screen, setScreen] = useState<"loading" | "logo" | "complete">("loading");
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const slideAnim = useRef(new Animated.Value(50)).current;
    const router = useRouter();
    const lottieRef = useRef<any>(null);
    const { usuario, estaRestaurando } = useAuth();

    useEffect(() => {
        const loadingTimer = setTimeout(() => {
            setScreen("logo");
        }, 2000);

        return () => clearTimeout(loadingTimer);
    }, []);

    useEffect(() => {
        if (screen === "logo") {
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 6,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 600,
                    useNativeDriver: true,
                }),
            ]).start();

            const logoTimer = setTimeout(() => {
                setScreen("complete");
            }, 3000);

            return () => clearTimeout(logoTimer);
        }
    }, [screen, opacityAnim, scaleAnim, slideAnim]);

    useEffect(() => {
        if (screen === "complete" && !estaRestaurando) {
            const navigationTimer = setTimeout(() => {
                if (usuario) {
                    router.replace("/(tabs)/home");
                } else {
                    router.replace("/auth");
                }
            }, 300);

            return () => clearTimeout(navigationTimer);
        }
    }, [screen, estaRestaurando, usuario, router]);

    return (
        <View style={[styles.container, { backgroundColor: COLORS.background }]}>
            {screen === "loading" && (
                <LottieView
                    ref={lottieRef}
                    source={require("../assets/images/loading-splash.json")}
                    autoPlay
                    loop
                    style={styles.lottie}
                />
            )}

            {screen !== "loading" && (
                <Animated.View
                    style={[
                        styles.logoContainer,
                        {
                            opacity: opacityAnim,
                            transform: [
                                { scale: scaleAnim },
                                { translateY: slideAnim },
                            ],
                        },
                    ]}
                >
                    <View style={styles.iconWrapper}>
                        <View style={styles.glowEffect} />
                        <Image
                            source={require("../assets/images/icon.png")}
                            style={styles.logo}
                        />
                    </View>
                    <Text style={[styles.appName, { color: COLORS.foreground }]}>
                        MiiList
                    </Text>
                    <Text style={[styles.appSubtitle, { color: COLORS.mutedForeground }]}>
                        Suas compras, organizadas
                    </Text>
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    lottie: {
        width: Math.min(280, width * 0.6),
        height: Math.min(280, width * 0.6),
    },
    logoContainer: {
        alignItems: "center",
    },
    iconWrapper: {
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 38,
    },
    glowEffect: {
        position: "absolute",
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: COLORS.primary,
        opacity: 0.15,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 10,
    },
    logo: {
        width: 120,
        height: 120,
        resizeMode: "contain",
        zIndex: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 8,
    },
    appName: {
        fontSize: 28,
        fontWeight: "700",
        marginBottom: 8,
        letterSpacing: -0.5,
    },
    appSubtitle: {
        fontSize: 14,
        fontWeight: "400",
    },
});