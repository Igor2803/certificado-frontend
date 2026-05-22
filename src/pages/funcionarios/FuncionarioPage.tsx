import { useEffect, useState, useCallback } from "react";
import { Plus, Copy, Download, Search, X, Edit2, User, Briefcase } from "lucide-react";
import Header from "../../components/Header";
import CadastroFuncionario from "./CadastroFuncionario";

interface Funcionario {
  id: number;
  nome: string;
  cpf: string;
  cargo: string;
  email: string;
  celular: string;
  cidade: string;
  estado: string;
  ativo: boolean;
  gestor: boolean;
}

export default function FuncionariosPage() {
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [busca, setBusca] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState<Funcionario | null>(null);

  const empresaIdLogada = localStorage.getItem("empresaId");
  const token = localStorage.getItem("token");
const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

  // --- LÓGICA DE PERMISSÃO ---
  const perfilLogado = (localStorage.getItem("perfil") || "").toUpperCase().trim();
  const temPermissaoEscrita = ["ADMIN", "SUPERADMIN", "FINANCEIRO"].includes(perfilLogado);

  // --- MÁSCARAS ---
  const formatarCPF = (cpf: string | null) => {
    if (!cpf) return "---";
    const v = cpf.replace(/\D/g, "");
    return v.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
  };

  const formatarTelefone = (tel: string | null) => {
    if (!tel) return "---";
    const v = tel.replace(/\D/g, "");
    return v.length === 11 
      ? v.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3")
      : v.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
  };

  const carregarFuncionarios = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/funcionarios`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "X-Empresa-Id": empresaIdLogada || ""
        }
      });

      if (res.ok) {
        const data = await res.json();
        setFuncionarios(data);
      }
    } catch (error) {
      console.error("Erro ao carregar funcionários:", error);
    }
  }, [empresaIdLogada, token]);

  useEffect(() => {
    carregarFuncionarios();
  }, [carregarFuncionarios]);

  const abrirEdicao = (func: Funcionario) => {
    setFuncionarioSelecionado(func);
    setOpenModal(true);
  };

  const funcionariosFiltrados = funcionarios.filter((f) =>
    f.nome?.toLowerCase().includes(busca.toLowerCase()) ||
    f.cpf?.includes(busca.replace(/\D/g, ""))
  );

  return (
    <>
      <Header />
      <div className="bg-gray-100 min-h-screen">
        <div className="bg-white border-b px-4 py-4 sm:px-8 sm:py-5 text-sm text-gray-500 mb-6 shadow-sm">
          <div className="flex items-center gap-2">
            <span>Home</span> <span className="text-gray-300">/</span>
            <span className="font-medium text-gray-700">Funcionários</span>
          </div>
        </div>

        <div className="px-4 pb-8 sm:px-8 sm:pb-12">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            <div className="flex flex-wrap justify-between items-center p-6 gap-4 border-b border-gray-100">
              <div className="flex items-center gap-4">
                
                {/* BOTÃO CONDICIONAL: Só aparece para Admin, Superadmin e Financeiro */}
                {temPermissaoEscrita && (
                  <button
                    onClick={() => { setFuncionarioSelecionado(null); setOpenModal(true); }}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[3px]" /> Novo Funcionário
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
                  placeholder="Pesquisar por Nome ou CPF..."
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
                    <th className="px-6 py-4 text-left border-b">Nome / Cargo</th>
                    <th className="px-6 py-4 text-left border-b">CPF</th>
                    <th className="px-6 py-4 text-left border-b">Cidade/Estado</th>
                    <th className="px-6 py-4 text-left border-b">Contato</th>
                    <th className="px-6 py-4 text-right border-b">Ações</th> 
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {funcionariosFiltrados.map((func) => (
                    <tr key={func.id} className="hover:bg-indigo-50/30 transition-colors group">
                      <td className="px-6 py-4 text-gray-400 font-mono text-xs">#{func.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg group-hover:bg-white transition-colors ${func.gestor ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                {func.gestor ? <Briefcase size={16} /> : <User size={16} />}
                            </div>
                            <div>
                                <div className="text-gray-900 font-bold">{func.nome}</div>
                                <div className="text-[10px] text-gray-400 uppercase font-medium">{func.cargo || "Não Informado"}</div>
                            </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                        {formatarCPF(func.cpf)}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        <span className="font-medium text-gray-700">{func.cidade || "---"}</span>
                        <span className="ml-1 text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">{func.estado || "--"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-700 font-medium">{func.email || "Sem e-mail"}</div>
                        <div className="text-indigo-500 text-xs font-bold">
                          {formatarTelefone(func.celular)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => abrirEdicao(func)} 
                          className="text-gray-400 hover:text-indigo-600 p-2 rounded-xl hover:bg-white hover:shadow-md transition-all cursor-pointer group/btn"
                        >
                          <Edit2 size={16} className="group-hover/btn:scale-110 transition-transform" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl p-8 relative max-h-[95vh] overflow-hidden flex flex-col">
            <button 
              onClick={() => setOpenModal(false)} 
              className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all z-10"
            >
              <X size={20} />
            </button>
            
            <div className="overflow-y-auto pr-2">
              <CadastroFuncionario 
                funcionarioExistente={funcionarioSelecionado}
                onClose={() => setOpenModal(false)} 
                onSuccess={() => { carregarFuncionarios(); setOpenModal(false); }}
                // Passamos a permissão para dentro do cadastro também
                isReadOnly={!temPermissaoEscrita}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}