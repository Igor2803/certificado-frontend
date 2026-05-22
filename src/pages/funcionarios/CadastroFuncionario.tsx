import { useState, useEffect } from "react";
import { 
  Save, User, MapPin, Phone, Briefcase, CheckCircle2, 
  Loader2, Mail, CreditCard, Calendar, Hash, Building2, ArrowRight
} from "lucide-react";
import { PatternFormat, NumericFormat } from "react-number-format";

export default function CadastroFuncionario({ funcionarioExistente, onClose, onSuccess, isReadOnly }: any) {
  const [activeTab, setActiveTab] = useState("pessoal");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [nomeEmpresa, setNomeEmpresa] = useState("Carregando...");
const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

  const empresaIdLogada = localStorage.getItem("empresaId") ? Number(localStorage.getItem("empresaId")) : null;
  const perfilLogado = (localStorage.getItem("perfil") || "").toUpperCase().trim();

  const temPermissaoEscrita = ["ADMIN", "SUPERADMIN", "FINANCEIRO"].includes(perfilLogado);
  const bloqueadoGeral = isReadOnly || !temPermissaoEscrita;

  const [formData, setFormData] = useState({
    id: undefined as number | undefined,
    empresaId: empresaIdLogada,
    nome: "",
    cpf: "",
    rg: "",
    orgaoEmissorRg: "",
    tituloEleitor: "",
    cnh: "",
    gestor: false,
    ativo: true,
    cep: "",
    endereco: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: "",
    telefone1: "",
    celular: "",
    email: "",
    nomeContatoEmergencia: "",
    telefoneContatoEmergencia: "",
    cargo: "",
    pisPasep: "",
    carteiraTrabalho: "",
    dataNascimento: "",
    dataAdmissao: new Date().toISOString().split('T')[0],
    salarioBase: 0
  });

  // FUNÇÃO BUSCAR CEP
  const buscarCEP = async (cep: string) => {
    const limpo = cep.replace(/\D/g, "");
    if (limpo.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            endereco: data.logradouro,
            bairro: data.bairro,
            cidade: data.localidade,
            estado: data.uf
          }));
        }
      } catch (e) { console.error("Erro ao buscar CEP"); }
    }
  };

  // FUNÇÃO PARA BOTÃO PRÓXIMO
  const handleNextTab = () => {
    const tabs = ["pessoal", "endereco", "contato", "rh"];
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) {
      setActiveTab(tabs[currentIndex + 1]);
    }
  };

  useEffect(() => {
    const buscarNomeEmpresa = async () => {
      if (!empresaIdLogada) return;
      try {
        const res = await fetch(`${API_BASE}/api/empresas/${empresaIdLogada}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        });
        if (res.ok) {
          const data = await res.json();
          setNomeEmpresa(data.nomeFantasia || data.razaoSocial);
        }
      } catch (e) { setNomeEmpresa("Empresa Vinculada"); }
    };
    buscarNomeEmpresa();
    if (funcionarioExistente) {
      setFormData({ ...funcionarioExistente, empresaId: empresaIdLogada });
    }
  }, [funcionarioExistente, empresaIdLogada]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (bloqueadoGeral) return;
    setLoading(true);
    try {
      const method = formData.id ? "PUT" : "POST";
      const url = formData.id ? `${API_BASE}/api/funcionarios/${formData.id}` : `${API_BASE}/api/funcionarios`;
      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "X-Empresa-Id": String(empresaIdLogada)
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowSuccess(true);
        setTimeout(() => onSuccess(), 1500);
      }
    } catch (error) { alert("Erro ao conectar com o servidor."); } finally { setLoading(false); }
  };

  const inputClass = `w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none transition-all text-sm ${
    bloqueadoGeral ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500"
  }`;

  const labelClass = "text-[11px] font-black text-indigo-600 uppercase mb-2 ml-1 tracking-widest flex items-center gap-2";

  if (showSuccess) {
    return (
      <div className="flex flex-col items-center justify-center p-20 animate-in zoom-in duration-300">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-4xl flex items-center justify-center mb-6 shadow-xl shadow-green-100">
          <CheckCircle2 size={48} strokeWidth={2.5} />
        </div>
        <h2 className="text-3xl font-black text-gray-800">Sucesso!</h2>
        <p className="text-gray-500 mt-2 font-medium">Os dados foram salvos corretamente.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-4 pt-4 pb-2 sm:px-8 sm:pt-8">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-indigo-600 text-white rounded-[28px] shadow-2xl shadow-indigo-200">
            <User size={32} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">{formData.id ? "Editar Funcionário" : "Novo Funcionário"}</h2>
            <p className="text-gray-500 font-bold text-sm">Gerencie os dados cadastrais e profissionais.</p>
          </div>
        </div>

        <div className="flex gap-4 sm:gap-8 mt-6 sm:mt-10 border-b border-gray-100">
          {[
            { id: "pessoal", label: "Dados Pessoais", icon: User },
            { id: "endereco", label: "Localização", icon: MapPin },
            { id: "contato", label: "Contatos", icon: Phone },
            { id: "rh", label: "R.H / Profissional", icon: Briefcase },
          ].map(t => (
            <button key={t.id} type="button" onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 pb-4 text-[11px] font-black uppercase tracking-widest transition-all relative ${activeTab === t.id ? "text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}>
              <t.icon size={16} strokeWidth={3} /> {t.label}
              {activeTab === t.id && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-full" />}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-6 sm:px-8 sm:pb-10 flex-1 overflow-y-auto mt-4 sm:mt-6">
        <form className="space-y-8 py-4">
          {activeTab === "pessoal" && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col">
                <label className={labelClass}><User size={14}/> Nome Completo</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                  <input disabled={bloqueadoGeral} className={inputClass} value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label className={labelClass}><CreditCard size={14}/> CPF</label>
                  <PatternFormat disabled={bloqueadoGeral} format="###.###.###-##" className={inputClass} value={formData.cpf} onValueChange={(v) => setFormData({...formData, cpf: v.value})} />
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}><Hash size={14}/> RG / Órgão</label>
                  <input disabled={bloqueadoGeral} className={inputClass} value={formData.rg} onChange={e => setFormData({...formData, rg: e.target.value})} />
                </div>
              </div>
            </div>
          )}

          {activeTab === "endereco" && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="flex flex-col">
                  <label className={labelClass}>CEP</label>
                  <PatternFormat 
                    disabled={bloqueadoGeral} format="#####-###" className={inputClass} value={formData.cep} 
                    onValueChange={(v) => { setFormData({...formData, cep: v.value}); buscarCEP(v.value); }} 
                  />
                </div>
                <div className="col-span-2 flex flex-col">
                  <label className={labelClass}>Endereço</label>
                  <input disabled={bloqueadoGeral} className={inputClass} value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="flex flex-col"><label className={labelClass}>Nº</label><input disabled={bloqueadoGeral} className={inputClass.replace('pl-12', 'pl-6')} value={formData.numero} onChange={e => setFormData({...formData, numero: e.target.value})} /></div>
                <div className="flex flex-col"><label className={labelClass}>Bairro</label><input disabled={bloqueadoGeral} className={inputClass.replace('pl-12', 'pl-6')} value={formData.bairro} onChange={e => setFormData({...formData, bairro: e.target.value})} /></div>
                <div className="flex flex-col"><label className={labelClass}>Complemento</label><input disabled={bloqueadoGeral} className={inputClass.replace('pl-12', 'pl-6')} value={formData.complemento} onChange={e => setFormData({...formData, complemento: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col"><label className={labelClass}>Cidade</label><input disabled={bloqueadoGeral} className={inputClass.replace('pl-12', 'pl-6')} value={formData.cidade} onChange={e => setFormData({...formData, cidade: e.target.value})} /></div>
                <div className="flex flex-col"><label className={labelClass}>Estado (UF)</label><input disabled={bloqueadoGeral} className={inputClass.replace('pl-12', 'pl-6')} value={formData.estado} onChange={e => setFormData({...formData, estado: e.target.value})} /></div>
              </div>
            </div>
          )}

          {activeTab === "contato" && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col">
                <label className={labelClass}><Mail size={14}/> E-mail Profissional</label>
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                    <input disabled={bloqueadoGeral} className={inputClass} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label className={labelClass}><Phone size={14}/> Celular</label>
                  <PatternFormat disabled={bloqueadoGeral} format="(##) #####-####" className={inputClass} value={formData.celular} onValueChange={(v) => setFormData({...formData, celular: v.value})} />
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}>Telefone Fixo</label>
                  <PatternFormat disabled={bloqueadoGeral} format="(##) ####-####" className={inputClass} value={formData.telefone1} onValueChange={(v) => setFormData({...formData, telefone1: v.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-dashed border-gray-100">
                 <div className="flex flex-col"><label className={labelClass}>Contato Emergência</label><input disabled={bloqueadoGeral} className={inputClass.replace('pl-12', 'pl-6')} value={formData.nomeContatoEmergencia} onChange={e => setFormData({...formData, nomeContatoEmergencia: e.target.value})} /></div>
                 <div className="flex flex-col"><label className={labelClass}>Tel. Emergência</label><PatternFormat disabled={bloqueadoGeral} format="(##) #####-####" className={inputClass.replace('pl-12', 'pl-6')} value={formData.telefoneContatoEmergencia} onValueChange={(v) => setFormData({...formData, telefoneContatoEmergencia: v.value})} /></div>
              </div>
            </div>
          )}

          {activeTab === "rh" && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label className={labelClass}><Briefcase size={14}/> Cargo / Função</label>
                  <input disabled={bloqueadoGeral} className={inputClass} value={formData.cargo} onChange={e => setFormData({...formData, cargo: e.target.value})} />
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}><Calendar size={14}/> Data de Admissão</label>
                  <input type="date" disabled={bloqueadoGeral} className={inputClass} value={formData.dataAdmissao} onChange={e => setFormData({...formData, dataAdmissao: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label className={labelClass}>Salário Base</label>
                  <NumericFormat prefix="R$ " thousandSeparator="." decimalSeparator="," decimalScale={2} fixedDecimalScale disabled={bloqueadoGeral} className={inputClass} value={formData.salarioBase} onValueChange={(v) => setFormData({...formData, salarioBase: v.floatValue || 0})} />
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}>PIS / PASEP</label>
                  <input disabled={bloqueadoGeral} className={inputClass} value={formData.pisPasep} onChange={e => setFormData({...formData, pisPasep: e.target.value})} />
                </div>
              </div>
              <div className="flex flex-col pt-4 border-t border-gray-100">
                  <label className={labelClass}><Building2 size={14}/> Empresa Vinculada</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400" size={20} />
                    <input disabled className={inputClass + " bg-indigo-50/50 border-indigo-100 font-bold text-indigo-900"} value={nomeEmpresa} />
                  </div>
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="px-4 py-4 sm:px-8 sm:py-6 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between">
        <div className="flex gap-6">
            <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" disabled={bloqueadoGeral} className="w-5 h-5 rounded-lg border-gray-300 text-indigo-600" checked={formData.ativo} onChange={e => setFormData({...formData, ativo: e.target.checked})} />
                <span className="text-[11px] font-black uppercase text-gray-500 group-hover:text-indigo-600 transition-colors">Ativo</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" disabled={bloqueadoGeral} className="w-5 h-5 rounded-lg border-gray-300 text-amber-600" checked={formData.gestor} onChange={e => setFormData({...formData, gestor: e.target.checked})} />
                <span className="text-[11px] font-black uppercase text-gray-500 group-hover:text-amber-600 transition-colors">Gestor</span>
            </label>
        </div>

        <div className="flex gap-4">
          <button onClick={onClose} className="px-8 py-4 text-xs font-black uppercase text-gray-400 hover:text-red-500 transition-colors">Cancelar</button>
          
          {/* BOTÃO PRÓXIMO: Aparece apenas se não estiver na última aba */}
          {activeTab !== "rh" && (
            <button 
                type="button"
                onClick={handleNextTab}
                className="flex items-center gap-3 bg-white border border-indigo-200 text-indigo-600 px-10 py-4 rounded-2xl text-xs font-black uppercase shadow-sm hover:bg-indigo-50 transition-all active:scale-95"
            >
                Próximo <ArrowRight size={18} />
            </button>
          )}

          {temPermissaoEscrita && activeTab === "rh" && (
            <button 
                onClick={() => handleSubmit()} 
                disabled={loading || bloqueadoGeral}
                className="flex items-center gap-3 bg-indigo-600 text-white px-12 py-4 rounded-2xl text-xs font-black uppercase shadow-xl hover:bg-indigo-700 disabled:opacity-50 transition-all active:scale-95"
            >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {formData.id ? "Atualizar Registro" : "Salvar Registro"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}