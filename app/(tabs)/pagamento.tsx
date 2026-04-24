import PagamentoModal from "@/components/PagamentoModal";
import Screen from "@/components/Screen";
import { useTheme } from "@/contexts/ThemeContext";
import { usePagamento } from "@/hooks/usePagamento";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Stack } from "expo-router";
import { useCallback } from "react";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PagamentoScreen() {
    const { mode } = useTheme();
    const styles = createStyles();
    const {
        // dados
        clientes,
        clienteSelecionado,
        mesReferencia,
        pagamentos,
        pagamentosRealizados,
        pedidosNaoPagos,

        // estados de UI
        loading,
        refreshing,
        showClienteModal,
        showMesModal,
        clienteSearch,
        valorPagamento,
        desconto,
        showPagamentosModal,
        pagamentoMesFiltro,
        pagamentoClienteFiltro,
        mesesPagamentos,

        // setters
        setClienteSearch,
        setValorPagamento,
        setDesconto,
        setRefreshing,
        setShowPagamentosModal,
        setPagamentoMesFiltro,
        setPagamentoClienteFiltro,

        // ações
        carregarClientes,
        carregarPagamentos,
        handleExcluirPagamento,
        handleSelectCliente,
        handleSelectMes,
        handleConfirmarPagamento,
        limparFormulario,
        setShowClienteModal,
        setShowMesModal,

        // utilitários
        formatarMoeda,
        formatarData,
        gerarMesesDisponiveis,
        calcularTotalPedidosNaoPagos,
    } = usePagamento();

    useFocusEffect(
        useCallback(() => {
            carregarClientes();
        }, [carregarClientes])
    );

    const renderPagamentoItem = ({ item }: { item: any }) => (
        <View style={[styles.pagamentoCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
            <View style={styles.pagamentoHeader}>
                <Text style={[styles.pagamentoMes, { color: COLORS.foreground }]}>
                    {item.mes}
                </Text>
                <Text style={[styles.pagamentoData, { color: COLORS.mutedForeground }]}>
                    {formatarData(item.criado_em)}
                </Text>
            </View>

            <View style={styles.pagamentoDetails}>
                <View style={styles.detailItem}>
                    <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                        Valor
                    </Text>
                    <Text style={[styles.detailValue, { color: COLORS.foreground }]}>
                        {formatarMoeda(item.subtotal)}
                    </Text>
                </View>

                {item.desconto > 0 && (
                    <View style={styles.detailItem}>
                        <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                            Desconto
                        </Text>
                        <Text style={[styles.detailValue, { color: COLORS.destructive }]}>
                            {formatarMoeda(item.desconto)}
                        </Text>
                    </View>
                )}

                <View style={styles.detailItem}>
                    <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                        Total
                    </Text>
                    <Text style={[styles.detailValue, { color: COLORS.success }]}>
                        {formatarMoeda(item.total)}
                    </Text>
                </View>
            </View>
        </View>
    );
    const temPedidosParaReceber = !!clienteSelecionado && !!mesReferencia && pedidosNaoPagos.length > 0;

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: COLORS.background }]}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <>
            <StatusBar barStyle={mode === "dark" ? "light-content" : "dark-content"} backgroundColor={COLORS.background} />
            <Stack.Screen options={{ headerShown: false }} />
            <Screen style={[styles.container, { backgroundColor: COLORS.background }]}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerTopRow}>
                        <View style={styles.headerTitleBlock}>
                            <Text style={[styles.headerTitle, { color: COLORS.foreground }]}>
                                Recebimentos
                            </Text>
                            <Text style={[styles.headerSubtitle, { color: COLORS.mutedForeground }]}>
                                Baixe pagamentos com referência de mês e acompanhe o caixa.
                            </Text>
                        </View>
                        {clienteSelecionado && (
                            <TouchableOpacity
                                onPress={limparFormulario}
                                accessibilityLabel="Limpar formulário"
                            >
                                <Ionicons name="close-circle-outline" size={32} color={COLORS.destructive} />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            onPress={() => {
                                carregarPagamentos();
                                setShowPagamentosModal(true);
                            }}
                            accessibilityLabel="Ver histórico de pagamentos"
                        >
                            <Ionicons name="list" size={32} color={COLORS.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => {
                                setRefreshing(true);
                                carregarClientes();
                            }}
                        />
                    }
                >
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: COLORS.foreground }]}>
                            Registrar pagamento
                        </Text>

                        <TouchableOpacity
                            style={[
                                styles.selectorButton,
                                { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder },
                            ]}
                            onPress={() => setShowClienteModal(true)}
                        >
                            <View style={styles.selectorContent}>
                                <Ionicons
                                    name="person"
                                    size={24}
                                    color={
                                        clienteSelecionado
                                            ? COLORS.primary
                                            : COLORS.mutedForeground
                                    }
                                />
                                <View style={styles.selectorText}>
                                    <Text
                                        style={[
                                            styles.selectorLabel,
                                            { color: COLORS.mutedForeground },
                                        ]}
                                    >
                                        Cliente
                                    </Text>
                                    <Text
                                        style={[
                                            styles.selectorValue,
                                            { color: COLORS.foreground },
                                        ]}
                                    >
                                        {clienteSelecionado?.nome ||
                                            "Selecionar cliente"}
                                    </Text>
                                </View>
                            </View>
                            <Ionicons
                                name="chevron-down"
                                size={24}
                                color={COLORS.mutedForeground}
                            />
                        </TouchableOpacity>

                        {/* Mês Selector */}
                        {clienteSelecionado && (
                            <TouchableOpacity
                                style={[
                                    styles.selectorButton,
                                    {
                                        backgroundColor: COLORS.card,
                                        borderColor: COLORS.cardBorder,
                                    },
                                ]}
                                onPress={() => setShowMesModal(true)}
                            >
                                <View style={styles.selectorContent}>
                                    <Ionicons
                                        name="calendar"
                                        size={24}
                                        color={
                                            mesReferencia
                                                ? COLORS.primary
                                                : COLORS.mutedForeground
                                        }
                                    />
                                    <View style={styles.selectorText}>
                                        <Text
                                            style={[
                                                styles.selectorLabel,
                                                {
                                                    color: COLORS.mutedForeground,
                                                },
                                            ]}
                                        >
                                            Mês de Referência
                                        </Text>
                                        <Text
                                            style={[
                                                styles.selectorValue,
                                                { color: COLORS.foreground },
                                            ]}
                                        >
                                            {mesReferencia || "Selecionar mês"}
                                        </Text>
                                    </View>
                                </View>
                                <Ionicons
                                    name="chevron-down"
                                    size={24}
                                    color={COLORS.mutedForeground}
                                />
                            </TouchableOpacity>
                        )}

                        {clienteSelecionado && (
                            <View
                                style={[
                                    styles.debtCard,
                                    {
                                        backgroundColor: COLORS.primarySoft,
                                        borderColor: COLORS.primary,
                                    },
                                ]}
                            >
                                <View style={styles.debtContent}>
                                    <Text
                                        style={[
                                            styles.debtLabel,
                                            { color: COLORS.primary },
                                        ]}
                                    >
                                        Débito atual
                                    </Text>
                                    <Text
                                        style={[
                                            styles.debtValue,
                                            { color: COLORS.primary },
                                        ]}
                                    >
                                        {formatarMoeda(
                                            clienteSelecionado.debito || 0
                                        )}
                                    </Text>
                                </View>
                                {(clienteSelecionado.debito || 0) > 0 && (
                                    <View style={styles.debtIcon}>
                                        <Ionicons
                                            name="warning"
                                            size={24}
                                            color={COLORS.warning}
                                        />
                                    </View>
                                )}
                            </View>
                        )}

                        {/* Pedidos a Receber */}
                        {mesReferencia && pedidosNaoPagos.length > 0 && (
                            <View
                                style={[
                                    styles.pedidosCard,
                                    {
                                        backgroundColor: COLORS.card,
                                        borderColor: COLORS.cardBorder,
                                    },
                                ]}
                            >
                                <View style={styles.pedidosHeader}>
                                    <View>
                                        <Text
                                            style={[
                                                styles.pedidosTitle,
                                                {
                                                    color: COLORS.foreground,
                                                },
                                            ]}
                                        >
                                            Pedidos a receber
                                        </Text>
                                        <Text
                                            style={[
                                                styles.pedidosSubtitle,
                                                {
                                                    color: COLORS.mutedForeground,
                                                },
                                            ]}
                                        >
                                            {pedidosNaoPagos.length} pedido(s)
                                        </Text>
                                    </View>
                                    <Text
                                        style={[
                                            styles.pedidosValor,
                                            {
                                                color: COLORS.warning,
                                            },
                                        ]}
                                    >
                                        {formatarMoeda(
                                            calcularTotalPedidosNaoPagos()
                                        )}
                                    </Text>
                                </View>
                            </View>
                        )}
                        {mesReferencia && pedidosNaoPagos.length === 0 && (
                            <View
                                style={[
                                    styles.pedidosCard,
                                    {
                                        backgroundColor: COLORS.card,
                                        borderColor: COLORS.cardBorder,
                                    },
                                ]}
                            >
                                <Text style={[styles.pedidosTitle, { color: COLORS.foreground }]}>
                                    Nenhum pedido pendente
                                </Text>
                                <Text style={[styles.pedidosSubtitle, { color: COLORS.mutedForeground, marginTop: 6 }]}>
                                    Não é possível registrar pagamento sem valores em aberto neste mês.
                                </Text>
                            </View>
                        )}

                        <View style={styles.formGroup}>
                            <Text
                                style={[
                                    styles.label,
                                    { color: COLORS.foreground },
                                ]}
                            >
                                Valor pago
                            </Text>
                            <View
                                style={[
                                    styles.inputWrapper,
                                    {
                                        backgroundColor: COLORS.card,
                                        borderColor: COLORS.cardBorder,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.currencyPrefix,
                                        { color: COLORS.mutedForeground },
                                    ]}
                                >
                                    R$
                                </Text>
                                <TextInput
                                    placeholder="0,00"
                                    value={valorPagamento}
                                    onChangeText={setValorPagamento}
                                    style={[
                                        styles.input,
                                        { color: COLORS.foreground },
                                    ]}
                                    keyboardType="decimal-pad"
                                    editable={
                                        temPedidosParaReceber
                                    }
                                />
                            </View>
                        </View>

                        {/* Discount */}
                        <View style={styles.formGroup}>
                            <Text
                                style={[
                                    styles.label,
                                    { color: COLORS.foreground },
                                ]}
                            >
                                Desconto (opcional)
                            </Text>
                            <View
                                style={[
                                    styles.inputWrapper,
                                    {
                                        backgroundColor: COLORS.card,
                                        borderColor: COLORS.cardBorder,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.currencyPrefix,
                                        { color: COLORS.mutedForeground },
                                    ]}
                                >
                                    R$
                                </Text>
                                <TextInput
                                    placeholder="0,00"
                                    value={desconto}
                                    onChangeText={setDesconto}
                                    style={[
                                        styles.input,
                                        { color: COLORS.foreground },
                                    ]}
                                    keyboardType="decimal-pad"
                                    editable={
                                        temPedidosParaReceber
                                    }
                                />
                            </View>
                        </View>

                        {/* Confirm Button */}
                        <TouchableOpacity
                            style={[
                                styles.confirmButton,
                                {
                                    backgroundColor:
                                        !clienteSelecionado ||
                                            !mesReferencia ||
                                            !temPedidosParaReceber ||
                                            !valorPagamento
                                            ? COLORS.primaryDark
                                            : COLORS.primary,
                                },
                            ]}
                            onPress={handleConfirmarPagamento}
                            disabled={
                                !clienteSelecionado ||
                                !mesReferencia ||
                                !temPedidosParaReceber ||
                                !valorPagamento
                            }
                        >
                            <Ionicons
                                name="checkmark-circle"
                                size={20}
                                color={COLORS.white}
                            />
                            <Text
                                style={[
                                    styles.confirmButtonText,
                                    { color: COLORS.white },
                                ]}
                            >
                                Confirmar recebimento
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Payment History */}
                    {clienteSelecionado && pagamentos.length > 0 && (
                        <View style={styles.section}>
                            <Text
                                style={[
                                    styles.sectionTitle,
                                    { color: COLORS.foreground },
                                ]}
                            >
                                Últimos pagamentos
                            </Text>
                            <Text
                                style={[
                                    styles.sectionSubtitle,
                                    { color: COLORS.mutedForeground },
                                ]}
                            >
                                Histórico rápido
                            </Text>

                            <FlatList
                                data={pagamentos.slice(0, 5)}
                                renderItem={renderPagamentoItem}
                                keyExtractor={(item) => item.id.toString()}
                                scrollEnabled={false}
                            />
                        </View>
                    )}

                    {!clienteSelecionado && (
                        <View style={styles.emptyState}>
                            <Ionicons
                                name="card-outline"
                                size={48}
                                color={COLORS.mutedForeground}
                            />
                            <Text
                                style={[
                                    styles.emptyStateText,
                                    { color: COLORS.foreground },
                                ]}
                            >
                                Selecione um cliente
                            </Text>
                            <Text
                                style={[
                                    styles.emptyStateSubtext,
                                    { color: COLORS.mutedForeground },
                                ]}
                            >
                                Escolha um cliente para registrar pagamentos
                            </Text>
                        </View>
                    )}
                </ScrollView>

                <PagamentoModal
                    showClienteModal={showClienteModal}
                    showMesModal={showMesModal}
                    clientes={clientes}
                    clienteSearch={clienteSearch}
                    mesReferencia={mesReferencia}
                    setClienteSearch={setClienteSearch}
                    setShowClienteModal={setShowClienteModal}
                    setShowMesModal={setShowMesModal}
                    handleSelectCliente={handleSelectCliente}
                    handleSelectMes={handleSelectMes}
                    gerarMesesDisponiveis={gerarMesesDisponiveis}
                />

                <Modal
                    visible={showPagamentosModal}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setShowPagamentosModal(false)}
                >
                    <SafeAreaView style={[styles.modalPagamentosContainer, { backgroundColor: COLORS.background }]}>
                        <View style={styles.modalPagamentosHeader}>
                            <Text style={[styles.modalPagamentosTitle, { color: COLORS.foreground }]}>
                                Pagamentos realizados
                            </Text>
                            <TouchableOpacity onPress={() => setShowPagamentosModal(false)}>
                                <Ionicons name="close" size={24} color={COLORS.foreground} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalPagamentosFilters}>
                            <TextInput
                                placeholder="Filtrar por cliente"
                                placeholderTextColor={COLORS.mutedForeground}
                                value={pagamentoClienteFiltro}
                                onChangeText={setPagamentoClienteFiltro}
                                style={[styles.modalPagamentosInput, { color: COLORS.foreground, backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                            />
                            <FlatList
                                horizontal
                                data={["", ...mesesPagamentos]}
                                keyExtractor={(item) => item || "all"}
                                contentContainerStyle={styles.mesChipList}
                                showsHorizontalScrollIndicator={false}
                                renderItem={({ item }) => {
                                    const ativo = pagamentoMesFiltro === item;
                                    return (
                                        <TouchableOpacity
                                            style={[
                                                styles.mesChip,
                                                {
                                                    backgroundColor: ativo ? COLORS.primarySoft : COLORS.card,
                                                    borderColor: ativo ? COLORS.primary : COLORS.cardBorder,
                                                },
                                            ]}
                                            onPress={() => setPagamentoMesFiltro(item)}
                                        >
                                            <Text style={{ color: ativo ? COLORS.primary : COLORS.foreground, fontWeight: "600" }}>
                                                {item || "Todos"}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                }}
                            />
                        </View>

                        <FlatList
                            data={pagamentosRealizados}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24 }}
                            ListEmptyComponent={
                                <Text style={{ color: COLORS.mutedForeground, textAlign: "center", marginTop: 24 }}>
                                    Nenhum pagamento encontrado.
                                </Text>
                            }
                            renderItem={({ item }) => (
                                <View style={[styles.pagamentoResumoCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <View style={styles.pagamentoResumoHeader}>
                                        <Text style={[styles.pagamentoResumoTitle, { color: COLORS.foreground }]}>Pagamento #{item.id}</Text>
                                        <Text style={[styles.pagamentoResumoTotal, { color: COLORS.success }]}>
                                            {formatarMoeda(item.total)}
                                        </Text>
                                    </View>
                                    <Text style={{ color: COLORS.mutedForeground, marginTop: 4 }}>
                                        Cliente: {(item.cliente as any)?.nome || "-"}
                                    </Text>
                                    <Text style={{ color: COLORS.mutedForeground, marginTop: 2 }}>Mês: {item.mes}</Text>
                                    <Text style={{ color: COLORS.mutedForeground, marginTop: 2 }}>
                                        Em: {formatarData(item.criado_em)}
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.deletePagamentoButton}
                                        onPress={() => handleExcluirPagamento(item.id)}
                                    >
                                        <Ionicons name="trash-outline" size={16} color={COLORS.destructive} />
                                        <Text style={[styles.deletePagamentoText, { color: COLORS.destructive }]}>
                                            Excluir pagamento
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        />
                    </SafeAreaView>
                </Modal>
            </Screen>
        </>
    );
}

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 70,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    header: {
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    headerTopRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 12,
    },

    headerTitleBlock: {
        flex: 1,
    },

    headerTitle: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 4,
    },

    headerSubtitle: {
        fontSize: 13,
    },

    content: {
        flex: 1,
    },

    section: {
        paddingVertical: 16,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 16,
    },

    sectionSubtitle: {
        fontSize: 13,
        marginBottom: 12,
    },

    selectorButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        height: 56,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
    },

    selectorContent: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        gap: 12,
    },

    selectorText: {
        flex: 1,
    },

    selectorLabel: {
        fontSize: 12,
        marginBottom: 2,
    },

    selectorValue: {
        fontSize: 16,
        fontWeight: "600",
    },

    debtCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
    },

    debtContent: {
        flex: 1,
    },

    debtLabel: {
        fontSize: 12,
        marginBottom: 4,
    },

    debtValue: {
        fontSize: 20,
        fontWeight: "700",
    },

    debtIcon: {
        marginLeft: 12,
    },

    pedidosCard: {
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 16,
    },

    pedidosHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    pedidosTitle: {
        fontSize: 14,
        fontWeight: "600",
    },

    pedidosSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },

    pedidosValor: {
        fontSize: 16,
        fontWeight: "700",
    },

    formGroup: {
        marginBottom: 16,
    },

    label: {
        fontSize: 12,
        fontWeight: "600",
        marginBottom: 8,
    },

    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 12,
        height: 48,
    },

    currencyPrefix: {
        fontSize: 14,
        fontWeight: "600",
        marginRight: 4,
    },

    input: {
        flex: 1,
        fontSize: 16,
        padding: 0,
    },

    confirmButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: 56,
        borderRadius: 12,
        gap: 8,
    },

    confirmButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },

    pagamentoCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 12,
        marginBottom: 8,
    },

    pagamentoHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    pagamentoMes: {
        fontSize: 14,
        fontWeight: "600",
    },

    pagamentoData: {
        fontSize: 12,
    },

    pagamentoDetails: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
    },

    detailItem: {
        flex: 1,
    },

    detailLabel: {
        fontSize: 11,
        marginBottom: 2,
    },

    detailValue: {
        fontSize: 13,
        fontWeight: "600",
    },

    emptyState: {
        paddingVertical: 60,
        alignItems: "center",
    },

    emptyStateText: {
        fontSize: 16,
        fontWeight: "600",
        marginTop: 12,
    },

    emptyStateSubtext: {
        fontSize: 14,
        marginTop: 4,
    },
    modalPagamentosContainer: {
        flex: 1,
    },
    modalPagamentosHeader: {
        paddingHorizontal: 12,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    modalPagamentosTitle: {
        fontSize: 18,
        fontWeight: "700",
    },
    modalPagamentosFilters: {
        paddingHorizontal: 12,
        paddingTop: 12,
        paddingBottom: 8,
    },
    modalPagamentosInput: {
        borderWidth: 1,
        borderRadius: 12,
        height: 46,
        paddingHorizontal: 12,
        marginBottom: 10,
        fontSize: 15,
    },
    mesChipList: {
        gap: 8,
        paddingBottom: 8,
    },
    mesChip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    pagamentoResumoCard: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
    },
    pagamentoResumoHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    pagamentoResumoTitle: {
        fontSize: 15,
        fontWeight: "700",
    },
    pagamentoResumoTotal: {
        fontSize: 15,
        fontWeight: "700",
    },
    deletePagamentoButton: {
        marginTop: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        alignSelf: "flex-start",
    },
    deletePagamentoText: {
        fontSize: 13,
        fontWeight: "600",
    },
});
