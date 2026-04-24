import ProdutoModal from "@/components/ProdutoModal";
import Screen from "@/components/Screen";
import { useTheme } from "@/contexts/ThemeContext";
import { Produto } from "@/database/types/produto";
import { formatarMoeda } from "@/helpers/global";
import { useProduto } from "@/hooks/useProduto";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

interface ProdutoComUi extends Produto {
    editing?: boolean;
}

export default function ProdutoScreen() {
    const { mode } = useTheme();
    const styles = createStyles();
    const {
        // dados
        produtos: filteredProdutos,

        // estados
        loading,
        refreshing,
        searchText,
        showModal,
        editingId,
        formData,

        // setters
        setFormData,
        setRefreshing,

        // ações
        carregarProdutos,
        handleSearch,
        handleOpenModal,
        handleCloseModal,
        handleSave,
        handleDelete,
    } = useProduto();

    useFocusEffect(
        useCallback(() => {
            carregarProdutos();
        }, [carregarProdutos])
    );

    const renderProduto = ({ item }: { item: ProdutoComUi }) => {
        const temEstoqueBaixo = item.controla_estoque === 1 && item.estoque! <= item.estoque_minimo!;

        return (
            <TouchableOpacity
                style={[styles.produtoCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                onPress={() => handleOpenModal(item)}
            >
                <View style={styles.produtoHeader}>
                    <View style={styles.produtoInfo}>
                        <Text style={[styles.produtoName, { color: COLORS.foreground }]}>
                            {item.nome}
                        </Text>
                        {item.descricao && (
                            <Text style={[styles.produtoDescricao, { color: COLORS.mutedForeground }]}>
                                {item.descricao}
                            </Text>
                        )}
                    </View>
                    <Text style={[styles.produtoPrice, { color: COLORS.primary }]}>
                        {formatarMoeda(item.valor_unitario)}
                    </Text>
                </View>

                <View style={styles.produtoDetails}>
                    {item.controla_estoque === 1 && (
                        <View style={styles.detailItem}>
                            <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                                Estoque
                            </Text>
                            <Text style={[
                                styles.detailValue,
                                {
                                    color: temEstoqueBaixo ? COLORS.warning : COLORS.foreground
                                }
                            ]}>
                                {item.estoque}
                            </Text>
                        </View>
                    )}

                    {item.controla_estoque === 1 && (
                        <View style={styles.detailItem}>
                            <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                                Mínimo
                            </Text>
                            <Text style={[styles.detailValue, { color: COLORS.foreground }]}>
                                {item.estoque_minimo}
                            </Text>
                        </View>
                    )}

                    {item.custo_mercadoria && (
                        <View style={styles.detailItem}>
                            <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                                Custo
                            </Text>
                            <Text style={[styles.detailValue, { color: COLORS.foreground }]}>
                                {formatarMoeda(item.custo_mercadoria)}
                            </Text>
                        </View>
                    )}
                </View>

                {temEstoqueBaixo && (
                    <View style={[styles.alertBadge, { backgroundColor: `${COLORS.warning}15` }]}>
                        <Ionicons name="warning" size={14} color={COLORS.warning} />
                        <Text style={[styles.alertText, { color: COLORS.warning }]}>
                            Estoque baixo
                        </Text>
                    </View>
                )}

                <View style={styles.produtoActions}>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: COLORS.primarySoft }]}
                        onPress={() => handleOpenModal(item)}
                    >
                        <Ionicons name="pencil" size={16} color={COLORS.primary} />
                        <Text style={[styles.actionButtonText, { color: COLORS.primary }]}>
                            Editar
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: `${COLORS.destructive}15` }]}
                        onPress={() => handleDelete(item.id, item.nome)}
                    >
                        <Ionicons name="trash" size={16} color={COLORS.destructive} />
                        <Text style={[styles.actionButtonText, { color: COLORS.destructive }]}>
                            Excluir
                        </Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <>
            <StatusBar barStyle={mode === "dark" ? "light-content" : "dark-content"} backgroundColor={COLORS.background} />
            <Stack.Screen options={{ headerShown: false }} />
            <Screen style={[styles.container, { backgroundColor: COLORS.background }]}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={[styles.headerTitle, { color: COLORS.foreground }]}>
                            Produtos
                        </Text>
                        <Text style={[styles.headerSubtitle, { color: COLORS.mutedForeground }]}>
                            Cadastre itens e acompanhe estoque sem complicação.
                        </Text>
                    </View>
                </View>

                {/* Search */}
                <View style={styles.searchContainer}>
                    <View style={[styles.searchInputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                        <Ionicons name="search" size={20} color={COLORS.mutedForeground} style={styles.searchIcon} />
                        <TextInput
                            placeholder="Buscar produto"
                            placeholderTextColor={COLORS.mutedForeground}
                            value={searchText}
                            onChangeText={handleSearch}
                            style={[styles.searchInput, { color: COLORS.foreground }]}
                        />
                    </View>
                </View>

                {/* Add Button */}
                <View style={styles.addButtonContainer}>
                    <TouchableOpacity
                        style={[styles.addButton, { backgroundColor: COLORS.primary }]}
                        onPress={() => handleOpenModal()}
                    >
                        <Ionicons name="add" size={20} color={COLORS.white} />
                        <Text style={[styles.addButtonText, { color: COLORS.white }]}>
                            Adicionar
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.clearButton, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                        onPress={() => handleSearch("")}
                    >
                        <Text style={[styles.clearButtonText, { color: COLORS.foreground }]}>
                            Limpar
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Product List */}
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                    </View>
                ) : filteredProdutos.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cube-outline" size={48} color={COLORS.mutedForeground} />
                        <Text style={[styles.emptyText, { color: COLORS.foreground }]}>
                            Nenhum produto encontrado
                        </Text>
                        <Text style={[styles.emptySubtext, { color: COLORS.mutedForeground }]}>
                            {searchText ? "Tente outra busca" : "Crie seu primeiro produto"}
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredProdutos}
                        renderItem={renderProduto}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.listContent}
                        scrollEnabled={false}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={() => {
                                setRefreshing(true);
                                carregarProdutos();
                            }} />
                        }
                    />
                )}

                <ProdutoModal
                    showModal={showModal}
                    formData={formData}
                    editingId={editingId}
                    setFormData={setFormData}
                    handleCloseModal={handleCloseModal}
                    handleSave={handleSave}
                />
            </Screen>
        </>
    );
}

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        paddingVertical: 6,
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

    searchContainer: {
        paddingVertical: 16,
    },

    searchInputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 12,
        height: 48,
    },

    searchIcon: {
        marginRight: 8,
    },

    searchInput: {
        flex: 1,
        fontSize: 16,
        padding: 0,
    },

    addButtonContainer: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 16,
    },

    addButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 12,
        paddingVertical: 12,
        gap: 8,
    },

    addButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },

    clearButton: {
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderWidth: 1,
    },

    clearButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },

    emptyText: {
        fontSize: 16,
        fontWeight: "600",
        marginTop: 12,
        textAlign: "center",
    },

    emptySubtext: {
        fontSize: 14,
        marginTop: 4,
        textAlign: "center",
    },

    listContent: {
        paddingBottom: 40,
    },

    produtoCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12,
    },

    produtoHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 12,
    },

    produtoInfo: {
        flex: 1,
    },

    produtoName: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 4,
    },

    produtoDescricao: {
        fontSize: 13,
    },

    produtoPrice: {
        fontSize: 16,
        fontWeight: "700",
    },

    produtoDetails: {
        flexDirection: "row",
        gap: 16,
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    detailItem: {
        flex: 1,
    },

    detailLabel: {
        fontSize: 12,
        marginBottom: 4,
    },

    detailValue: {
        fontSize: 14,
        fontWeight: "600",
    },

    alertBadge: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 6,
        marginBottom: 12,
        gap: 4,
    },

    alertText: {
        fontSize: 12,
        fontWeight: "600",
    },

    produtoActions: {
        flexDirection: "row",
        gap: 8,
    },

    actionButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 8,
        paddingVertical: 8,
        gap: 4,
    },

    actionButtonText: {
        fontSize: 13,
        fontWeight: "600",
    },
});
