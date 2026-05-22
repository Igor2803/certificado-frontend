import { useEffect, useState, useCallback } from "react";
import { Plus, Copy, Download, Search, X, Edit2 } from "lucide-react";
import Header from "../../components/Header";
import CadastroUsuario from "./CadastroUsuario";

interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: string;
  ativo: boolean;
  empresaId?: number;
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busca, setBusca] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<Usuario | null>(null);

  // Fallback para o IP fixo caso o .env falhe
  const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

  const perfilRaw = localStorage.getItem("perfil") || "";
  const perfilLogado = perfilRaw.toUpperCase().trim();
  const empresaIdLogada = localStorage.getItem("empresaId");
  
  const podeGerenciar = perfilLogado === "SUPERADMIN" || perfilLogado === "ADMIN";

  const carregarUsuarios = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      
      // Ajuste na URL para garantir que o IP seja usado
      const url = perfilLogado === "SUPERADMIN" 
        ? `${API_BASE}/api/usuarios` 
        : `${API_BASE}/api/usuarios?empresaId=${empresaIdLogada}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "X-Perfil-Usuario": perfilLogado 
        }
      });

      // Verificação se o retorno é realmente um JSON antes de converter
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        setUsuarios(data);
      } else {
        console.error("Servidor não retornou JSON ou deu erro:", res.status);
      }
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
    }
  }, [API_BASE, empresaIdLogada, perfilLogado]);

  useEffect(() => {
    carregarUsuarios();
  }, [carregarUsuarios]);

  const toggleStatus = async (user: Usuario) => {
    if (!podeGerenciar) return;
    try {
      const token = localStorage.getItem("token");
      // CORREÇÃO: Removido o '}' extra que estava após API_BASE
      const res = await fetch(`${API_BASE}/api/usuarios/${user.id}/toggle-status`, {
        method: "PATCH",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "X-Perfil-Usuario": perfilLogado,
          "X-Empresa-Id": empresaIdLogada || ""
        }
      });
      if (res.ok) carregarUsuarios();
    } catch (error) {
      console.error("Erro ao mudar status:", error);
    }
  };

  const abrirEdicao = (user: Usuario) => {
    setUsuarioSelecionado(user);
    setOpenModal(true);
  };

  const usuariosFiltrados = usuarios.filter((user) =>
    user.nome.toLowerCase().includes(busca.toLowerCase()) ||
    user.email.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <>
      <Header />
      <div className="bg-gray-100 min-h-screen">
        <div className="bg-white border-b px-4 py-4 sm:px-8 sm:py-5 text-sm text-gray-500 mb-6">
          <div className="flex items-center gap-2">
            <span>Home</span> <span className="text-gray-300">/</span>
            <span className="font-medium text-gray-700">Usuários</span>
          </div>
        </div>

        <div className="px-4 pb-8 sm:px-8 sm:pb-12">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="flex flex-wrap justify-between items-center p-6 gap-4 border-b border-gray-100">
              <div className="flex items-center gap-4">
                {podeGerenciar && (
                  <button
                    onClick={() => { setUsuarioSelecionado(null); setOpenModal(true); }}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 text-sm font-medium rounded-lg hover:bg-indigo-700 transition-all cursor-pointer shadow-sm"
                  >
                    <Plus className="w-4 h-4 stroke-[3px]" /> Novo Usuário
                  </button>
                )}
                <div className="flex gap-2">
                  <button className="flex items-center gap-2 bg-white border border-gray-300 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-lg hover:bg-gray-50 transition-all">
                    <Copy className="w-4 h-4" /> Copiar
                  </button>
                  <button className="flex items-center gap-2 bg-white border border-gray-300 text-gray-600 px-4 py-2.5 text-sm font-medium rounded-lg hover:bg-gray-50 transition-all">
                    <Download className="w-4 h-4" /> Exportar
                  </button>
                </div>
              </div>

              <div className="relative min-w-70">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  placeholder="Pesquisar Usuario..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[11px] font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-left border-b">Código</th>
                    <th className="px-6 py-4 text-left border-b">Nome</th>
                    <th className="px-6 py-4 text-left border-b">E-mail</th>
                    <th className="px-6 py-4 text-left border-b">Perfil</th>
                    <th className="px-6 py-4 text-left border-b">Status</th>
                    <th className="px-6 py-4 text-right border-b">Ações</th> 
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {usuariosFiltrados.map((user) => (
                    <tr key={user.id} className="hover:bg-indigo-50/50 transition-colors">
                      <td className="px-6 py-4 text-gray-400">#{user.id}</td>
                      <td className="px-6 py-4 text-gray-900 font-medium">{user.nome}</td>
                      <td className="px-6 py-4 text-gray-500">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-[10px] font-bold uppercase">{user.perfil}</span>
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => toggleStatus(user)}
                          disabled={!podeGerenciar}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                          user.ativo ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"
                        } ${!podeGerenciar ? "cursor-default opacity-50" : "cursor-pointer active:scale-95"}`}>
                          {user.ativo ? "Ativo" : "Inativo"}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {podeGerenciar && (
                          <button onClick={() => abrirEdicao(user)} className="text-gray-400 hover:text-indigo-600 p-1 rounded-md hover:bg-indigo-50 transition-all cursor-pointer">
                            <Edit2 size={16} />
                          </button>
                        )}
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl p-8 relative">
            <button onClick={() => setOpenModal(false)} className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <CadastroUsuario 
              usuarioExistente={usuarioSelecionado}
              onClose={() => setOpenModal(false)} 
              onSuccess={() => { carregarUsuarios(); setOpenModal(false); }}
            />
          </div>
        </div>
      )}
    </>
  );
}