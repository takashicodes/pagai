import { ClienteComUi } from "@/hooks/useCliente";
import { COLORS } from "@/styles/global.colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ClienteCardProps {
    item: ClienteComUi;
    handleOpenModal: (cliente: ClienteComUi) => void;
    handleDelete: (id: number, nome: string) => void;
    onOpenExtrato: (cliente: ClienteComUi) => void;
    formatarMoeda: (valor?: number) => string;
}

export default function ClienteCard({ item, handleOpenModal, handleDelete, onOpenExtrato, formatarMoeda }: ClienteCardProps) {
    return (
        <TouchableOpacity
            style={[styles.clienteCard, { backgroundColor: COLORS.card, borderColor: COLORS.cardBorder }]}
            onPress={() => handleOpenModal(item)}
        >
            <View style={styles.clienteHeader}>
                <View style={styles.clienteInfo}>
                    <Text style={[styles.clienteName, { color: COLORS.foreground }]}>
                        {item.nome}
                    </Text>
                    <View style={styles.statusRow}>
                        <Text
                            style={[
                                styles.statusBadge,
                                { color: item.ativo === 0 ? COLORS.destructive : COLORS.success },
                            ]}
                        >
                            {item.ativo === 0 ? "Inativo" : "Ativo"}
                        </Text>
                        <Text
                            style={[
                                styles.statusBadge,
                                { color: item.situacao === 1 ? COLORS.warning : COLORS.success },
                            ]}
                        >
                            {item.situacao === 1 ? "Irregular" : "Em dia"}
                        </Text>
                    </View>
                    {item.celular && (
                        <Text style={[styles.clienteContact, { color: COLORS.mutedForeground }]}>
                            {item.celular}
                        </Text>
                    )}
                </View>
                {item.debito && item.debito > 0 && (
                    <Text style={[styles.debitoBadge, { color: COLORS.destructive }]}>
                        {formatarMoeda(item.debito)}
                    </Text>
                )}
            </View>

            <View style={styles.clienteDetails}>
                {item.limite && (
                    <View style={styles.detailItem}>
                        <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                            Limite
                        </Text>
                        <Text style={[styles.detailValue, { color: COLORS.foreground }]}>
                            {formatarMoeda(item.limite)}
                        </Text>
                    </View>
                )}

                {item.ultima_compra && (
                    <View style={styles.detailItem}>
                        <Text style={[styles.detailLabel, { color: COLORS.mutedForeground }]}>
                            Última compra
                        </Text>
                        <Text style={[styles.detailValue, { color: COLORS.foreground }]}>
                            {new Date(item.ultima_compra).toLocaleDateString('pt-BR')}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.clienteActions}>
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
                    style={[styles.actionButton, { backgroundColor: COLORS.backgroundMuted }]}
                    onPress={() => onOpenExtrato(item)}
                >
                    <Ionicons name="document-text-outline" size={16} color={COLORS.foreground} />
                    <Text style={[styles.actionButtonText, { color: COLORS.foreground }]}>
                        Extrato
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
    )
}

const styles = StyleSheet.create({
    clienteCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 16,
        marginBottom: 12,
    },

    clienteHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 12,
    },

    clienteInfo: {
        flex: 1,
    },

    clienteName: {
        fontSize: 16,
        fontWeight: "600",
        marginBottom: 4,
    },

    clienteContact: {
        fontSize: 13,
    },
    statusRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 4,
    },
    statusBadge: {
        fontSize: 12,
        fontWeight: "700",
    },

    debitoBadge: {
        fontSize: 14,
        fontWeight: "600",
    },

    clienteDetails: {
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

    clienteActions: {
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