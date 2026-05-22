import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText, User, Package, Truck,
  Search, Save, ArrowRight, Layers, Trash2, Loader2, Ruler,
  AlertCircle, CheckCircle2, UserPlus, CheckCheck, Home, PlusCircle,
  Calculator, Clock, MapPin, RefreshCw
} from "lucide-react";
import Header from "../../components/Header";

const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

type BuscaStatus = "idle" | "encontrado" | "nao_encontrado" | "erro";

export default function CadastroPedidoDetalhado() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("definicao");
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const [statusRemetente, setStatusRemetente] = useState<BuscaStatus>("idle");
  const [statusDestinatario, setStatusDestinatario] = useState<BuscaStatus>("idle");

  const empresaIdLogada = localStorage.getItem("empresaId");
  const token = localStorage.getItem("token");
  const perfilLogado = (localStorage.getItem("perfil") || "").toUpperCase().trim();
const [showSuccessModal, setShowSuccessModal] = useState(false);
const [pedidoSalvoNumero, setPedidoSalvoNumero] = useState("");
  const [formData, setFormData] = useState({
    servico: "NORMAL",
    shipment_order_type: "SEDEX",
    sales_channel: "ecommerce",
    tomadorConfigurado: "NAO",
    remetente: {
      cnpj: "", razaoSocial: "", nomeFantasia: "", inscricaoMunicipal: "",
      inscricaoEstadual: "", cep: "", endereco: "", numero: "",
      complemento: "", bairro: "", cidade: "", uf: "", telefone: "", email: ""
    },
    destinatario: {
      cnpj: "", razaoSocial: "", nomeFantasia: "", email: "",
      cep: "", endereco: "", numero: "", complemento: "",
      bairro: "", cidade: "", uf: "", telefone: ""
    },
    frete: {
      delivery_method_id: "",
      customer_shipping_costs: "",
      provider_shipping_costs: "",
      estimated_delivery_date: "",
      scheduled: false,
      shipped_date: new Date().toISOString().split('T')[0],
    },
    notasFiscais: [] as any[],
    volumes: [] as any[]
  });

  const [tempNfe, setTempNfe] = useState({
    numero: "", serie: "", chave: "", valor: "",
    data: new Date().toISOString().split('T')[0], cfop: "6108"
  });

  const [pacotesFrete, setPacotesFrete] = useState<string[]>([]);
  const [pacoteSelecionado, setPacoteSelecionado] = useState("");
  const [freteLoading, setFreteLoading] = useState(false);
  const [freteResultado, setFreteResultado] = useState<{
    sedex: { preco: number; prazo: number | null; regiao: string | null } | null;
    pac: { preco: number; prazo: number | null; regiao: string | null } | null;
    pesoKg: number;
    ufOrig: string;
    ufDest: string;
  } | null>(null);

  const [tempVolume, setTempVolume] = useState({
    numeroPedidoLoja: "", valorPedido: "", pesoReal: "",
    width: "10", height: "10", length: "10",
    volume_type_code: "BOX", quantidade: "1"
  });

  const mDocumento = (v: string) => {
    v = v.replace(/\D/g, "");
    if (v.length <= 11) {
      return v.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2").substring(0, 14);
    } else {
      return v.replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2").substring(0, 18);
    }
  };

  const mCEP = (v: string) => v.replace(/\D/g, "").replace(/^(\d{5})(\d)/, "$1-$2").substring(0, 9);

  const mMoeda = (v: string) => {
    const digits = v.replace(/\D/g, "");
    if (!digits) return "";
    const num = parseInt(digits, 10) / 100;
    return num.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const mChaveNFe = (v: string) =>
    v.replace(/\D/g, "").substring(0, 44).replace(/(\d{4})(?=\d)/g, "$1 ");

  const parseMoeda = (v: string) =>
    (parseFloat(v.replace(/\./g, "").replace(",", ".")) || 0).toFixed(2);

  const tabs = [
    { id: "definicao", label: "Definição", icon: <FileText size={14}/> },
    { id: "remetente", label: "Remetente", icon: <User size={14}/> },
    { id: "destinatario", label: "Destinatário", icon: <User size={14}/> },
    { id: "notas", label: "Notas Fiscais", icon: <FileText size={14}/> },
    { id: "volumes", label: "Volumes", icon: <Layers size={14}/> },
    { id: "frete", label: "Frete", icon: <Truck size={14}/> },
  ];

  useEffect(() => {
    if (empresaIdLogada) buscarRemetente(empresaIdLogada, true);
  }, [empresaIdLogada]);

  useEffect(() => {
    fetch(`${API_BASE}/api/correios/pacotes`, {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(r => r.ok ? r.json() : [])
      .then((d: string[]) => {
        const lista = d.filter(Boolean);
        setPacotesFrete(lista);
        if (lista.length > 0) setPacoteSelecionado(lista[0]);
      })
      .catch(() => {});
  }, []);

  const calcularFrete = async () => {
    const ufOrig = formData.remetente.uf.toUpperCase().trim();
    const ufDest = formData.destinatario.uf.toUpperCase().trim();
    if (!ufOrig || !ufDest) return;

    const pesoTotalG = formData.volumes.reduce((s, v) => s + (parseFloat(v.pesoReal) || 0), 0);
    const pesoKg = pesoTotalG > 0 ? pesoTotalG / 1000 : 0.3;
    const pacote = pacoteSelecionado || pacotesFrete[0] || "";
    const cepDestNum = parseInt(formData.destinatario.cep.replace(/\D/g, "") || "0", 10);

    setFreteLoading(true);
    setFreteResultado(null);
    try {
      const h = { "Authorization": `Bearer ${token}`, "X-Empresa-Id": empresaIdLogada || "" };
      const enc = encodeURIComponent;

      const [rSedexA, rPacA] = await Promise.all([
        fetch(`${API_BASE}/api/abrangencia/gerar?uf=${ufOrig}&servico=SEDEX+COMPLOG`, { headers: h }),
        fetch(`${API_BASE}/api/abrangencia/gerar?uf=${ufOrig}&servico=PAC+COMPLOG`, { headers: h }),
      ]);
      const [sedexAbr, pacAbr] = await Promise.all([
        rSedexA.ok ? rSedexA.json() : [],
        rPacA.ok ? rPacA.json() : [],
      ]);

      const matchCep = (abr: any[]): { prazo: number | null; regiao: string | null } => {
        if (!abr?.length) return { prazo: null, regiao: null };
        const destRows = abr.filter((a: any) => a.ufdestino?.toUpperCase() === ufDest);
        if (cepDestNum > 0) {
          for (const row of destRows) {
            const ini = parseInt((row.cepInicial || "").replace(/\D/g, "") || "0", 10);
            const fim = parseInt((row.cepFinal || "").replace(/\D/g, "") || "0", 10);
            if (cepDestNum >= ini && cepDestNum <= fim) {
              return { prazo: row.prazo ?? null, regiao: row.regiao ?? null };
            }
          }
        }
        const first = destRows[0];
        return { prazo: first?.prazo ?? null, regiao: first?.regiao ?? null };
      };

      const sedexMatch = matchCep(sedexAbr);
      const pacMatch = matchCep(pacAbr);
      const toTipoDestino = (regiao: string | null) => regiao === "CAPITAL" ? "Capital" : "Interior";

      const [rSedexP, rPacP] = await Promise.all([
        fetch(`${API_BASE}/api/correios/tabela-precos?ufOrigem=${ufOrig}&servico=SEDEX&pacote=${enc(pacote)}&tipoDestino=${toTipoDestino(sedexMatch.regiao)}`, { headers: h }),
        fetch(`${API_BASE}/api/correios/tabela-precos?ufOrigem=${ufOrig}&servico=PAC&pacote=${enc(pacote)}&tipoDestino=${toTipoDestino(pacMatch.regiao)}`, { headers: h }),
      ]);
      const [sedexRows, pacRows] = await Promise.all([
        rSedexP.ok ? rSedexP.json() : [],
        rPacP.ok ? rPacP.json() : [],
      ]);

      // Positional index matching PESOS_PADRAO: [0.3, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ∞]
      const LIMITES_KG = [0.3, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, Infinity];
      const buscarPreco = (rows: any[]): number => {
        if (!rows?.length) return 0;
        const idx = LIMITES_KG.findIndex(lim => pesoKg <= lim);
        const row = rows[idx >= 0 ? Math.min(idx, rows.length - 1) : rows.length - 1];
        return row?.precos?.[ufDest] ?? 0;
      };

      setFreteResultado({
        sedex: { preco: buscarPreco(sedexRows), prazo: sedexMatch.prazo, regiao: sedexMatch.regiao },
        pac:   { preco: buscarPreco(pacRows),   prazo: pacMatch.prazo,   regiao: pacMatch.regiao   },
        pesoKg, ufOrig, ufDest,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setFreteLoading(false);
    }
  };

  const usarFrete = (tipo: "SEDEX" | "PAC") => {
    const dados = tipo === "SEDEX" ? freteResultado?.sedex : freteResultado?.pac;
    if (!dados) return;
    const precoFmt = dados.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    let entrega = "";
    if (dados.prazo) {
      const d = new Date();
      d.setDate(d.getDate() + dados.prazo);
      entrega = d.toISOString().split("T")[0];
    }
    setFormData(prev => ({
      ...prev,
      shipment_order_type: tipo,
      frete: { ...prev.frete, provider_shipping_costs: precoFmt, estimated_delivery_date: entrega }
    }));
  };

  // Busca remetente: tenta remetentes → clientes → empresas
  const buscarRemetente = async (identificador: string, isInitialLoad = false) => {
    if (!identificador) return;
    setLoading(true);
    setStatusRemetente("idle");
    const valorLimpo = identificador.replace(/\D/g, "");

    const urls = isInitialLoad
      ? [
          `${API_BASE}/api/empresas/${valorLimpo}`,
          `${API_BASE}/api/clientes/cnpj/${valorLimpo}`,
          `${API_BASE}/api/remetentes/cnpj/${valorLimpo}`,
        ]
      : [
          `${API_BASE}/api/remetentes/cnpj/${valorLimpo}`,
          `${API_BASE}/api/clientes/cnpj/${valorLimpo}`,
          `${API_BASE}/api/empresas/cnpj/${valorLimpo}`,
        ];

    try {
      let found = false;
      for (const url of urls) {
        const res = await fetch(url, {
          headers: { "Authorization": `Bearer ${token}`, "X-Empresa-Id": empresaIdLogada || "", "X-Perfil-Usuario": perfilLogado }
        });
        if (res.ok) {
          const data = await res.json();
          setFormData(prev => ({
            ...prev,
            remetente: {
              ...prev.remetente,
              ...data,
              cnpj: mDocumento(data.documento || data.cnpj || data.cpfCnpj || valorLimpo),
              uf: data.uf || data.estado || "",
              nomeFantasia: data.nomeFantasia || data.nome || "",
              razaoSocial: data.razaoSocial || "",
              cep: mCEP(data.cep || ""),
              endereco: data.endereco || "",
              numero: data.numero || "",
              complemento: data.complemento || "",
              bairro: data.bairro || "",
              cidade: data.cidade || "",
              telefone: data.telefone || "",
              email: data.email || "",
            }
          }));
          setStatusRemetente("encontrado");
          found = true;
          break;
        }
      }
      if (!found) setStatusRemetente("nao_encontrado");
    } catch {
      setStatusRemetente("erro");
    } finally {
      setLoading(false);
    }
  };

  // Busca destinatário: somente tabela destinatários
  const buscarDestinatario = async (identificador: string) => {
  if (!identificador) return;
  setLoading(true);
  setStatusDestinatario("idle");
  const valorLimpo = identificador.replace(/\D/g, "");

  try {
    // Tenta pelo CPF/CNPJ limpo
    const res = await fetch(`${API_BASE}/api/destinatarios/cpf-cnpj/${valorLimpo}`, {
      headers: { 
        "Authorization": `Bearer ${token}`, 
        "X-Empresa-Id": empresaIdLogada || "", 
        "X-Perfil-Usuario": perfilLogado 
      }
    });

    // Se não achou com a rota nova, tenta a antiga como fallback
    let data = null;
    if (res.ok) {
      data = await res.json();
    } else {
      const res2 = await fetch(`${API_BASE}/api/destinatarios/cnpj/${valorLimpo}`, {
        headers: { 
          "Authorization": `Bearer ${token}`, 
          "X-Empresa-Id": empresaIdLogada || "", 
          "X-Perfil-Usuario": perfilLogado 
        }
      });
      if (res2.ok) data = await res2.json();
    }

    if (data) {
      setFormData(prev => ({
        ...prev,
        destinatario: {
          ...prev.destinatario,
          // cpf_cnpj é o campo no banco
          cnpj: mDocumento(data.cpf_cnpj || data.cpfCnpj || data.cnpj || data.documento || valorLimpo),
          // nome é o campo no banco
          nomeFantasia: data.nome || data.nomeFantasia || data.nomeCompleto || "",
          razaoSocial: data.razao_social || data.razaoSocial || "",
          cep: mCEP(data.cep || ""),
          endereco: data.endereco || data.logradouro || "",
          numero: data.numero || "",
          complemento: data.complemento || "",
          bairro: data.bairro || "",
          cidade: data.cidade || data.localidade || "",
          uf: data.uf || data.estado || "",
          telefone: data.telefone || "",
          email: data.email || "",
        }
      }));
      setStatusDestinatario("encontrado");
    } else {
      setStatusDestinatario("nao_encontrado");
    }
  } catch {
    setStatusDestinatario("erro");
  } finally {
    setLoading(false);
  }
};

  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>, tipo: "remetente" | "destinatario") => {
    const val = mCEP(e.target.value);
    setFormData(prev => ({ ...prev, [tipo]: { ...prev[tipo], cep: val } }));

    if (val.replace(/\D/g, "").length === 8) {
      const cepLimpo = val.replace(/\D/g, "");
      setLoadingCep(true);

      const preencherEndereco = (data: { logradouro?: string; bairro?: string; localidade?: string; uf?: string }) => {
        setFormData(prev => ({
          ...prev,
          [tipo]: {
            ...prev[tipo],
            endereco: data.logradouro || "",
            bairro: data.bairro || "",
            cidade: data.localidade || "",
            uf: data.uf || "",
          }
        }));
      };

      try {
        // Tenta Correios primeiro
        const resCorreios = await fetch(`${API_BASE}/api/empresas/${empresaIdLogada}/consulta-cep/${cepLimpo}`, {
          headers: { "Authorization": `Bearer ${token}`, "X-Empresa-Id": String(empresaIdLogada), "X-Perfil-Usuario": perfilLogado }
        });
        if (resCorreios.ok) {
          const data = await resCorreios.json();
          if (data && data.logradouro) {
            preencherEndereco(data);
            return;
          }
        }
        throw new Error("Correios sem dados");
      } catch {
        // Fallback: viaCEP
        try {
          const resVia = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
          if (resVia.ok) {
            const data = await resVia.json();
            if (!data.erro) preencherEndereco(data);
          }
        } catch (err) { console.error("Erro CEP:", err); }
      } finally {
        setLoadingCep(false);
      }
    }
  };

  const handleNext = () => {
    const currentIndex = tabs.findIndex(t => t.id === activeTab);
    if (currentIndex < tabs.length - 1) setActiveTab(tabs[currentIndex + 1].id);
  };

 const handleSavePedido = async () => {
  const remetenteOk = formData.remetente.cnpj && formData.remetente.nomeFantasia;
  const destinatarioOk = formData.destinatario.cnpj && formData.destinatario.nomeFantasia;
  const volumesOk = formData.volumes.length > 0 && formData.volumes[0].numeroPedidoLoja;
  const notasOk = formData.notasFiscais.length > 0 && formData.notasFiscais[0].numero;

  if (!remetenteOk || !destinatarioOk || !volumesOk || !notasOk) {
    alert("Ops! Preencha os dados de Remetente, Destinatário, pelo menos um Volume e uma Nota Fiscal antes de salvar.");
    return;
  }

  setLoading(true);
  try {
    const payload = {
      servico: formData.shipment_order_type,
      sales_channel: formData.sales_channel,
      remetente: { ...formData.remetente },
      destinatario: formData.destinatario,
      volumes: formData.volumes.map(v => ({
        ...v,
        pesoReal: parseFloat(v.pesoReal) || 0,
        valorPedido: parseMoeda(v.valorPedido),
      })),
      notasFiscais: formData.notasFiscais.map(nf => ({
        ...nf,
        valor: parseMoeda(nf.valor),
      })),
      frete: {
        ...formData.frete,
        customer_shipping_costs: parseMoeda(formData.frete.customer_shipping_costs),
        provider_shipping_costs: parseMoeda(formData.frete.provider_shipping_costs),
      },
    };
    const response = await fetch(`${API_BASE}/api/pedidos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "X-Empresa-Id": empresaIdLogada || "",
        "X-Perfil-Usuario": perfilLogado
      },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (response.ok) {
      setPedidoSalvoNumero(formData.volumes[0]?.numeroPedidoLoja || "");
      setShowSuccessModal(true);
    } else {
      alert("Erro no servidor: " + (result.message || "Erro desconhecido"));
    }
  } catch (error) {
    console.error("Erro ao conectar com a API:", error);
    alert("Não foi possível conectar ao servidor. Verifique se o Backend está rodando.");
  } finally {
    setLoading(false);
  }
};

  const inputClass = "w-full px-3 py-2 bg-white border border-gray-300 rounded text-sm focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none transition-all placeholder:text-gray-300";
  const labelClass = "text-[12px] text-gray-600 mb-1 block font-medium";
  const sectionTitleClass = "text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2";
  const tabClass = (id: string) => `flex items-center gap-2 px-4 py-3 text-[13px] transition-all border-b-2 whitespace-nowrap ${activeTab === id ? "border-indigo-600 text-indigo-600 font-bold bg-indigo-50/30" : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`;

  // Componente de aviso de busca
  const BuscaAviso = ({ status, tipo }: { status: BuscaStatus, tipo: "remetente" | "destinatario" }) => {
    if (status === "idle") return null;

    if (status === "encontrado") return (
      <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg px-4 py-3 mt-1 animate-in fade-in duration-300">
        <CheckCircle2 size={18} className="text-green-500 shrink-0" />
        <div>
          <p className="text-[12px] font-bold text-green-700">Cadastro encontrado!</p>
          <p className="text-[11px] text-green-600">Os dados foram preenchidos automaticamente. Verifique e ajuste se necessário.</p>
        </div>
      </div>
    );

    if (status === "nao_encontrado") return (
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mt-1 animate-in fade-in duration-300">
        <UserPlus size={18} className="text-amber-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-[12px] font-bold text-amber-700">
            {tipo === "remetente" ? "Remetente não encontrado" : "Destinatário não encontrado"}
          </p>
          <p className="text-[11px] text-amber-600">
            Nenhum cadastro foi localizado para este CPF/CNPJ.
            Preencha os campos manualmente abaixo ou{" "}
            <span className="font-bold underline cursor-pointer">
              {tipo === "remetente"
                ? "cadastre o remetente primeiro."
                : "cadastre o destinatário primeiro."}
            </span>
          </p>
        </div>
      </div>
    );

    if (status === "erro") return (
      <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mt-1 animate-in fade-in duration-300">
        <AlertCircle size={18} className="text-red-500 shrink-0" />
        <div>
          <p className="text-[12px] font-bold text-red-700">Erro na conexão</p>
          <p className="text-[11px] text-red-600">Não foi possível consultar o servidor. Verifique sua conexão e tente novamente.</p>
        </div>
      </div>
    );

    return null;
  };
const handleNovosPedido = () => {
  setShowSuccessModal(false);
  setActiveTab("definicao");
  setStatusRemetente("idle");
  setStatusDestinatario("idle");
  setFormData({
    servico: "NORMAL",
    shipment_order_type: "SEDEX",
    sales_channel: "ecommerce",
    tomadorConfigurado: "NAO",
    remetente: {
      cnpj: "", razaoSocial: "", nomeFantasia: "", inscricaoMunicipal: "",
      inscricaoEstadual: "", cep: "", endereco: "", numero: "",
      complemento: "", bairro: "", cidade: "", uf: "", telefone: "", email: ""
    },
    destinatario: {
      cnpj: "", razaoSocial: "", nomeFantasia: "", email: "",
      cep: "", endereco: "", numero: "", complemento: "",
      bairro: "", cidade: "", uf: "", telefone: ""
    },
    frete: {
      delivery_method_id: "",
      customer_shipping_costs: "",
      provider_shipping_costs: "",
      estimated_delivery_date: "",
      scheduled: false,
      shipped_date: new Date().toISOString().split('T')[0],
    },
    notasFiscais: [],
    volumes: []
  });
  setTempNfe({ numero: "", serie: "", chave: "", valor: "", data: new Date().toISOString().split('T')[0], cfop: "6108" });
  setTempVolume({ numeroPedidoLoja: "", valorPedido: "", pesoReal: "", width: "10", height: "10", length: "10", volume_type_code: "BOX", quantidade: "1" });
};
  return (
    <>
    <div className="bg-[#f8f9fa] min-h-screen flex flex-col font-sans">
      <Header />

      <div className="bg-white border-b px-4 py-4 sm:px-8 sm:py-5 text-sm text-gray-500 shadow-sm flex items-center gap-2">
        <span>Home</span> <span className="text-gray-300">/</span>
        <span className="font-medium text-gray-700">Cadastro detalhado</span>
      </div>

      <div className="flex-1 flex flex-col p-4">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col flex-1 overflow-hidden">

          <div className="px-2 border-b border-gray-200 bg-white flex overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={tabClass(tab.id)}>
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4 sm:p-8 overflow-y-auto">
            <form className="max-w-full space-y-6" onSubmit={(e) => e.preventDefault()}>

              {/* ── DEFINIÇÃO ── */}
              {activeTab === "definicao" && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                    <div>
                      <label className={labelClass}>Tipo de Serviço:</label>
                      <select className={inputClass} value={formData.shipment_order_type} onChange={e => setFormData({...formData, shipment_order_type: e.target.value})}>
                        <option value="SEDEX">SEDEX</option>
                        <option value="PAC">PAC</option>
                        <option value="LOGGI">LOGGI</option>
                        <option value="JADLOG">JADLOG</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Canal de Venda:</label>
                      <input className={inputClass} value={formData.sales_channel} onChange={e => setFormData({...formData, sales_channel: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>Considerar o tomador/pagador configurado no cadastro:</label>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => setFormData({...formData, tomadorConfigurado: formData.tomadorConfigurado === "SIM" ? "NAO" : "SIM"})} className={`w-12 h-6 rounded-full transition-all flex items-center px-1 ${formData.tomadorConfigurado === "SIM" ? "bg-indigo-600" : "bg-gray-300"}`}>
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all ${formData.tomadorConfigurado === "SIM" ? "translate-x-6" : "translate-x-0"}`} />
                      </button>
                      <span className={`text-sm font-bold ${formData.tomadorConfigurado === "SIM" ? "text-indigo-600" : "text-gray-500"}`}>{formData.tomadorConfigurado}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ── REMETENTE ── */}
              {activeTab === "remetente" && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-4">
                        <label className={labelClass}>CPF/CNPJ:</label>
                        <div className="flex gap-1">
                          <input
                            className={inputClass}
                            value={formData.remetente.cnpj}
                            onChange={e => {
                              setFormData({...formData, remetente: {...formData.remetente, cnpj: mDocumento(e.target.value)}});
                              setStatusRemetente("idle");
                            }}
                            placeholder="000.000.000-00"
                          />
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => buscarRemetente(formData.remetente.cnpj)}
                            className="px-3 border border-gray-300 rounded bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 transition-colors disabled:opacity-50"
                          >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16}/>}
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">Busca em: Remetentes, Clientes e Empresas</p>
                      </div>
                    </div>
                    <BuscaAviso status={statusRemetente} tipo="remetente" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className={labelClass}>Razão Social:</label><input className={inputClass} value={formData.remetente.razaoSocial} onChange={e => setFormData({...formData, remetente: {...formData.remetente, razaoSocial: e.target.value}})} /></div>
                    <div><label className={labelClass}>Nome Fantasia:</label><input className={inputClass} value={formData.remetente.nomeFantasia} onChange={e => setFormData({...formData, remetente: {...formData.remetente, nomeFantasia: e.target.value}})} /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className={labelClass}>Inscrição Municipal:</label><input className={inputClass} value={formData.remetente.inscricaoMunicipal} onChange={e => setFormData({...formData, remetente: {...formData.remetente, inscricaoMunicipal: e.target.value}})} /></div>
                    <div><label className={labelClass}>Inscrição Estadual:</label><input className={inputClass} value={formData.remetente.inscricaoEstadual} onChange={e => setFormData({...formData, remetente: {...formData.remetente, inscricaoEstadual: e.target.value}})} /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-2"><label className={labelClass}>CEP:</label><input className={inputClass} value={formData.remetente.cep} onChange={e => handleCepChange(e, "remetente")} /></div>
                    <div className="md:col-span-5"><label className={labelClass}>Endereço:</label><input className={inputClass} value={formData.remetente.endereco} onChange={e => setFormData({...formData, remetente: {...formData.remetente, endereco: e.target.value}})} /></div>
                    <div className="md:col-span-2"><label className={labelClass}>Número:</label><input className={inputClass} value={formData.remetente.numero} onChange={e => setFormData({...formData, remetente: {...formData.remetente, numero: e.target.value}})} /></div>
                    <div className="md:col-span-3"><label className={labelClass}>Complemento:</label><input className={inputClass} value={formData.remetente.complemento} onChange={e => setFormData({...formData, remetente: {...formData.remetente, complemento: e.target.value}})} /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4"><label className={labelClass}>Bairro:</label><input className={inputClass} value={formData.remetente.bairro} onChange={e => setFormData({...formData, remetente: {...formData.remetente, bairro: e.target.value}})} /></div>
                    <div className="md:col-span-2"><label className={labelClass}>Estado:</label><input className={inputClass} value={formData.remetente.uf} onChange={e => setFormData({...formData, remetente: {...formData.remetente, uf: e.target.value}})} /></div>
                    <div className="md:col-span-3"><label className={labelClass}>Cidade:</label><input className={inputClass} value={formData.remetente.cidade} onChange={e => setFormData({...formData, remetente: {...formData.remetente, cidade: e.target.value}})} /></div>
                    <div className="md:col-span-3"><label className={labelClass}>Telefone:</label><input className={inputClass} value={formData.remetente.telefone} onChange={e => setFormData({...formData, remetente: {...formData.remetente, telefone: e.target.value}})} /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className={labelClass}>E-mail:</label><input className={inputClass} value={formData.remetente.email} onChange={e => setFormData({...formData, remetente: {...formData.remetente, email: e.target.value}})} placeholder="exemplo@email.com" /></div>
                  </div>
                </div>
              )}

              {/* ── DESTINATÁRIO ── */}
              {activeTab === "destinatario" && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-4">
                        <label className={labelClass}>CPF/CNPJ Destinatário:</label>
                        <div className="flex gap-1">
                          <input
                            className={inputClass}
                            value={formData.destinatario.cnpj}
                            onChange={e => {
                              setFormData({...formData, destinatario: {...formData.destinatario, cnpj: mDocumento(e.target.value)}});
                              setStatusDestinatario("idle");
                            }}
                            placeholder="000.000.000-00"
                          />
                          <button
                            type="button"
                            onClick={() => buscarDestinatario(formData.destinatario.cnpj)}
                            disabled={loading}
                            className="px-3 border border-gray-300 rounded bg-gray-50 hover:bg-indigo-50 text-indigo-600 transition-colors disabled:opacity-50"
                          >
                            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16}/>}
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">Busca somente em: Destinatários</p>
                      </div>
                      <div className="md:col-span-8">
                        <label className={labelClass}>Nome Destinatário:</label>
                        <input className={inputClass} value={formData.destinatario.nomeFantasia} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, nomeFantasia: e.target.value}})} placeholder="Nome completo ou Fantasia" />
                      </div>
                    </div>
                    <BuscaAviso status={statusDestinatario} tipo="destinatario" />
                  </div>

                  <div>
                    <label className={labelClass}>Razão Social:</label>
                    <input className={inputClass} value={formData.destinatario.razaoSocial} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, razaoSocial: e.target.value}})} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-2 relative">
                      <label className={labelClass}>CEP:</label>
                      <input className={inputClass} value={formData.destinatario.cep} onChange={e => handleCepChange(e, "destinatario")} />
                      {loadingCep && <Loader2 size={14} className="absolute right-3 bottom-3 animate-spin text-indigo-600" />}
                    </div>
                    <div className="md:col-span-5"><label className={labelClass}>Endereço:</label><input className={inputClass} value={formData.destinatario.endereco} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, endereco: e.target.value}})} /></div>
                    <div className="md:col-span-2"><label className={labelClass}>Número:</label><input className={inputClass} value={formData.destinatario.numero} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, numero: e.target.value}})} /></div>
                    <div className="md:col-span-3"><label className={labelClass}>Complemento:</label><input className={inputClass} value={formData.destinatario.complemento} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, complemento: e.target.value}})} /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4"><label className={labelClass}>Bairro:</label><input className={inputClass} value={formData.destinatario.bairro} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, bairro: e.target.value}})} /></div>
                    <div className="md:col-span-2"><label className={labelClass}>UF:</label><input className={inputClass} value={formData.destinatario.uf} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, uf: e.target.value}})} /></div>
                    <div className="md:col-span-6"><label className={labelClass}>Cidade:</label><input className={inputClass} value={formData.destinatario.cidade} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, cidade: e.target.value}})} /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4"><label className={labelClass}>Telefone:</label><input className={inputClass} value={formData.destinatario.telefone} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, telefone: e.target.value}})} /></div>
                    <div className="md:col-span-8"><label className={labelClass}>E-mail:</label><input className={inputClass} value={formData.destinatario.email} onChange={e => setFormData({...formData, destinatario: {...formData.destinatario, email: e.target.value}})} placeholder="exemplo@email.com" /></div>
                  </div>
                </div>
              )}

              {/* ── NOTAS FISCAIS ── */}
              {activeTab === "notas" && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end bg-indigo-50/50 p-6 rounded-lg border border-indigo-100">
                    <div>
                      <label className={labelClass}>Número:</label>
                      <input className={inputClass} value={tempNfe.numero} onChange={e => setTempNfe({...tempNfe, numero: e.target.value})} />
                    </div>
                    <div>
                      <label className={labelClass}>Série:</label>
                      <input className={inputClass} value={tempNfe.serie} onChange={e => setTempNfe({...tempNfe, serie: e.target.value})} />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelClass}>Chave de Acesso:</label>
                      <input className={`${inputClass} font-mono tracking-wider`} value={tempNfe.chave} onChange={e => setTempNfe({...tempNfe, chave: mChaveNFe(e.target.value)})} placeholder="0000 0000 0000 0000 0000 0000 0000 0000 0000 0000 0000" maxLength={54} />
                    </div>
                    <div>
                      <label className={labelClass}>Data Emissão:</label>
                      <input className={inputClass} type="date" value={tempNfe.data} onChange={e => setTempNfe({...tempNfe, data: e.target.value})} />
                    </div>
                    <div>
                      <label className={labelClass}>CFOP:</label>
                      <input className={inputClass} value={tempNfe.cfop} onChange={e => setTempNfe({...tempNfe, cfop: e.target.value})} />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelClass}>Valor Total (R$):</label>
                      <input className={inputClass} inputMode="numeric" placeholder="0,00" value={tempNfe.valor} onChange={e => setTempNfe({...tempNfe, valor: mMoeda(e.target.value)})} />
                    </div>
                    <div className="md:col-span-4">
                      <button type="button" onClick={() => {
                        if (!tempNfe.numero || !tempNfe.chave) return alert("Número e Chave são obrigatórios");
                        setFormData({...formData, notasFiscais: [...formData.notasFiscais, {...tempNfe, chave: tempNfe.chave.replace(/\s/g, "")}]});
                        setTempNfe({ numero: "", serie: "", chave: "", valor: "", data: new Date().toISOString().split('T')[0], cfop: "6108" });
                      }} className="w-full bg-indigo-600 text-white px-4 py-2 rounded font-bold text-xs uppercase hover:bg-indigo-700 transition-all">
                        Adicionar Nota Fiscal
                      </button>
                    </div>
                  </div>
                  <div className="border rounded-lg overflow-hidden bg-white shadow-sm overflow-x-auto">
                    <table className="w-full min-w-125 text-sm text-left">
                      <thead className="bg-gray-50 border-b text-gray-400 uppercase text-[10px] font-bold">
                        <tr>
                          <th className="px-4 py-3">NF / Série</th>
                          <th className="px-4 py-3">Chave</th>
                          <th className="px-4 py-3">Data</th>
                          <th className="px-4 py-3">Valor</th>
                          <th className="px-4 py-3 w-10"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.notasFiscais.map((nf, idx) => (
                          <tr key={idx} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium">{nf.numero} - {nf.serie}</td>
                            <td className="px-4 py-3 font-mono text-xs">{nf.chave.substring(0, 20)}...</td>
                            <td className="px-4 py-3">{nf.data}</td>
                            <td className="px-4 py-3 font-bold text-green-600">R$ {nf.valor}</td>
                            <td className="px-4 py-3">
                              <button onClick={() => setFormData({...formData, notasFiscais: formData.notasFiscais.filter((_, i) => i !== idx)})}>
                                <Trash2 size={14} className="text-red-400 hover:text-red-600" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ── VOLUMES ── */}
              {activeTab === "volumes" && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="bg-gray-50 p-6 rounded-lg border border-dashed border-gray-300 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div>
                        <label className={labelClass}>Nº Pedido Loja:</label>
                        <input className={inputClass} value={tempVolume.numeroPedidoLoja} onChange={e => setTempVolume({...tempVolume, numeroPedidoLoja: e.target.value})} />
                      </div>
                      <div>
                        <label className={labelClass}>Tipo Volume:</label>
                        <select
                          className={inputClass}
                          value={tempVolume.volume_type_code}
                          onChange={e => setTempVolume({...tempVolume, volume_type_code: e.target.value})}
                        >
                          <option value="BOX">Caixa (BOX)</option>
                          <option value="ENVELOPE">Envelope</option>
                          <option value="FLY">Fly / Saco</option>
                          <option value="RIGID_BOX">Caixa Rígida</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>Peso (g):</label>
                        <input className={inputClass} inputMode="numeric" placeholder="0" value={tempVolume.pesoReal} onChange={e => setTempVolume({...tempVolume, pesoReal: e.target.value.replace(/\D/g, "")})} />
                      </div>
                      <div>
                        <label className={labelClass}>Valor Pedido (R$):</label>
                        <input className={inputClass} inputMode="numeric" placeholder="0,00" value={tempVolume.valorPedido} onChange={e => setTempVolume({...tempVolume, valorPedido: mMoeda(e.target.value)})} />
                      </div>
                      <div>
                        <label className={labelClass}>Qtd Volumes:</label>
                        <input className={inputClass} type="number" value="1" readOnly disabled />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase mb-2">
                      <Ruler size={14} /> Dimensões da Embalagem
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className={labelClass}>Largura (cm):</label>
                        <input className={inputClass} type="number" value={tempVolume.width} onChange={e => setTempVolume({...tempVolume, width: e.target.value})} />
                      </div>
                      <div>
                        <label className={labelClass}>Altura (cm):</label>
                        <input className={inputClass} type="number" value={tempVolume.height} onChange={e => setTempVolume({...tempVolume, height: e.target.value})} />
                      </div>
                      <div>
                        <label className={labelClass}>Comprimento (cm):</label>
                        <input className={inputClass} type="number" value={tempVolume.length} onChange={e => setTempVolume({...tempVolume, length: e.target.value})} />
                      </div>
                    </div>
                    <button type="button" onClick={() => {
                      if (!tempVolume.numeroPedidoLoja) return alert("Informe o número do pedido");
                      setFormData({...formData, volumes: [...formData.volumes, tempVolume]});
                      setTempVolume({ numeroPedidoLoja: "", valorPedido: "", pesoReal: "", width: "10", height: "10", length: "10", volume_type_code: "BOX", quantidade: "1" });
                    }} className="w-full bg-indigo-600 text-white px-4 py-3 rounded hover:bg-indigo-700 font-bold text-xs uppercase shadow-sm">
                      Adicionar Volume ao Pedido
                    </button>
                  </div>
                  <div className="border rounded-lg overflow-hidden bg-white shadow-sm overflow-x-auto">
                    <table className="w-full min-w-125 text-sm text-left">
                      <thead className="bg-gray-50 border-b text-gray-400 uppercase text-[10px] font-bold">
                        <tr>
                          <th className="px-4 py-3">Pedido</th>
                          <th className="px-4 py-3">Tipo</th>
                          <th className="px-4 py-3">Peso</th>
                          <th className="px-4 py-3">Dimensões (LxAxC)</th>
                          <th className="px-4 py-3">Valor</th>
                          <th className="px-4 py-3 w-10"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.volumes.map((vol, idx) => (
                          <tr key={idx} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 font-bold text-indigo-600">{vol.numeroPedidoLoja}</td>
                            <td className="px-4 py-3 text-xs text-gray-500">{vol.volume_type_code}</td>
                            <td className="px-4 py-3">{vol.pesoReal} g</td>
                            <td className="px-4 py-3 text-gray-500">{vol.width}x{vol.height}x{vol.length} cm</td>
                            <td className="px-4 py-3 font-medium">R$ {vol.valorPedido}</td>
                            <td className="px-4 py-3">
                              <button onClick={() => setFormData({...formData, volumes: formData.volumes.filter((_, i) => i !== idx)})}>
                                <Trash2 size={14} className="text-red-400 hover:text-red-600" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ── FRETE ── */}
              {activeTab === "frete" && (
                <div className="space-y-8 animate-in fade-in duration-300">

                  {/* Consulta automática Correios */}
                  <div className="border border-indigo-100 rounded-xl bg-indigo-50/30 p-5">
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                      <div>
                        <p className={sectionTitleClass}><Calculator size={13} /> Consultar Frete Correios</p>
                        <div className="flex items-center gap-3 text-xs text-gray-500 -mt-2">
                          <span className="flex items-center gap-1">
                            <MapPin size={11} className="text-indigo-400" />
                            {formData.remetente.uf
                              ? <span className="font-bold text-gray-700">{formData.remetente.uf}</span>
                              : <span className="text-amber-500 italic">remetente sem UF</span>}
                          </span>
                          <span className="text-gray-300">→</span>
                          <span className="flex items-center gap-1">
                            <MapPin size={11} className="text-indigo-400" />
                            {formData.destinatario.uf
                              ? <span className="font-bold text-gray-700">{formData.destinatario.uf}</span>
                              : <span className="text-amber-500 italic">destinatário sem UF</span>}
                          </span>
                          {formData.volumes.length > 0 && (
                            <span className="text-gray-400">
                              · {(formData.volumes.reduce((s, v) => s + (parseFloat(v.pesoReal) || 0), 0) / 1000).toFixed(3)} g
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-end gap-2 flex-wrap">
                        {pacotesFrete.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Pacote</label>
                            <select
                              className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none"
                              value={pacoteSelecionado}
                              onChange={e => { setPacoteSelecionado(e.target.value); setFreteResultado(null); }}
                            >
                              {pacotesFrete.map(p => (
                                <option key={p} value={p}>{p}</option>
                              ))}
                            </select>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={calcularFrete}
                          disabled={freteLoading || !formData.remetente.uf || !formData.destinatario.uf}
                          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-indigo-700 transition-all disabled:opacity-40 shadow-sm whitespace-nowrap"
                        >
                          {freteLoading
                            ? <><Loader2 size={14} className="animate-spin" /> Consultando...</>
                            : <><RefreshCw size={14} /> Buscar Preços</>}
                        </button>
                      </div>
                    </div>

                    {!formData.remetente.uf || !formData.destinatario.uf ? (
                      <p className="text-xs text-amber-600 italic">
                        Preencha as abas Remetente e Destinatário (com UF/Estado) para habilitar a consulta.
                      </p>
                    ) : freteResultado ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* SEDEX */}
                        <div className={`rounded-xl border-2 p-4 bg-white transition-all ${freteResultado.sedex?.preco ? "border-indigo-300 hover:border-indigo-500 hover:shadow-md cursor-pointer" : "border-gray-200 opacity-60"}`}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                                <Truck size={15} className="text-white" />
                              </div>
                              <div>
                                <span className="font-black text-gray-800 text-sm">SEDEX</span>
                                {freteResultado.sedex?.regiao && (
                                  <span className="ml-2 text-[9px] font-bold uppercase bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full">
                                    {freteResultado.sedex.regiao}
                                  </span>
                                )}
                              </div>
                            </div>
                            {freteResultado.sedex?.preco ? (
                              <span className="text-lg font-black text-indigo-700">
                                R$ {freteResultado.sedex.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            ) : <span className="text-xs text-gray-400">Sem cobertura</span>}
                          </div>
                          {freteResultado.sedex?.prazo != null && (
                            <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-3">
                              <Clock size={11} /> Prazo: <strong>{freteResultado.sedex.prazo} dia{freteResultado.sedex.prazo !== 1 ? "s" : ""} úteis</strong>
                            </div>
                          )}
                          {freteResultado.sedex?.preco ? (
                            <button
                              type="button"
                              onClick={() => usarFrete("SEDEX")}
                              className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-2 rounded-lg text-xs uppercase transition-all"
                            >
                              Usar SEDEX
                            </button>
                          ) : null}
                        </div>

                        {/* PAC */}
                        <div className={`rounded-xl border-2 p-4 bg-white transition-all ${freteResultado.pac?.preco ? "border-green-300 hover:border-green-500 hover:shadow-md cursor-pointer" : "border-gray-200 opacity-60"}`}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center">
                                <Package size={15} className="text-white" />
                              </div>
                              <div>
                                <span className="font-black text-gray-800 text-sm">PAC</span>
                                {freteResultado.pac?.regiao && (
                                  <span className="ml-2 text-[9px] font-bold uppercase bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full">
                                    {freteResultado.pac.regiao}
                                  </span>
                                )}
                              </div>
                            </div>
                            {freteResultado.pac?.preco ? (
                              <span className="text-lg font-black text-green-700">
                                R$ {freteResultado.pac.preco.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            ) : <span className="text-xs text-gray-400">Sem cobertura</span>}
                          </div>
                          {freteResultado.pac?.prazo != null && (
                            <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-3">
                              <Clock size={11} /> Prazo: <strong>{freteResultado.pac.prazo} dia{freteResultado.pac.prazo !== 1 ? "s" : ""} úteis</strong>
                            </div>
                          )}
                          {freteResultado.pac?.preco ? (
                            <button
                              type="button"
                              onClick={() => usarFrete("PAC")}
                              className="w-full bg-green-50 hover:bg-green-100 text-green-700 font-bold py-2 rounded-lg text-xs uppercase transition-all"
                            >
                              Usar PAC
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">Clique em "Buscar Preços" para consultar SEDEX e PAC.</p>
                    )}
                  </div>

                  {/* Método de Entrega */}
                  <div>
                    <p className={sectionTitleClass}><Truck size={13} /> Método de Entrega</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                      <div>
                        <label className={labelClass}>Método de Envio:</label>
                        <div className={`${inputClass} bg-gray-50 text-gray-700 flex items-center gap-2 cursor-not-allowed`}>
                          <Truck size={14} className="text-indigo-500 shrink-0" />
                          <span className="font-medium">{formData.shipment_order_type}</span>
                          <span className="text-gray-400 text-[11px] ml-1">— definido na aba Definição</span>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                          Para alterar, volte à aba{" "}
                          <button type="button" onClick={() => setActiveTab("definicao")} className="text-indigo-500 underline hover:text-indigo-700">
                            Definição
                          </button>
                        </p>
                      </div>
                      <div>
                        <label className={labelClass}>Data de Envio:</label>
                        <input
                          className={inputClass}
                          type="date"
                          value={formData.frete.shipped_date}
                          onChange={e => setFormData({...formData, frete: {...formData.frete, shipped_date: e.target.value}})}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Custos */}
                  <div>
                    <p className={sectionTitleClass}><FileText size={13} /> Custos de Frete</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                      <div>
                        <label className={labelClass}>
                          Frete cobrado do cliente (R$):
                          <span className="ml-1 text-gray-400 font-normal normal-case text-[11px]">0.00 = frete grátis</span>
                        </label>
                        <input
                          className={inputClass}
                          inputMode="numeric"
                          placeholder="0,00"
                          value={formData.frete.customer_shipping_costs}
                          onChange={e => setFormData({...formData, frete: {...formData.frete, customer_shipping_costs: mMoeda(e.target.value)}})}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Custo real da transportadora (R$):
                          <span className="ml-1 text-gray-400 font-normal normal-case text-[11px]">pago pela loja</span>
                        </label>
                        <input
                          className={inputClass}
                          inputMode="numeric"
                          placeholder="0,00"
                          value={formData.frete.provider_shipping_costs}
                          onChange={e => setFormData({...formData, frete: {...formData.frete, provider_shipping_costs: mMoeda(e.target.value)}})}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Entrega */}
                  <div>
                    <p className={sectionTitleClass}><Package size={13} /> Entrega</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                      <div>
                        <label className={labelClass}>Previsão de Entrega:</label>
                        <input
                          className={inputClass}
                          type="date"
                          value={formData.frete.estimated_delivery_date}
                          onChange={e => setFormData({...formData, frete: {...formData.frete, estimated_delivery_date: e.target.value}})}
                        />
                      </div>
                      <div className="flex flex-col justify-end pb-1">
                        <label className={labelClass}>Entrega Agendada:</label>
                        <div className="flex items-center gap-3 mt-1">
                          <button
                            type="button"
                            onClick={() => setFormData({...formData, frete: {...formData.frete, scheduled: !formData.frete.scheduled}})}
                            className={`w-12 h-6 rounded-full transition-all flex items-center px-1 ${formData.frete.scheduled ? "bg-indigo-600" : "bg-gray-300"}`}
                          >
                            <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-all ${formData.frete.scheduled ? "translate-x-6" : "translate-x-0"}`} />
                          </button>
                          <span className={`text-sm font-bold ${formData.frete.scheduled ? "text-indigo-600" : "text-gray-500"}`}>
                            {formData.frete.scheduled ? "SIM" : "NÃO"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </form>
          </div>

          <div className="p-4 border-t border-gray-200 bg-[#fcfcfc] flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <button type="button" onClick={() => window.location.reload()} className="flex items-center gap-2 text-gray-400 hover:text-red-500 text-sm font-bold uppercase px-3 sm:px-4">
              <Trash2 size={16} /> <span className="hidden sm:inline">Limpar</span>
            </button>
            <button type="button" onClick={handleNext} className="flex items-center gap-2 bg-white border border-indigo-200 text-indigo-600 px-4 sm:px-6 py-2.5 rounded-md text-sm font-bold uppercase hover:bg-indigo-50 transition-all shadow-sm">
              Próximo <ArrowRight size={16} />
            </button>
            <button onClick={handleSavePedido} disabled={loading} className="flex items-center gap-2 bg-indigo-600 text-white px-5 sm:px-8 py-2.5 rounded-md text-sm font-bold uppercase hover:bg-indigo-700 transition-all shadow-md disabled:opacity-60">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Salvar Pedido
            </button>
          </div>

        </div>
      </div>
    </div>

    {/* Modal de sucesso */}
    {showSuccessModal && (

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in fade-in zoom-in-95 duration-200">

          {/* Topo verde */}
          <div className="bg-linear-to-br from-green-400 to-emerald-500 px-8 pt-10 pb-8 flex flex-col items-center text-white">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mb-4 ring-4 ring-white/30">
              <CheckCheck size={40} className="text-white" strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-black tracking-tight">Pedido Gerado!</h2>
            <p className="text-green-100 text-sm mt-1">Tudo certo, o pedido foi salvo com sucesso.</p>
          </div>

          {/* Corpo */}
          <div className="px-8 py-6">
            {pedidoSalvoNumero && (
              <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 mb-6 flex items-center gap-3">
                <Package size={18} className="text-indigo-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Nº do Pedido</p>
                  <p className="text-base font-black text-gray-800">{pedidoSalvoNumero}</p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={handleNovosPedido}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-indigo-100"
              >
                <PlusCircle size={18} /> Novo Pedido
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-xl transition-all"
              >
                <Home size={18} /> Voltar para o Início
              </button>
            </div>
          </div>

        </div>
      </div>
    )}
    </>
  );
}