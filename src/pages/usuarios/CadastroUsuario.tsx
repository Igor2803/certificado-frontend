import { useState, useEffect } from "react";
import { CheckCircle2, Loader2, User, Mail, Phone, ShieldCheck, Lock, Building2, Save, ArrowRight } from "lucide-react";

type Perfil = "ADMIN" | "GESTOR" | "OPERACIONAL" | "FINANCEIRO" | "SUPERADMIN";

interface Empresa {
  id: number;
  nomeFantasia: string;
}

interface FormData {
  nome: string;
  email: string;
  telefone: string;
  empresaId: string;
  perfil: Perfil;
  senha: string;
  confirmarSenha: string;
  ativo: boolean;
}

interface Props {
  onClose?: () => void;
  onSuccess?: () => void;
  usuarioExistente?: any; 
}

export default function CadastroUsuario({ onClose, onSuccess, usuarioExistente }: Props) {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const perfilRaw = localStorage.getItem("perfil") || "";
  const perfilLogado = perfilRaw.toUpperCase().trim() === "UNDEFINED" ? "" : perfilRaw.toUpperCase().trim();
  const minhaEmpresaId = localStorage.getItem("empresaId");
  const token = localStorage.getItem("token");

  const [form, setForm] = useState<FormData>({
    nome: "",
    email: "",
    telefone: "",
    empresaId: "", 
    perfil: "OPERACIONAL",
    senha: "",
    confirmarSenha: "",
    ativo: true
  });

  useEffect(() => {
    fetch("http://localhost:8080/api/empresas", {
      headers: { 
        "Authorization": `Bearer ${token}`,
        "X-Perfil-Usuario": perfilLogado,
        "X-Empresa-Id": minhaEmpresaId || ""
      }
    })
      .then(res => {
          if (!res.ok) throw new Error("Erro na requisição");
          return res.json();
      })
      .then(data => {
          const listaEmpresas = Array.isArray(data) ? data : [];
          
          if (perfilLogado === "ADMIN") {
            const filtradas = listaEmpresas.filter((e: Empresa) => String(e.id) === minhaEmpresaId);
            setEmpresas(filtradas);
            if (!usuarioExistente) {
                setForm(prev => ({ ...prev, empresaId: minhaEmpresaId || "" }));
            }
          } else {
            setEmpresas(listaEmpresas);
          }
          
          if (usuarioExistente) {
            setForm({
              nome: usuarioExistente.nome || "",
              email: usuarioExistente.email || "",
              telefone: usuarioExistente.telefone || "",
              empresaId: usuarioExistente.empresaId ? String(usuarioExistente.empresaId) : "",
              perfil: usuarioExistente.perfil || "OPERACIONAL",
              senha: "", 
              confirmarSenha: "",
              ativo: usuarioExistente.ativo ?? true
            });
          }
      })
      .catch(err => {
          console.error("Erro ao carregar empresas:", err);
          setEmpresas([]);
      });
  }, [usuarioExistente, perfilLogado, minhaEmpresaId, token]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.senha || !usuarioExistente) {
        if (form.senha !== form.confirmarSenha) {
            alert("As senhas não coincidem.");
            return;
        }
    }

    setLoading(true);
    const isEditing = !!usuarioExistente;
    const url = isEditing 
        ? `http://localhost:8080/api/usuarios/${usuarioExistente.id}` 
        : "http://localhost:8080/api/usuarios";
    
    try {
      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "X-Perfil-Usuario": perfilLogado,
          "X-Empresa-Id": minhaEmpresaId || ""
        },
        body: JSON.stringify({
          ...form,
          empresaId: Number(form.empresaId),
          senha: form.senha === "" && isEditing ? undefined : form.senha 
        })
      });

      if (res.ok) {
        setIsSuccess(true);
        setTimeout(() => { if (onSuccess) onSuccess(); }, 2000);
      } else {
        const erro = await res.text();
        alert("Erro: " + erro);
      }
    } catch (error) {
      alert("Erro ao conectar com o servidor.");
    } finally {
      setLoading(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 shadow-sm">
          <CheckCircle2 size={48} strokeWidth={2.5} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {usuarioExistente ? "Atualizado com Sucesso!" : "Cadastrado com Sucesso!"}
        </h2>
        <p className="text-gray-500 mb-8 text-center max-w-xs">
          As credenciais do usuário foram salvas e já estão prontas para uso.
        </p>
        <div className="flex items-center gap-2 text-indigo-600 font-medium animate-pulse">
          <span>Atualizando lista</span>
          <ArrowRight size={16} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER DO FORMULÁRIO */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-600 text-white rounded-xl">
          <User size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {usuarioExistente ? "Editar Usuário" : "Novo Usuário"}
          </h2>
          <p className="text-gray-500 text-sm">Gerencie o acesso e permissões dos colaboradores.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SEÇÃO 1: VÍNCULO E IDENTIDADE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
            <Building2 size={14} /> Vínculo Empresarial
          </div>
          
          <div className="md:col-span-2 flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 ml-1 uppercase">Empresa Vinculada</label>
            <select
              name="empresaId"
              value={form.empresaId}
              onChange={handleChange}
              disabled={perfilLogado === "ADMIN"} 
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:bg-gray-100 disabled:text-gray-400"
              required
            >
              <option value="">Selecione uma empresa</option>
              {Array.isArray(empresas) && empresas.map(emp => (
                <option key={emp.id} value={String(emp.id)}>{emp.nomeFantasia}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider mt-2">
            <User size={14} /> Informações Pessoais
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 ml-1 uppercase">Nome Completo</label>
            <input
              name="nome"
              value={form.nome}
              onChange={handleChange}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              placeholder="Digite o nome completo"
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 ml-1 uppercase">E-mail Corporativo</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="exemplo@empresa.com"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 ml-1 uppercase">Telefone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                name="telefone"
                value={form.telefone}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="(00) 00000-0000"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 ml-1 uppercase">Perfil de Acesso</label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <select 
                name="perfil" 
                value={form.perfil} 
                onChange={handleChange} 
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="ADMIN">Administrador</option>
                <option value="GESTOR">Gestor</option>
                <option value="OPERACIONAL">Operacional</option>
                <option value="FINANCEIRO">Financeiro</option>
                {perfilLogado === "SUPERADMIN" && <option value="SUPERADMIN">Super Admin</option>}
              </select>
            </div>
          </div>
        </div>

        {/* SEÇÃO 2: SEGURANÇA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-100">
          <div className="md:col-span-2 flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
            <Lock size={14} /> Segurança da Conta
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 ml-1 uppercase">
              {usuarioExistente ? "Nova Senha" : "Senha de Acesso"}
            </label>
            <input
              type="password"
              name="senha"
              value={form.senha}
              onChange={handleChange}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
              required={!usuarioExistente}
              placeholder={usuarioExistente ? "Deixe em branco para manter" : "••••••••"}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 ml-1 uppercase">Confirmar Senha</label>
            <input
              type="password"
              name="confirmarSenha"
              value={form.confirmarSenha}
              onChange={handleChange}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20"
              required={form.senha !== ""}
              placeholder="••••••••"
            />
          </div>
        </div>

        {/* FOOTER: STATUS E BOTÕES */}
        <div className="flex flex-wrap justify-between items-center gap-4 pt-6">
          <label className="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer hover:bg-gray-100 transition-all">
            <input
              type="checkbox"
              name="ativo"
              checked={form.ativo}
              onChange={handleChange}
              className="h-5 w-5 rounded-lg border-gray-300 text-indigo-600 focus:ring-indigo-500 transition-all"
            />
            <span className="text-sm font-bold text-gray-600 uppercase tracking-tighter">Conta Ativa</span>
          </label>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-2.5 rounded-xl shadow-lg shadow-indigo-200 transition-all disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <><Save size={18} /> Salvar Usuário</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}