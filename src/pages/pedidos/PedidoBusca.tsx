import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import {
  Search, Package, Loader2, MapPin, ArrowRight, Download, Copy, Eye
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

interface VolumeResumo {
  id: number;
  numeroPedidoLoja: string;
  servico: string;
  status: string;
  dataCriacao: string;
  valorPedido: number;
  quantidade: number;
  remetenteNome: string;
  remetenteCidade: string;
  destinatarioNome: string;
  destinatarioCidade: string;
  trackingCode: string;
}

const STATUS_STYLE: Record<string, string> = {
  PENDENTE:    "bg-yellow-100 text-yellow-700",
  PROCESSANDO: "bg-blue-100 text-blue-700",
  ENVIADO:     "bg-indigo-100 text-indigo-700",
  ENTREGUE:    "bg-green-100 text-green-700",
  CANCELADO:   "bg-red-100 text-red-700",
};

const SERVICO_STYLE: Record<string, string> = {
  SEDEX:  "bg-orange-50 text-orange-600",
  PAC:    "bg-blue-50 text-blue-600",
  LOGGI:  "bg-purple-50 text-purple-600",
  JADLOG: "bg-green-50 text-green-700",
};

function fmtData(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function fmtValor(v: number) {
  if (!v) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function PedidoBusca() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const qUrl = searchParams.get("q") || "";

  const [inputText, setInputText] = useState(qUrl);
  const [resultados, setResultados] = useState<VolumeResumo[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscado, setBuscado] = useState(false);

  const token     = localStorage.getItem("token");
  const empresaId = localStorage.getItem("empresaId");
  const perfil    = (localStorage.getItem("perfil") || "").toUpperCase().trim();

  function buscar(termo: string) {
    if (!termo.trim()) return;
    setLoading(true);
    setErro(null);
    setBuscado(true);

    fetch(`${API_BASE}/api/pedidos/buscar?q=${encodeURIComponent(termo.trim())}`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "X-Empresa-Id": empresaId || "",
        "X-Perfil-Usuario": perfil,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Erro ${res.status}`);
        return res.json();
      })
      .then((data) => setResultados(Array.isArray(data) ? data : []))
      .catch(() => setErro("Não foi possível realizar a busca. Verifique sua conexão."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (qUrl) {
      setInputText(qUrl);
      buscar(qUrl);
    }
  }, [qUrl]);

  function handleBuscar() {
    if (!inputText.trim()) return;
    navigate(`/pedidos/buscar?q=${encodeURIComponent(inputText.trim())}`);
  }

  return (
    <>
      <Header />
      <div className="bg-gray-100 min-h-screen">

        {/* Breadcrumb */}
        <div className="bg-white border-b px-4 py-4 sm:px-8 sm:py-5 text-sm text-gray-500 mb-6 shadow-sm">
          <div className="flex items-center gap-2">
            <span
              onClick={() => navigate("/dashboard")}
              className="hover:text-indigo-600 cursor-pointer transition-colors"
            >
              Home
            </span>
            <span className="text-gray-300">/</span>
            <span className="text-gray-400">Gestão</span>
            <span className="text-gray-300">/</span>
            <span className="font-medium text-gray-700">Pesquisar Pedidos</span>
          </div>
        </div>

        <div className="px-4 pb-8 sm:px-8 sm:pb-12">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

            {/* Toolbar */}
            <div className="flex flex-wrap justify-between items-center p-6 gap-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all cursor-pointer">
                  <Copy className="w-4 h-4" /> Copiar
                </button>
                <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all cursor-pointer">
                  <Download className="w-4 h-4" /> Exportar
                </button>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:min-w-96">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    placeholder="Nº pedido, CPF/CNPJ destinatário, NF-e..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleBuscar()}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-gray-50"
                  />
                </div>
                <button
                  onClick={handleBuscar}
                  disabled={loading}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 shrink-0"
                >
                  {loading
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <Search className="w-4 h-4 stroke-[2.5px]" />}
                  Buscar
                </button>
              </div>
            </div>

            {/* Tabela */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50/50 text-gray-400 uppercase text-[10px] font-bold tracking-widest">
                  <tr>
                    <th className="px-6 py-4 text-left border-b">ID</th>
                    <th className="px-6 py-4 text-left border-b">Nº Pedido</th>
                    <th className="px-6 py-4 text-left border-b">Serviço</th>
                    <th className="px-6 py-4 text-left border-b">Status</th>
                    <th className="px-6 py-4 text-left border-b">Remetente → Destinatário</th>
                    <th className="px-6 py-4 text-left border-b">Data</th>
                    <th className="px-6 py-4 text-right border-b">Valor</th>
                    <th className="px-6 py-4 text-right border-b">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {resultados.map((v) => (
                    <tr key={v.id} className="hover:bg-indigo-50/30 transition-colors group">

                      <td className="px-6 py-4 text-gray-400 font-mono text-xs">#{v.id}</td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100 transition-colors">
                            <Package size={16} />
                          </div>
                          <div>
                            <div className="text-gray-900 font-bold">{v.numeroPedidoLoja || `—`}</div>
                            {v.trackingCode && (
                              <div className="text-[10px] text-gray-400 font-mono">{v.trackingCode}</div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${SERVICO_STYLE[v.servico] || "bg-gray-100 text-gray-500"}`}>
                          {v.servico}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${STATUS_STYLE[v.status] || "bg-gray-100 text-gray-500"}`}>
                          {v.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="min-w-0">
                            <div className="font-medium text-gray-800 truncate max-w-32">{v.remetenteNome}</div>
                            <div className="flex items-center gap-1 text-[10px] text-gray-400">
                              <MapPin size={10} /> {v.remetenteCidade}
                            </div>
                          </div>
                          <ArrowRight size={14} className="text-gray-300 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-medium text-gray-800 truncate max-w-32">{v.destinatarioNome}</div>
                            <div className="flex items-center gap-1 text-[10px] text-indigo-400">
                              <MapPin size={10} /> {v.destinatarioCidade}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">
                        {fmtData(v.dataCriacao)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="font-bold text-gray-800">{fmtValor(v.valorPedido)}</div>
                        <div className="text-[10px] text-gray-400">{v.quantidade} vol.</div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => navigate(`/pedidos/detalhe/${v.id}`)}
                          className="flex items-center gap-1.5 ml-auto text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-all text-xs font-bold"
                          title="Ver detalhes"
                        >
                          <Eye size={14} /> Detalhar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Estados: loading, erro, vazio, inicial */}
              {loading && (
                <div className="p-16 flex flex-col items-center gap-3">
                  <Loader2 size={28} className="animate-spin text-indigo-400" />
                  <p className="text-sm text-gray-400">Buscando pedidos...</p>
                </div>
              )}

              {erro && !loading && (
                <div className="p-16 text-center">
                  <p className="text-sm text-red-400 font-medium">{erro}</p>
                </div>
              )}

              {!loading && !erro && buscado && resultados.length === 0 && (
                <div className="p-20 text-center">
                  <div className="inline-flex p-4 bg-gray-50 rounded-full mb-4 text-gray-300">
                    <Search size={32} />
                  </div>
                  <p className="text-gray-400 font-medium">Nenhum pedido encontrado com esses termos.</p>
                  <p className="text-xs text-gray-300 mt-1">Tente o número do pedido, CPF/CNPJ do destinatário ou chave NF-e.</p>
                </div>
              )}

              {!loading && !buscado && (
                <div className="p-20 text-center">
                  <div className="inline-flex p-4 bg-indigo-50 rounded-full mb-4 text-indigo-300">
                    <Search size={32} />
                  </div>
                  <p className="text-gray-400 font-medium">Digite um termo e clique em Buscar</p>
                  <p className="text-xs text-gray-300 mt-1">Pesquise por número do pedido, CPF/CNPJ ou chave NF-e.</p>
                </div>
              )}

              {!loading && !erro && resultados.length > 0 && (
                <div className="px-6 py-3 bg-gray-50/50 border-t border-gray-100 text-xs text-gray-400">
                  {resultados.length} resultado{resultados.length !== 1 ? "s" : ""} encontrado{resultados.length !== 1 ? "s" : ""}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
