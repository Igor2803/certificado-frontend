import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import {
  ChevronRight, Loader2, Package, MapPin, FileText,
  Layers, DollarSign, Clock, Truck, ArrowLeft,
  RefreshCw, Download, CheckCircle2, AlertCircle
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

interface NfeDetalhe {
  id: number;
  numeroNfe: string;
  serie: string;
  chaveAcesso: string;
  valorTotal: number;
  invoiceCfop: string;
  invoiceDate: string;
  xmlDisponivel: boolean;
  xmlConsultadoEm: string;
}

interface VolumeDetalhe {
  id: number;
  numeroPedidoLoja: string;
  servico: string;
  status: string;
  dataCriacao: string;
  trackingCode: string;
  valorPedido: number;
  pesoReal: number;
  quantidade: number;
  volumeTypeCode: string;
  width: number;
  height: number;
  length: number;
  // Remetente
  remetenteNome: string;
  remetenteRazaoSocial: string;
  remetenteCpfCnpj: string;
  remetenteEndereco: string;
  remetenteNumero: string;
  remetenteBairro: string;
  remetenteCidade: string;
  remetenteEstado: string;
  remetenteCep: string;
  remetenteTelefone: string;
  // Destinatário
  destinatarioNome: string;
  destinatarioRazaoSocial: string;
  destinatarioCpfCnpj: string;
  destinatarioEmail: string;
  destinatarioEndereco: string;
  destinatarioNumero: string;
  destinatarioBairro: string;
  destinatarioCidade: string;
  destinatarioUf: string;
  destinatarioCep: string;
  destinatarioTelefone: string;
  customerShippingCosts: number;
  providerShippingCosts: number;
  estimatedDeliveryDate: string;
  // NF-es
  notasFiscais: NfeDetalhe[];
}

const STATUS_STYLE: Record<string, string> = {
  PENDENTE:    "bg-yellow-100 text-yellow-700 border-yellow-200",
  PROCESSANDO: "bg-blue-100 text-blue-700 border-blue-200",
  ENVIADO:     "bg-indigo-100 text-indigo-700 border-indigo-200",
  ENTREGUE:    "bg-green-100 text-green-700 border-green-200",
  CANCELADO:   "bg-red-100 text-red-700 border-red-200",
};

const SERVICO_STYLE: Record<string, string> = {
  SEDEX:  "bg-orange-50 text-orange-600",
  PAC:    "bg-blue-50 text-blue-600",
  LOGGI:  "bg-purple-50 text-purple-600",
  JADLOG: "bg-green-50 text-green-700",
};

function fmtData(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}
function fmtDataSimples(v: string) {
  if (!v) return "Não informada";
  const [ano, mes, dia] = v.substring(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}
function fmtValor(v: number) {
  if (!v) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function fmtCnpj(v: string) {
  if (!v) return "—";
  const d = v.replace(/\D/g, "");
  if (d.length === 14) return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}
function fmtCep(v: string) {
  if (!v) return "—";
  return v.replace(/^(\d{5})(\d{3})$/, "$1-$2");
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</span>
      <span className="text-sm font-medium text-gray-800">{value || "—"}</span>
    </div>
  );
}

const TABS = [
  { id: "entrega",   label: "Inf. Entrega",    icon: <Truck size={14} /> },
  { id: "fiscal",    label: "Doc. Fiscais",     icon: <FileText size={14} /> },
  { id: "volumes",   label: "Volumes",          icon: <Layers size={14} /> },
  { id: "valores",   label: "Valores",          icon: <DollarSign size={14} /> },
  { id: "historico", label: "Hist. Operações",  icon: <Clock size={14} /> },
];

export default function PedidoDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState("entrega");
  const [pedido, setPedido] = useState<VolumeDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [consultandoNfe, setConsultandoNfe] = useState<number | null>(null);
  const [erroNfe, setErroNfe] = useState<Record<number, string>>({});

  const token     = localStorage.getItem("token");
  const empresaId = localStorage.getItem("empresaId");
  const perfil    = (localStorage.getItem("perfil") || "").toUpperCase().trim();

  const consultarNfe = async (nfeId: number) => {
    setConsultandoNfe(nfeId);
    setErroNfe(prev => ({ ...prev, [nfeId]: "" }));
    try {
      const res = await fetch(`${API_BASE}/api/pedidos/nfe/${nfeId}/consultar`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "X-Empresa-Id": empresaId || "",
          "X-Perfil-Usuario": perfil,
        },
      });
      if (res.ok) {
        // Recarrega o pedido para refletir xmlDisponivel = true
        const res2 = await fetch(`${API_BASE}/api/pedidos/${id}`, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "X-Empresa-Id": empresaId || "",
            "X-Perfil-Usuario": perfil,
          },
        });
        if (res2.ok) setPedido(await res2.json());
      } else {
        const data = await res.json();
        setErroNfe(prev => ({ ...prev, [nfeId]: data.message || "Erro ao consultar SEFAZ." }));
      }
    } catch {
      setErroNfe(prev => ({ ...prev, [nfeId]: "Erro de conexão com o servidor." }));
    } finally {
      setConsultandoNfe(null);
    }
  };

  const baixarXml = (nfeId: number, chave: string) => {
    const url = `${API_BASE}/api/pedidos/nfe/${nfeId}/xml`;
    const a = document.createElement("a");
    a.href = url;
    a.download = `nfe-${chave || nfeId}.xml`;
    // Passa o token via fetch e cria blob para download
    fetch(url, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "X-Empresa-Id": empresaId || "",
        "X-Perfil-Usuario": perfil,
      },
    })
      .then(r => r.blob())
      .then(blob => {
        const blobUrl = URL.createObjectURL(blob);
        a.href = blobUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
      });
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`${API_BASE}/api/pedidos/${id}`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "X-Empresa-Id": empresaId || "",
        "X-Perfil-Usuario": perfil,
      },
    })
      .then((res) => {
        if (res.status === 404) throw new Error("Pedido não encontrado.");
        if (!res.ok) throw new Error(`Erro ${res.status}`);
        return res.json();
      })
      .then(setPedido)
      .catch((e) => setErro(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      <Header />
      <div className="bg-gray-100 min-h-screen">

        {/* Breadcrumb */}
        <div className="bg-white border-b px-4 py-4 sm:px-8 sm:py-5 text-sm text-gray-500 mb-6 shadow-sm">
          <div className="flex items-center gap-2 flex-wrap">
            <span onClick={() => navigate("/dashboard")} className="hover:text-indigo-600 cursor-pointer transition-colors">Home</span>
            <ChevronRight size={12} />
            <span onClick={() => navigate("/pedidos/buscar")} className="hover:text-indigo-600 cursor-pointer transition-colors">Pesquisar Pedidos</span>
            <ChevronRight size={12} />
            <span className="font-medium text-gray-700">
              {pedido ? (pedido.numeroPedidoLoja || `#${pedido.id}`) : `#${id}`}
            </span>
          </div>
        </div>

        <div className="px-4 pb-8 sm:px-8 sm:pb-12 max-w-6xl mx-auto">

          {/* Loading */}
          {loading && (
            <div className="bg-white rounded-xl border border-gray-200 p-20 flex flex-col items-center gap-3">
              <Loader2 size={32} className="animate-spin text-indigo-400" />
              <p className="text-sm text-gray-400">Carregando detalhes...</p>
            </div>
          )}

          {/* Erro */}
          {erro && !loading && (
            <div className="bg-white rounded-xl border border-red-100 p-20 flex flex-col items-center gap-3">
              <p className="text-sm text-red-400 font-medium">{erro}</p>
              <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-xs text-indigo-500 hover:underline">
                <ArrowLeft size={14} /> Voltar
              </button>
            </div>
          )}

          {pedido && !loading && (
            <div className="space-y-4">

              {/* Card de cabeçalho */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                      <Package size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h1 className="text-xl font-black text-gray-800">
                          {pedido.numeroPedidoLoja || `Volume #${pedido.id}`}
                        </h1>
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${STATUS_STYLE[pedido.status] || "bg-gray-100 text-gray-500 border-gray-200"}`}>
                          {pedido.status}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${SERVICO_STYLE[pedido.servico] || "bg-gray-100 text-gray-500"}`}>
                          {pedido.servico}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 flex-wrap">
                        <p className="text-xs text-gray-400">Incluído em {fmtData(pedido.dataCriacao)}</p>
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} className="text-indigo-400" />
                          <span className="text-xs text-gray-400">Previsão de entrega:</span>
                          <span className={`text-xs font-bold ${pedido.estimatedDeliveryDate ? "text-indigo-600" : "text-gray-300"}`}>
                            {fmtDataSimples(pedido.estimatedDeliveryDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-sm text-gray-400 hover:text-indigo-600 transition-colors"
                  >
                    <ArrowLeft size={16} /> Voltar
                  </button>
                </div>

                {/* Rota resumida */}
                <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <MapPin size={14} className="text-gray-400" />
                    <span className="font-medium">{pedido.remetenteNome}</span>
                    <span className="text-gray-400 text-xs">({pedido.remetenteCidade}/{pedido.remetenteEstado})</span>
                  </div>
                  <ChevronRight size={14} className="text-gray-300" />
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <MapPin size={14} className="text-indigo-400" />
                    <span className="font-medium">{pedido.destinatarioNome}</span>
                    <span className="text-gray-400 text-xs">({pedido.destinatarioCidade}/{pedido.destinatarioUf})</span>
                  </div>
                  {pedido.trackingCode && (
                    <>
                      <span className="text-gray-200">|</span>
                      <span className="text-xs text-gray-400 font-mono">Rastreio: <span className="text-gray-600">{pedido.trackingCode}</span></span>
                    </>
                  )}
                </div>
              </div>

              {/* Abas */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex border-b border-gray-100 overflow-x-auto">
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={`flex items-center gap-2 px-5 py-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all border-b-2 ${
                        tab === t.id
                          ? "border-indigo-600 text-indigo-600 bg-indigo-50/30"
                          : "border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {t.icon} {t.label}
                    </button>
                  ))}
                </div>

                <div className="p-6 sm:p-8">

                  {/* ABA: Inf. Entrega */}
                  {tab === "entrega" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Dados do pedido */}
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4 pb-2 border-b border-gray-100">
                          Dados da Entrega
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                          <InfoRow label="Nº do Pedido" value={pedido.numeroPedidoLoja} />
                          <InfoRow label="ID do Volume" value={`#${pedido.id}`} />
                          <InfoRow label="Serviço" value={pedido.servico} />
                          <InfoRow label="Status" value={pedido.status} />
                          <InfoRow label="Data Inclusão" value={fmtData(pedido.dataCriacao)} />
                          <InfoRow label="Código Rastreio" value={pedido.trackingCode} />
                          <InfoRow label="Tipo Volume" value={pedido.volumeTypeCode} />
                          <InfoRow label="Qtd. Volumes" value={pedido.quantidade} />
                        </div>
                      </div>

                      {/* Remetente */}
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4 pb-2 border-b border-gray-100">
                          Remetente (Origem)
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                          <InfoRow label="Nome / Fantasia" value={pedido.remetenteNome} />
                          <InfoRow label="Razão Social" value={pedido.remetenteRazaoSocial} />
                          <InfoRow label="CPF / CNPJ" value={fmtCnpj(pedido.remetenteCpfCnpj)} />
                          <InfoRow label="Telefone" value={pedido.remetenteTelefone} />
                          <div className="col-span-2">
                            <InfoRow
                              label="Endereço"
                              value={`${pedido.remetenteEndereco}, ${pedido.remetenteNumero} — ${pedido.remetenteBairro}, ${pedido.remetenteCidade}/${pedido.remetenteEstado} — CEP ${fmtCep(pedido.remetenteCep)}`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Destinatário */}
                      <div className="lg:col-span-2">
                        <h3 className="text-xs font-black uppercase tracking-widest text-violet-500 mb-4 pb-2 border-b border-gray-100">
                          Destinatário (Destino)
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <InfoRow label="Nome" value={pedido.destinatarioNome} />
                          <InfoRow label="Razão Social" value={pedido.destinatarioRazaoSocial} />
                          <InfoRow label="CPF / CNPJ" value={fmtCnpj(pedido.destinatarioCpfCnpj)} />
                          <InfoRow label="Telefone" value={pedido.destinatarioTelefone} />
                          <InfoRow label="E-mail" value={pedido.destinatarioEmail} />
                          <div className="col-span-2 md:col-span-3">
                            <InfoRow
                              label="Endereço"
                              value={`${pedido.destinatarioEndereco}, ${pedido.destinatarioNumero} — ${pedido.destinatarioBairro}, ${pedido.destinatarioCidade}/${pedido.destinatarioUf} — CEP ${fmtCep(pedido.destinatarioCep)}`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ABA: Doc. Fiscais */}
                  {tab === "fiscal" && (
                    <div className="space-y-4">
                      {pedido.notasFiscais?.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                          <FileText size={32} className="mx-auto mb-3 opacity-30" />
                          <p className="font-medium">Nenhuma nota fiscal vinculada.</p>
                        </div>
                      ) : pedido.notasFiscais.map((nfe) => (
                        <div key={nfe.id} className="border border-gray-100 rounded-xl overflow-hidden">
                          {/* Cabeçalho do card */}
                          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-gray-50/60">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                <FileText size={16} />
                              </div>
                              <div>
                                <p className="font-black text-gray-800 text-sm">
                                  NF-e {nfe.numeroNfe} — Série {nfe.serie}
                                </p>
                                <p className="text-xs text-gray-400">CFOP {nfe.invoiceCfop} · {fmtValor(nfe.valorTotal)}</p>
                              </div>
                            </div>

                            {/* Status XML + ações */}
                            <div className="flex items-center gap-2">
                              {nfe.xmlDisponivel ? (
                                <>
                                  <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                                    <CheckCircle2 size={11} /> XML disponível
                                  </span>
                                  <button
                                    onClick={() => baixarXml(nfe.id, nfe.chaveAcesso)}
                                    className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-all"
                                  >
                                    <Download size={13} /> Baixar XML
                                  </button>
                                  <button
                                    onClick={() => consultarNfe(nfe.id)}
                                    disabled={consultandoNfe === nfe.id}
                                    className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-all"
                                    title="Atualizar XML"
                                  >
                                    <RefreshCw size={13} className={consultandoNfe === nfe.id ? "animate-spin" : ""} />
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => consultarNfe(nfe.id)}
                                  disabled={consultandoNfe === nfe.id || !nfe.chaveAcesso}
                                  className="flex items-center gap-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-1.5 rounded-lg transition-all shadow-sm shadow-indigo-100"
                                >
                                  {consultandoNfe === nfe.id
                                    ? <><Loader2 size={13} className="animate-spin" /> Consultando...</>
                                    : <><RefreshCw size={13} /> Consultar NF-e na SEFAZ</>}
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Erro de consulta */}
                          {erroNfe[nfe.id] && (
                            <div className="flex items-center gap-2 px-5 py-3 bg-red-50 border-t border-red-100 text-xs text-red-600 font-medium">
                              <AlertCircle size={13} className="shrink-0" />
                              {erroNfe[nfe.id]}
                            </div>
                          )}

                          {/* Chave de acesso */}
                          <div className="px-5 py-3 border-t border-gray-100">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Chave de Acesso</p>
                            <p className="font-mono text-xs text-gray-600 break-all">{nfe.chaveAcesso || "—"}</p>
                          </div>

                          {/* Data consultado */}
                          {nfe.xmlConsultadoEm && (
                            <div className="px-5 py-2 bg-green-50/50 border-t border-green-100">
                              <p className="text-[10px] text-green-600 font-medium">
                                Última consulta: {fmtData(nfe.xmlConsultadoEm)}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ABA: Volumes */}
                  {tab === "volumes" && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                      <div className="col-span-2 sm:col-span-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4 pb-2 border-b border-gray-100">
                          Características Físicas
                        </h3>
                      </div>
                      <InfoRow label="Tipo de Volume" value={pedido.volumeTypeCode} />
                      <InfoRow label="Quantidade" value={String(pedido.quantidade)} />
                      <InfoRow label="Peso Real (g)" value={pedido.pesoReal != null ? String(pedido.pesoReal) : "—"} />
                      <InfoRow label="Peso Cubado (g)" value={
                        pedido.width && pedido.height && pedido.length
                          ? ((pedido.width * pedido.height * pedido.length) / 6).toFixed(0)
                          : "—"
                      } />
                      <InfoRow label="Largura (cm)" value={String(pedido.width ?? "—")} />
                      <InfoRow label="Altura (cm)" value={String(pedido.height ?? "—")} />
                      <InfoRow label="Comprimento (cm)" value={String(pedido.length ?? "—")} />
                      <InfoRow
                        label="Cubagem (m³)"
                        value={
                          pedido.width && pedido.height && pedido.length
                            ? ((pedido.width / 100) * (pedido.height / 100) * (pedido.length / 100)).toFixed(4)
                            : "—"
                        }
                      />
                    </div>
                  )}

                  {/* ABA: Valores */}
                  {tab === "valores" && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                      <div className="col-span-2 sm:col-span-3">
                        <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4 pb-2 border-b border-gray-100">
                          Informações Financeiras
                        </h3>
                      </div>
                      <div className="bg-indigo-50 rounded-xl p-4">
                        <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Valor do Pedido</p>
                        <p className="text-2xl font-black text-indigo-700">{fmtValor(pedido.valorPedido)}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Peso Real</p>
                        <p className="text-2xl font-black text-gray-700">{pedido.pesoReal ?? "—"} <span className="text-sm font-medium text-gray-400">g</span></p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total NF-es</p>
                        <p className="text-2xl font-black text-gray-700">
                          {fmtValor(pedido.notasFiscais?.reduce((acc, n) => acc + (n.valorTotal || 0), 0))}
                        </p>
                      </div>

                      <div className="col-span-2 sm:col-span-3 pt-4 border-t border-gray-100">
                        <h3 className="text-xs font-black uppercase tracking-widest text-indigo-500 mb-4">Frete</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                          <div className="bg-blue-50 rounded-xl p-4">
                            <p className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">Frete Cliente (CIF)</p>
                            <p className="text-xl font-black text-blue-700">
                              {pedido.customerShippingCosts ? fmtValor(pedido.customerShippingCosts) : <span className="text-sm text-gray-400">Não informado</span>}
                            </p>
                          </div>
                          <div className="bg-violet-50 rounded-xl p-4">
                            <p className="text-xs font-bold text-violet-400 uppercase tracking-wider mb-1">Frete Transportadora</p>
                            <p className="text-xl font-black text-violet-700">
                              {pedido.providerShippingCosts ? fmtValor(pedido.providerShippingCosts) : <span className="text-sm text-gray-400">Não informado</span>}
                            </p>
                          </div>
                          <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Previsão de Entrega</p>
                            <p className="text-lg font-black text-gray-700">
                              {pedido.estimatedDeliveryDate
                                ? fmtDataSimples(pedido.estimatedDeliveryDate)
                                : <span className="text-sm text-gray-400">Não informada</span>}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ABA: Histórico */}
                  {tab === "historico" && (
                    <div>
                      <div className="text-center py-12 text-gray-400">
                        <Clock size={32} className="mx-auto mb-3 opacity-30" />
                        <p className="font-medium">Histórico de operações em breve.</p>
                        <p className="text-xs mt-1">O rastreamento detalhado de status será exibido aqui.</p>
                      </div>
                      {/* Linha do tempo estática como preview */}
                      <div className="max-w-md mx-auto space-y-0">
                        {[
                          { label: "Pedido recebido no sistema", date: fmtData(pedido.dataCriacao), done: true },
                          { label: "Aguardando emissão", date: "—", done: pedido.status === "PENDENTE" },
                          { label: "Emitido para transportadora", date: "—", done: ["ENVIADO","ENTREGUE"].includes(pedido.status) },
                          { label: "Em rota de entrega", date: "—", done: pedido.status === "ENTREGUE" },
                          { label: "Entregue", date: "—", done: pedido.status === "ENTREGUE" },
                        ].map((ev, i) => (
                          <div key={i} className="flex gap-3">
                            <div className="flex flex-col items-center">
                              <div className={`w-4 h-4 rounded-full border-2 mt-1 shrink-0 ${ev.done ? "bg-indigo-500 border-indigo-500" : "bg-white border-gray-200"}`} />
                              {i < 4 && <div className={`w-0.5 h-8 ${ev.done ? "bg-indigo-200" : "bg-gray-100"}`} />}
                            </div>
                            <div className="pb-6">
                              <p className={`text-sm font-bold ${ev.done ? "text-gray-800" : "text-gray-300"}`}>{ev.label}</p>
                              <p className="text-xs text-gray-400">{ev.date}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
