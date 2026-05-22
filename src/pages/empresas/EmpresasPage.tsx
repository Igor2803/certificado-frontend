import { useEffect, useState, useCallback } from "react";
import { Plus, Copy, Download, Search, X, Edit2, Building2 } from "lucide-react";
import Header from "../../components/Header";
import CadastroEmpresa from "./CadastroEmpresa";

const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

interface Empresa {
  id: number;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  inscricaoEstadual: string;
  inscricaoMunicipal: string;
  email: string;
  telefone: string;
  uf: string;
  cidade: string;
  endereco: string;
  numero: number;
  bairro: string;
  cep: string;
}

export default function EmpresasPage() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [busca, setBusca] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [empresaSelecionada, setEmpresaSelecionada] = useState<Empresa | null>(null);

  const perfilLogado = (localStorage.getItem("perfil") || "").toUpperCase().trim();
  const empresaIdLogada = localStorage.getItem("empresaId");
  const token = localStorage.getItem("token");

  const isSuperAdmin = perfilLogado === "SUPERADMIN";
// --- FUNÇÕES DE MÁSCARA COM VERIFICAÇÃO DE NULL ---
const formatarCNPJ = (cnpj: string | null) => {
    if (!cnpj) return "---"; // Se estiver nulo, mostra tracinhos
    const v = cnpj.replace(/\D/g, "");
    return v.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  };
  
  const formatarTelefone = (tel: string | null) => {
    if (!tel) return "---"; // Se estiver nulo, mostra tracinhos
    const v = tel.replace(/\D/g, "");
    if (v.length === 11) {
      return v.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
    }
    return v.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
  };

const carregarEmpresas = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/empresas`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "X-Perfil-Usuario": perfilLogado,
          "X-Empresa-Id": empresaIdLogada || ""
        }
      });

      if (res.ok) {
        const data = await res.json();
        setEmpresas(data);
      } else {
        console.error("Erro ao carregar empresas: Status", res.status);
      }
    } catch (error) {
      console.error("Erro na conexão com a API:", error);
    }
  }, [empresaIdLogada, perfilLogado, token]);

  useEffect(() => {
    carregarEmpresas();
  }, [carregarEmpresas]);

  const abrirEdicao = (empresa: Empresa) => {
    setEmpresaSelecionada(empresa);
    setOpenModal(true);
  };

  const empresasFiltradas = empresas.filter((emp) =>
    emp.nomeFantasia?.toLowerCase().includes(busca.toLowerCase()) ||
    emp.cnpj?.includes(busca.replace(/\D/g, "")) // Busca ignorando pontos da busca
  );

  return (
    <>
      <Header />
      <div className="bg-gray-100 min-h-screen">
        <div className="bg-white border-b px-4 py-4 sm:px-8 sm:py-5 text-sm text-gray-500 mb-6 shadow-sm">
          <div className="flex items-center gap-2">
            <span>Home</span> <span className="text-gray-300">/</span>
            <span className="font-medium text-gray-700">Empresas</span>
          </div>
        </div>

        <div className="px-4 pb-8 sm:px-8 sm:pb-12">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="flex flex-wrap justify-between items-center p-6 gap-4 border-b border-gray-100">
              <div className="flex items-center gap-4">
                {isSuperAdmin && (
                  <button
                    onClick={() => { setEmpresaSelecionada(null); setOpenModal(true); }}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[3px]" /> Nova Empresa
                  </button>
                )}
                <div className="flex gap-2">
                <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all cursor-pointer">
                <Copy className="w-4 h-4" /> Copiar
                  </button>
                  <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all cursor-pointer">
                    <Download className="w-4 h-4" /> Exportar
                  </button>
                </div>
              </div>

              <div className="relative w-full sm:min-w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  placeholder="Pesquisar por Nome ou CNPJ..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-gray-50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50/50 text-gray-400 uppercase text-[10px] font-bold tracking-widest">
                  <tr>
                    <th className="px-6 py-4 text-left border-b">ID</th>
                    <th className="px-6 py-4 text-left border-b">Nome Fantasia</th>
                    <th className="px-6 py-4 text-left border-b">CNPJ</th>
                    <th className="px-6 py-4 text-left border-b">Cidade/UF</th>
                    <th className="px-6 py-4 text-left border-b">Contato</th>
                    <th className="px-6 py-4 text-right border-b">Ações</th> 
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {empresasFiltradas.map((emp) => (
                    <tr key={emp.id} className="hover:bg-indigo-50/30 transition-colors group">
                      <td className="px-6 py-4 text-gray-400 font-mono text-xs">#{emp.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100 transition-colors">
                                <Building2 size={16} />
                            </div>
                            <div>
                                <div className="text-gray-900 font-bold">{emp.nomeFantasia}</div>
                                <div className="text-[10px] text-gray-400 uppercase font-medium">{emp.razaoSocial}</div>
                            </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                        {/* APLICAÇÃO DA MÁSCARA DE CNPJ */}
                        {formatarCNPJ(emp.cnpj)}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        <span className="font-medium text-gray-700">{emp.cidade}</span>
                        <span className="ml-1 text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">{emp.uf}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-700 font-medium">{emp.email}</div>
                        <div className="text-indigo-500 text-xs font-bold">
                          {/* APLICAÇÃO DA MÁSCARA DE TELEFONE */}
                          {formatarTelefone(emp.telefone)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {(perfilLogado === "SUPERADMIN" || (perfilLogado === "ADMIN" && emp.id === Number(empresaIdLogada))) ? (
                          <button 
                            onClick={() => abrirEdicao(emp)} 
                            className="text-gray-400 hover:text-indigo-600 p-2 rounded-xl hover:bg-white hover:shadow-md transition-all cursor-pointer group/btn"
                            title="Editar Empresa"
                          >
                            <Edit2 size={16} className="group-hover/btn:scale-110 transition-transform" />
                          </button>
                        ) : (
                          <span className="text-[9px] text-gray-400 font-bold uppercase bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg">
                            Bloqueado
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {empresasFiltradas.length === 0 && (
                <div className="p-20 text-center">
                   <div className="inline-flex p-4 bg-gray-50 rounded-full mb-4 text-gray-300">
                      <Search size={32} />
                   </div>
                   <p className="text-gray-400 font-medium">Nenhuma empresa encontrada com esses termos.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl p-8 relative max-h-[95vh] overflow-y-auto">
            <button 
              onClick={() => setOpenModal(false)} 
              className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
            >
              <X size={20} />
            </button>
            
            <CadastroEmpresa 
              empresaExistente={empresaSelecionada}
              onClose={() => setOpenModal(false)} 
              onSuccess={() => { carregarEmpresas(); setOpenModal(false); }}
            />
          </div>
        </div>
      )}
    </>
  );
}