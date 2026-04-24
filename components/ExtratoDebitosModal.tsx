import { useStatus } from "@/contexts/StatusContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Cliente } from "@/database/types/cliente";
import {
    celularParaWaMe,
    listarMesesUnicosCliente,
    mesReferenciaFormatadoLongo,
    montarHtmlExtratoDebitos,
    obterPedidosAbertosClienteNoMesCompletos,
} from "@/helpers/extratoDebitosPdf";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Linking,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ExtratoDebitosModalProps {
    visible: boolean;
    cliente: Cliente | null;
    onClose: () => void;
}

export default function ExtratoDebitosModal({ visible, cliente, onClose }: ExtratoDebitosModalProps) {
    const { mode } = useTheme();
    const status = useStatus();
    const styles = useMemo(() => createStyles(), []);

    const [meses, setMeses] = useState<string[]>([]);
    const [mesSelecionado, setMesSelecionado] = useState("");
    const [gerando, setGerando] = useState(false);
    const [pdfUri, setPdfUri] = useState<string | null>(null);

    const waDigits = useMemo(() => (cliente ? celularParaWaMe(cliente.celular) : null), [cliente]);

    const carregarMeses = useCallback(() => {
        if (!cliente) {
            setMeses([]);
            setMesSelecionado("");
            return;
        }
        const lista = listarMesesUnicosCliente(cliente.id);
        setMeses(lista);
        setMesSelecionado((prev) => (lista.includes(prev) ? prev : lista[0] || ""));
    }, [cliente]);

    useEffect(() => {
        if (!visible || !cliente) {
            setPdfUri(null);
            setGerando(false);
            return;
        }
        carregarMeses();
        setPdfUri(null);
    }, [visible, cliente?.id, carregarMeses]);

    useEffect(() => {
        setPdfUri(null);
    }, [mesSelecionado]);

    const handleGerarPdf = async () => {
        if (!cliente || !mesSelecionado) {
            status.error("Selecione o mês de referência");
            return;
        }
        if (Platform.OS === "web") {
            status.error("Geração de PDF no navegador não está disponível. Use o app no celular.");
            return;
        }
        setGerando(true);
        try {
            const pedidos = obterPedidosAbertosClienteNoMesCompletos(cliente.id, mesSelecionado);
            const html = montarHtmlExtratoDebitos({
                nomeCliente: cliente.nome,
                emailCliente: cliente.email,
                celularCliente: cliente.celular,
                mesReferencia: mesSelecionado,
                pedidos,
                emitidoEm: new Date(),
            });
            const { uri } = await Print.printToFileAsync({
                html,
                base64: false,
            });
            setPdfUri(uri);
            status.success("PDF gerado com sucesso");
        } catch (e) {
            console.error(e);
            status.error("Não foi possível gerar o PDF");
        } finally {
            setGerando(false);
        }
    };

    const handleCompartilhar = async () => {
        if (!pdfUri) return;
        try {
            const disponivel = await Sharing.isAvailableAsync();
            if (!disponivel) {
                status.error("Compartilhamento não disponível neste dispositivo");
                return;
            }
            await Sharing.shareAsync(pdfUri, {
                mimeType: "application/pdf",
                dialogTitle: "Extrato de débitos",
                UTI: "com.adobe.pdf",
            });
        } catch (e) {
            console.error(e);
            status.error("Não foi possível compartilhar o arquivo");
        }
    };

    const handleWhatsApp = async () => {
        if (!cliente || !waDigits || !mesSelecionado) return;
        const mesLeg = mesReferenciaFormatadoLongo(mesSelecionado);
        const msg = `Olá, ${cliente.nome}! Segue o extrato de débitos referente a ${mesLeg} em PDF (enviado pelo Pagai). Se já recebeu o arquivo, pode ignorar esta mensagem.`;
        const url = `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`;
        const can = await Linking.canOpenURL(url);
        if (!can) {
            status.error("Não foi possível abrir o WhatsApp");
            return;
        }
        await Linking.openURL(url);
    };

    const handleFechar = () => {
        setPdfUri(null);
        onClose();
    };

    if (!visible) return null;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={handleFechar}>
            <SafeAreaView style={[styles.modalContainer, { backgroundColor: COLORS.background }]} edges={["top", "left", "right"]}>
                <View style={[styles.modalTop, { borderBottomColor: COLORS.border }]}>
                    <View style={styles.modalTitleBlock}>
                        <Text style={[styles.modalTitle, { color: COLORS.foreground }]}>Extrato em PDF</Text>
                        <Text style={[styles.modalSubtitle, { color: COLORS.mutedForeground }]}>
                            Débitos em aberto por mês — envie ao cliente por WhatsApp ou compartilhe o arquivo.
                        </Text>
                    </View>
                    <TouchableOpacity style={[styles.closeButton, { borderColor: COLORS.cardBorder }]} onPress={handleFechar}>
                        <Ionicons name="close" size={20} color={COLORS.foreground} />
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    {cliente && (
                        <>
                            <View style={[styles.clienteResumo, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                <Text style={[styles.clienteNome, { color: COLORS.foreground }]}>{cliente.nome}</Text>
                                {cliente.celular ? (
                                    <Text style={[styles.clienteMeta, { color: COLORS.mutedForeground }]}>{cliente.celular}</Text>
                                ) : (
                                    <Text style={[styles.clienteMeta, { color: COLORS.warning }]}>
                                        Sem celular cadastrado — use “Compartilhar PDF”.
                                    </Text>
                                )}
                            </View>

                            <Text style={[styles.sectionLabel, { color: COLORS.foreground }]}>Mês de referência</Text>
                            {meses.length === 0 ? (
                                <View style={[styles.emptyMeses, { borderColor: COLORS.cardBorder }]}>
                                    <Ionicons name="calendar-outline" size={32} color={COLORS.mutedForeground} />
                                    <Text style={[styles.emptyMesesText, { color: COLORS.mutedForeground }]}>
                                        Não há pedidos cadastrados para este cliente. Nada a extrair.
                                    </Text>
                                </View>
                            ) : (
                                <FlatList
                                    horizontal
                                    data={meses}
                                    keyExtractor={(item) => item}
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.mesChipList}
                                    renderItem={({ item }) => {
                                        const ativo = mesSelecionado === item;
                                        return (
                                            <TouchableOpacity
                                                style={[
                                                    styles.mesChip,
                                                    {
                                                        backgroundColor: ativo ? COLORS.primarySoft : COLORS.card,
                                                        borderColor: ativo ? COLORS.primary : COLORS.cardBorder,
                                                    },
                                                ]}
                                                onPress={() => setMesSelecionado(item)}
                                            >
                                                <Text style={{ color: ativo ? COLORS.primary : COLORS.foreground, fontWeight: "700", fontSize: 13 }}>
                                                    {mesReferenciaFormatadoLongo(item)}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    }}
                                />
                            )}

                            <TouchableOpacity
                                style={[
                                    styles.primaryButton,
                                    {
                                        backgroundColor:
                                            !mesSelecionado || meses.length === 0 || gerando ? COLORS.primaryDark : COLORS.primary,
                                    },
                                ]}
                                onPress={handleGerarPdf}
                                disabled={!mesSelecionado || meses.length === 0 || gerando}
                            >
                                {gerando ? (
                                    <ActivityIndicator color={COLORS.white} />
                                ) : (
                                    <>
                                        <Ionicons name="document-text-outline" size={22} color={COLORS.white} />
                                        <Text style={styles.primaryButtonText}>Gerar PDF</Text>
                                    </>
                                )}
                            </TouchableOpacity>

                            {pdfUri && (
                                <View style={[styles.acoesPdf, { borderColor: COLORS.cardBorder, backgroundColor: COLORS.card }]}>
                                    <Text style={[styles.acoesTitulo, { color: COLORS.foreground }]}>PDF pronto</Text>
                                    <Text style={[styles.acoesHint, { color: COLORS.mutedForeground }]}>
                                        Use “Compartilhar” e escolha WhatsApp para anexar o arquivo, ou outro app.
                                    </Text>
                                    <TouchableOpacity
                                        style={[styles.secondaryButton, { backgroundColor: COLORS.primary }]}
                                        onPress={handleCompartilhar}
                                    >
                                        <Ionicons name="share-outline" size={20} color={COLORS.white} />
                                        <Text style={styles.secondaryButtonText}>Compartilhar PDF</Text>
                                    </TouchableOpacity>
                                    {waDigits ? (
                                        <>
                                            <TouchableOpacity
                                                style={[
                                                    styles.secondaryButton,
                                                    { backgroundColor: mode === "dark" ? "#1f4d2e" : "#dcfce7", marginTop: 10 },
                                                ]}
                                                onPress={handleWhatsApp}
                                            >
                                                <Ionicons name="logo-whatsapp" size={22} color="#16a34a" />
                                                <Text style={[styles.secondaryButtonText, { color: "#15803d" }]}>Abrir WhatsApp do cliente</Text>
                                            </TouchableOpacity>
                                            <Text style={[styles.waHint, { color: COLORS.mutedForeground }]}>
                                                Abre o chat com o número cadastrado. Em seguida, anexe o PDF pelo ícone de clipe → Documento.
                                            </Text>
                                        </>
                                    ) : null}
                                </View>
                            )}
                        </>
                    )}
                </ScrollView>
            </SafeAreaView>
        </Modal>
    );
}

const createStyles = () =>
    StyleSheet.create({
        modalContainer: {
            flex: 1,
        },
        modalTop: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 12,
            paddingVertical: 14,
            borderBottomWidth: 1,
        },
        modalTitleBlock: {
            flex: 1,
            paddingRight: 12,
        },
        modalTitle: {
            fontSize: 18,
            fontWeight: "700",
        },
        modalSubtitle: {
            fontSize: 12,
            marginTop: 4,
            lineHeight: 17,
        },
        closeButton: {
            width: 34,
            height: 34,
            borderRadius: 10,
            borderWidth: 1,
            alignItems: "center",
            justifyContent: "center",
        },
        scroll: {
            flex: 1,
        },
        scrollContent: {
            paddingHorizontal: 12,
            paddingTop: 16,
            paddingBottom: 32,
        },
        clienteResumo: {
            borderRadius: 12,
            borderWidth: 1,
            padding: 14,
            marginBottom: 20,
        },
        clienteNome: {
            fontSize: 16,
            fontWeight: "700",
        },
        clienteMeta: {
            fontSize: 13,
            marginTop: 4,
        },
        sectionLabel: {
            fontSize: 13,
            fontWeight: "700",
            marginBottom: 10,
        },
        mesChipList: {
            gap: 8,
            paddingBottom: 16,
        },
        mesChip: {
            borderWidth: 1,
            borderRadius: 999,
            paddingHorizontal: 14,
            paddingVertical: 10,
        },
        emptyMeses: {
            borderWidth: 1,
            borderStyle: "dashed",
            borderRadius: 12,
            padding: 20,
            alignItems: "center",
            marginBottom: 16,
        },
        emptyMesesText: {
            textAlign: "center",
            marginTop: 8,
            fontSize: 13,
            lineHeight: 18,
        },
        primaryButton: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            height: 52,
            borderRadius: 12,
            gap: 10,
            marginBottom: 8,
        },
        primaryButtonText: {
            color: COLORS.white,
            fontSize: 16,
            fontWeight: "700",
        },
        acoesPdf: {
            marginTop: 20,
            borderRadius: 12,
            borderWidth: 1,
            padding: 16,
        },
        acoesTitulo: {
            fontSize: 15,
            fontWeight: "700",
            marginBottom: 6,
        },
        acoesHint: {
            fontSize: 12,
            lineHeight: 17,
            marginBottom: 14,
        },
        secondaryButton: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            height: 48,
            borderRadius: 12,
            gap: 8,
        },
        secondaryButtonText: {
            color: COLORS.white,
            fontSize: 15,
            fontWeight: "700",
        },
        waHint: {
            fontSize: 11,
            lineHeight: 16,
            marginTop: 10,
        },
    });
