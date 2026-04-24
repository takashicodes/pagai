import { useAuth } from "@/contexts/AuthContext";
import { useStatus } from "@/contexts/StatusContext";
import { ClienteRepository } from "@/database/repository/cliente.repository";
import { PedidoRepository } from "@/database/repository/pedido.repository";
import { ProdutoRepository } from "@/database/repository/produto.repository";
import { Cliente } from "@/database/types/cliente";
import { Pedido } from "@/database/types/pedido";
import { NovoPedidoDto } from "@/database/types/pedido";
import { Produto } from "@/database/types/produto";
import { formatarMesReferencia, normalizarMesReferencia } from "@/helpers/global";
import { useCallback, useEffect, useState } from "react";

interface PedidoItem {
    produto: Produto;
    quantidade: number;
}

interface PedidoState {
    cliente: Cliente | null;
    itens: PedidoItem[];
    desconto: number;
}

export const usePdv = () => {
    const status = useStatus();
    const { usuario } = useAuth();

    const [pedido, setPedido] = useState<PedidoState>({
        cliente: null,
        itens: [],
        desconto: 0,
    });

    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [showClienteModal, setShowClienteModal] = useState(false);
    const [showProdutoModal, setShowProdutoModal] = useState(false);
    const [clienteSearch, setClienteSearch] = useState("");
    const [produtoSearch, setProdutoSearch] = useState("");
    const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null);
    const [quantidadeInput, setQuantidadeInput] = useState("1");
    const [pedidosRealizados, setPedidosRealizados] = useState<Pedido[]>([]);
    const [showPedidosModal, setShowPedidosModal] = useState(false);
    const [pedidoMesFiltro, setPedidoMesFiltro] = useState("");
    const [pedidoClienteFiltro, setPedidoClienteFiltro] = useState("");
    const [editingPedidoId, setEditingPedidoId] = useState<number | null>(null);
    const [editingPedidoSituacao, setEditingPedidoSituacao] = useState<number | null>(null);

    const limparFormularioPedido = () => {
        setPedido({
            cliente: null,
            itens: [],
            desconto: 0,
        });
        setEditingPedidoId(null);
        setEditingPedidoSituacao(null);
        setSelectedProduto(null);
        setQuantidadeInput("1");
    };

    const carregarDados = useCallback(async () => {
        try {
            const clientesData = ClienteRepository.listar();
            const produtosData = ProdutoRepository.listar();
            const pedidosData = PedidoRepository.listar();
            setClientes(clientesData);
            setProdutos(produtosData);
            setPedidosRealizados(pedidosData);
        } catch (err) {
            console.error("Erro ao carregar dados:", err);
            status.error("Não foi possível carregar os dados");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        carregarDados();
    }, [carregarDados]);

    const handleSelectCliente = (cliente: Cliente) => {
        if (cliente.ativo === 0) {
            status.error("Cliente inativo não pode ser selecionado");
            return;
        }
        if (cliente.situacao === 1) {
            status.error("Cliente irregular não pode ser selecionado");
            return;
        }
        setPedido({ ...pedido, cliente });
        setShowClienteModal(false);
        setClienteSearch("");
    };

    const carregarPedidos = () => {
        const pedidosData = PedidoRepository.listar();
        setPedidosRealizados(pedidosData);
    };

    const handleAdicionarProduto = () => {
        if (!selectedProduto) {
            status.error("Selecione um produto");
            return;
        }

        const quantidade = parseFloat(quantidadeInput) || 0;
        if (quantidade <= 0) {
            status.error("Quantidade deve ser maior que 0");
            return;
        }

        const itemExistente = pedido.itens.find((item) => item.produto.id === selectedProduto.id);

        if (itemExistente) {
            itemExistente.quantidade += quantidade;
        } else {
            pedido.itens.push({ produto: selectedProduto, quantidade });
        }

        setPedido({ ...pedido });
        setSelectedProduto(null);
        setQuantidadeInput("1");
        setShowProdutoModal(false);
        setProdutoSearch("");
    };

    const handleRemoverItem = (index: number) => {
        pedido.itens.splice(index, 1);
        setPedido({ ...pedido });
    };

    const handleFinalizarPedido = async () => {
        if (editingPedidoSituacao === 1) {
            status.error("Pedidos pagos não podem ser editados");
            return;
        }

        if (!pedido.cliente) {
            status.error("Selecione um cliente");
            return;
        }

        if (pedido.itens.length === 0) {
            status.error("Adicione pelo menos um produto");
            return;
        }

        try {
            const subtotal = pedido.itens.reduce((acc, item) => {
                return acc + (item.produto.valor_unitario * item.quantidade);
            }, 0);

            const total = subtotal - pedido.desconto;
            const mes = formatarMesReferencia();

            const novoPedido: NovoPedidoDto = {
                usuario: usuario!.id,
                cliente: pedido.cliente.id,
                mes,
                situacao: 0,
                subtotal,
                desconto: pedido.desconto,
                total,
                itens: pedido.itens.map((item) => ({
                    produto: item.produto.id,
                    quantidade: item.quantidade,
                    unitario: item.produto.valor_unitario,
                    total: item.produto.valor_unitario * item.quantidade,
                })),
            };

            if (editingPedidoId) {
                PedidoRepository.atualizar(editingPedidoId, novoPedido);
                status.success("Pedido atualizado com sucesso");
            } else {
                PedidoRepository.criar(novoPedido);
                status.success("Pedido criado com sucesso");
            }

            // Limpar formulário
            limparFormularioPedido();
            carregarPedidos();
        } catch (err: any) {
            console.error("Erro ao criar pedido:", err);
            status.error(err.message || "Erro ao criar pedido");
        }
    };

    const handleEditarPedido = (pedidoId: number) => {
        const pedidoDb = PedidoRepository.obterPorId(pedidoId);
        if (!pedidoDb) {
            status.error("Pedido não encontrado");
            return;
        }

        const clienteDoPedido = clientes.find((cliente) => cliente.id === (pedidoDb.cliente as any).id) || null;
        const itensPedido = (pedidoDb.itens || [])
            .map((item: any) => {
                const produtoId = Number(item?.produto?.id);
                const produtoDoItem = produtos.find((produto) => produto.id === produtoId);
                if (!produtoDoItem) return null;
                return {
                    produto: produtoDoItem,
                    quantidade: item.quantidade,
                };
            })
            .filter(Boolean) as PedidoItem[];

        setPedido({
            cliente: clienteDoPedido,
            itens: itensPedido,
            desconto: pedidoDb.desconto || 0,
        });
        setEditingPedidoId(pedidoDb.id);
        setEditingPedidoSituacao(pedidoDb.situacao);
        setShowPedidosModal(false);
        status.success(`Pedido #${pedidoDb.id} carregado para edição`);
    };

    const handleExcluirPedido = (pedidoId: number) => {
        PedidoRepository.deletar(pedidoId);
        carregarPedidos();
        if (editingPedidoId === pedidoId) {
            limparFormularioPedido();
        }
        status.success("Pedido excluído com sucesso");
    };

    const calcularSubtotal = () => {
        return pedido.itens.reduce((acc, item) => {
            return acc + (item.produto.valor_unitario * item.quantidade);
        }, 0);
    };

    const calcularTotal = () => {
        return calcularSubtotal() - pedido.desconto;
    };

    const formatarMoeda = (valor: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(valor);
    };

    const filteredClientes = clientes.filter((cliente) =>
        cliente.nome.toLowerCase().includes(clienteSearch.toLowerCase())
    );

    const filteredProdutos = produtos.filter((produto) =>
        produto.nome.toLowerCase().includes(produtoSearch.toLowerCase())
    );

    const pedidosFiltrados = pedidosRealizados.filter((pedido) => {
        const matchMes = pedidoMesFiltro
            ? normalizarMesReferencia(pedido.mes) === normalizarMesReferencia(pedidoMesFiltro)
            : true;
        const nomeCliente = ((pedido.cliente as any)?.nome || "").toLowerCase();
        const matchCliente = pedidoClienteFiltro
            ? nomeCliente.includes(pedidoClienteFiltro.toLowerCase())
            : true;
        return matchMes && matchCliente;
    });

    const gerarMesesPedidos = () => {
        const meses = new Map<string, string>();
        for (const pedido of pedidosRealizados) {
            const mesNormalizado = normalizarMesReferencia(pedido.mes);
            if (mesNormalizado && !meses.has(mesNormalizado)) {
                meses.set(mesNormalizado, mesNormalizado);
            }
        }
        return Array.from(meses.values());
    };

    return {
        // dados
        pedido,
        clientes: filteredClientes,
        produtos: filteredProdutos,
        selectedProduto,
        pedidosRealizados: pedidosFiltrados,
        showPedidosModal,
        pedidoMesFiltro,
        pedidoClienteFiltro,
        editingPedidoId,
        editingPedidoSituacao,
        mesesPedidos: gerarMesesPedidos(),

        // estados de UI
        loading,
        refreshing,
        showClienteModal,
        showProdutoModal,
        clienteSearch,
        produtoSearch,
        quantidadeInput,

        // setters
        setPedido,
        setRefreshing,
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
        carregarDados,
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
    };
};
