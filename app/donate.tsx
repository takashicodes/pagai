import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Linking } from "react-native";

const openWhatsApp = () => {
    Linking.openURL("https://wa.me/558781760298");
};

const openEmail = () => {
    Linking.openURL("mailto:lahorrytakashi@gmail.com");
};

const openPhone = () => {
    Linking.openURL("tel:+5587981760298");
};

const PIX_KEY = "ccc00566-110e-451b-b66d-ba42da781fea";

const copyPixKey = async () => {
    await Clipboard.setStringAsync(PIX_KEY);
    Alert.alert("Copiado!", "Chave Pix copiada para a área de transferência.");
};

export default function DonateScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="close" size={28} color={COLORS.foreground} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Apoie o Projeto</Text>
                <View style={{ width: 28 }} />
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.section}>
                    <Text style={styles.mainTitle}>Ajude a Manter</Text>
                    <Text style={styles.mainTitle}>Pag.ai Vivo!</Text>
                </View>

                <View style={styles.descriptionSection}>
                    <Text style={styles.description}>
                        Este é um projeto desenvolvido com ❤️ para simplificar o gerenciamento de suas contas a receber.
                    </Text>
                    <Text style={styles.description}>
                        Se você acha o Pag.ai útil, considere apoiar o desenvolvimento com uma doação.
                    </Text>
                </View>

                <View style={styles.qrContainer}>
                    <Text style={styles.qrLabel}>Escaneie para Doar</Text>
                    <Image
                        source={require("../assets/images/qrCode.png")}
                        style={styles.qrCode}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.pixKeyContainer}>
                    <Text style={styles.pixKeyLabel}>Ou use a chave Pix</Text>

                    <View style={styles.pixKeyBox}>
                        <Text style={styles.pixKeyText} numberOfLines={1}>
                            {PIX_KEY}
                        </Text>

                        <TouchableOpacity onPress={copyPixKey}>
                            <Ionicons name="copy-outline" size={20} color={COLORS.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.benefitsSection}>
                    <Text style={styles.benefitsTitle}>Seus apoios ajudam a:</Text>

                    <View style={styles.benefitItem}>
                        <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                        <Text style={styles.benefitText}>Manter os servidores online</Text>
                    </View>

                    <View style={styles.benefitItem}>
                        <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                        <Text style={styles.benefitText}>Desenvolver novas funcionalidades</Text>
                    </View>

                    <View style={styles.benefitItem}>
                        <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                        <Text style={styles.benefitText}>Melhorar a experiência do usuário</Text>
                    </View>

                    <View style={styles.benefitItem}>
                        <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
                        <Text style={styles.benefitText}>Corrigir bugs e manter segurança</Text>
                    </View>
                </View>


                <View style={styles.contactSection}>
                    <Text style={styles.contactTitle}>Precisa de um app?</Text>
                    <Text style={styles.contactDescription}>
                        Desenvolvimento de aplicativos sob medida para seu negócio.
                    </Text>

                    <TouchableOpacity style={styles.contactButton} onPress={openWhatsApp}>
                        <Ionicons name="logo-whatsapp" size={20} color="#fff" />
                        <Text style={styles.contactButtonText}>Falar no WhatsApp</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.contactButtonSecondary} onPress={openEmail}>
                        <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
                        <Text style={styles.contactButtonSecondaryText}>Enviar Email</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.contactButtonSecondary} onPress={openPhone}>
                        <Ionicons name="call-outline" size={20} color={COLORS.primary} />
                        <Text style={styles.contactButtonSecondaryText}>Ligar</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.developerSection}>
                    <Text style={styles.developerTitle}>Desenvolvido por:</Text>
                    <Text style={styles.developerName}>Daniel (Takashi)</Text>
                    <Text style={styles.thankYou}>Muito Obrigado pelo seu apoio! 🙏</Text>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: COLORS.foreground,
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 32,
        paddingBottom: 16,
    },
    section: {
        marginBottom: 32,
    },
    mainTitle: {
        fontSize: 32,
        fontWeight: "800",
        color: COLORS.foreground,
        lineHeight: 40,
    },
    descriptionSection: {
        marginBottom: 32,
    },
    description: {
        fontSize: 16,
        color: COLORS.mutedForeground,
        lineHeight: 24,
        marginBottom: 12,
    },
    qrContainer: {
        alignItems: "center",
        marginBottom: 40,
        paddingVertical: 24,
        backgroundColor: COLORS.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    qrLabel: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.foreground,
        marginBottom: 16,
    },
    qrCode: {
        width: 240,
        height: 240,
    },
    benefitsSection: {
        marginBottom: 40,
    },
    benefitsTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: COLORS.foreground,
        marginBottom: 16,
    },
    benefitItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
    },
    benefitText: {
        fontSize: 16,
        color: COLORS.mutedForeground,
        marginLeft: 12,
        flex: 1,
    },
    developerSection: {
        alignItems: "center",
        paddingVertical: 24,
        backgroundColor: COLORS.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    developerTitle: {
        fontSize: 14,
        color: COLORS.mutedForeground,
        marginBottom: 8,
    },
    developerName: {
        fontSize: 24,
        fontWeight: "700",
        color: COLORS.primary,
        marginBottom: 4,
    },
    thankYou: {
        fontSize: 16,
        color: COLORS.foreground,
        marginTop: 12,
        fontWeight: "600",
    },

    pixKeyContainer: {
        marginBottom: 32,
    },

    pixKeyLabel: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.foreground,
        marginBottom: 12,
    },

    pixKeyBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: COLORS.card,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    pixKeyText: {
        flex: 1,
        marginRight: 10,
        color: COLORS.mutedForeground,
    },

    contactSection: {
        marginBottom: 40,
        padding: 20,
        backgroundColor: COLORS.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    contactTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: COLORS.foreground,
        marginBottom: 8,
    },

    contactDescription: {
        fontSize: 14,
        color: COLORS.mutedForeground,
        marginBottom: 16,
    },

    contactButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#25D366",
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
    },

    contactButtonText: {
        color: "#fff",
        fontWeight: "600",
        marginLeft: 8,
    },

    contactButtonSecondary: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: COLORS.primary,
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
    },

    contactButtonSecondaryText: {
        color: COLORS.primary,
        fontWeight: "600",
        marginLeft: 8,
    },
});