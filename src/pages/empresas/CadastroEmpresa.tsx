import { useState, useEffect } from "react";
import { 
  Building2, Save, CheckCircle2,  
  Loader2, Landmark, FileText, ShieldCheck, Truck, Settings2, Globe, ArrowRight 
} from "lucide-react";

interface CadastroEmpresaProps {
  empresaExistente?: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CadastroEmpresa({ empresaExistente, onClose, onSuccess }: CadastroEmpresaProps) {
  const [activeTab, setActiveTab] = useState("geral");
  const [loading, setLoading] = useState(false);
  const [, setLoadingCep] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [contasBancarias, setContasBancarias] = useState([]);
  
  const perfilLogado = (localStorage.getItem("perfil") || "").toUpperCase().trim();
  const isSuperAdmin = perfilLogado === "SUPERADMIN";

  const [formData, setFormData] = useState({
    razaoSocial: "",
    nomeFantasia: "",
    cnpj: "",
    inscricaoEstadual: "",
    inscricaoMunicipal: "",
    email: "",
    telefone: "",
    cep: "",
    endereco: "",
    numero: "",
    bairro: "",
    cidade: "",
    uf: "",
    conta_bancaria_padrao_id: "" as string | number,
    regimeTributario: "Simples Nacional",
    nomeCertificado: "",
    rntrc: "",
    perfilEfd: "",
    licencaNfe: "",
    homologacaoCte: false,
    licencaCte: "",
    serieCte: "",
    homologacaoMdfe: false,
    licencaMdfe: "",
    serieMdfe: ""
  });

  // FUNÇÃO PARA BOTÃO PRÓXIMO
  const handleNextTab = () => {
    const tabs = ["geral", "financeiro", "fiscal", "nfe", "cte", "mdfe"];
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) {
      setActiveTab(tabs[currentIndex + 1]);
    }
  };

  useEffect(() => {
    if (empresaExistente) {
      setFormData({
        ...empresaExistente,
        cnpj: mCNPJ(empresaExistente.cnpj || ""),
        telefone: mTel(empresaExistente.telefone || ""),
        cep: mCEP(empresaExistente.cep || ""),
        conta_bancaria_padrao_id: empresaExistente.conta_bancaria_padrao_id || ""
      });
      carregarContas(empresaExistente.id);
    }
  }, [empresaExistente]);

  const carregarContas = async (empresaId: number) => {
    try {
      const res = await fetch("http://localhost:8080/api/contas-bancarias", {
        headers: { 
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "X-Empresa-Id": String(empresaId) 
        }
      });
      if (res.ok) setContasBancarias(await res.json());
    } catch (err) { console.error("Erro ao carregar contas", err); }
  };

  const mCNPJ = (v: string) => v.replace(/\D/g, "").replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2").substring(0, 18);
  const mTel = (v: string) => {
    const r = v.replace(/\D/g, "");
    return r.length <= 10 ? r.replace(/^(\d{2})(\d)/g, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2") : r.replace(/^(\d{2})(\d)/g, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2").substring(0, 15);
  };
  const mCEP = (v: string) => v.replace(/\D/g, "").replace(/^(\d{5})(\d)/, "$1-$2").substring(0, 9);

  const handleCepChange = async (e: any) => {
    const val = mCEP(e.target.value);
    setFormData({ ...formData, cep: val });
    if (val.replace(/\D/g, "").length === 8) {
      setLoadingCep(true);
      try {
        const res = await fetch(`https://viacep.com.br/ws/${val.replace(/\D/g, "")}/json/`);
        const data = await res.json();
        if (!data.erro) setFormData(prev => ({ ...prev, endereco: data.logradouro, bairro: data.bairro, city: data.localidade, uf: data.uf }));
      } finally { setLoadingCep(false); }
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      cnpj: formData.cnpj.replace(/\D/g, ""),
      telefone: formData.telefone.replace(/\D/g, ""),
      cep: formData.cep.replace(/\D/g, ""),
      conta_bancaria_padrao_id: formData.conta_bancaria_padrao_id === "" ? null : Number(formData.conta_bancaria_padrao_id)
    };

    const url = empresaExistente ? `http://localhost:8080/api/empresas/${empresaExistente.id}` : "http://localhost:8080/api/empresas";
    
    try {
      const res = await fetch(url, {
        method: empresaExistente ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "X-Perfil-Usuario": perfilLogado,
          "X-Empresa-Id": localStorage.getItem("empresaId") || ""
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowSuccess(true);
        setTimeout(() => onSuccess(), 1500);
      }
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm";
  const labelClass = "text-[10px] font-black text-gray-400 uppercase mb-1.5 ml-1 tracking-widest";
  const tabClass = (id: string) => `flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${activeTab === id ? "border-indigo-600 text-indigo-600 bg-indigo-50/50" : "border-transparent text-gray-400 hover:text-gray-600"}`;

  if (showSuccess) {
    return (
      <div className="flex flex-col items-center justify-center p-20 animate-in zoom-in duration-300">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-4xl flex items-center justify-center mb-6 shadow-xl shadow-green-100"><CheckCircle2 size={48} strokeWidth={2.5} /></div>
        <h2 className="text-3xl font-black text-gray-800">Sucesso!</h2>
        <p className="text-gray-500 mt-2">Dados da empresa atualizados.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-h-[90vh]">
      <div className="px-8 pt-8 border-b bg-white sticky top-0 z-20">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200"><Building2 size={24} /></div>
          <div>
            <h2 className="text-2xl font-black text-gray-800 tracking-tight">{empresaExistente ? "Configurações da Empresa" : "Cadastrar Empresa"}</h2>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Painel de Gestão e Licenciamento</p>
          </div>
        </div>
        
        <div className="flex overflow-x-auto no-scrollbar">
          <button onClick={() => setActiveTab("geral")} className={tabClass("geral")}><Globe size={16}/> Geral</button>
          <button onClick={() => setActiveTab("financeiro")} className={tabClass("financeiro")}><Landmark size={16}/> Financeiro</button>
          <button onClick={() => setActiveTab("fiscal")} className={tabClass("fiscal")}><ShieldCheck size={16}/> Fiscal</button>
          <button onClick={() => setActiveTab("nfe")} className={tabClass("nfe")}><FileText size={16}/> NF-e</button>
          <button onClick={() => setActiveTab("cte")} className={tabClass("cte")}><Truck size={16}/> CT-e</button>
          <button onClick={() => setActiveTab("mdfe")} className={tabClass("mdfe")}><Settings2 size={16}/> MDF-e</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-10 py-8 bg-white">
        <form onSubmit={handleSubmit} id="form-empresa" className="space-y-8">
          
          {activeTab === "geral" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className={labelClass}>Razão Social</label><input required disabled={!isSuperAdmin} className={inputClass} value={formData.razaoSocial} onChange={e => setFormData({...formData, razaoSocial: e.target.value})} /></div>
                <div><label className={labelClass}>Nome Fantasia</label><input required className={inputClass} value={formData.nomeFantasia} onChange={e => setFormData({...formData, nomeFantasia: e.target.value})} /></div>
                <div><label className={labelClass}>CNPJ</label><input required disabled={!isSuperAdmin} className={inputClass} value={formData.cnpj} onChange={e => setFormData({...formData, cnpj: mCNPJ(e.target.value)})} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className={labelClass}>I.E.</label><input className={inputClass} value={formData.inscricaoEstadual} onChange={e => setFormData({...formData, inscricaoEstadual: e.target.value})} /></div>
                  <div><label className={labelClass}>I.M.</label><input className={inputClass} value={formData.inscricaoMunicipal} onChange={e => setFormData({...formData, inscricaoMunicipal: e.target.value})} /></div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-50">
                 <div className="md:col-span-3 font-black text-[11px] text-indigo-600 uppercase tracking-tighter">Localização e Contato</div>
                 <div><label className={labelClass}>CEP</label><input className={inputClass} value={formData.cep} onChange={handleCepChange} /></div>
                 <div className="md:col-span-2"><label className={labelClass}>Endereço</label><input className={inputClass} value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} /></div>
                 <div><label className={labelClass}>Número</label><input className={inputClass} value={formData.numero} onChange={e => setFormData({...formData, numero: e.target.value})} /></div>
                 <div><label className={labelClass}>Bairro</label><input className={inputClass} value={formData.bairro} onChange={e => setFormData({...formData, bairro: e.target.value})} /></div>
                 <div><label className={labelClass}>Cidade</label><input className={inputClass} value={formData.cidade} onChange={e => setFormData({...formData, cidade: e.target.value})} /></div>
              </div>
            </div>
          )}

          {activeTab === "financeiro" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100 flex items-start gap-4">
                <div className="p-3 bg-white rounded-2xl text-indigo-600 shadow-sm"><Landmark size={24}/></div>
                <div>
                  <h4 className="font-bold text-indigo-900">Conta Bancária Principal</h4>
                  <p className="text-xs text-indigo-600/70 font-medium">Defina qual conta será utilizada por padrão nos lançamentos financeiros da empresa.</p>
                </div>
              </div>
              <div>
                <label className={labelClass}>Selecionar Conta Padrão</label>
                <select 
                  className={inputClass} 
                  value={formData.conta_bancaria_padrao_id} 
                  onChange={e => setFormData({...formData, conta_bancaria_padrao_id: e.target.value})}
                >
                  <option value="">Nenhuma conta selecionada</option>
                  {contasBancarias.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.descricao} ({c.bancoNome})</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {activeTab === "fiscal" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
               <div><label className={labelClass}>Regime Tributário</label>
                 <select className={inputClass} value={formData.regimeTributario} onChange={e => setFormData({...formData, regimeTributario: e.target.value})}>
                   <option value="Simples Nacional">Simples Nacional</option>
                   <option value="Lucro Presumido">Lucro Presumido</option>
                   <option value="Lucro Real">Lucro Real</option>
                 </select>
               </div>
               <div><label className={labelClass}>RNTRC (Transportador)</label><input className={inputClass} value={formData.rntrc} onChange={e => setFormData({...formData, rntrc: e.target.value})} /></div>
               <div className="md:col-span-2"><label className={labelClass}>Nome no Certificado Digital</label><input className={inputClass} placeholder="Ex: NOME DA EMPRESA LTDA:12345678000190" value={formData.nomeCertificado} onChange={e => setFormData({...formData, nomeCertificado: e.target.value})} /></div>
            </div>
          )}

          {activeTab === "nfe" && (
            <div className="space-y-6 animate-in fade-in duration-300">
               <div><label className={labelClass}>Licença NF-e</label><textarea className={`${inputClass} h-32 resize-none`} value={formData.licencaNfe} onChange={e => setFormData({...formData, licencaNfe: e.target.value})} /></div>
            </div>
          )}

          {activeTab === "cte" && (
            <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-sm font-bold text-gray-700">Emitir em modo Homologação?</span>
                  <button type="button" onClick={() => setFormData({...formData, homologacaoCte: !formData.homologacaoCte})} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.homologacaoCte ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.homologacaoCte ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
               </div>
               <div className="grid grid-cols-4 gap-4">
                  <div className="col-span-1"><label className={labelClass}>Série CT-e</label><input className={inputClass} value={formData.serieCte} onChange={e => setFormData({...formData, serieCte: e.target.value})} /></div>
                  <div className="col-span-3"><label className={labelClass}>Licença CT-e</label><input className={inputClass} value={formData.licencaCte} onChange={e => setFormData({...formData, licencaCte: e.target.value})} /></div>
               </div>
            </div>
          )}

          {activeTab === "mdfe" && (
            <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-sm font-bold text-gray-700">Emitir em modo Homologação?</span>
                  <button type="button" onClick={() => setFormData({...formData, homologacaoMdfe: !formData.homologacaoMdfe})} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.homologacaoMdfe ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.homologacaoMdfe ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
               </div>
               <div className="grid grid-cols-4 gap-4">
                  <div className="col-span-1"><label className={labelClass}>Série MDF-e</label><input className={inputClass} value={formData.serieMdfe} onChange={e => setFormData({...formData, serieMdfe: e.target.value})} /></div>
                  <div className="col-span-3"><label className={labelClass}>Licença MDF-e</label><input className={inputClass} value={formData.licencaMdfe} onChange={e => setFormData({...formData, licencaMdfe: e.target.value})} /></div>
               </div>
            </div>
          )}

        </form>
      </div>

      <div className="px-10 py-6 bg-gray-50 border-t flex items-center justify-end gap-4">
        <button type="button" onClick={onClose} className="text-xs font-black uppercase text-gray-400 hover:text-gray-600 transition-all">Cancelar</button>
        
        {/* BOTÃO PRÓXIMO: Aparece até a penúltima aba */}
        {activeTab !== "mdfe" && (
          <button 
            type="button" 
            onClick={handleNextTab}
            className="flex items-center gap-3 bg-white border border-indigo-200 text-indigo-600 font-black uppercase text-xs px-10 py-4 rounded-2xl shadow-sm hover:bg-indigo-50 transition-all active:scale-95"
          >
            Próximo <ArrowRight size={18} />
          </button>
        )}

        {/* BOTÃO SALVAR: Só aparece na última aba */}
        {activeTab === "mdfe" && (
          <button 
            form="form-empresa" 
            type="submit" 
            disabled={loading} 
            className="flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs px-10 py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Salvar Configurações</>}
          </button>
        )}
      </div>
    </div>
  );
}