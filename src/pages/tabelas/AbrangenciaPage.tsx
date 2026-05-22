import { useEffect, useState } from "react";
import { 
  Search, Loader2, Download, 
  ChevronLeft, ChevronRight,
  Clock,  Banknote, LayoutGrid,
  Settings2,
  Eraser
} from "lucide-react";
import Header from "../../components/Header";

// Importação dos novos módulos refatorados
import { exportarParaVTEX } from "../../utils/export-vtex";
import { VtexView } from "../../components/VtexView";
import { exportarParaLinx } from "../../utils/export-linx";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { TabelasPreco } from "../../components/TabelasPreco";

interface Abrangencia {
  regiao: string;
  cepInicial: string;
  cepFinal: string;
  ufOrigem: string;
  servico: string;
  prazo: number;
  ufdestino: string;
}

interface MatrixData {
  pesos: string[];
  ufs: string[];
  valores: { [uf: string]: number[] };
}

const PESOS_PADRAO = [
  "0,300", "0,500", "1,000", "2,000", "3,000", "4,000", 
  "5,000", "6,000", "7,000", "8,000", "9,000", "10,000", 
  "Kg Adicional"
];

export default function AbrangenciaPage() {
  const [ufOrigem, setUfOrigem] = useState("");
  const [servico, setServico] = useState("");
  const [pacote, setPacote] = useState("");
  const [modelo, setModelo] = useState("PADRAO"); 
  const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

  const [activeTab, setActiveTab] = useState("precos");
  const [dadosAbrangencia, setDadosAbrangencia] = useState<Abrangencia[]>([]);
  const [servicoAtivo, setServicoAtivo] = useState("");
  const [loading, setLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [dadosCapital, setDadosCapital] = useState<MatrixData>({ pesos: [], ufs: [], valores: {} });
  const [dadosInterior, setDadosInterior] = useState<MatrixData>({ pesos: [], ufs: [], valores: {} });
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const ufs = ["AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO"];
  const servicos = ["PAC COMPLOG", "SEDEX COMPLOG", "SEDEX COMPLOG", "PAC COMPLOG"];  
  const [showFreightModal, setShowFreightModal] = useState(false);
  const [showLinxConfirmModal, setShowLinxConfirmModal] = useState(false);
  const [tipoAdicional, setTipoAdicional] = useState<'FIXO' | 'VARIAVEL'>('FIXO');
  const [valorFixo, setValorFixo] = useState<number | string>("");
  const [valorCapital, setValorCapital] = useState<number | string>("");
  const [valorInterior, setValorInterior] = useState<number | string>("");
  const [pacotes, setListaPacotes] = useState<string[]>([]);

  useEffect(() => {
    const carregarPacotes = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${API_BASE}/api/correios/pacotes`, {
          headers: { 
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (response.ok) {
          const data = await response.json();
          const filtrados = data.filter((p: string) => p).sort();
          setListaPacotes(filtrados);
        }
      } catch (error) {
        console.error("Erro de conexão:", error);
      }
    };
    carregarPacotes();
  }, [API_BASE]);

  const formatarCEP = (cep: any) => {
    if (!cep) return "";
    const limpo = String(cep).replace(/\D/g, "").padStart(8, "0");
    return limpo.replace(/(\d{5})(\d{3})/, "$1-$2");
  };

  const formatarParaMatriz = (lista: any[], adicional: number): MatrixData => {
    if (!lista || lista.length === 0) return { pesos: [], ufs: [], valores: {} };
    const ufsDisponiveis = Object.keys(lista[0].precos).sort();
    return {
      pesos: PESOS_PADRAO, 
      ufs: ufsDisponiveis,
      valores: ufsDisponiveis.reduce((acc, uf) => {
        acc[uf] = lista.map(l => (l.precos[uf] > 0 ? l.precos[uf] + adicional : l.precos[uf]));
        return acc;
      }, {} as any)
    };
  };

  const executarBusca = async () => {
    setLoading(true);
    setShowFreightModal(false);
    setCurrentPage(1);
    
    try {
      const token = localStorage.getItem("token");
      const headers = { "Authorization": `Bearer ${token}` };

      const [resAbr, resCap, resInt] = await Promise.all([
        fetch(`${API_BASE}/api/abrangencia/gerar?uf=${ufOrigem}&servico=${servico}`, { headers }),
        fetch(`${API_BASE}/api/correios/tabela-precos?ufOrigem=${ufOrigem}&servico=${servico}&pacote=${pacote}&tipoDestino=Capital`, { headers }),
        fetch(`${API_BASE}/api/correios/tabela-precos?ufOrigem=${ufOrigem}&servico=${servico}&pacote=${pacote}&tipoDestino=Interior`, { headers })
      ]);

      if (resAbr.ok) {
        const data = await resAbr.json();
        setDadosAbrangencia(data.sort((a:any, b:any) => Number(a.cepInicial) - Number(b.cepInicial)));
      }

      const addCap = tipoAdicional === 'FIXO' ? valorFixo : valorCapital;
      const addInt = tipoAdicional === 'FIXO' ? valorFixo : valorInterior;

      if (resCap.ok) setDadosCapital(formatarParaMatriz(await resCap.json(), Number(addCap)));
      if (resInt.ok) setDadosInterior(formatarParaMatriz(await resInt.json(), Number(addInt)));
      
      setServicoAtivo(servico);
    } catch (error) {
      console.error("Erro na busca:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportar = async () => {
    if (modelo === 'LINX') {
      setShowLinxConfirmModal(true);
      return;
    }

    setIsExporting(true);
    setTimeout(async () => {
      try {
        if (modelo === 'VTEX') {
          await exportarParaVTEX(dadosAbrangencia, dadosCapital, dadosInterior, servicoAtivo, ufOrigem);
        } else {
          await exportarPadrao();
        }
      } catch (error) {
        console.error("Erro ao exportar:", error);
      } finally {
        setIsExporting(false);
      }
    }, 100);
  };

const confirmarExportacaoLinx = async (isVeste: boolean) => {
  setShowLinxConfirmModal(false);
  setIsExporting(true);

  try {
    // 1. Busca a linha de ICMS da sua nova API (Baseada na UF Origem selecionada)
    const token = localStorage.getItem("token");
    const responseIcms = await fetch(`${API_BASE}/api/icms/buscar-linha?origem=${ufOrigem}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const mapaIcms = await responseIcms.json(); // Isso traz o objeto MatrizIcms { uf: 'SP', ac: 12, mg: 7... }

    // 2. Chama a exportação passando o mapa
    await exportarParaLinx(
      dadosAbrangencia,
      dadosCapital,
      dadosInterior,
      servicoAtivo,
      isVeste,
      Number(valorFixo || valorCapital), // seus adicionais
      Number(valorFixo || valorInterior),
      ufOrigem,
      mapaIcms
    );
  } catch (error) {
    console.error("Erro ao buscar ICMS ou exportar:", error);
  } finally {
    setIsExporting(false);
  }
};

  const limparDados = () => {
    setUfOrigem("");
    setServico("");
    setPacote("");
    setDadosAbrangencia([]);
    setDadosCapital({ pesos: [], ufs: [], valores: {} });
    setDadosInterior({ pesos: [], ufs: [], valores: {} });
    setValorFixo("");
    setValorCapital("");
    setValorInterior("");
    setActiveTab("precos");
    setCurrentPage(1);
  };

const exportarPadrao = async () => {
  if (dadosAbrangencia.length === 0) {
    alert("Realize uma busca antes de exportar.");
    return;
  }

  const workbook = new ExcelJS.Workbook();

  const headerStyle: Partial<ExcelJS.Style> = {
    font: { bold: true, color: { argb: "FFFFFF" } },
    fill: { type: "pattern", pattern: "solid", fgColor: { argb: "4F46E5" } },
    alignment: { horizontal: "center" as const, vertical: "middle" as const },
  };

  const borderStyle: Partial<ExcelJS.Borders> = {
    top: { style: "thin" as ExcelJS.BorderStyle },
    left: { style: "thin" as ExcelJS.BorderStyle },
    bottom: { style: "thin" as ExcelJS.BorderStyle },
    right: { style: "thin" as ExcelJS.BorderStyle },
  };

  const sheetCap = workbook.addWorksheet("Capital");
  configurarAbaMatriz(sheetCap, dadosCapital, headerStyle, borderStyle);

  const sheetInt = workbook.addWorksheet("Interior");
  configurarAbaMatriz(sheetInt, dadosInterior, headerStyle, borderStyle);

  const sheetAbr = workbook.addWorksheet("Abrangência e Prazos");
  sheetAbr.columns = [
    { header: "UF ORIGEM", key: "ufOrigem", width: 12 },
    { header: "REGIÃO", key: "regiao", width: 25 },
    { header: "CEP INICIAL", key: "cepInicial", width: 15 },
    { header: "CEP FINAL", key: "cepFinal", width: 15 },
    { header: "UF DESTINO", key: "ufdestino", width: 12 },
    { header: "PRAZO (DIAS)", key: "prazo", width: 15 },
  ];

  sheetAbr.getRow(1).eachCell((cell) => {
    cell.style = headerStyle;
  });

  dadosAbrangencia.forEach((item) => {
    sheetAbr
      .addRow({
        ufOrigem: item.ufOrigem,
        regiao: item.regiao.toUpperCase(),
        cepInicial: formatarCEP(item.cepInicial),
        cepFinal: formatarCEP(item.cepFinal),
        ufdestino: item.ufdestino,
        prazo: item.prazo,
      })
      .eachCell((cell) => {
        cell.border = borderStyle;
      });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(
    new Blob([buffer]),
    `Tabela_Logistica_${ufOrigem}_${servicoAtivo.replace(/ /g, "_")}.xlsx`
  );
};

function configurarAbaMatriz(
  sheet: ExcelJS.Worksheet,
  data: MatrixData,
  headerStyle: Partial<ExcelJS.Style>,
  borderStyle: Partial<ExcelJS.Borders>
) {
  if (!data.ufs || data.ufs.length === 0) return;

  const columns: Partial<ExcelJS.Column>[] = [
    { header: "PESO (KG)", key: "peso", width: 15 },
  ];
  data.ufs.forEach((uf: string) => {
    columns.push({ header: uf, key: uf, width: 10 });
  });
  sheet.columns = columns;

  sheet.getRow(1).eachCell((cell) => {
    cell.style = headerStyle;
  });

  data.pesos.forEach((peso: string, pesoIdx: number) => {
    const rowData: Record<string, string | number> = { peso };
    data.ufs.forEach((uf: string) => {
      const valor = data.valores[uf][pesoIdx];
      rowData[uf] = valor > 0 ? valor : "-";
    });

    const row = sheet.addRow(rowData);
    row.eachCell((cell) => {
      cell.border = borderStyle;
      if (typeof cell.value === "number") {
        cell.numFmt = '"R$ " #,##0.00';
      }
    });
  });
}

  const currentPrazosItems = dadosAbrangencia.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(dadosAbrangencia.length / itemsPerPage);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  return (
    <>
      <Header />
      
      {/* Modal de Confirmação Linx (Veste) */}
      {showLinxConfirmModal && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-[#1a1c2e]/60 backdrop-blur-md">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-indigo-100 animate-in fade-in zoom-in duration-200">
            <div className="bg-indigo-600 px-6 py-8 text-center text-white relative">
              <div className="absolute top-4 right-4 opacity-10"><LayoutGrid size={80} /></div>
              <h3 className="text-xl font-black tracking-tight">Configuração Linx</h3>
              <p className="text-indigo-100 text-sm mt-1">A cliente em questão é VESTE?</p>
            </div>
            <div className="p-6">
              <div className="bg-gray-50 p-4 rounded-2xl mb-6 border border-gray-100">
                <p className="text-[10px] text-gray-500 font-bold uppercase mb-2">Impacto no cálculo:</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">GRIS:</span>
                    <span className="font-black text-indigo-600">Sim: 0.15 | Não: 0.20</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">AD VALOREN:</span>
                    <span className="font-black text-indigo-600">Sim: 0.50 | Não: 0.60</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => confirmarExportacaoLinx(false)} className="py-4 bg-gray-100 text-gray-600 text-xs font-black uppercase rounded-2xl hover:bg-gray-200 transition-all cursor-pointer">Não</button>
                <button onClick={() => confirmarExportacaoLinx(true)} className="py-4 bg-indigo-600 text-white text-xs font-black uppercase rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all cursor-pointer">Sim, é VESTE</button>
              </div>
              <button onClick={() => setShowLinxConfirmModal(false)} className="w-full mt-4 py-2 text-[10px] font-black text-gray-300 uppercase hover:text-gray-400 transition-all">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Acréscimo de Frete */}
      {showFreightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1c2e]/60 backdrop-blur-md">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-indigo-100 animate-in fade-in zoom-in duration-200">
            <div className="bg-indigo-600 px-6 py-8 text-center text-white relative">
              <div className="absolute top-4 right-4 opacity-20"><Banknote size={80} /></div>
              <h3 className="text-xl font-black tracking-tight">Ajuste de Margem</h3>
              <p className="text-indigo-100 text-sm mt-1">Deseja adicionar um valor extra ao frete?</p>
            </div>
            <div className="p-8">
              <div className="flex bg-gray-100 p-1 rounded-2xl mb-8">
                <button onClick={() => setTipoAdicional('FIXO')} className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${tipoAdicional === 'FIXO' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400'}`}>VALOR FIXO</button>
                <button onClick={() => setTipoAdicional('VARIAVEL')} className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${tipoAdicional === 'VARIAVEL' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-400'}`}>VARIÁVEL</button>
              </div>
              {tipoAdicional === 'FIXO' ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Valor Adicional (R$)</label>
                  <input type="number" className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-500 font-black text-gray-700 transition-all text-xl" placeholder="0,00" value={valorFixo} onChange={(e) => setValorFixo(e.target.value)} />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1 text-center block">Capital (R$)</label>
                    <input type="number" className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-500 font-black text-gray-700 text-center text-lg" value={valorCapital} onChange={(e) => setValorCapital(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1 text-center block">Interior (R$)</label>
                    <input type="number" className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-500 font-black text-gray-700 text-center text-lg" value={valorInterior} onChange={(e) => setValorInterior(e.target.value)} />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 mt-10">
                <button onClick={() => setShowFreightModal(false)} className="py-4 text-xs font-black text-gray-400 uppercase hover:bg-gray-50 rounded-2xl transition-all">Voltar</button>
                <button onClick={executarBusca} className="py-4 bg-indigo-600 text-white text-xs font-black uppercase rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">Confirmar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isExporting && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-white/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 p-8 bg-white rounded-2xl shadow-2xl border border-indigo-100">
            <Loader2 size={48} className="animate-spin text-indigo-600" />
            <div className="text-center">
              <h3 className="text-lg font-black text-gray-800">Exportando Arquivo...</h3>
              <p className="text-sm text-gray-500 mt-1">Por favor, aguarde alguns instantes.</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-gray-100 min-h-screen font-sans">
        <div className="bg-white border-b px-8 py-5 text-sm mb-6 shadow-sm">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <span>Home</span> <span className="text-gray-300">/</span>
            <span className="font-medium text-gray-700">Tabela de Abrangência e Preços</span>
          </div>
        </div>

        <div className="px-8 pb-12">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-6 p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">UF Origem</label>
                <select className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none bg-gray-50 font-bold text-gray-700 cursor-pointer" value={ufOrigem} onChange={(e) => setUfOrigem(e.target.value)}>
                  <option value="">Origem...</option>
                  {ufs.map(uf => <option key={uf} value={uf}>{uf}</option>)}
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">Serviço</label>
                <select className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none bg-gray-50 font-bold text-gray-700 cursor-pointer" value={servico} onChange={(e) => setServico(e.target.value)}>
                  <option value="">Serviço...</option>
                  {servicos.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">Tabela / Pacote</label>
                <select className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl outline-none bg-gray-50 font-bold text-gray-700 cursor-pointer" value={pacote} onChange={(e) => setPacote(e.target.value)}>
                  <option value="">Pacote...</option>
                  {pacotes.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] font-black text-gray-400 uppercase mb-1 ml-1 tracking-widest">Modelo</label>
                <select className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-indigo-50 font-black text-indigo-700 outline-none cursor-pointer" value={modelo} onChange={(e) => setModelo(e.target.value)}>
                  <option value="PADRAO">PADRÃO</option>
                  <option value="VTEX">VTEX</option>
                  <option value="LINX">LINX</option>
                </select>
              </div>
              <button onClick={executarBusca} disabled={loading || !ufOrigem || !servico || !pacote} className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-2.5 text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 h-10.5">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <><Search size={18} strokeWidth={3} /> Pesquisar</>}
              </button>
              <button onClick={handleExportar} disabled={isExporting || dadosAbrangencia.length === 0} className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-600 px-3 py-2.5 text-sm font-bold rounded-xl hover:bg-gray-50 transition-all h-10.5 disabled:opacity-50 cursor-pointer min-w-30">
                {isExporting ? <><Loader2 size={14} className="animate-spin" /> Carregando...</> : <><Download size={14} /> Exportar</>}
              </button>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <TabButton active={activeTab === 'precos'} onClick={() => setActiveTab('precos')} icon={<Banknote size={16}/>} label="Tabelas de Preços" />
            <TabButton active={activeTab === 'prazos'} onClick={() => setActiveTab('prazos')} icon={<Clock size={16}/>} label="Prazos de Entrega" />
            <button onClick={() => setShowFreightModal(true)} title="Ajustar Margem de Lucro/Frete" className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${activeTab === 'precos' ? 'bg-indigo-50 border-indigo-200 text-indigo-600 hover:bg-indigo-100' : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'}`}>
              <Settings2 size={16} className={loading ? "animate-spin" : ""} />
            </button>  
            <button onClick={limparDados} title="Limpar todos os dados" className="p-3 rounded-xl border border-gray-200 bg-white text-gray-400 hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all cursor-pointer flex items-center justify-center shadow-sm">
              <Eraser size={16} />
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {activeTab === 'prazos' && (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] border-collapse">
                    <thead className="bg-[#242949] text-white font-semibold uppercase">
                      <tr>
                        <th className="border border-[#34385e] px-4 py-3 text-center w-20">UF Origem</th>
                        <th className="border border-[#34385e] px-6 py-3 text-left">Região de Destino</th>
                        <th className="border border-[#34385e] px-6 py-3 text-left">CEP Inicial</th>
                        <th className="border border-[#34385e] px-6 py-3 text-left">CEP Final</th>
                        <th className="border border-[#34385e] px-6 py-3 text-center w-24">UF Destino</th>
                        <th className="border border-[#34385e] px-6 py-3 text-right">Prazo Estimado</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {currentPrazosItems.length > 0 ? (
                        currentPrazosItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-indigo-50/30 transition-colors">
                            <td className="border border-gray-100 px-4 py-2.5 text-center font-black text-gray-600">{item.ufOrigem}</td>
                            <td className="border border-gray-100 px-6 py-2.5 font-bold text-gray-900 uppercase">{item.regiao}</td>
                            <td className="border border-gray-100 px-6 py-2.5 font-mono text-gray-600">{formatarCEP(item.cepInicial)}</td>
                            <td className="border border-gray-100 px-6 py-2.5 font-mono text-gray-600">{formatarCEP(item.cepFinal)}</td>
                            <td className="border border-gray-100 px-6 py-2.5 text-center font-black text-indigo-600">{item.ufdestino}</td>
                            <td className="border border-gray-100 px-6 py-2.5 text-right font-black">
                              <span className="text-green-600 bg-green-50 px-2 py-1 rounded-md border border-green-100">{item.prazo} Dias</span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={6} className="px-6 py-20 text-center text-gray-400 italic text-sm">Realize uma busca para visualizar os prazos.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {totalPages > 1 && (
                  <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex items-center justify-between">
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Exibindo <span className="text-indigo-600">{currentPrazosItems.length}</span> de {dadosAbrangencia.length} registros</div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 transition-all cursor-pointer"><ChevronLeft size={14} /></button>
                      <div className="flex items-center gap-1 mx-2">
                        {getPageNumbers().map(num => (
                          <button key={num} onClick={() => setCurrentPage(num)} className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${currentPage === num ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-500 hover:bg-indigo-50 border border-gray-200'}`}>{num}</button>
                        ))}
                      </div>
                      <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-30 transition-all cursor-pointer"><ChevronRight size={14} /></button>
                    </div>
                  </div>
                )}
              </>
            )}
            {activeTab === 'vtex_view' && <VtexView />}
            {activeTab === 'precos' && <TabelasPreco dadosCapital={dadosCapital} dadosInterior={dadosInterior} />}
          </div>
        </div>
      </div>
    </>
  );
}

function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all cursor-pointer ${active ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-400 hover:bg-gray-50 border border-gray-200'}`}>
      {icon} {label}
    </button>
  );
}