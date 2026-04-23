export const formatarMoeda = (valor?: number) => {
    if (valor === undefined || valor === 0) return "-";
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(valor);
};

export const formatCurrencyInput = (text: string): string => {
    const numeric = text.replace(/\D/g, "");
    if (!numeric) return "";

    const num = parseInt(numeric, 10);
    const value = num / 100;
    return value.toFixed(2);
};

export const calcularPrecoSugerido = (custo?: number, margem = 30) => {
    if (!custo || custo <= 0) return 0;

    const preco = custo * (1 + margem / 100);
    return Number(preco.toFixed(2));
};

export const formatarMesReferencia = (data: Date = new Date()): string => {
    const meses = [
        "janeiro", "fevereiro", "março", "abril",
        "maio", "junho", "julho", "agosto",
        "setembro", "outubro", "novembro", "dezembro"
    ];

    const mes = meses[data.getMonth()];
    const ano = data.getFullYear().toString().slice(-2);
    return `${mes}/${ano}`;
};

const meses = [
    "janeiro", "fevereiro", "março", "abril",
    "maio", "junho", "julho", "agosto",
    "setembro", "outubro", "novembro", "dezembro",
];

export const normalizarMesReferencia = (mes: string): string => {
    if (!mes) return "";
    const valor = mes.trim().toLowerCase();

    const formatoNumerico = /^(\d{1,2})\/(\d{2}|\d{4})$/;
    const matchNumerico = valor.match(formatoNumerico);

    if (matchNumerico) {
        const mesNumero = Number(matchNumerico[1]);
        const anoRaw = matchNumerico[2];
        if (mesNumero >= 1 && mesNumero <= 12) {
            const nomeMes = meses[mesNumero - 1];
            const ano = anoRaw.length === 4 ? anoRaw.slice(-2) : anoRaw;
            return `${nomeMes}/${ano}`;
        }
    }

    const formatoNome = /^([a-zçãé]+)\/(\d{2}|\d{4})$/;
    const matchNome = valor.match(formatoNome);
    if (matchNome) {
        const nomeMes = matchNome[1];
        const anoRaw = matchNome[2];
        const ano = anoRaw.length === 4 ? anoRaw.slice(-2) : anoRaw;
        if (meses.includes(nomeMes)) {
            return `${nomeMes}/${ano}`;
        }
    }

    return valor;
};

export const mesReferenciaParaOrdem = (mes: string): number => {
    const normalizado = normalizarMesReferencia(mes);
    const [nomeMes, anoRaw] = normalizado.split("/");
    const mesIndex = meses.indexOf(nomeMes);
    if (mesIndex < 0) return Number.MAX_SAFE_INTEGER;
    const ano = Number(anoRaw?.length === 2 ? `20${anoRaw}` : anoRaw);
    return ano * 100 + (mesIndex + 1);
};