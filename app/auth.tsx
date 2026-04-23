import { useAuth } from "@/contexts/AuthContext";
import { useLogin } from "@/hooks/useLogin";
import { useSignup } from "@/hooks/useSignup";
import { COLORS } from "@/styles/global.colors";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

type AuthTab = 'login' | 'signup';

export default function AuthScreen() {
    const router = useRouter();
    const { setUsuario } = useAuth();
    const [activeTab, setActiveTab] = useState<AuthTab>('login');

    const {
        form: loginForm,
        showPassword: showLoginPassword,
        loading: loginLoading,
        error: loginError,
        setShowPassword: setShowLoginPassword,
        handleChange: handleLoginChange,
        handleLogin,
        clearError: clearLoginError,
    } = useLogin();

    const {
        form: signupForm,
        loading: signupLoading,
        error: signupError,
        handleChange: handleSignupChange,
        handleSignup,
        clearError: clearSignupError,
    } = useSignup();

    const fadeAnim = new Animated.Value(0);
    const slideAnim = new Animated.Value(20);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const onLogin = async () => {
        clearLoginError();
        const user = await handleLogin();
        if (user) {
            await setUsuario(user);
            router.replace("/(tabs)/home");
        }
    };

    const onSignup = async () => {
        clearSignupError();
        const usuario = await handleSignup();
        if (usuario) {
            await setUsuario(usuario);
            router.replace("/(tabs)/home");
        }
    };

    return (
        <>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
            <Stack.Screen options={{ headerShown: false }} />
            <SafeAreaView style={[styles.container, { backgroundColor: COLORS.background }]}>
                <Animated.View
                    style={[
                        styles.content,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        <View style={styles.logoSection}>
                            <View style={[styles.logoBox, { backgroundColor: COLORS.primary }]}>
                                <MaterialCommunityIcons
                                    name="briefcase"
                                    size={40}
                                    color={COLORS.white}
                                />
                            </View>
                            <Text style={[styles.logoText, { color: COLORS.foreground }]}>
                                Caderneta Fácil
                            </Text>
                            <Text style={[styles.logoSubtext, { color: COLORS.mutedForeground }]}>
                                Organize clientes, vendas a prazo e recebimentos em poucos toques.
                            </Text>
                        </View>

                        {/* Tab Navigation */}
                        <View style={styles.tabContainer}>
                            <TouchableOpacity
                                style={[
                                    styles.tab,
                                    activeTab === 'login' && [
                                        styles.tabActive,
                                        { backgroundColor: COLORS.primary }
                                    ],
                                    activeTab !== 'login' && { backgroundColor: COLORS.card }
                                ]}
                                onPress={() => setActiveTab('login')}
                            >
                                <Text
                                    style={[
                                        styles.tabText,
                                        {
                                            color: activeTab === 'login' ? COLORS.white : COLORS.foreground
                                        }
                                    ]}
                                >
                                    Entrar
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.tab,
                                    activeTab === 'signup' && [
                                        styles.tabActive,
                                        { backgroundColor: COLORS.primary }
                                    ],
                                    activeTab !== 'signup' && { backgroundColor: COLORS.card }
                                ]}
                                onPress={() => setActiveTab('signup')}
                            >
                                <Text
                                    style={[
                                        styles.tabText,
                                        {
                                            color: activeTab === 'signup' ? COLORS.white : COLORS.foreground
                                        }
                                    ]}
                                >
                                    Cadastrar
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Login Tab Content */}
                        {activeTab === 'login' && (
                            <View style={styles.formSection}>
                                {/* Email Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={[styles.label, { color: COLORS.foreground }]}>
                                        E-mail
                                    </Text>
                                    <View style={[styles.inputWrapper, { borderColor: COLORS.cardBorder, backgroundColor: COLORS.card }]}>
                                        <Ionicons
                                            name="mail-outline"
                                            size={20}
                                            color={COLORS.mutedForeground}
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            placeholder="seu@email.com"
                                            placeholderTextColor={COLORS.mutedForeground}
                                            value={loginForm.email}
                                            onChangeText={(value) => handleLoginChange("email", value)}
                                            editable={!loginLoading}
                                            style={[styles.textInput, { color: COLORS.foreground }]}
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                        />
                                    </View>
                                </View>

                                {/* Password Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={[styles.label, { color: COLORS.foreground }]}>
                                        Senha
                                    </Text>
                                    <View style={[styles.inputWrapper, { borderColor: COLORS.cardBorder, backgroundColor: COLORS.card }]}>
                                        <Ionicons
                                            name="lock-closed-outline"
                                            size={20}
                                            color={COLORS.mutedForeground}
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            placeholder="••••••"
                                            placeholderTextColor={COLORS.mutedForeground}
                                            value={loginForm.senha}
                                            onChangeText={(value) => handleLoginChange("senha", value)}
                                            secureTextEntry={!showLoginPassword}
                                            editable={!loginLoading}
                                            style={[styles.textInput, { color: COLORS.foreground }]}
                                            autoCapitalize="none"
                                        />
                                        <TouchableOpacity
                                            onPress={() => setShowLoginPassword(!showLoginPassword)}
                                            disabled={loginLoading}
                                            style={styles.eyeButton}
                                        >
                                            <Ionicons
                                                name={showLoginPassword ? "eye-off-outline" : "eye-outline"}
                                                size={20}
                                                color={COLORS.mutedForeground}
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {loginError && (
                                    <View style={[styles.errorContainer, { backgroundColor: COLORS.destructive + "15", borderColor: COLORS.destructive }]}>
                                        <Ionicons
                                            name="alert-circle"
                                            size={16}
                                            color={COLORS.destructive}
                                            style={{ marginRight: 8 }}
                                        />
                                        <Text style={[styles.errorText, { color: COLORS.destructive }]}>
                                            {loginError}
                                        </Text>
                                    </View>
                                )}

                                <TouchableOpacity
                                    style={[
                                        styles.submitButton,
                                        {
                                            backgroundColor: loginLoading ? COLORS.primaryDark : COLORS.primary,
                                        },
                                    ]}
                                    activeOpacity={0.8}
                                    onPress={onLogin}
                                    disabled={loginLoading}
                                >
                                    {loginLoading ? (
                                        <>
                                            <ActivityIndicator size="small" color={COLORS.white} />
                                            <Text style={[styles.buttonText, { color: COLORS.white, marginLeft: 8 }]}>
                                                Entrando...
                                            </Text>
                                        </>
                                    ) : (
                                        <Text style={[styles.buttonText, { color: COLORS.white }]}>
                                            Entrar
                                        </Text>
                                    )}
                                </TouchableOpacity>

                                {/* Quick Access */}
                                <View style={[styles.quickAccessContainer, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <Text style={[styles.quickAccessTitle, { color: COLORS.foreground }]}>
                                        Acesso rápido para teste
                                    </Text>
                                    <Text style={[styles.quickAccessText, { color: COLORS.mutedForeground }]}>
                                        E-mail: maria@lanchonete.com • Senha: 123456
                                    </Text>
                                </View>
                            </View>
                        )}

                        {/* Signup Tab Content */}
                        {activeTab === 'signup' && (
                            <View style={styles.formSection}>
                                {/* Name Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={[styles.label, { color: COLORS.foreground }]}>
                                        Nome do responsável
                                    </Text>
                                    <View style={[styles.inputWrapper, { borderColor: COLORS.cardBorder, backgroundColor: COLORS.card }]}>
                                        <Ionicons
                                            name="person-outline"
                                            size={20}
                                            color={COLORS.mutedForeground}
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            placeholder="Seu nome"
                                            placeholderTextColor={COLORS.mutedForeground}
                                            value={signupForm.nome}
                                            onChangeText={(value) => handleSignupChange("nome", value)}
                                            editable={!signupLoading}
                                            style={[styles.textInput, { color: COLORS.foreground }]}
                                            autoCapitalize="words"
                                        />
                                    </View>
                                </View>

                                {/* Email Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={[styles.label, { color: COLORS.foreground }]}>
                                        E-mail
                                    </Text>
                                    <View style={[styles.inputWrapper, { borderColor: COLORS.cardBorder, backgroundColor: COLORS.card }]}>
                                        <Ionicons
                                            name="mail-outline"
                                            size={20}
                                            color={COLORS.mutedForeground}
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            placeholder="seu@email.com"
                                            placeholderTextColor={COLORS.mutedForeground}
                                            value={signupForm.email}
                                            onChangeText={(value) => handleSignupChange("email", value)}
                                            editable={!signupLoading}
                                            style={[styles.textInput, { color: COLORS.foreground }]}
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                        />
                                    </View>
                                </View>

                                {/* Password Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={[styles.label, { color: COLORS.foreground }]}>
                                        Senha
                                    </Text>
                                    <View style={[styles.inputWrapper, { borderColor: COLORS.cardBorder, backgroundColor: COLORS.card }]}>
                                        <Ionicons
                                            name="lock-closed-outline"
                                            size={20}
                                            color={COLORS.mutedForeground}
                                            style={styles.inputIcon}
                                        />
                                        <TextInput
                                            placeholder="Mínimo 6 caracteres"
                                            placeholderTextColor={COLORS.mutedForeground}
                                            value={signupForm.senha}
                                            onChangeText={(value) => handleSignupChange("senha", value)}
                                            secureTextEntry
                                            editable={!signupLoading}
                                            style={[styles.textInput, { color: COLORS.foreground }]}
                                            autoCapitalize="none"
                                        />
                                    </View>
                                </View>

                                {signupError && (
                                    <View style={[styles.errorContainer, { backgroundColor: COLORS.destructive + "15", borderColor: COLORS.destructive }]}>
                                        <Ionicons
                                            name="alert-circle"
                                            size={16}
                                            color={COLORS.destructive}
                                            style={{ marginRight: 8 }}
                                        />
                                        <Text style={[styles.errorText, { color: COLORS.destructive }]}>
                                            {signupError}
                                        </Text>
                                    </View>
                                )}

                                <TouchableOpacity
                                    style={[
                                        styles.submitButton,
                                        {
                                            backgroundColor: signupLoading ? COLORS.primaryDark : COLORS.primary,
                                        },
                                    ]}
                                    activeOpacity={0.8}
                                    onPress={onSignup}
                                    disabled={signupLoading}
                                >
                                    {signupLoading ? (
                                        <>
                                            <ActivityIndicator size="small" color={COLORS.white} />
                                            <Text style={[styles.buttonText, { color: COLORS.white, marginLeft: 8 }]}>
                                                Criando...
                                            </Text>
                                        </>
                                    ) : (
                                        <Text style={[styles.buttonText, { color: COLORS.white }]}>
                                            Criar conta
                                        </Text>
                                    )}
                                </TouchableOpacity>

                                {/* Quick Access */}
                                <View style={[styles.quickAccessContainer, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <Text style={[styles.quickAccessTitle, { color: COLORS.foreground }]}>
                                        Acesso rápido para teste
                                    </Text>
                                    <Text style={[styles.quickAccessText, { color: COLORS.mutedForeground }]}>
                                        E-mail: maria@lanchonete.com • Senha: 123456
                                    </Text>
                                </View>
                            </View>
                        )}
                    </ScrollView>
                </Animated.View>
            </SafeAreaView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingVertical: 20,
    },

    scrollContent: {
        paddingBottom: 40,
    },

    logoSection: {
        alignItems: "center",
        marginBottom: 28,
        marginTop: 20,
    },

    logoBox: {
        width: 80,
        height: 80,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
        elevation: 5,
    },

    logoText: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 8,
    },

    logoSubtext: {
        fontSize: 13,
        lineHeight: 19,
        textAlign: "center",
        marginHorizontal: 10,
    },

    tabContainer: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 28,
    },

    tab: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "transparent",
    },

    tabActive: {
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 2,
    },

    tabText: {
        fontSize: 16,
        fontWeight: "600",
    },

    formSection: {
        marginBottom: 20,
    },

    inputContainer: {
        marginBottom: 16,
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
    },

    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        height: 56,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
    },

    inputIcon: {
        marginRight: 12,
    },

    textInput: {
        flex: 1,
        fontSize: 16,
        padding: 0,
    },

    eyeButton: {
        paddingHorizontal: 8,
    },

    errorContainer: {
        flexDirection: "row",
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        alignItems: "center",
    },

    errorText: {
        flex: 1,
        fontSize: 14,
        fontWeight: "500",
    },

    submitButton: {
        flexDirection: "row",
        height: 56,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
        elevation: 3,
    },

    buttonText: {
        fontSize: 18,
        fontWeight: "600",
    },

    quickAccessContainer: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        marginTop: 20,
    },

    quickAccessTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 4,
    },

    quickAccessText: {
        fontSize: 13,
    },
});
