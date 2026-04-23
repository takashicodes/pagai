import { NovoProdutoDto } from "@/database/types/produto";
import { formatCurrencyInput } from "@/helpers/global";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, Modal, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ProdutoModalProps {
    showModal: boolean;
    formData: Partial<NovoProdutoDto>;
    editingId: number | null;
    setFormData: React.Dispatch<React.SetStateAction<Partial<NovoProdutoDto>>>;
    handleCloseModal: () => void;
    handleSave: () => void;
}

const formRows = [
    [
        { key: "nome", label: "Nome do produto", placeholder: "Digite o nome", type: "text" },
    ],
    [
        { key: "descricao", label: "Descrição", placeholder: "Digite a descrição", type: "text" },
    ],
    [
        { key: "estoque", label: "Estoque", placeholder: "0", type: "number" },
        { key: "estoque_minimo", label: "Estoque mínimo", placeholder: "0", type: "number" },
    ],
    [
        { key: "custo_mercadoria", label: "Custo mercadoria", placeholder: "0,00", type: "currency" },
        { key: "valor_unitario", label: "Valor unitário", placeholder: "0,00", type: "currency" },
    ],
    [
        { key: "preco_sugerido", label: "Preço sugerido", placeholder: "0,00", type: "currency" },
    ],
    [
        { key: "controla_estoque", label: "Controlar estoque", type: "toggle" },
    ],
];

export default function ProdutoModal({ showModal, formData, editingId, setFormData, handleCloseModal, handleSave }: ProdutoModalProps) {
    return (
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
                        {editingId ? "Editar produto" : "Novo produto"}
                    </Text>
                    <View style={{ width: 28 }} />
                </View>

                <FlatList
                    data={formRows}
                    keyExtractor={(_, index) => index.toString()}
                    contentContainerStyle={styles.formContainer}
                    renderItem={({ item: row }) => (
                        <View style={styles.row}>
                            {row.map((field) => {
                                const isToggle = field.type === "toggle";

                                return (
                                    <View style={[styles.col, row.length === 1 && { flex: 1 }]} key={field.key}>
                                        <Text style={[styles.label, { color: COLORS.foreground }]}>
                                            {field.label}
                                        </Text>
                                        {isToggle ? (
                                            <Switch
                                                value={formData.controla_estoque === 1}
                                                style={{ height: 25 }}
                                                onValueChange={(value) =>
                                                    setFormData({
                                                        ...formData,
                                                        controla_estoque: value ? 1 : 0,
                                                    })
                                                }
                                                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                                                thumbColor={COLORS.white}
                                            />
                                        ) : (
                                            <View
                                                style={[
                                                    styles.inputWrapper,
                                                    {
                                                        backgroundColor: COLORS.card,
                                                        borderColor: COLORS.cardBorder,
                                                    },
                                                ]}
                                            >
                                                <TextInput
                                                    placeholder={field.placeholder || ""}
                                                    placeholderTextColor={COLORS.mutedForeground}
                                                    value={
                                                        field.type === "currency"
                                                            ? (formData[field.key as keyof typeof formData] as number)?.toFixed(2) ?? ""
                                                            : formData[field.key as keyof typeof formData]?.toString()
                                                    }
                                                    onChangeText={(value) => {
                                                        if (field.type === "currency") {
                                                            const formatted = formatCurrencyInput(value);

                                                            setFormData({
                                                                ...formData,
                                                                [field.key]: formatted ? parseFloat(formatted) : "",
                                                            });
                                                        } else if (field.type === "number") {
                                                            setFormData({
                                                                ...formData,
                                                                [field.key]: value ? parseFloat(value) : "",
                                                            });
                                                        } else {
                                                            setFormData({
                                                                ...formData,
                                                                [field.key]: value,
                                                            });
                                                        }
                                                    }}
                                                    style={[styles.input, { color: COLORS.foreground }]}
                                                    keyboardType={
                                                        field.type === "number" || field.type === "currency"
                                                            ? "numeric"
                                                            : "default"
                                                    }
                                                />
                                            </View>
                                        )}
                                    </View>
                                );
                            })}
                        </View>
                    )}
                    ListFooterComponent={
                        <TouchableOpacity
                            style={[styles.saveButton, { backgroundColor: COLORS.primary }]}
                            onPress={handleSave}
                        >
                            <Text style={[styles.saveButtonText, { color: COLORS.white }]}>
                                {editingId ? "Atualizar" : "Adicionar"}
                            </Text>
                        </TouchableOpacity>
                    }
                />
            </SafeAreaView>
        </Modal>
    );
}

export const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
    },

    row: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 16,
    },

    col: {
        flex: 1,
    },

    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },

    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
    },

    formContainer: {
        paddingHorizontal: 24,
        paddingVertical: 16,
        paddingBottom: 40,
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
});