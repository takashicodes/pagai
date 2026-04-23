import { Cliente } from "@/database/types/cliente";
import { Produto } from "@/database/types/produto";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PedidoModalProps {
    showClienteModal: boolean;
    showProdutoModal: boolean;
    clientes: Cliente[];
    produtos: Produto[];
    clienteSearch: string;
    produtoSearch: string;
    selectedProduto: Produto | null;
    setClienteSearch: (value: string) => void;
    setProdutoSearch: (value: string) => void;
    setSelectedProduto: (produto: Produto) => void;
    setShowClienteModal: (value: boolean) => void;
    setShowProdutoModal: (value: boolean) => void;
    handleSelectCliente: (cliente: Cliente) => void;
    formatarMoeda: (valor: number) => string;
}

export default function PedidoModal({
    showClienteModal,
    showProdutoModal,
    clientes,
    produtos,
    clienteSearch,
    produtoSearch,
    selectedProduto,
    setClienteSearch,
    setProdutoSearch,
    setSelectedProduto,
    setShowClienteModal,
    setShowProdutoModal,
    handleSelectCliente,
    formatarMoeda,
}: PedidoModalProps) {
    const filteredClientes = clientes.filter((cliente) =>
        cliente.nome.toLowerCase().includes(clienteSearch.toLowerCase())
    );

    const filteredProdutos = produtos.filter((produto) =>
        produto.nome.toLowerCase().includes(produtoSearch.toLowerCase())
    );

    const getInitials = (name: string) => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("");
    };

    return (
        <>
            <Modal
                visible={showClienteModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowClienteModal(false)}
            >
                <SafeAreaView style={[styles.modalContainer, { backgroundColor: COLORS.background }]}>
                    <View style={[styles.modalTop, { borderBottomColor: COLORS.border }]}>
                        <View>
                            <Text style={[styles.modalTitle, { color: COLORS.foreground }]}>Selecionar cliente</Text>
                            <Text style={[styles.modalSubtitle, { color: COLORS.mutedForeground }]}>
                                Escolha para vincular ao pedido
                            </Text>
                        </View>
                        <TouchableOpacity style={[styles.closeButton, { borderColor: COLORS.cardBorder }]} onPress={() => setShowClienteModal(false)}>
                            <Ionicons name="close" size={20} color={COLORS.foreground} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.searchContainer}>
                        <View style={[styles.searchInputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                            <Ionicons name="search" size={18} color={COLORS.mutedForeground} />
                            <TextInput
                                placeholder="Buscar cliente"
                                placeholderTextColor={COLORS.mutedForeground}
                                value={clienteSearch}
                                onChangeText={setClienteSearch}
                                style={[styles.modalSearchInput, { color: COLORS.foreground }]}
                            />
                        </View>
                    </View>

                    <FlatList
                        data={filteredClientes}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Ionicons name="people-outline" size={36} color={COLORS.mutedForeground} />
                                <Text style={[styles.emptyText, { color: COLORS.mutedForeground }]}>Nenhum cliente encontrado</Text>
                            </View>
                        }
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[styles.modalItem, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                onPress={() => handleSelectCliente(item)}
                            >
                                <View style={[styles.itemAvatar, { backgroundColor: COLORS.primarySoft }]}>
                                    <Text style={[styles.itemAvatarText, { color: COLORS.primary }]}>
                                        {getInitials(item.nome)}
                                    </Text>
                                </View>
                                <View style={styles.itemMainInfo}>
                                    <Text style={[styles.modalItemText, { color: COLORS.foreground }]}>
                                        {item.nome}
                                    </Text>
                                    <Text style={[styles.modalItemSubtext, { color: COLORS.mutedForeground }]}>
                                        {item.celular || item.email || "Sem contato"}
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={18} color={COLORS.mutedForeground} />
                            </TouchableOpacity>
                        )}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.modalList}
                    />
                </SafeAreaView>
            </Modal>

            <Modal
                visible={showProdutoModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowProdutoModal(false)}
            >
                <SafeAreaView style={[styles.modalContainer, { backgroundColor: COLORS.background }]}>
                    <View style={[styles.modalTop, { borderBottomColor: COLORS.border }]}>
                        <View>
                            <Text style={[styles.modalTitle, { color: COLORS.foreground }]}>Selecionar produto</Text>
                            <Text style={[styles.modalSubtitle, { color: COLORS.mutedForeground }]}>
                                Toque no item para selecionar
                            </Text>
                        </View>
                        <TouchableOpacity style={[styles.closeButton, { borderColor: COLORS.cardBorder }]} onPress={() => setShowProdutoModal(false)}>
                            <Ionicons name="close" size={20} color={COLORS.foreground} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.searchContainer}>
                        <View style={[styles.searchInputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                            <Ionicons name="search" size={18} color={COLORS.mutedForeground} />
                            <TextInput
                                placeholder="Buscar produto"
                                placeholderTextColor={COLORS.mutedForeground}
                                value={produtoSearch}
                                onChangeText={setProdutoSearch}
                                style={[styles.modalSearchInput, { color: COLORS.foreground }]}
                            />
                        </View>
                    </View>

                    <FlatList
                        data={filteredProdutos}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Ionicons name="cube-outline" size={36} color={COLORS.mutedForeground} />
                                <Text style={[styles.emptyText, { color: COLORS.mutedForeground }]}>Nenhum produto encontrado</Text>
                            </View>
                        }
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[
                                    styles.modalItem,
                                    {
                                        backgroundColor: selectedProduto?.id === item.id ? COLORS.primarySoft : COLORS.card,
                                        borderColor: selectedProduto?.id === item.id ? COLORS.primary : COLORS.cardBorder,
                                    },
                                ]}
                                onPress={() => setSelectedProduto(item)}
                            >
                                <View style={styles.itemMainInfo}>
                                    <View style={styles.produtoItemHeader}>
                                        <Text style={[styles.modalItemText, { color: COLORS.foreground }]}>
                                            {item.nome}
                                        </Text>
                                        <Text style={[styles.modalItemPrice, { color: COLORS.primary }]}>
                                            {formatarMoeda(item.valor_unitario)}
                                        </Text>
                                    </View>
                                    {item.descricao && (
                                        <Text style={[styles.modalItemSubtext, { color: COLORS.mutedForeground }]}>
                                            {item.descricao}
                                        </Text>
                                    )}
                                </View>
                                {selectedProduto?.id === item.id && (
                                    <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                                )}
                            </TouchableOpacity>
                        )}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.modalList}
                    />
                </SafeAreaView>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
    },
    modalTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
    },
    modalSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    closeButton: {
        width: 34,
        height: 34,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    searchContainer: {
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 4,
    },
    searchInputWrapper: {
        borderWidth: 1,
        borderRadius: 12,
        height: 48,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    modalSearchInput: {
        flex: 1,
        fontSize: 16,
        padding: 0,
    },
    modalList: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        paddingBottom: 24,
    },
    modalItem: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 8,
        gap: 10,
    },
    modalItemText: {
        fontSize: 16,
        fontWeight: "600",
    },
    modalItemSubtext: {
        fontSize: 13,
        marginTop: 4,
    },
    modalItemPrice: {
        fontSize: 14,
        fontWeight: "700",
    },
    produtoItemHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    itemAvatar: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    itemAvatarText: {
        fontSize: 13,
        fontWeight: "700",
    },
    itemMainInfo: {
        flex: 1,
    },
    emptyContainer: {
        paddingTop: 32,
        alignItems: "center",
    },
    emptyText: {
        marginTop: 10,
        fontSize: 14,
    },
});
