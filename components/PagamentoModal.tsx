import { Cliente } from "@/database/types/cliente";
import { Pedido } from "@/database/types/pedido";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PagamentoModalProps {
    showClienteModal: boolean;
    showMesModal: boolean;
    clientes: Cliente[];
    clienteSearch: string;
    mesReferencia: string;
    pedidosNaoPagos: Pedido[];
    setClienteSearch: (value: string) => void;
    setShowClienteModal: (value: boolean) => void;
    setShowMesModal: (value: boolean) => void;
    handleSelectCliente: (cliente: Cliente) => void;
    handleSelectMes: (mes: string) => void;
    gerarMesesDisponiveis: () => Array<{ label: string; value: string }>;
    formatarMoeda: (valor?: number) => string;
    formatarData: (data: string) => string;
}

export default function PagamentoModal({
    showClienteModal,
    showMesModal,
    clientes,
    clienteSearch,
    mesReferencia,
    pedidosNaoPagos,
    setClienteSearch,
    setShowClienteModal,
    setShowMesModal,
    handleSelectCliente,
    handleSelectMes,
    gerarMesesDisponiveis,
    formatarMoeda,
    formatarData,
}: PagamentoModalProps) {
    const filteredClientes = clientes.filter((cliente) =>
        cliente.nome.toLowerCase().includes(clienteSearch.toLowerCase())
    );

    const mesesDisponiveis = gerarMesesDisponiveis();

    return (
        <>
            {/* Cliente Modal */}
            <Modal
                visible={showClienteModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowClienteModal(false)}
            >
                <SafeAreaView style={[styles.modalContainer, { backgroundColor: COLORS.background }]}>
                    <View style={styles.modalHeader}>
                        <TextInput
                            placeholder="Buscar cliente"
                            placeholderTextColor={COLORS.mutedForeground}
                            value={clienteSearch}
                            onChangeText={setClienteSearch}
                            style={[
                                styles.modalSearchInput,
                                {
                                    color: COLORS.foreground,
                                    backgroundColor: COLORS.card,
                                    borderColor: COLORS.cardBorder,
                                },
                            ]}
                        />
                        <TouchableOpacity onPress={() => setShowClienteModal(false)}>
                            <Ionicons name="close" size={24} color={COLORS.foreground} />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={filteredClientes}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[styles.modalItem, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
                                onPress={() => handleSelectCliente(item)}
                            >
                                <Text style={[styles.modalItemText, { color: COLORS.foreground }]}>
                                    {item.nome}
                                </Text>
                                {item.celular && (
                                    <Text style={[styles.modalItemSubtext, { color: COLORS.mutedForeground }]}>
                                        {item.celular}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        )}
                        keyExtractor={(item, index) => `${item.id}-${index}`}
                        contentContainerStyle={styles.modalList}
                    />
                </SafeAreaView>
            </Modal>

            {/* Mês Modal */}
            <Modal
                visible={showMesModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowMesModal(false)}
            >
                <SafeAreaView style={[styles.modalContainer, { backgroundColor: COLORS.background }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: COLORS.foreground }]}>
                            Selecione o mês de referência
                        </Text>
                        <TouchableOpacity onPress={() => setShowMesModal(false)}>
                            <Ionicons name="close" size={24} color={COLORS.foreground} />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={mesesDisponiveis}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[
                                    styles.modalItem,
                                    {
                                        backgroundColor: mesReferencia === item.value ? COLORS.primarySoft : COLORS.card,
                                        borderColor: mesReferencia === item.value ? COLORS.primary : COLORS.cardBorder,
                                    },
                                ]}
                                onPress={() => handleSelectMes(item.value)}
                            >
                                <Text
                                    style={[
                                        styles.modalItemText,
                                        {
                                            color: mesReferencia === item.value ? COLORS.primary : COLORS.foreground,
                                            fontWeight: mesReferencia === item.value ? "700" : "500",
                                        },
                                    ]}
                                >
                                    {item.label}
                                </Text>
                                <Text style={[styles.modalItemSubtext, { color: COLORS.mutedForeground }]}>
                                    {item.value}
                                </Text>
                            </TouchableOpacity>
                        )}
                        keyExtractor={(item, index) => `${item.value}-${index}`}
                        contentContainerStyle={styles.modalList}
                    />
                </SafeAreaView>
            </Modal>

            {pedidosNaoPagos.length > 0 && (
                <Modal
                    visible={false}
                    transparent
                    animationType="slide"
                    onRequestClose={() => { }}
                >
                    <SafeAreaView style={[styles.modalContainer, { backgroundColor: COLORS.background }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: COLORS.foreground }]}>
                                Pedidos a receber
                            </Text>
                        </View>

                        <FlatList
                            data={pedidosNaoPagos}
                            renderItem={({ item }) => (
                                <View
                                    style={[
                                        styles.modalItem,
                                        {
                                            backgroundColor: COLORS.card,
                                            borderColor: COLORS.cardBorder,
                                        },
                                    ]}
                                >
                                    <View style={styles.pedidoHeader}>
                                        <Text style={[styles.modalItemText, { color: COLORS.foreground }]}>
                                            Pedido #{item.id}
                                        </Text>
                                        <Text style={[styles.pedidoValor, { color: COLORS.primary }]}>
                                            {formatarMoeda(item.total)}
                                        </Text>
                                    </View>
                                    <Text style={[styles.modalItemSubtext, { color: COLORS.mutedForeground }]}>
                                        {formatarData(item.criado_em)}
                                    </Text>
                                </View>
                            )}
                            keyExtractor={(item, index) => `${item.id}-${index}`}
                            contentContainerStyle={styles.modalList}
                        />
                    </SafeAreaView>
                </Modal>
            )}
        </>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
    },

    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 12,
        gap: 12,
        justifyContent: "space-between",
    },

    modalTitle: {
        fontSize: 16,
        fontWeight: "600",
        flex: 1,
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
    },

    modalItem: {
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 8,
    },

    modalItemText: {
        fontSize: 16,
        fontWeight: "500",
    },

    modalItemSubtext: {
        fontSize: 13,
        marginTop: 4,
    },

    pedidoHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    pedidoValor: {
        fontSize: 14,
        fontWeight: "700",
    },
});
