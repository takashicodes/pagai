import PedidoModal from "@/components/PedidoModal";
import { useTheme } from "@/contexts/ThemeContext";
import { usePdv } from "@/hooks/usePdv";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PdvScreen() {
    const { mode } = useTheme();
    const styles = createStyles();
    const {
        // dados
        pedido,
        clientes,
        produtos,
        selectedProduto,
        pedidosRealizados,
        showPedidosModal,
        pedidoMesFiltro,
        pedidoClienteFiltro,
        editingPedidoId,
        mesesPedidos,

        // estados de UI
        loading,
        showClienteModal,
        showProdutoModal,
        clienteSearch,
        produtoSearch,
        quantidadeInput,

        // setters
        setPedido,
        setClienteSearch,
        setProdutoSearch,
        setQuantidadeInput,
        setShowClienteModal,
        setShowProdutoModal,
        setSelectedProduto,
        setShowPedidosModal,
        setPedidoMesFiltro,
        setPedidoClienteFiltro,

        // ações
        carregarPedidos,
        handleSelectCliente,
        handleAdicionarProduto,
        handleRemoverItem,
        handleFinalizarPedido,
        handleEditarPedido,
        handleExcluirPedido,
        limparFormularioPedido,

        // cálculos
        calcularSubtotal,
        calcularTotal,

        // utilitários
        formatarMoeda,
    } = usePdv();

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
            <SafeAreaView style={[styles.container, { backgroundColor: COLORS.background }]}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.headerTitle, { color: COLORS.foreground }]}>
                        PDV simples
                    </Text>
                    <Text style={[styles.headerSubtitle, { color: COLORS.mutedForeground }]}>
                        Monte o pedido em poucos toques e lance no fiado.
                    </Text>
                </View>

                {/* Content */}
                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* New Order Section */}
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: COLORS.foreground }]}>
                            {editingPedidoId ? `Editando pedido #${editingPedidoId}` : "Novo pedido"}
                        </Text>

                        {/* Cliente Selector */}
                        <TouchableOpacity
                            style={[styles.selectorButton, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                            onPress={() => setShowClienteModal(true)}
                        >
                            <View style={styles.selectorContent}>
                                <Ionicons
                                    name="person"
                                    size={24}
                                    color={pedido.cliente ? COLORS.primary : COLORS.mutedForeground}
                                />
                                <View style={styles.selectorText}>
                                    <Text style={[styles.selectorLabel, { color: COLORS.mutedForeground }]}>
                                        Cliente
                                    </Text>
                                    <Text style={[styles.selectorValue, { color: COLORS.foreground }]}>
                                        {pedido.cliente?.nome || "Selecionar cliente"}
                                    </Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-down" size={24} color={COLORS.mutedForeground} />
                        </TouchableOpacity>

                        {/* Product Selector */}
                        <TouchableOpacity
                            style={[styles.selectorButton, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                            onPress={() => setShowProdutoModal(true)}
                        >
                            <View style={styles.selectorContent}>
                                <Ionicons
                                    name="cube"
                                    size={24}
                                    color={selectedProduto ? COLORS.primary : COLORS.mutedForeground}
                                />
                                <View style={styles.selectorText}>
                                    <Text style={[styles.selectorLabel, { color: COLORS.mutedForeground }]}>
                                        Produto
                                    </Text>
                                    <Text style={[styles.selectorValue, { color: COLORS.foreground }]}>
                                        {selectedProduto?.nome || "Selecionar produto"}
                                    </Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-down" size={24} color={COLORS.mutedForeground} />
                        </TouchableOpacity>

                        {/* Quantity Input */}
                        <View style={styles.quantityContainer}>
                            <View style={styles.quantityInputWrapper}>
                                <Text style={[styles.label, { color: COLORS.mutedForeground }]}>
                                    Quantidade
                                </Text>
                                <View style={[styles.inputWithButton, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <TextInput
                                        placeholder="1"
                                        value={quantidadeInput}
                                        onChangeText={setQuantidadeInput}
                                        style={[styles.quantityInput, { color: COLORS.foreground }]}
                                        keyboardType="decimal-pad"
                                    />
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[styles.addItemButton, { backgroundColor: COLORS.primarySoft }]}
                                onPress={handleAdicionarProduto}
                            >
                                <Ionicons name="add" size={24} color={COLORS.primary} />
                                <Text style={[styles.addItemButtonText, { color: COLORS.primary }]}>
                                    Adicionar item
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Order Items */}
                    {pedido.itens.length > 0 && (
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: COLORS.foreground }]}>
                                Itens do pedido
                            </Text>
                            <Text style={[styles.sectionSubtitle, { color: COLORS.mutedForeground }]}>
                                Revise antes de finalizar
                            </Text>

                            {pedido.itens.map((item, index) => (
                                <View
                                    key={index}
                                    style={[styles.itemCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                >
                                    <View style={styles.itemHeader}>
                                        <Text style={[styles.itemName, { color: COLORS.foreground }]}>
                                            {item.produto.nome}
                                        </Text>
                                        <TouchableOpacity
                                            onPress={() => handleRemoverItem(index)}
                                            style={styles.removeButton}
                                        >
                                            <Ionicons name="trash" size={20} color={COLORS.destructive} />
                                        </TouchableOpacity>
                                    </View>

                                    <View style={styles.itemDetails}>
                                        <View>
                                            <Text style={[styles.itemLabel, { color: COLORS.mutedForeground }]}>
                                                Quantidade
                                            </Text>
                                            <Text style={[styles.itemValue, { color: COLORS.foreground }]}>
                                                {item.quantidade}
                                            </Text>
                                        </View>

                                        <View>
                                            <Text style={[styles.itemLabel, { color: COLORS.mutedForeground }]}>
                                                Unitário
                                            </Text>
                                            <Text style={[styles.itemValue, { color: COLORS.foreground }]}>
                                                {formatarMoeda(item.produto.valor_unitario)}
                                            </Text>
                                        </View>

                                        <View>
                                            <Text style={[styles.itemLabel, { color: COLORS.mutedForeground }]}>
                                                Total
                                            </Text>
                                            <Text style={[styles.itemValue, { color: COLORS.primary }]}>
                                                {formatarMoeda(item.produto.valor_unitario * item.quantidade)}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            ))}

                            {/* Discount */}
                            <View style={styles.discountSection}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>
                                    Desconto (R$)
                                </Text>
                                <View style={[styles.inputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <TextInput
                                        placeholder="0,00"
                                        value={pedido.desconto.toString()}
                                        onChangeText={(value) => setPedido({ ...pedido, desconto: parseFloat(value) || 0 })}
                                        style={[styles.input, { color: COLORS.foreground }]}
                                        keyboardType="decimal-pad"
                                    />
                                </View>
                            </View>

                            {/* Summary */}
                            <View style={[styles.summaryCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                <View style={styles.summaryRow}>
                                    <Text style={[styles.summaryLabel, { color: COLORS.mutedForeground }]}>
                                        Subtotal
                                    </Text>
                                    <Text style={[styles.summaryValue, { color: COLORS.foreground }]}>
                                        {formatarMoeda(calcularSubtotal())}
                                    </Text>
                                </View>

                                <View style={styles.summaryRow}>
                                    <Text style={[styles.summaryLabel, { color: COLORS.mutedForeground }]}>
                                        Desconto
                                    </Text>
                                    <Text style={[styles.summaryValue, { color: COLORS.destructive }]}>
                                        {formatarMoeda(pedido.desconto)}
                                    </Text>
                                </View>

                                <View style={[styles.summaryRow, styles.totalRow]}>
                                    <Text style={[styles.summaryLabel, { color: COLORS.foreground, fontWeight: "700" }]}>
                                        Total
                                    </Text>
                                    <Text style={[styles.summaryValue, { color: COLORS.primary, fontWeight: "700", fontSize: 18 }]}>
                                        {formatarMoeda(calcularTotal())}
                                    </Text>
                                </View>
                            </View>

                            {/* Finalize Button */}
                            <TouchableOpacity
                                style={[styles.finalizeButton, { backgroundColor: COLORS.primary }]}
                                onPress={handleFinalizarPedido}
                            >
                                <Ionicons name="receipt" size={20} color={COLORS.white} />
                                <Text style={[styles.finalizeButtonText, { color: COLORS.white }]}>
                                    Finalizar pedido
                                </Text>
                            </TouchableOpacity>

                            {editingPedidoId && (
                                <TouchableOpacity
                                    style={[styles.clearEditButton, { borderColor: COLORS.cardBorder, backgroundColor: COLORS.card }]}
                                    onPress={limparFormularioPedido}
                                >
                                    <Ionicons name="close-circle-outline" size={18} color={COLORS.foreground} />
                                    <Text style={[styles.clearEditButtonText, { color: COLORS.foreground }]}>
                                        Cancelar edição
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}

                    {pedido.itens.length === 0 && (
                        <View style={styles.emptyState}>
                            <Ionicons name="cube-outline" size={48} color={COLORS.mutedForeground} />
                            <Text style={[styles.emptyStateText, { color: COLORS.foreground }]}>
                                Nenhum item adicionado
                            </Text>
                            <Text style={[styles.emptyStateSubtext, { color: COLORS.mutedForeground }]}>
                                Adicione produtos para criar um pedido
                            </Text>
                        </View>
                    )}
                </ScrollView>

                <TouchableOpacity
                    style={[styles.floatingPedidosButton, { backgroundColor: COLORS.primary }]}
                    onPress={() => {
                        carregarPedidos();
                        setShowPedidosModal(true);
                    }}
                >
                    <Ionicons name="list" size={22} color={COLORS.white} />
                </TouchableOpacity>

                <Modal
                    visible={showPedidosModal}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setShowPedidosModal(false)}
                >
                    <SafeAreaView style={[styles.modalPedidosContainer, { backgroundColor: COLORS.background }]}>
                        <View style={styles.modalPedidosHeader}>
                            <Text style={[styles.modalPedidosTitle, { color: COLORS.foreground }]}>
                                Pedidos realizados
                            </Text>
                            <TouchableOpacity onPress={() => setShowPedidosModal(false)}>
                                <Ionicons name="close" size={24} color={COLORS.foreground} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalPedidosFilters}>
                            <TextInput
                                placeholder="Filtrar por cliente"
                                placeholderTextColor={COLORS.mutedForeground}
                                value={pedidoClienteFiltro}
                                onChangeText={setPedidoClienteFiltro}
                                style={[styles.modalPedidosInput, { color: COLORS.foreground, backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                            />
                            <FlatList
                                horizontal
                                data={["", ...mesesPedidos]}
                                keyExtractor={(item) => item || "all"}
                                contentContainerStyle={styles.mesChipList}
                                showsHorizontalScrollIndicator={false}
                                renderItem={({ item }) => {
                                    const ativo = pedidoMesFiltro === item;
                                    return (
                                        <TouchableOpacity
                                            style={[
                                                styles.mesChip,
                                                {
                                                    backgroundColor: ativo ? COLORS.primarySoft : COLORS.card,
                                                    borderColor: ativo ? COLORS.primary : COLORS.cardBorder,
                                                },
                                            ]}
                                            onPress={() => setPedidoMesFiltro(item)}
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
                            data={pedidosRealizados}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
                            ListEmptyComponent={
                                <Text style={{ color: COLORS.mutedForeground, textAlign: "center", marginTop: 24 }}>
                                    Nenhum pedido encontrado.
                                </Text>
                            }
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.pedidoResumoCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                    onPress={() => handleEditarPedido(item.id)}
                                >
                                    <View style={styles.pedidoResumoHeader}>
                                        <Text style={[styles.pedidoResumoTitle, { color: COLORS.foreground }]}>Pedido #{item.id}</Text>
                                        <Text style={[styles.pedidoResumoTotal, { color: COLORS.primary }]}>{formatarMoeda(item.total)}</Text>
                                    </View>
                                    <Text style={{ color: COLORS.mutedForeground, marginTop: 4 }}>
                                        Cliente: {(item.cliente as any)?.nome || "-"}
                                    </Text>
                                    <Text style={{ color: COLORS.mutedForeground, marginTop: 2 }}>Mês: {item.mes}</Text>
                                    <Text style={{ color: COLORS.mutedForeground, marginTop: 2 }}>
                                        Situação: {item.situacao === 0 ? "Em aberto" : "Pago"}
                                    </Text>
                                    <TouchableOpacity
                                        style={styles.deletePedidoButton}
                                        onPress={() => handleExcluirPedido(item.id)}
                                    >
                                        <Ionicons name="trash-outline" size={16} color={COLORS.destructive} />
                                        <Text style={[styles.deletePedidoText, { color: COLORS.destructive }]}>
                                            Excluir pedido
                                        </Text>
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            )}
                        />
                    </SafeAreaView>
                </Modal>

                <PedidoModal
                    showClienteModal={showClienteModal}
                    showProdutoModal={showProdutoModal}
                    clientes={clientes}
                    produtos={produtos}
                    clienteSearch={clienteSearch}
                    produtoSearch={produtoSearch}
                    selectedProduto={selectedProduto}
                    setClienteSearch={setClienteSearch}
                    setProdutoSearch={setProdutoSearch}
                    setSelectedProduto={setSelectedProduto}
                    setShowClienteModal={setShowClienteModal}
                    setShowProdutoModal={setShowProdutoModal}
                    handleSelectCliente={handleSelectCliente}
                    formatarMoeda={formatarMoeda}
                />
            </SafeAreaView>
        </>
    );
}

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    header: {
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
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
        paddingHorizontal: 24,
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
        marginBottom: 12,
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

    quantityContainer: {
        gap: 12,
    },

    quantityInputWrapper: {
        flex: 1,
    },

    label: {
        fontSize: 12,
        fontWeight: "600",
        marginBottom: 8,
    },

    inputWithButton: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 12,
        height: 48,
    },

    quantityInput: {
        flex: 1,
        fontSize: 16,
        padding: 0,
    },

    addItemButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
    },

    addItemButtonText: {
        fontSize: 14,
        fontWeight: "600",
    },

    itemCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 12,
        marginBottom: 12,
    },

    itemHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    itemName: {
        fontSize: 14,
        fontWeight: "600",
        flex: 1,
    },

    removeButton: {
        padding: 4,
    },

    itemDetails: {
        flexDirection: "row",
        justifyContent: "space-between",
        gap: 12,
    },

    itemLabel: {
        fontSize: 12,
        marginBottom: 4,
    },

    itemValue: {
        fontSize: 14,
        fontWeight: "600",
    },

    discountSection: {
        marginBottom: 16,
    },

    inputWrapper: {
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 12,
        height: 48,
        justifyContent: "center",
    },

    input: {
        fontSize: 16,
        padding: 0,
    },

    summaryCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        marginBottom: 16,
    },

    summaryRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    totalRow: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },

    summaryLabel: {
        fontSize: 14,
        fontWeight: "500",
    },

    summaryValue: {
        fontSize: 14,
    },

    finalizeButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: 56,
        borderRadius: 12,
        gap: 8,
        marginBottom: 40,
    },

    finalizeButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },
    clearEditButton: {
        marginTop: 10,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 6,
        marginBottom: 24,
    },
    clearEditButtonText: {
        fontSize: 14,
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

    modalContainer: {
        flex: 1,
    },

    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 12,
        gap: 12,
    },

    modalSearchInput: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 12,
        fontSize: 16,
    },

    modalList: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        paddingBottom: 40,
    },

    modalItem: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        marginBottom: 8,
    },

    modalItemText: {
        fontSize: 16,
        fontWeight: "600",
    },

    modalItemSubtext: {
        fontSize: 13,
        marginTop: 4,
    },

    produtoItemHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 12,
    },

    modalItemPrice: {
        fontSize: 14,
        fontWeight: "600",
    },

    floatingPedidosButton: {
        position: "absolute",
        right: 24,
        bottom: 96,
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        elevation: 6,
    },

    modalPedidosContainer: {
        flex: 1,
    },

    modalPedidosHeader: {
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    modalPedidosTitle: {
        fontSize: 18,
        fontWeight: "700",
    },

    modalPedidosFilters: {
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 8,
    },

    modalPedidosInput: {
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

    pedidoResumoCard: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
    },

    pedidoResumoHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    pedidoResumoTitle: {
        fontSize: 15,
        fontWeight: "700",
    },

    pedidoResumoTotal: {
        fontSize: 15,
        fontWeight: "700",
    },
    deletePedidoButton: {
        marginTop: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        alignSelf: "flex-start",
    },
    deletePedidoText: {
        fontSize: 13,
        fontWeight: "600",
    },
});
