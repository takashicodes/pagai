import { PedidoRepository } from "@/database/repository/pedido.repository";
import { Pedido } from "@/database/types/pedido";
import { Produto } from "@/database/types/produto";
import { mesReferenciaParaOrdem, normalizarMesReferencia } from "@/helpers/global";

function nomeProdutoItem(it: { produto: number | Produto }): string {
  const p = it.produto;
  if (typeof p === "object" && p && "nome" in p) return (p as Produto).nome || "";
  return typeof p === "number" ? `Produto #${p}` : "";
}

export function escapeHtml(text: string | undefined | null): string {
  if (text == null || text === "") return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mesReferenciaFormatadoLongo(mesNorm: string): string {
  const parts = mesNorm.split("/");
  if (parts.length !== 2) return mesNorm;
  const [mesNome, ano2] = parts;
  const capitalized = mesNome.charAt(0).toUpperCase() + mesNome.slice(1);
  const ano = ano2?.length === 2 ? `20${ano2}` : (ano2 || "");
  return `${capitalized} de ${ano}`;
}

export function formatarDataHoraPt(iso: string): string {
  try {
    return new Date(iso).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function brl(n: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

export function listarMesesUnicosCliente(clienteId: number): string[] {
  const pedidos = PedidoRepository.listarPorCliente(clienteId);
  const map = new Map<string, string>();
  for (const p of pedidos) {
    const m = normalizarMesReferencia(p.mes);
    if (m) map.set(m, m);
  }
  return Array.from(map.values()).sort((a, b) => mesReferenciaParaOrdem(b) - mesReferenciaParaOrdem(a));
}

export function obterPedidosAbertosClienteNoMesCompletos(clienteId: number, mes: string): Pedido[] {
  const resumo = PedidoRepository.listarPorClienteEMes(clienteId, mes);
  return resumo
    .map((p) => PedidoRepository.obterPorId(p.id))
    .filter((p): p is Pedido => p != null);
}

export interface MontarExtratoHtmlParams {
  nomeCliente: string;
  emailCliente?: string;
  celularCliente?: string;
  mesReferencia: string;
  pedidos: Pedido[];
  emitidoEm: Date;
}

export function montarHtmlExtratoDebitos(params: MontarExtratoHtmlParams): string {
  const { nomeCliente, emailCliente, celularCliente, mesReferencia, pedidos, emitidoEm } = params;
  const mesLegivel = mesReferenciaFormatadoLongo(mesReferencia);
  const totalGeral = pedidos.reduce((acc, p) => acc + (p.total || 0), 0);

  const blocosPedidos = pedidos
    .map((pedido) => {
      const itens = pedido.itens || [];
      const linhasItens = itens
        .map(
          (it) => `
          <tr>
            <td>${escapeHtml(nomeProdutoItem(it))}</td>
            <td class="num">${it.quantidade}</td>
            <td class="num">${brl(it.unitario)}</td>
            <td class="num">${brl(it.total)}</td>
          </tr>`
        )
        .join("");

      return `
      <section class="pedido">
        <div class="pedido-top">
          <div>
            <span class="badge">Pedido #${pedido.id}</span>
            <span class="meta">${formatarDataHoraPt(pedido.criado_em)}</span>
          </div>
          <div class="pedido-total">${brl(pedido.total)}</div>
        </div>
        <table class="itens">
          <thead>
            <tr>
              <th>Produto</th>
              <th class="num">Qtd</th>
              <th class="num">Unit.</th>
              <th class="num">Total</th>
            </tr>
          </thead>
          <tbody>
            ${linhasItens || `<tr><td colspan="4" class="muted">Sem itens registrados</td></tr>`}
          </tbody>
        </table>
        <div class="pedido-resumo">
          <span>Subtotal ${brl(pedido.subtotal)}</span>
          ${pedido.desconto > 0 ? `<span>Desconto −${brl(pedido.desconto)}</span>` : ""}
          <strong>Total do pedido ${brl(pedido.total)}</strong>
        </div>
      </section>`;
    })
    .join("");

  const corpoVazio =
    pedidos.length === 0
      ? `<div class="empty-box">
          <p><strong>Nenhum débito em aberto</strong> foi encontrado para <strong>${escapeHtml(mesLegivel)}</strong>.</p>
          <p class="muted">Isso significa que não há pedidos com situação “em aberto” vinculados a este mês de referência.</p>
        </div>`
      : blocosPedidos;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Extrato — ${escapeHtml(nomeCliente)} — ${escapeHtml(mesReferencia)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      font-size: 13px;
      line-height: 1.45;
      margin: 0;
      padding: 28px 32px 40px;
      background: #fff;
    }
    .page { max-width: 720px; margin: 0 auto; }
    .brand {
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #64748b;
      font-weight: 700;
      margin-bottom: 4px;
    }
    h1 {
      font-size: 22px;
      font-weight: 800;
      margin: 0 0 6px;
      color: #0f172a;
    }
    .subtitle { color: #64748b; font-size: 13px; margin-bottom: 20px; }
    .divider {
      height: 3px;
      background: linear-gradient(90deg, #2563eb 0%, #38bdf8 100%);
      border-radius: 2px;
      margin: 0 0 22px;
    }
    .grid-cliente {
      display: table;
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 22px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px 16px;
    }
    .grid-cliente .row { margin-bottom: 6px; }
    .grid-cliente .row:last-child { margin-bottom: 0; }
    .label { color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; }
    .value { font-size: 14px; font-weight: 600; color: #0f172a; }
    .mes-box {
      border: 1px solid #bfdbfe;
      background: #eff6ff;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 22px;
    }
    .mes-box .label { color: #1d4ed8; }
    .mes-box .value { color: #1e3a8a; font-size: 16px; }
    .emitido { font-size: 11px; color: #94a3b8; margin-bottom: 20px; }
    .pedido {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      margin-bottom: 16px;
      overflow: hidden;
    }
    .pedido-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: #f1f5f9;
      border-bottom: 1px solid #e2e8f0;
    }
    .badge {
      font-weight: 800;
      font-size: 12px;
      color: #0f172a;
    }
    .meta { font-size: 11px; color: #64748b; margin-left: 8px; }
    .pedido-total { font-size: 15px; font-weight: 800; color: #2563eb; }
    table.itens { width: 100%; border-collapse: collapse; font-size: 12px; }
    table.itens th {
      text-align: left;
      background: #fff;
      padding: 8px 12px;
      border-bottom: 1px solid #e2e8f0;
      color: #64748b;
      font-weight: 600;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    table.itens td {
      padding: 8px 12px;
      border-bottom: 1px solid #f1f5f9;
    }
    table.itens tr:last-child td { border-bottom: none; }
    .num { text-align: right; white-space: nowrap; }
    .pedido-resumo {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: flex-end;
      align-items: center;
      padding: 10px 14px;
      font-size: 12px;
      color: #475569;
      background: #fafafa;
    }
    .pedido-resumo strong { color: #0f172a; }
    .totais {
      margin-top: 22px;
      padding: 16px 18px;
      background: #0f172a;
      color: #fff;
      border-radius: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .totais span { font-size: 12px; opacity: 0.85; }
    .totais strong { font-size: 18px; }
    .empty-box {
      border: 1px dashed #cbd5e1;
      border-radius: 10px;
      padding: 22px 18px;
      text-align: center;
      color: #334155;
    }
    .empty-box .muted { color: #64748b; font-size: 12px; margin-top: 8px; }
    .muted { color: #64748b; }
    footer {
      margin-top: 28px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      font-size: 10px;
      color: #94a3b8;
      text-align: center;
      line-height: 1.5;
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="brand">Pagai</div>
    <h1>Extrato de débitos</h1>
    <p class="subtitle">Resumo dos pedidos em aberto no mês de referência informado.</p>
    <div class="divider"></div>

    <div class="grid-cliente">
      <div class="row"><span class="label">Cliente</span><br /><span class="value">${escapeHtml(nomeCliente)}</span></div>
      ${emailCliente ? `<div class="row" style="margin-top:10px"><span class="label">E-mail</span><br /><span class="value">${escapeHtml(emailCliente)}</span></div>` : ""}
      ${celularCliente ? `<div class="row" style="margin-top:10px"><span class="label">Celular</span><br /><span class="value">${escapeHtml(celularCliente)}</span></div>` : ""}
    </div>

    <div class="mes-box">
      <div class="label">Mês de referência</div>
      <div class="value">${escapeHtml(mesLegivel)}</div>
      <div style="margin-top:6px;font-size:11px;color:#64748b;">Chave: ${escapeHtml(mesReferencia)}</div>
    </div>

    <p class="emitido">Documento emitido em ${formatarDataHoraPt(emitidoEm.toISOString())}</p>

    ${corpoVazio}

    ${pedidos.length > 0
      ? `<div class="totais">
      <span>Total em aberto (${pedidos.length} pedido${pedidos.length > 1 ? "s" : ""})</span>
      <strong>${brl(totalGeral)}</strong>
    </div>`
      : ""
    }

    <footer>
      Documento gerado pelo aplicativo Pagai. Os valores refletem o cadastro no momento da emissão.<br />
      Dúvidas, responda este extrato ou entre em contato com quem lhe enviou.
    </footer>
  </div>
</body>
</html>`;
}

/** Digits only, with Brazil country code 55 when appropriate, for https://wa.me/ */
export function celularParaWaMe(celular?: string | null): string | null {
  if (!celular?.trim()) return null;
  const d = celular.replace(/\D/g, "");
  if (d.length < 10) return null;
  let n = d;
  if (!n.startsWith("55") && (n.length === 10 || n.length === 11)) {
    n = `55${n}`;
  }
  if (n.length < 12 || n.length > 14) return null;
  return n;
}
