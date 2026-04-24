import ClienteCard from "@/components/ClienteCard";
import ClienteModal from "@/components/ClienteModal";
import ExtratoDebitosModal from "@/components/ExtratoDebitosModal";
import Screen from "@/components/Screen";
import { useTheme } from "@/contexts/ThemeContext";
import { formatarMoeda } from "@/helpers/global";
import { ClienteComUi, useCliente } from "@/hooks/useCliente";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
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
import { useCallback, useState } from "react";

export default function ClienteScreen() {
    const { mode } = useTheme();
    const styles = createStyles();
    const {
        // dados
        clientes: filteredClientes,

        // estados de UI
        loading,
        refreshing,
        searchText,
        showModal,
        editingId,
        formData,
        clientePedidos,
        pedidoMesFiltro,
        mesesReferenciaCliente,

        // setters (quando necessário)
        setFormData,
        setRefreshing,
        setPedidoMesFiltro,

        // ações
        carregarClientes,
        handleSearch,
        handleOpenModal,
        handleCloseModal,
        handleSave,
        handleDelete,

    } = useCliente();

    const [extratoCliente, setExtratoCliente] = useState<ClienteComUi | null>(null);

    useFocusEffect(
        useCallback(() => {
            carregarClientes();
        }, [carregarClientes])
    );

    return (
        <>
            <StatusBar barStyle={mode === "dark" ? "light-content" : "dark-content"} backgroundColor={COLORS.background} />
            <Stack.Screen options={{ headerShown: false }} />
            <Screen style={[styles.container, { backgroundColor: COLORS.background }]}>
                <View style={styles.header}>
                    <View>
                        <Text style={[styles.headerTitle, { color: COLORS.foreground }]}>
                            Clientes
                        </Text>
                        <Text style={[styles.headerSubtitle, { color: COLORS.mutedForeground }]}>
                            Cadastre, edite e acompanhe debitos de seus clientes.
                        </Text>
                    </View>
                </View>

                <View style={styles.searchContainer}>
                    <View style={[styles.searchInputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                        <Ionicons name="search" size={20} color={COLORS.mutedForeground} style={styles.searchIcon} />
                        <TextInput
                            placeholder="Buscar cliente"
                            placeholderTextColor={COLORS.mutedForeground}
                            value={searchText}
                            onChangeText={handleSearch}
                            style={[styles.searchInput, { color: COLORS.foreground }]}
                        />
                    </View>
                </View>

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

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={COLORS.primary} />
                    </View>
                ) : filteredClientes.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="people-outline" size={48} color={COLORS.mutedForeground} />
                        <Text style={[styles.emptyText, { color: COLORS.foreground }]}>
                            Nenhum cliente encontrado
                        </Text>
                        <Text style={[styles.emptySubtext, { color: COLORS.mutedForeground }]}>
                            {searchText ? "Tente outra busca" : "Crie seu primeiro cliente"}
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredClientes}
                        renderItem={({ item }) => (
                            <ClienteCard
                                item={item}
                                handleOpenModal={handleOpenModal}
                                handleDelete={handleDelete}
                                onOpenExtrato={setExtratoCliente}
                                formatarMoeda={formatarMoeda}
                            />
                        )}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={styles.listContent}
                        scrollEnabled={false}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={() => {
                                setRefreshing(true);
                                carregarClientes();
                            }} />
                        }
                    />
                )}

                <ClienteModal
                    showModal={showModal}
                    editingId={editingId}
                    formData={formData}
                    setFormData={setFormData}
                    handleCloseModal={handleCloseModal}
                    handleSave={handleSave}
                    clientePedidos={clientePedidos}
                    pedidoMesFiltro={pedidoMesFiltro}
                    setPedidoMesFiltro={setPedidoMesFiltro}
                    mesesReferenciaCliente={mesesReferenciaCliente}
                    formatarMoeda={formatarMoeda}
                />

                <ExtratoDebitosModal
                    visible={extratoCliente != null}
                    cliente={extratoCliente}
                    onClose={() => setExtratoCliente(null)}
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
        paddingVertical: 12,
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
        paddingVertical: 12,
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
        borderWidth: 1,
    },

    clearButtonText: {
        fontSize: 16,
        paddingHorizontal: 16,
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
});
