import { useStatus } from "@/contexts/StatusContext";
import { ProdutoRepository } from "@/database/repository/produto.repository";
import { AtualizarProdutoDto, NovoProdutoDto, Produto } from "@/database/types/produto";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";

export interface ProdutoComUi extends Produto {
    editing?: boolean;
}

export const useProduto = () => {
    const status = useStatus();
    const [produtos, setProdutos] = useState<ProdutoComUi[]>([]);
    const [filteredProdutos, setFilteredProdutos] = useState<ProdutoComUi[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<Partial<NovoProdutoDto>>({
        nome: "",
        descricao: "",
        estoque: 0,
        estoque_minimo: 0,
        controla_estoque: 0,
        valor_unitario: 1,
        custo_mercadoria: 0,
        preco_sugerido: 0,
    });

    const carregarProdutos = useCallback(async () => {
        try {
            const data = ProdutoRepository.listar();
            setProdutos(data);
            setFilteredProdutos(data);
        } catch (err) {
            status.error("Não foi possível carregar os produtos");
            console.error("Erro ao carregar produtos:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    const handleSearch = (text: string) => {
        setSearchText(text);
        const filtered = produtos.filter(produto =>
            produto.nome.toLowerCase().includes(text.toLowerCase()) ||
            produto.descricao?.toLowerCase().includes(text.toLowerCase())
        );
        setFilteredProdutos(filtered);
    };

    const resetForm = () => {
        setFormData({
            nome: "",
            descricao: "",
            estoque: 0,
            estoque_minimo: 0,
            controla_estoque: 0,
            valor_unitario: 0,
            custo_mercadoria: 0,
            preco_sugerido: 0,
        });
        setEditingId(null);
    };

    const handleOpenModal = (produto?: ProdutoComUi) => {
        if (produto) {
            setFormData({
                nome: produto.nome,
                descricao: produto.descricao,
                estoque: produto.estoque,
                estoque_minimo: produto.estoque_minimo,
                controla_estoque: produto.controla_estoque === 1 ? 1 : 0,
                valor_unitario: produto.valor_unitario,
                custo_mercadoria: produto.custo_mercadoria,
                preco_sugerido: produto.preco_sugerido,
            });
            setEditingId(produto.id);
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
            status.error("Nome do produto é obrigatório");
            return;
        }

        if (!formData.valor_unitario || formData.valor_unitario <= 0) {
            status.error("Valor unitário deve ser maior que 0");
            return;
        }

        try {
            if (editingId) {
                ProdutoRepository.atualizar(editingId, formData as AtualizarProdutoDto);
                status.success("Produto atualizado com sucesso");
            } else {
                ProdutoRepository.criar(formData as NovoProdutoDto);
                status.success("Produto criado com sucesso");
            }
            handleCloseModal();
            carregarProdutos();
        } catch (err: any) {
            status.error(err.message || "Ocorreu um erro ao salvar o produto");
        }
    };

    const handleDelete = (id: number, nome: string) => {
        Alert.alert(
            "Deletar produto",
            `Tem certeza que deseja deletar ${nome}?`,
            [
                { text: "Cancelar", onPress: () => { }, style: "cancel" },
                {
                    text: "Deletar",
                    onPress: () => {
                        try {
                            ProdutoRepository.deletar(id);
                            carregarProdutos();
                            status.success("Produto deletado com sucesso");
                        } catch (err) {
                            status.error("Não foi possível deletar o produto");
                        }
                    },
                    style: "destructive",
                },
            ]
        );
    };

    useEffect(() => {
        carregarProdutos();
    }, [carregarProdutos]);

    return {
        // dados
        produtos: filteredProdutos,
        allProdutos: produtos,

        // estados
        loading,
        refreshing,
        searchText,
        showModal,
        editingId,
        formData,

        // setters (quando fizer sentido expor)
        setSearchText,
        setShowModal,
        setFormData,
        setRefreshing,

        // ações
        carregarProdutos,
        handleSearch,
        handleOpenModal,
        handleCloseModal,
        handleSave,
        handleDelete,
        resetForm,
    };
}