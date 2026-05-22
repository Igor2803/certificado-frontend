import { useState } from "react";
import logo from "../logo.png";
import { User, Lock, ArrowRight, AlertCircle } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErro(null);
  
    // Tenta ler do .env. Se falhar (undefined), usa o IP fixo da sua máquina.
    const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";
    
    // Log para você conferir no F12 se a URL está correta agora
    console.log("Tentando conectar em:", `${API_BASE}/api/login`);

    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha })
      });
    
      if (!res.ok) {
        const msgErro = await res.text();
        
        if (msgErro.includes("Internal Server Error") || msgErro.startsWith("{")) {
          setErro("Ocorreu um erro interno no servidor.");
        } else {
          setErro(msgErro || "Credenciais inválidas."); 
        }
        return;
      }
    
      const data = await res.json();

      // DEBUG
      console.log("DADOS QUE CHEGARAM DO BACKEND:", data);

      // SALVANDO NO STORAGE
      localStorage.setItem("token", data.token || ""); 
      localStorage.setItem("usuarioNome", data.nome || ""); 
      localStorage.setItem("empresaId", data.empresaId ? data.empresaId.toString() : "");

      const perfilEncontrado = data.perfil || data.usuario?.perfil || data.role;
      localStorage.setItem("perfil", perfilEncontrado || "");

      if (!perfilEncontrado) {
          console.error("ATENÇÃO: O campo 'perfil' não veio no JSON do backend!");
      }

      window.location.href = "/dashboard";
      
    } catch (error) {
      console.error("Erro na requisição:", error);
      setErro("Erro ao conectar com o servidor. Verifique se o Backend está rodando e o IP está correto.");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-linear-to-br from-indigo-600 via-indigo-700 to-indigo-900 font-sans p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-8 animate-in fade-in zoom-in duration-300">
        
        <div className="flex flex-col items-center">
          <img src={logo} className="h-15 w-auto mb-2" alt="Logo" />
          <p className="text-gray-400 text-sm font-medium tracking-wide uppercase">
            Tecnologia e Sistemas
          </p>
        </div>

        {/* MENSAGEM DE ERRO VISUAL */}
        {erro && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-center gap-3 animate-bounce">
            <AlertCircle className="text-red-500 shrink-0" size={20} />
            <p className="text-sm text-red-700 font-medium">{erro}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 ml-1">E-MAIL</label>
            <div className="relative flex items-center group">
              <span className="absolute left-3 text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                <User size={20} />
              </span>
              <input
                required
                type="email"
                placeholder="exemplo@email.com"
                className={`w-full pl-11 pr-4 py-3 bg-gray-50 border ${erro ? 'border-red-200' : 'border-gray-200'} rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-700`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 ml-1">SENHA</label>
            <div className="relative flex items-center group">
              <span className="absolute left-3 text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                <Lock size={20} />
              </span>
              <input
                required
                type="password"
                placeholder="••••••••"
                className={`w-full pl-11 pr-4 py-3 bg-gray-50 border ${erro ? 'border-red-200' : 'border-gray-200'} rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-700`}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <a href="#" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
              Esqueceu a senha?
            </a>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Acessar 
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <p className="text-gray-400 text-xs">
            © {new Date().getFullYear()} Seu Sistema Logístico. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </div>
  );
}