import { useStatus } from "@/contexts/StatusContext";
import { ClienteRepository } from "@/database/repository/cliente.repository";
import { PedidoRepository } from "@/database/repository/pedido.repository";
import { AtualizarClienteDto, Cliente, NovoClienteDto } from "@/database/types/cliente";
import { Pedido } from "@/database/types/pedido";
import { normalizarMesReferencia } from "@/helpers/global";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";

export interface ClienteComUi extends Cliente {
    editing?: boolean;
}

export const useCliente = () => {
    const status = useStatus();
    const [clientes, setClientes] = useState<ClienteComUi[]>([]);
    const [filteredClientes, setFilteredClientes] = useState<ClienteComUi[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [clientePedidos, setClientePedidos] = useState<Pedido[]>([]);
    const [pedidoMesFiltro, setPedidoMesFiltro] = useState("");
    const [formData, setFormData] = useState<Partial<NovoClienteDto>>({
        nome: "",
        email: "",
        celular: "",
        whatsapp: "",
        limite: undefined,
        debito: undefined,
        ativo: 1,
        situacao: 0,
    });

    const carregarClientes = useCallback(async () => {
        try {
            const data = ClienteRepository.listar();
            setClientes(data);
            setFilteredClientes(data);
        } catch (err) {
            status.error("Não foi possível carregar os clientes");
            console.error("Erro ao carregar clientes:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    const handleSearch = (text: string) => {
        setSearchText(text);
        const filtered = clientes.filter(cliente =>
            cliente.nome.toLowerCase().includes(text.toLowerCase()) ||
            cliente.email?.toLowerCase().includes(text.toLowerCase()) ||
            cliente.celular?.includes(text)
        );
        setFilteredClientes(filtered);
    };

    const resetForm = () => {
        setFormData({
            nome: "",
            email: "",
            celular: "",
            whatsapp: "",
            limite: undefined,
            debito: undefined,
            ativo: 1,
            situacao: 0,
        });
        setEditingId(null);
        setClientePedidos([]);
        setPedidoMesFiltro("");
    };

    const carregarPedidosCliente = (clienteId: number) => {
        try {
            const pedidos = PedidoRepository.listarPorCliente(clienteId).map((pedido) => ({
                ...pedido,
                mes: normalizarMesReferencia(pedido.mes),
            }));
            setClientePedidos(pedidos);
        } catch (err) {
            status.error("Não foi possível carregar os pedidos do cliente");
        }
    };

    const handleOpenModal = (cliente?: ClienteComUi) => {
        if (cliente) {
            setFormData({
                nome: cliente.nome,
                email: cliente.email,
                celular: cliente.celular,
                whatsapp: cliente.whatsapp,
                limite: cliente.limite,
                debito: cliente.debito,
                ativo: cliente.ativo ?? 1,
                situacao: cliente.situacao ?? 0,
            });
            setEditingId(cliente.id);
            carregarPedidosCliente(cliente.id);
        } else {
            resetForm();
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        resetForm();
    };

    const handleSave = async () => {
        if (!formData.nome?.trim()) {
            status.error("Nome do cliente é obrigatório");
            return;
        }

        try {
            if (editingId) {
                ClienteRepository.atualizar(editingId, formData as AtualizarClienteDto);
                status.success("Cliente atualizado com sucesso");
            } else {
                ClienteRepository.criar(formData as NovoClienteDto);
                status.success("Cliente criado com sucesso");
            }
            handleCloseModal();
            carregarClientes();
        } catch (err: any) {
            status.error(err.message || "Ocorreu um erro ao salvar o cliente");
        }
    };

    const handleDelete = (id: number, nome: string) => {
        Alert.alert(
            "Deletar cliente",
            `Tem certeza que deseja deletar ${nome}?`,
            [
                { text: "Cancelar", onPress: () => { }, style: "cancel" },
                {
                    text: "Deletar",
                    onPress: () => {
                        try {
                            ClienteRepository.deletar(id);
                            carregarClientes();
                            status.success("Cliente deletado com sucesso");
                        } catch (err) {
                            status.error("Não foi possível deletar o cliente");
                        }
                    },
                    style: "destructive",
                },
            ]
        );
    };

    const formatarMoeda = (valor?: number) => {
        if (valor === undefined) return "-";
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(valor);
    };

    const gerarMesesReferenciaCliente = () => {
        const mesesMap = new Map<string, string>();
        for (const pedido of clientePedidos) {
            const mesNormalizado = normalizarMesReferencia(pedido.mes);
            if (mesNormalizado && !mesesMap.has(mesNormalizado)) {
                mesesMap.set(mesNormalizado, mesNormalizado);
            }
        }

        return Array.from(mesesMap.values());
    };

    const pedidosFiltrados = clientePedidos.filter((pedido) => {
        if (!pedidoMesFiltro) return true;
        return pedido.mes === pedidoMesFiltro;
    });

    useEffect(() => {
        carregarClientes();
    }, [carregarClientes]);

    return {
        // dados
        clientes: filteredClientes,

        // estados de UI
        loading,
        refreshing,
        searchText,
        showModal,
        editingId,
        formData,
        clientePedidos: pedidosFiltrados,
        pedidoMesFiltro,
        mesesReferenciaCliente: gerarMesesReferenciaCliente(),

        // setters (quando necessário)
        setSearchText,
        setShowModal,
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
        resetForm,

        // helpers
        formatarMoeda,
    };
}