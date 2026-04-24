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
                <View style={[styles.heroCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                    <View style={styles.heroTitleRow}>
                        <Ionicons name="heart" size={22} color={COLORS.primary} />
                        <Text style={styles.heroTitle}>Apoie o Pag.ai</Text>
                    </View>
                    <Text style={styles.heroSubtitle}>
                        Sua contribuição ajuda a manter o app ativo e evoluindo com melhorias constantes.
                    </Text>
                </View>

                <View style={[styles.pixCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                    <Text style={styles.sectionTitle}>Escaneie para doar</Text>
                    <Image
                        source={require("../assets/images/qrCode.png")}
                        style={styles.qrCode}
                        resizeMode="contain"
                    />
                    <View style={[styles.pixKeyBox, { borderColor: COLORS.border }]}>
                        <Text style={styles.pixKeyText} numberOfLines={1}>
                            {PIX_KEY}
                        </Text>

                        <TouchableOpacity onPress={copyPixKey} style={styles.copyButton}>
                            <Ionicons name="copy-outline" size={20} color={COLORS.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.benefitsSection}>
                    <Text style={styles.sectionTitle}>Seu apoio ajuda a:</Text>
                    <View style={styles.benefitItem}>
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                        <Text style={styles.benefitText}>Manter o projeto online e estável</Text>
                    </View>
                    <View style={styles.benefitItem}>
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                        <Text style={styles.benefitText}>Entregar novas funcionalidades</Text>
                    </View>
                    <View style={styles.benefitItem}>
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                        <Text style={styles.benefitText}>Aprimorar usabilidade, segurança e correções</Text>
                    </View>
                </View>

                <View style={[styles.contactSection, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                    <Text style={styles.sectionTitle}>Fale com o desenvolvedor</Text>
                    <Text style={styles.contactDescription}>
                        Também desenvolvemos aplicativos sob medida para o seu negócio.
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

                <View style={[styles.footerCard, { backgroundColor: COLORS.card, borderColor: COLORS.primary }]}>
                    <Text style={styles.developerTitle}>Desenvolvido por</Text>
                    <Text style={styles.developerName}>Daniel (Takashi)</Text>
                    <Text style={styles.thankYou}>Muito obrigado pelo apoio</Text>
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
        paddingTop: 20,
        paddingBottom: 16,
    },
    heroCard: {
        borderWidth: 1,
        borderRadius: 14,
        padding: 16,
        marginBottom: 16,
    },
    heroTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 8,
    },
    heroTitle: {
        fontSize: 22,
        fontWeight: "800",
        color: COLORS.foreground,
    },
    heroSubtitle: {
        fontSize: 15,
        lineHeight: 22,
        color: COLORS.mutedForeground,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.foreground,
        marginBottom: 12,
    },
    pixCard: {
        alignItems: "center",
        paddingVertical: 18,
        borderRadius: 14,
        borderWidth: 1,
        marginBottom: 16,
    },
    qrCode: {
        width: 220,
        height: 220,
    },
    benefitsSection: {
        marginBottom: 16,
    },
    benefitItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
    },
    benefitText: {
        fontSize: 15,
        color: COLORS.mutedForeground,
        marginLeft: 10,
        flex: 1,
    },
    footerCard: {
        alignItems: "center",
        paddingVertical: 18,
        borderRadius: 14,
        borderWidth: 1,
    },
    developerTitle: {
        fontSize: 14,
        color: COLORS.mutedForeground,
        marginBottom: 4,
    },
    developerName: {
        fontSize: 22,
        fontWeight: "700",
        color: COLORS.primary,
    },
    thankYou: {
        fontSize: 14,
        color: COLORS.foreground,
        marginTop: 8,
        fontWeight: "500",
    },
    pixKeyBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: COLORS.background,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        marginTop: 12,
        width: "92%",
    },
    pixKeyText: {
        flex: 1,
        marginRight: 10,
        color: COLORS.mutedForeground,
        fontSize: 13,
    },
    copyButton: {
        padding: 4,
    },
    contactSection: {
        marginBottom: 16,
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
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
        marginBottom: 8,
    },

    contactButtonSecondaryText: {
        color: COLORS.primary,
        fontWeight: "600",
        marginLeft: 8,
    },
});