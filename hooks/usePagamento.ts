import { useAuth } from "@/contexts/AuthContext";
import { useStatus } from "@/contexts/StatusContext";
import { ClienteRepository } from "@/database/repository/cliente.repository";
import { PagamentoRepository } from "@/database/repository/pagamento.repository";
import { PedidoRepository } from "@/database/repository/pedido.repository";
import { Cliente } from "@/database/types/cliente";
import { NovoPagamento, Pagamento } from "@/database/types/pagamento";
import { Pedido } from "@/database/types/pedido";
import { formatarMesReferencia } from "@/helpers/global";
import { useCallback, useEffect, useState } from "react";
import { normalizarMesReferencia } from "@/helpers/global";
import { Alert } from "react-native";

export interface ClienteComDebito extends Cliente {
    debitoAtual?: number;
}

export const usePagamento = () => {
    const status = useStatus();
    const { usuario } = useAuth();
    const [clientes, setClientes] = useState<ClienteComDebito[]>([]);
    const [clienteSelecionado, setClienteSelecionado] = useState<ClienteComDebito | null>(null);
    const [mesReferencia, setMesReferencia] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showClienteModal, setShowClienteModal] = useState(false);
    const [showMesModal, setShowMesModal] = useState(false);
    const [clienteSearch, setClienteSearch] = useState("");
    const [valorPagamento, setValorPagamento] = useState("");
    const [desconto, setDesconto] = useState("");
    const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
    const [pagamentosRealizados, setPagamentosRealizados] = useState<Pagamento[]>([]);
    const [pedidosNaoPagos, setPedidosNaoPagos] = useState<Pedido[]>([]);
    const [showPagamentosModal, setShowPagamentosModal] = useState(false);
    const [pagamentoMesFiltro, setPagamentoMesFiltro] = useState("");
    const [pagamentoClienteFiltro, setPagamentoClienteFiltro] = useState("");

    const limparFormulario = () => {
        setClienteSelecionado(null);
        setMesReferencia("");
        setClienteSearch("");
        setValorPagamento("");
        setDesconto("");
        setPagamentos([]);
        setPedidosNaoPagos([]);
        setShowClienteModal(false);
        setShowMesModal(false);
    };

    const carregarClientes = useCallback(async () => {
        try {
            const clientesData = ClienteRepository.listar();
            const clientesComDebito = clientesData.map((cliente) => ({
                ...cliente,
                debito: PedidoRepository.obterDebitoAtual(cliente.id),
            }));
            setClientes(clientesComDebito);
            setPagamentosRealizados(PagamentoRepository.listar());
        } catch (err) {
            console.error("Erro ao carregar clientes:", err);
            status.error("Não foi possível carregar os clientes");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        carregarClientes();
    }, [carregarClientes]);

    const carregarPagamentosCliente = useCallback(async (cliente: ClienteComDebito) => {
        try {
            const pagamentosData = PagamentoRepository.listarPorCliente(cliente.id);
            setPagamentos(pagamentosData);
        } catch (err) {
            console.error("Erro ao carregar pagamentos:", err);
            status.error("Não foi possível carregar os pagamentos");
        }
    }, []);

    const carregarPedidosNaoPagos = useCallback(async (cliente: ClienteComDebito, mes: string) => {
        try {
            const pedidosData = PedidoRepository.listarPorClienteEMes(cliente.id, mes);
            setPedidosNaoPagos(pedidosData);
        } catch (err) {
            console.error("Erro ao carregar pedidos não pagos:", err);
            status.error("Não foi possível carregar os pedidos");
        }
    }, []);

    const handleSelectCliente = (cliente: ClienteComDebito) => {
        const clienteComDebitoAtual = {
            ...cliente,
            debito: PedidoRepository.obterDebitoAtual(cliente.id),
        };

        setClienteSelecionado(clienteComDebitoAtual);
        carregarPagamentosCliente(cliente);
        setShowClienteModal(false);
        setClienteSearch("");
        setValorPagamento("");
        setDesconto("");
        setMesReferencia("");
        setPedidosNaoPagos([]);
    };

    const handleSelectMes = (mes: string) => {
        setMesReferencia(mes);
        if (clienteSelecionado) {
            carregarPedidosNaoPagos(clienteSelecionado, mes);
        }
        setShowMesModal(false);
    };

    const handleConfirmarPagamento = async () => {
        if (!clienteSelecionado) {
            status.error("Selecione um cliente");
            return;
        }

        if (!mesReferencia) {
            status.error("Selecione um mês de referência");
            return;
        }

        if (pedidosNaoPagos.length === 0) {
            status.error("Não há valores pendentes para este cliente no mês selecionado");
            return;
        }

        const valor = parseFloat(valorPagamento) || 0;
        if (valor <= 0) {
            status.error("Insira um valor válido");
            return;
        }

        const descontoValue = parseFloat(desconto) || 0;

        try {
            // Criar registro de pagamento
            const novoPagamento: NovoPagamento = {
                usuario: usuario!.id,
                cliente: clienteSelecionado.id,
                mes: mesReferencia,
                subtotal: valor,
                desconto: descontoValue,
                total: valor - descontoValue,
            };

            PagamentoRepository.criar(novoPagamento);

            // Dar baixa em todos os pedidos do cliente daquele mês com situacao = 0
            PedidoRepository.atualizarSituacaoEmLote(clienteSelecionado.id, mesReferencia, 1);

            // Atualizar débito do cliente
            const totalPago = valor - descontoValue;
            const novoDebito = Math.max(0, (clienteSelecionado.debito || 0) - totalPago);
            ClienteRepository.atualizar(clienteSelecionado.id, { debito: novoDebito });

            status.success("Pagamento registrado e pedidos baixados com sucesso");

            // Limpar formulário e recarregar dados
            setValorPagamento("");
            setDesconto("");
            carregarClientes();
            handleSelectCliente(clienteSelecionado);
            setPagamentosRealizados(PagamentoRepository.listar());
        } catch (err: any) {
            console.error("Erro ao registrar pagamento:", err);
            status.error(err.message || "Erro ao registrar pagamento");
        }
    };

    const formatarMoeda = (valor?: number) => {
        if (valor === undefined || valor === 0) return "R$ 0,00";
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(valor);
    };

    const formatarData = (data: string) => {
        return new Date(data).toLocaleDateString('pt-BR');
    };

    const filteredClientes = clientes.filter((cliente) =>
        cliente.nome.toLowerCase().includes(clienteSearch.toLowerCase())
    );

    const gerarMesesDisponiveis = () => {
        const meses = [];
        const mesAtual = new Date();

        for (let i = 0; i < 12; i++) {
            const data = new Date(mesAtual.getFullYear(), mesAtual.getMonth() - i, 1);
            const mesNome = data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
            const mesFormatado = formatarMesReferencia(data);

            meses.push({
                label: mesNome.charAt(0).toUpperCase() + mesNome.slice(1),
                value: mesFormatado,
            });
        }

        return meses;
    };

    const calcularTotalPedidosNaoPagos = () => {
        return pedidosNaoPagos.reduce((acc, pedido) => acc + (pedido.total || 0), 0);
    };

    const carregarPagamentos = () => {
        setPagamentosRealizados(PagamentoRepository.listar());
    };

    const handleExcluirPagamento = (pagamentoId: number) => {
        Alert.alert(
            "Excluir pagamento",
            "Tem certeza que deseja excluir este pagamento?",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Excluir",
                    style: "destructive",
                    onPress: () => {
                        try {
                            PagamentoRepository.deletar(pagamentoId);
                            carregarPagamentos();
                            if (clienteSelecionado) {
                                handleSelectCliente(clienteSelecionado);
                            }
                            carregarClientes();
                            status.success("Pagamento excluído com sucesso");
                        } catch (err) {
                            status.error("Não foi possível excluir o pagamento");
                        }
                    },
                },
            ]
        );
    };

    const pagamentosFiltrados = pagamentosRealizados.filter((pagamento) => {
        const matchMes = pagamentoMesFiltro
            ? normalizarMesReferencia(pagamento.mes) === normalizarMesReferencia(pagamentoMesFiltro)
            : true;
        const nomeCliente = ((pagamento.cliente as any)?.nome || "").toLowerCase();
        const matchCliente = pagamentoClienteFiltro
            ? nomeCliente.includes(pagamentoClienteFiltro.toLowerCase())
            : true;
        return matchMes && matchCliente;
    });

    const gerarMesesPagamentos = () => {
        const meses = new Map<string, string>();
        for (const pagamento of pagamentosRealizados) {
            const mesNormalizado = normalizarMesReferencia(pagamento.mes);
            if (mesNormalizado && !meses.has(mesNormalizado)) {
                meses.set(mesNormalizado, mesNormalizado);
            }
        }
        return Array.from(meses.values());
    };

    return {
        // dados
        clientes: filteredClientes,
        clienteSelecionado,
        mesReferencia,
        pagamentos,
        pagamentosRealizados: pagamentosFiltrados,
        pedidosNaoPagos,
        showPagamentosModal,
        pagamentoMesFiltro,
        pagamentoClienteFiltro,
        mesesPagamentos: gerarMesesPagamentos(),

        // estados de UI
        loading,
        refreshing,
        showClienteModal,
        showMesModal,
        clienteSearch,
        valorPagamento,
        desconto,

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
    };
};
