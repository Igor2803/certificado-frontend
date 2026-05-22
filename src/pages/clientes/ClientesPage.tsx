import { useEffect, useState, useCallback } from "react";
import { Plus, Download, Search, X, Edit2, User, AlertCircle, Eye, Copy } from "lucide-react";
import Header from "../../components/Header";
import CadastroCliente from "./CadastroCliente";

interface Cliente {
  id: number;
  razaoSocial: string;
  nomeFantasia: string;
  documento: string;
  email: string;
  telefone: string;
  cidade: string;
  uf: string;
  bloqueadoFinanceiro: boolean;
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [clienteSelecionado, setClienteSelecionado] = useState<Cliente | null>(null);

  // Recupera dados do localStorage
  const empresaIdLogada = localStorage.getItem("empresaId");
  const token = localStorage.getItem("token");
  const perfil = localStorage.getItem("perfil"); 

  // Define se o usuário atual tem permissão de escrita (Criar/Editar)
  // Adicionei ADM e ADMIN para garantir que qualquer variação funcione
  const temPermissaoEscrita = perfil === "SUPERADMIN" || perfil === "ADMIN" || perfil === "ADM";
  const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

  // Função auxiliar para formatar CPF/CNPJ na lista
  const formatarDocumento = (doc: string) => {
    const d = doc.replace(/\D/g, "");
    if (d.length === 11) {
      return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else if (d.length === 14) {
      return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    return d;
  };

  const carregarClientes = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/clientes`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "X-Empresa-Id": empresaIdLogada || ""
        }
      });
      if (res.ok) {
        const data = await res.json();
        setClientes(data);
      }
    } catch (error) {
      console.error("Erro ao carregar clientes:", error);
    }
  }, [empresaIdLogada, token]);

  useEffect(() => { carregarClientes(); }, [carregarClientes]);

  const clientesFiltradas = clientes.filter(c => 
    (c.nomeFantasia?.toLowerCase().includes(busca.toLowerCase())) || 
    (c.razaoSocial?.toLowerCase().includes(busca.toLowerCase())) ||
    (c.documento?.replace(/\D/g, "").includes(busca.replace(/\D/g, "")))
  );
  
  return (
    <>
      <Header />
      <div className="bg-gray-100 min-h-screen font-sans">
        <div className="bg-white border-b px-4 py-4 sm:px-8 sm:py-5 text-sm mb-6 shadow-sm">
          <div className="flex items-center gap-2 text-gray-500">
            <span>Home</span> <span className="text-gray-300">/</span>
            <span className="font-medium text-gray-700">Clientes</span>
          </div>
        </div>

        <div className="px-4 pb-8 sm:px-8 sm:pb-12">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="flex flex-wrap justify-between items-center p-6 gap-4 border-b border-gray-100">
              <div className="flex items-center gap-4">
                {temPermissaoEscrita && (
                  <button
                    onClick={() => { setClienteSelecionado(null); setOpenModal(true); }}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 text-sm font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 cursor-pointer"
                  >
                    <Plus size={18} strokeWidth={3} /> Novo Cliente
                  </button>
                )}
                 <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all cursor-pointer">
                  <Copy size={16} /> Copiar
                </button>
                <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-gray-50 transition-all cursor-pointer">
                  <Download size={16} /> Exportar
                </button>
              </div>

              <div className="relative w-full sm:min-w-87.5">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  placeholder="Pesquisar por Nome, CPF ou CNPJ..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 outline-none bg-gray-50 transition-all"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50/50 text-gray-400 uppercase text-[10px] font-bold tracking-widest">
                  <tr>
                    <th className="px-6 py-4 text-left">Cliente</th>
                    <th className="px-6 py-4 text-left">Documento</th>
                    <th className="px-6 py-4 text-left">Status Fin.</th>
                    <th className="px-6 py-4 text-left">Localização</th>
                    <th className="px-6 py-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {clientesFiltradas.map((cli) => (
                    <tr key={cli.id} className="hover:bg-indigo-50/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gray-100 text-gray-500 rounded-lg group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                            <User size={18} />
                          </div>
                          <div>
                            <div className="text-gray-900 font-bold">{cli.nomeFantasia || cli.razaoSocial}</div>
                            <div className="text-[10px] text-gray-400 font-medium uppercase">{cli.razaoSocial}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-600">
                        {formatarDocumento(cli.documento)}
                      </td>
                      <td className="px-6 py-4">
                        {cli.bloqueadoFinanceiro ? (
                          <span className="flex items-center gap-1.5 text-red-600 bg-red-50 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border border-red-100">
                            <AlertCircle size={12} /> Bloqueado
                          </span>
                        ) : (
                          <span className="text-green-600 bg-green-50 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border border-green-100">
                            Regular
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {cli.cidade} - {cli.uf}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => { setClienteSelecionado(cli); setOpenModal(true); }}
                          title={temPermissaoEscrita ? "Editar Cliente" : "Visualizar Cliente"}
                          className="text-gray-400 hover:text-indigo-600 p-2 rounded-xl hover:bg-white hover:shadow-md transition-all cursor-pointer"
                        >
                          {temPermissaoEscrita ? <Edit2 size={16} /> : <Eye size={18} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {clientesFiltradas.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                        Nenhum cliente encontrado para a busca "{busca}".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-5xl rounded-4xl shadow-2xl p-0 relative max-h-[95vh] overflow-hidden flex flex-col">
            <button onClick={() => setOpenModal(false)} className="absolute right-6 top-6 z-10 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all">
              <X size={20} />
            </button>
            <CadastroCliente 
              clienteExistente={clienteSelecionado}
              onClose={() => setOpenModal(false)}
              onSuccess={() => { carregarClientes(); setOpenModal(false); }}
              isReadOnly={!temPermissaoEscrita}
            />
          </div>
        </div>
      )}
    </>
  );
}