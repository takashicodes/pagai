import Screen from "@/components/Screen";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { PagamentoRepository } from "@/database/repository/pagamento.repository";
import { PedidoRepository } from "@/database/repository/pedido.repository";
import { ProdutoRepository } from "@/database/repository/produto.repository";
import { formatarMesReferencia, mesReferenciaParaOrdem, normalizarMesReferencia } from "@/helpers/global";
import { COLORS } from "@/styles/global.colors";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface HomeData {
    totalAReceber: number;
    totalVendas: number;
    totalRecebido: number;
    produtosComEstoqueBaixo: number;
    clientesComDebitoAtrasado: number;
}

export default function HomeScreen() {
    const router = useRouter();
    const { usuario, sair } = useAuth();
    const { mode, toggleTheme } = useTheme();
    const [data, setData] = useState<HomeData>({
        totalAReceber: 0,
        totalVendas: 0,
        totalRecebido: 0,
        produtosComEstoqueBaixo: 0,
        clientesComDebitoAtrasado: 0,
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [mesesSelecionados, setMesesSelecionados] = useState<string[]>([formatarMesReferencia()]);
    const [showMesesPicker, setShowMesesPicker] = useState(false);

    const carregarDados = useCallback(async () => {
        try {
            const mesesFiltro = new Set(mesesSelecionados.map((mes) => normalizarMesReferencia(mes)));
            const pedidos = PedidoRepository.listar();
            const pagamentos = PagamentoRepository.listar();

            const totalAReceber = pedidos
                .filter((pedido) => pedido.situacao === 0 && mesesFiltro.has(normalizarMesReferencia(pedido.mes)))
                .reduce((acc, pedido) => acc + (pedido.total || 0), 0);

            const totalVendas = pedidos
                .filter((pedido) => mesesFiltro.has(normalizarMesReferencia(pedido.mes)))
                .reduce((acc, pedido) => acc + (pedido.total || 0), 0);

            const totalRecebido = pagamentos
                .filter((pagamento) => mesesFiltro.has(normalizarMesReferencia(pagamento.mes)))
                .reduce((acc, pagamento) => acc + (pagamento.total || 0), 0);

            const produtosComEstoqueBaixo = ProdutoRepository.obterComEstoqueBaixo().length;
            const pedidosAbertos = pedidos.filter((pedido) => pedido.situacao === 0);
            const mesAtualOrdem = mesReferenciaParaOrdem(formatarMesReferencia());
            const clientesAtrasados = new Set<number>();
            for (const pedido of pedidosAbertos) {
                const ordemPedido = mesReferenciaParaOrdem(pedido.mes);
                if (ordemPedido < mesAtualOrdem) {
                    clientesAtrasados.add((pedido.cliente as any).id);
                }
            }

            setData({
                totalAReceber,
                totalVendas,
                totalRecebido,
                produtosComEstoqueBaixo,
                clientesComDebitoAtrasado: clientesAtrasados.size,
            });
        } catch (err) {
            console.error("Erro ao carregar dados da home:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [mesesSelecionados]);

    useEffect(() => {
        carregarDados();
    }, [carregarDados]);

    useFocusEffect(
        useCallback(() => {
            carregarDados();
        }, [carregarDados])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        carregarDados();
    }, [carregarDados]);

    const gerarMesesDisponiveis = () => {
        const meses: string[] = [];
        const mesAtual = new Date();
        for (let i = 0; i < 12; i++) {
            const data = new Date(mesAtual.getFullYear(), mesAtual.getMonth() - i, 1);
            meses.push(normalizarMesReferencia(formatarMesReferencia(data)));
        }
        return meses;
    };

    const toggleMesSelecionado = (mes: string) => {
        setMesesSelecionados((prev) => {
            if (prev.includes(mes)) {
                if (prev.length === 1) return prev;
                return prev.filter((item) => item !== mes);
            }
            return [...prev, mes];
        });
    };

    const handleLogout = async () => {
        await sair();
        router.replace("/auth");
    };

    const formatarMoeda = (valor: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(valor);
    };

    return (
        <>
            <StatusBar barStyle={mode === "dark" ? "light-content" : "dark-content"} backgroundColor={COLORS.background} />
            <Stack.Screen options={{ headerShown: false }} />
            <Screen style={[styles.container, { backgroundColor: COLORS.background }]}>
                <View style={styles.header}>
                    <View style={styles.headerContent}>
                        <View>
                            <Text style={[styles.headerGreeting, { color: COLORS.mutedForeground }]}>
                                Olá, {usuario?.nome}
                            </Text>
                            <Text style={[styles.headerTitle, { color: COLORS.foreground }]}>
                                Resumo do seu negócio
                            </Text>
                        </View>
                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                style={styles.logoutButton}
                                onPress={toggleTheme}
                            >
                                <Ionicons
                                    name={mode === "dark" ? "sunny-outline" : "moon-outline"}
                                    size={20}
                                    color={COLORS.foreground}
                                />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.logoutButton}
                                onPress={handleLogout}
                            >
                                <Ionicons name="log-out-outline" size={24} color={COLORS.destructive} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <ScrollView
                    style={styles.scrollView}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                >
                    {loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                        </View>
                    ) : (
                        <>
                            <View style={styles.statsContainer}>
                                <TouchableOpacity
                                    style={[styles.monthPickerButton, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                    onPress={() => setShowMesesPicker(true)}
                                >
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.monthPickerLabel, { color: COLORS.mutedForeground }]}>
                                            Referência
                                        </Text>
                                        <Text style={[styles.monthPickerValue, { color: COLORS.foreground }]}>
                                            {mesesSelecionados.length === 1
                                                ? mesesSelecionados[0]
                                                : `${mesesSelecionados.length} meses selecionados`}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-down" size={20} color={COLORS.mutedForeground} />
                                </TouchableOpacity>

                                <View style={styles.statsGrid}>
                                    <TouchableOpacity
                                        style={[styles.statCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                        onPress={() => router.navigate("/(tabs)/pagamento")}
                                    >
                                        <View style={[styles.statIcon, { backgroundColor: COLORS.primarySoft }]}>
                                            <MaterialCommunityIcons
                                                name="cash-multiple"
                                                size={28}
                                                color={COLORS.primary}
                                            />
                                        </View>
                                        <View style={styles.statContent}>
                                            <Text style={[styles.statLabel, { color: COLORS.mutedForeground }]}>
                                                A RECEBER
                                            </Text>
                                            <Text style={[styles.statValue, { color: COLORS.primary }]}>
                                                {formatarMoeda(data.totalAReceber)}
                                            </Text>
                                            <Text style={[styles.statHint, { color: COLORS.mutedForeground }]}>
                                                Em aberto no mês
                                            </Text>
                                        </View>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.statCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                        onPress={() => router.navigate("/(tabs)/pdv")}
                                    >
                                        <View style={[styles.statIcon, { backgroundColor: COLORS.accentSoft }]}>
                                            <MaterialCommunityIcons
                                                name="chart-line"
                                                size={28}
                                                color={COLORS.accent}
                                            />
                                        </View>
                                        <View style={styles.statContent}>
                                            <Text style={[styles.statLabel, { color: COLORS.mutedForeground }]}>
                                                VENDAS
                                            </Text>
                                            <Text style={[styles.statValue, { color: COLORS.accent }]}>
                                                {formatarMoeda(data.totalVendas)}
                                            </Text>
                                            <Text style={[styles.statHint, { color: COLORS.mutedForeground }]}>
                                                Pedidos do mês
                                            </Text>
                                        </View>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.statCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                        onPress={() => router.navigate("/(tabs)/pagamento")}
                                    >
                                        <View style={[styles.statIcon, { backgroundColor: `${COLORS.success}15` }]}>
                                            <MaterialCommunityIcons
                                                name="check-circle"
                                                size={28}
                                                color={COLORS.success}
                                            />
                                        </View>
                                        <View style={styles.statContent}>
                                            <Text style={[styles.statLabel, { color: COLORS.mutedForeground }]}>
                                                RECEBIDO
                                            </Text>
                                            <Text style={[styles.statValue, { color: COLORS.success }]}>
                                                {formatarMoeda(data.totalRecebido)}
                                            </Text>
                                            <Text style={[styles.statHint, { color: COLORS.mutedForeground }]}>
                                                Pagamentos do mês
                                            </Text>
                                        </View>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.statCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                        onPress={() => router.navigate("/(tabs)/produto")}
                                    >
                                        <View style={[styles.statIcon, { backgroundColor: `${COLORS.warning}15` }]}>
                                            <MaterialCommunityIcons
                                                name="package-variant"
                                                size={28}
                                                color={COLORS.warning}
                                            />
                                        </View>
                                        <View style={styles.statContent}>
                                            <Text style={[styles.statLabel, { color: COLORS.mutedForeground }]}>
                                                ESTOQUE
                                            </Text>
                                            <Text style={[styles.statValue, { color: COLORS.warning }]}>
                                                {data.produtosComEstoqueBaixo}
                                            </Text>
                                            <Text style={[styles.statHint, { color: COLORS.mutedForeground }]}>
                                                Itens em atenção
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.attentionSection}>
                                <Text style={[styles.sectionTitle, { color: COLORS.foreground }]}>
                                    Pontos de atenção
                                </Text>
                                <Text style={[styles.sectionSubtitle, { color: COLORS.mutedForeground }]}>
                                    O que acompanhar hoje
                                </Text>

                                <TouchableOpacity
                                    style={[styles.attentionCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                    onPress={() => router.navigate("/(tabs)/cliente")}
                                >
                                    <View style={styles.attentionContent}>
                                        <View style={styles.attentionIcon}>
                                            <Ionicons name="people-outline" size={24} color={COLORS.primary} />
                                        </View>
                                        <View style={styles.attentionText}>
                                            <Text style={[styles.attentionLabel, { color: COLORS.foreground }]}>
                                                Clientes com débito em atraso
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={[styles.attentionNumber, { color: COLORS.primary }]}>
                                        {data.clientesComDebitoAtrasado}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.attentionCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                    onPress={() => router.navigate("/(tabs)/produto")}
                                >
                                    <View style={styles.attentionContent}>
                                        <View style={styles.attentionIcon}>
                                            <Ionicons name="warning-outline" size={24} color={COLORS.warning} />
                                        </View>
                                        <View style={styles.attentionText}>
                                            <Text style={[styles.attentionLabel, { color: COLORS.foreground }]}>
                                                Produtos com estoque baixo
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={[styles.attentionNumber, { color: COLORS.warning }]}>
                                        {data.produtosComEstoqueBaixo}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </>
                    )}
                </ScrollView>

                <Modal
                    visible={showMesesPicker}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowMesesPicker(false)}
                >
                    <View style={styles.pickerOverlay}>
                        <View style={[styles.pickerContainer, { backgroundColor: COLORS.background, borderColor: COLORS.cardBorder }]}>
                            <View style={styles.pickerHeader}>
                                <Text style={[styles.pickerTitle, { color: COLORS.foreground }]}>Selecionar meses</Text>
                                <TouchableOpacity onPress={() => setShowMesesPicker(false)}>
                                    <Ionicons name="close" size={24} color={COLORS.foreground} />
                                </TouchableOpacity>
                            </View>

                            <ScrollView contentContainerStyle={styles.monthFilterContainer}>
                                {gerarMesesDisponiveis().map((mes) => {
                                    const active = mesesSelecionados.includes(mes);
                                    return (
                                        <TouchableOpacity
                                            key={mes}
                                            style={[
                                                styles.monthChip,
                                                {
                                                    backgroundColor: active ? COLORS.primarySoft : COLORS.card,
                                                    borderColor: active ? COLORS.primary : COLORS.cardBorder,
                                                },
                                            ]}
                                            onPress={() => toggleMesSelecionado(mes)}
                                        >
                                            <Text style={{ color: active ? COLORS.primary : COLORS.foreground, fontWeight: "600" }}>
                                                {mes}
                                            </Text>
                                            {active && <Ionicons name="checkmark" size={16} color={COLORS.primary} />}
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </View>
                    </View>
                </Modal>
            </Screen>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    headerContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    headerGreeting: {
        fontSize: 14,
        fontWeight: "500",
        marginBottom: 4,
    },

    headerTitle: {
        fontSize: 24,
        fontWeight: "700",
    },

    logoutButton: {
        padding: 8,
    },
    headerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    themeButton: {
        width: 36,
        height: 36,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },

    scrollView: {
        flex: 1,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        minHeight: 400,
    },

    statsContainer: {
        paddingVertical: 20,
        paddingBottom: 12,
    },
    monthFilterContainer: {
        gap: 10,
        paddingBottom: 8,
    },
    monthChip: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    monthPickerButton: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 12,
    },
    monthPickerLabel: {
        fontSize: 12,
        marginBottom: 2,
    },
    monthPickerValue: {
        fontSize: 14,
        fontWeight: "600",
    },
    statsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        gap: 12,
    },

    statCard: {
        width: "48%",
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
    },

    statIcon: {
        width: 56,
        height: 56,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
    },

    statContent: {
        marginTop: 10,
    },

    statLabel: {
        fontSize: 12,
        fontWeight: "600",
        marginBottom: 4,
    },

    statValue: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 2,
    },

    statHint: {
        fontSize: 12,
    },

    attentionSection: {
        paddingBottom: 40,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 4,
    },

    sectionSubtitle: {
        fontSize: 13,
        marginBottom: 16,
    },

    attentionCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 12,
    },

    attentionContent: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        gap: 12,
    },

    attentionIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: `${COLORS.primary}10`,
    },

    attentionText: {
        flex: 1,
    },

    attentionLabel: {
        fontSize: 14,
        fontWeight: "600",
    },

    attentionNumber: {
        fontSize: 16,
        fontWeight: "700",
    },
    pickerOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    pickerContainer: {
        maxHeight: "70%",
        borderRadius: 16,
        borderWidth: 1,
        padding: 16,
    },
    pickerHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    pickerTitle: {
        fontSize: 17,
        fontWeight: "700",
    },
});
