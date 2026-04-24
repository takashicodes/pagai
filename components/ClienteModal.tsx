import { NovoClienteDto } from "@/database/types/cliente";
import { Pedido } from "@/database/types/pedido";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ClienteModalProps {
    showModal: boolean;
    editingId: number | null;
    formData: Partial<NovoClienteDto>;
    setFormData: React.Dispatch<React.SetStateAction<Partial<NovoClienteDto>>>;
    handleCloseModal: () => void;
    handleSave: () => void;
    clientePedidos: Pedido[];
    pedidoMesFiltro: string;
    setPedidoMesFiltro: (mes: string) => void;
    mesesReferenciaCliente: string[];
    formatarMoeda: (valor?: number) => string;
}

export default function ClienteModal({
    showModal,
    editingId,
    formData,
    setFormData,
    handleCloseModal,
    handleSave,
    clientePedidos,
    pedidoMesFiltro,
    setPedidoMesFiltro,
    mesesReferenciaCliente,
    formatarMoeda,
}: ClienteModalProps) {
    const [activeTab, setActiveTab] = useState<"cadastro" | "pedidos">("cadastro");
    const tabs = useMemo(() => (editingId ? ["cadastro", "pedidos"] : ["cadastro"]), [editingId]);

    return (
        <View>
            <Modal
                visible={showModal}
                transparent
                animationType="slide"
                onRequestClose={handleCloseModal}
            >
                <SafeAreaView style={[styles.modalContainer, { backgroundColor: COLORS.background }]}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={handleCloseModal}>
                            <Ionicons name="chevron-back" size={28} color={COLORS.foreground} />
                        </TouchableOpacity>
                        <Text style={[styles.modalTitle, { color: COLORS.foreground }]}>
                            {editingId ? "Editar cliente" : "Novo cliente"}
                        </Text>
                        <View style={{ width: 28 }} />
                    </View>

                    {tabs.length > 1 && (
                        <View style={styles.tabContainer}>
                            <TouchableOpacity
                                style={[styles.tabButton, activeTab === "cadastro" && styles.tabButtonActive]}
                                onPress={() => setActiveTab("cadastro")}
                            >
                                <Text style={[styles.tabText, { color: activeTab === "cadastro" ? COLORS.primary : COLORS.mutedForeground }]}>
                                    Cadastro
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.tabButton, activeTab === "pedidos" && styles.tabButtonActive]}
                                onPress={() => setActiveTab("pedidos")}
                            >
                                <Text style={[styles.tabText, { color: activeTab === "pedidos" ? COLORS.primary : COLORS.mutedForeground }]}>
                                    Pedidos
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {activeTab === "cadastro" ? (
                        <ScrollView
                            style={styles.formContainer}
                            contentContainerStyle={styles.formContent}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            {/* Name */}
                            <View style={styles.formGroup}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>
                                    Nome do cliente
                                </Text>
                                <View style={[styles.inputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <TextInput
                                        placeholder="Nome completo"
                                        placeholderTextColor={COLORS.mutedForeground}
                                        value={formData.nome}
                                        onChangeText={(value) => setFormData({ ...formData, nome: value })}
                                        style={[styles.input, { color: COLORS.foreground }]}
                                    />
                                </View>
                            </View>

                            {/* Celular */}
                            <View style={styles.formGroup}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>
                                    Celular
                                </Text>
                                <View style={[styles.inputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <TextInput
                                        placeholder="(11) 9999-9999"
                                        placeholderTextColor={COLORS.mutedForeground}
                                        value={formData.celular}
                                        onChangeText={(value) => setFormData({ ...formData, celular: value })}
                                        style={[styles.input, { color: COLORS.foreground }]}
                                        keyboardType="phone-pad"
                                    />
                                </View>
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>
                                    WhatsApp
                                </Text>
                                <View style={[styles.inputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <TextInput
                                        placeholder="(11) 9999-9999"
                                        placeholderTextColor={COLORS.mutedForeground}
                                        value={formData.whatsapp}
                                        onChangeText={(value) => setFormData({ ...formData, whatsapp: value })}
                                        style={[styles.input, { color: COLORS.foreground }]}
                                        keyboardType="phone-pad"
                                    />
                                </View>
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>
                                    E-mail
                                </Text>
                                <View style={[styles.inputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <TextInput
                                        placeholder="email@exemplo.com"
                                        placeholderTextColor={COLORS.mutedForeground}
                                        value={formData.email}
                                        onChangeText={(value) => setFormData({ ...formData, email: value })}
                                        style={[styles.input, { color: COLORS.foreground }]}
                                        keyboardType="email-address"
                                    />
                                </View>
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>
                                    Limite de crédito (R$)
                                </Text>
                                <View style={[styles.inputWrapper, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                    <TextInput
                                        placeholder="0,00"
                                        placeholderTextColor={COLORS.mutedForeground}
                                        value={formData.limite?.toString()}
                                        onChangeText={(value) => setFormData({ ...formData, limite: value ? parseFloat(value) : undefined })}
                                        style={[styles.input, { color: COLORS.foreground }]}
                                        keyboardType="decimal-pad"
                                    />
                                </View>
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>Cliente ativo</Text>
                                <View style={styles.toggleRow}>
                                    <TouchableOpacity
                                        style={[
                                            styles.toggleButton,
                                            {
                                                backgroundColor: formData.ativo === 1 ? COLORS.primarySoft : COLORS.card,
                                                borderColor: formData.ativo === 1 ? COLORS.primary : COLORS.cardBorder,
                                            },
                                        ]}
                                        onPress={() => setFormData({ ...formData, ativo: 1 })}
                                    >
                                        <Text style={{ color: formData.ativo === 1 ? COLORS.primary : COLORS.foreground, fontWeight: "600" }}>
                                            Ativo
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[
                                            styles.toggleButton,
                                            {
                                                backgroundColor: formData.ativo === 0 ? COLORS.destructive + "15" : COLORS.card,
                                                borderColor: formData.ativo === 0 ? COLORS.destructive : COLORS.cardBorder,
                                            },
                                        ]}
                                        onPress={() => setFormData({ ...formData, ativo: 0 })}
                                    >
                                        <Text style={{ color: formData.ativo === 0 ? COLORS.destructive : COLORS.foreground, fontWeight: "600" }}>
                                            Inativo
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.formGroup}>
                                <Text style={[styles.label, { color: COLORS.foreground }]}>Situação financeira</Text>
                                <View style={styles.toggleRow}>
                                    <TouchableOpacity
                                        style={[
                                            styles.toggleButton,
                                            {
                                                backgroundColor: formData.situacao === 0 ? COLORS.success + "15" : COLORS.card,
                                                borderColor: formData.situacao === 0 ? COLORS.success : COLORS.cardBorder,
                                            },
                                        ]}
                                        onPress={() => setFormData({ ...formData, situacao: 0 })}
                                    >
                                        <Text style={{ color: formData.situacao === 0 ? COLORS.success : COLORS.foreground, fontWeight: "600" }}>
                                            Em dia
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[
                                            styles.toggleButton,
                                            {
                                                backgroundColor: formData.situacao === 1 ? COLORS.warning + "20" : COLORS.card,
                                                borderColor: formData.situacao === 1 ? COLORS.warning : COLORS.cardBorder,
                                            },
                                        ]}
                                        onPress={() => setFormData({ ...formData, situacao: 1 })}
                                    >
                                        <Text style={{ color: formData.situacao === 1 ? COLORS.warning : COLORS.foreground, fontWeight: "600" }}>
                                            Irregular
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={[styles.saveButton, { backgroundColor: COLORS.primary }]}
                                onPress={handleSave}
                            >
                                <Text style={[styles.saveButtonText, { color: COLORS.white }]}>
                                    {editingId ? "Atualizar" : "Adicionar"}
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    ) : (
                        <View style={styles.pedidosContainer}>
                            <Text style={[styles.label, { color: COLORS.foreground }]}>Filtrar por mês de referência</Text>
                            <FlatList
                                horizontal
                                data={["", ...mesesReferenciaCliente]}
                                keyExtractor={(item) => item || "all"}
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.filtroMesContainer}
                                renderItem={({ item }) => {
                                    const isActive = pedidoMesFiltro === item;
                                    return (
                                        <TouchableOpacity
                                            style={[
                                                styles.filtroMesChip,
                                                {
                                                    backgroundColor: isActive ? COLORS.primarySoft : COLORS.card,
                                                    borderColor: isActive ? COLORS.primary : COLORS.cardBorder,
                                                },
                                            ]}
                                            onPress={() => setPedidoMesFiltro(item)}
                                        >
                                            <Text style={{ color: isActive ? COLORS.primary : COLORS.foreground, fontWeight: "600" }}>
                                                {item || "Todos"}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                }}
                            />

                            {clientePedidos.length === 0 ? (
                                <View style={styles.emptyPedidos}>
                                    <Text style={{ color: COLORS.mutedForeground }}>Nenhum pedido encontrado para esse filtro.</Text>
                                </View>
                            ) : (
                                <FlatList
                                    data={clientePedidos}
                                    keyExtractor={(item) => item.id.toString()}
                                    contentContainerStyle={{ paddingBottom: 24 }}
                                    renderItem={({ item }) => (
                                        <View style={[styles.pedidoCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}>
                                            <View style={styles.pedidoCardHeader}>
                                                <Text style={[styles.pedidoId, { color: COLORS.foreground }]}>Pedido #{item.id}</Text>
                                                <Text style={[styles.pedidoTotal, { color: COLORS.primary }]}>{formatarMoeda(item.total)}</Text>
                                            </View>
                                            <Text style={{ color: COLORS.mutedForeground, marginTop: 4 }}>Mês: {item.mes}</Text>
                                            <Text style={{ color: COLORS.mutedForeground, marginTop: 2 }}>
                                                Situação: {item.situacao === 0 ? "Em aberto" : "Pago"}
                                            </Text>
                                        </View>
                                    )}
                                />
                            )}
                        </View>
                    )}
                </SafeAreaView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
    },

    tabContainer: {
        flexDirection: "row",
        gap: 8,
        paddingHorizontal: 12,
        paddingTop: 12,
    },

    tabButton: {
        flex: 1,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 10,
        alignItems: "center",
    },

    tabButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primarySoft,
    },

    tabText: {
        fontSize: 13,
        fontWeight: "700",
    },

    formContainer: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 16,
    },
    formContent: {
        paddingBottom: 70,
    },

    formGroup: {
        marginBottom: 20,
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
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
    toggleRow: {
        flexDirection: "row",
        gap: 8,
    },
    toggleButton: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: "center",
    },

    saveButton: {
        height: 48,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 20,
    },

    saveButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },

    pedidosContainer: {
        paddingHorizontal: 24,
        paddingVertical: 16,
    },

    filtroMesContainer: {
        paddingBottom: 8,
        gap: 8,
        alignItems: "center",
    },

    filtroMesChip: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 5,
        height: 32,
        justifyContent: "center",
    },

    emptyPedidos: {
        paddingVertical: 24,
        alignItems: "center",
    },

    pedidoCard: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
    },

    pedidoCardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },

    pedidoId: {
        fontSize: 15,
        fontWeight: "700",
    },

    pedidoTotal: {
        fontSize: 15,
        fontWeight: "700",
    },
});