import { useState, useEffect } from "react";
import {
  Building2, Save, CheckCircle2, MapPin,
  Loader2, Landmark, ShieldCheck, Globe, ArrowRight, Mail,
  KeyRound, UploadCloud, FileCheck2, X
} from "lucide-react";

interface CadastroEmpresaProps {
  empresaExistente?: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CadastroEmpresa({ empresaExistente, onClose, onSuccess }: CadastroEmpresaProps) {
  const [activeTab, setActiveTab] = useState("geral");
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [contasBancarias, setContasBancarias] = useState([]);
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certSenha, setCertSenha] = useState("");
  const [uploadingCert, setUploadingCert] = useState(false);
  const [certUploadOk, setCertUploadOk] = useState(false);
  const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";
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
    // Endereço
    cep: "",
    endereco: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    uf: "",
    // Correios Contrato (SIGEP)
    habilitar_correios_contrato: false,
    correios_razao_social: "",
    correios_cnpj: "",
    correios_usuario_sigep: "",
    correios_senha_sigep: "",
    correios_cod_administrativo: "",
    correios_num_contrato: "",
    correios_cartao_postagem: "",
    correios_servico_sedex: "",
    correios_servico_pac: "",
    correios_servico_sedex_industrial: "",
    correios_servico_pac_industrial: "",
    correios_servico_sameday: "",
    correios_diretoria: "",
    correios_webhook: false,
    // Correios API
    habilitar_correios_api: false,
    correios_api_usuario: "",
    correios_api_senha: "",
    correios_api_token: "",
    // Outros
    conta_bancaria_padrao_id: "" as string | number,
    regimeTributario: "Simples Nacional",
    nomeCertificado: "",
    rntrc: "",
    licencaNfe: "",
    homologacaoCte: false,
    licencaCte: "",
    serieCte: "",
    homologacaoMdfe: false,
    licencaMdfe: "",
    serieMdfe: ""
  });

  const handleNextTab = () => {
    const tabs = ["geral", "correios", "endereco", "financeiro", "fiscal", "nfe", "cte", "mdfe"];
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
        correios_cnpj: mCNPJ(empresaExistente.correios_cnpj || ""),
        conta_bancaria_padrao_id: empresaExistente.conta_bancaria_padrao_id ?? ""
      });
      carregarContas(empresaExistente.id);
    }
  }, [empresaExistente]);

 const carregarContas = async (empresaId: number) => {
  const base = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";
    try {
      const res = await fetch(`${base}/api/contas-bancarias`, {
        headers: { 
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "X-Empresa-Id": String(empresaId) 
        }
      });
      if (res.ok) setContasBancarias(await res.json());
    } catch (err) { console.error("Erro ao carregar contas", err); }
  };

  const handleUploadCertificado = async () => {
    if (!certFile || !certSenha) return alert("Selecione o arquivo .pfx e informe a senha.");
    if (!empresaExistente?.id) return alert("Salve a empresa primeiro antes de vincular o certificado.");
    setUploadingCert(true);
    try {
      const form = new FormData();
      form.append("arquivo", certFile);
      form.append("senha", certSenha);
      const res = await fetch(`${API_BASE}/api/empresas/${empresaExistente.id}/certificado`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "X-Perfil-Usuario": perfilLogado,
          "X-Empresa-Id": String(empresaExistente.id),
        },
        body: form,
      });
      if (res.ok) {
        setCertUploadOk(true);
        setCertFile(null);
        setCertSenha("");
        setFormData(prev => ({ ...prev, nomeCertificado: certFile.name }));
      } else {
        const msg = await res.text();
        alert("Erro ao enviar certificado: " + msg);
      }
    } catch {
      alert("Erro de conexão ao enviar o certificado.");
    } finally {
      setUploadingCert(false);
    }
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
      const empresaId = empresaExistente?.id;
      if (!empresaId) return;

      setLoadingCep(true);
      try {
        const res = await fetch(`${API_BASE}/api/empresas/${empresaId}/consulta-cep/${val.replace(/\D/g, "")}`, {
          headers: { 
            "Authorization": `Bearer ${localStorage.getItem("token")}`,
            "X-Perfil-Usuario": perfilLogado,
            "X-Empresa-Id": String(empresaId) 
          }
        });

        if (res.ok) {
          const data = await res.json();
          
          setFormData(prev => ({ 
            ...prev, 
            endereco: data.logradouro || "",
            complemento: data.complemento || "", // Captura o complemento dos Correios
            bairro: data.bairro || "",
            cidade: data.localidade || "",
            uf: data.uf || ""
          }));
        }
      } catch (err) { 
        console.error("Erro ao consultar CEP", err); 
      } finally { 
        setLoadingCep(false); 
      }
    }
  };
const handleSubmit = async (e?: React.FormEvent) => {
  if (e) e.preventDefault();
  

  const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080"; 
  
  setLoading(true);
  const payload = {
    ...formData,
    cnpj: formData.cnpj.replace(/\D/g, ""),
    correios_cnpj: formData.correios_cnpj.replace(/\D/g, ""),
    telefone: formData.telefone.replace(/\D/g, ""),
    cep: formData.cep.replace(/\D/g, ""),
    complemento: formData.complemento || "",
    conta_bancaria_padrao_id: formData.conta_bancaria_padrao_id === "" ? null : Number(formData.conta_bancaria_padrao_id)
  };

  const url = empresaExistente 
    ? `${API_BASE}/api/empresas/${empresaExistente.id}` 
    : `${API_BASE}/api/empresas`;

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
  } catch (error) { 
    console.error("Erro detalhado ao salvar:", error);
    alert("Erro de comunicação com o servidor. Verifique se o Back-end está rodando e se a URL no .env está correta.");
  } finally { 
    setLoading(false); 
  }
};

  const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm disabled:opacity-60";
  const labelClass = "text-[10px] font-black text-gray-400 uppercase mb-1.5 ml-1 tracking-widest";
  const tabClass = (id: string) => `flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 whitespace-nowrap ${activeTab === id ? "border-indigo-600 text-indigo-600 bg-indigo-50/50" : "border-transparent text-gray-400 hover:text-gray-600"}`;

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
      <div className="px-4 pt-4 sm:px-8 sm:pt-8 border-b bg-white sticky top-0 z-20">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200"><Building2 size={24} /></div>
          <div>
            <h2 className="text-2xl font-black text-gray-800 tracking-tight">{empresaExistente ? "Configurações da Empresa" : "Cadastrar Empresa"}</h2>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Painel de Gestão e Licenciamento</p>
          </div>
        </div>
        
        <div className="flex overflow-x-auto no-scrollbar gap-1">
          <button onClick={() => setActiveTab("geral")} className={tabClass("geral")}><Globe size={16}/> Geral</button>
          <button onClick={() => setActiveTab("correios")} className={tabClass("correios")}><Mail size={16}/> Correios</button>
          <button onClick={() => setActiveTab("endereco")} className={tabClass("endereco")}><MapPin size={16}/> Endereço</button>
          <button onClick={() => setActiveTab("financeiro")} className={tabClass("financeiro")}><Landmark size={16}/> Financeiro</button>
          <button onClick={() => setActiveTab("fiscal")} className={tabClass("fiscal")}><ShieldCheck size={16}/> Fiscal</button>
          {/* <button onClick={() => setActiveTab("nfe")} className={tabClass("nfe")}><FileText size={16}/> NF-e</button>
          <button onClick={() => setActiveTab("cte")} className={tabClass("cte")}><Truck size={16}/> CT-e</button>
          <button onClick={() => setActiveTab("mdfe")} className={tabClass("mdfe")}><Settings2 size={16}/> MDF-e</button> */}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-8 bg-white">
        <form onSubmit={handleSubmit} id="form-empresa" className="space-y-8">
          
          {/* ABA GERAL */}
          {activeTab === "geral" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className={labelClass}>Razão Social</label><input required disabled={!isSuperAdmin} className={inputClass} value={formData.razaoSocial} onChange={e => setFormData({...formData, razaoSocial: e.target.value})} /></div>
                <div><label className={labelClass}>Nome Fantasia</label><input required className={inputClass} value={formData.nomeFantasia} onChange={e => setFormData({...formData, nomeFantasia: e.target.value})} /></div>
                <div><label className={labelClass}>CNPJ</label><input required disabled={!isSuperAdmin} className={inputClass} value={formData.cnpj} onChange={e => setFormData({...formData, cnpj: mCNPJ(e.target.value)})} /></div>
                <div><label className={labelClass}>Email</label><input className={inputClass} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                <div><label className={labelClass}> Telefone</label><input className={inputClass} value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} /></div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className={labelClass}>I.E.</label><input className={inputClass} value={formData.inscricaoEstadual} onChange={e => setFormData({...formData, inscricaoEstadual: e.target.value})} /></div>
                  <div><label className={labelClass}>I.M.</label><input className={inputClass} value={formData.inscricaoMunicipal} onChange={e => setFormData({...formData, inscricaoMunicipal: e.target.value})} /></div>
                  

                </div>
              </div>
            </div>
          )}

          {/* ABA CORREIOS - Integrada com os Prints */}
          {activeTab === "correios" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
              
              {/* Seção SIGEP / Contrato Tradicional */}
              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <input type="checkbox" className="w-5 h-5 rounded-lg border-gray-300 text-indigo-600 focus:ring-indigo-500" checked={formData.habilitar_correios_contrato} onChange={e => setFormData({...formData, habilitar_correios_contrato: e.target.checked})} />
                  <span className="text-sm font-black text-gray-700 uppercase tracking-tighter">Habilitar Contrato com os Correios</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div><label className={labelClass}>Razão Social do Contrato</label><input className={inputClass} value={formData.correios_razao_social} onChange={e => setFormData({...formData, correios_razao_social: e.target.value})} /></div>
                  <div><label className={labelClass}>CNPJ do Contrato</label><input className={inputClass} value={formData.correios_cnpj} onChange={e => setFormData({...formData, correios_cnpj: mCNPJ(e.target.value)})} /></div>
                  <div><label className={labelClass}>Usuário webservices SIGEP</label><input className={inputClass} value={formData.correios_usuario_sigep} onChange={e => setFormData({...formData, correios_usuario_sigep: e.target.value})} /></div>
                  <div><label className={labelClass}>Senha webservices SIGEP</label><input type="password" className={inputClass} value={formData.correios_senha_sigep} onChange={e => setFormData({...formData, correios_senha_sigep: e.target.value})} /></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div><label className={labelClass}>Código administrativo</label><input className={inputClass} value={formData.correios_cod_administrativo} onChange={e => setFormData({...formData, correios_cod_administrativo: e.target.value})} /></div>
                  <div><label className={labelClass}>Número do Contrato</label><input className={inputClass} value={formData.correios_num_contrato} onChange={e => setFormData({...formData, correios_num_contrato: e.target.value})} /></div>
                  <div><label className={labelClass}>Cartão de Postagem</label><input className={inputClass} value={formData.correios_cartao_postagem} onChange={e => setFormData({...formData, correios_cartao_postagem: e.target.value})} /></div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div><label className={labelClass}>Cód. Serv. SEDEX</label><input className={inputClass} value={formData.correios_servico_sedex} onChange={e => setFormData({...formData, correios_servico_sedex: e.target.value})} /></div>
                  <div><label className={labelClass}>Cód. Serv. PAC</label><input className={inputClass} value={formData.correios_servico_pac} onChange={e => setFormData({...formData, correios_servico_pac: e.target.value})} /></div>
                  <div><label className={labelClass}>SEDEX-Industrial</label><input className={inputClass} value={formData.correios_servico_sedex_industrial} onChange={e => setFormData({...formData, correios_servico_sedex_industrial: e.target.value})} /></div>
                  <div><label className={labelClass}>PAC-Industrial</label><input className={inputClass} value={formData.correios_servico_pac_industrial} onChange={e => setFormData({...formData, correios_servico_pac_industrial: e.target.value})} /></div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div><label className={labelClass}>Serviço SAMEDAY</label><input className={inputClass} value={formData.correios_servico_sameday} onChange={e => setFormData({...formData, correios_servico_sameday: e.target.value})} /></div>
                  <div><label className={labelClass}>Diretoria do Contrato</label><input className={inputClass} placeholder="Ex: SE-SAO PAULO" value={formData.correios_diretoria} onChange={e => setFormData({...formData, correios_diretoria: e.target.value})} /></div>
                </div>

                <div className="flex items-center gap-3">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-indigo-600" checked={formData.correios_webhook} onChange={e => setFormData({...formData, correios_webhook: e.target.checked})} />
                  <span className="text-[11px] font-bold text-gray-500 uppercase">Atualização de status via WebHook?</span>
                </div>
              </div>

              {/* Seção Correios API - Novo Print */}
              <div className="p-6 bg-indigo-50/30 rounded-3xl border border-indigo-100 space-y-6">
                <div className="flex items-center gap-3 mb-2">
                  <input type="checkbox" className="w-5 h-5 rounded-lg border-gray-300 text-indigo-600" checked={formData.habilitar_correios_api} onChange={e => setFormData({...formData, habilitar_correios_api: e.target.checked})} />
                  <span className="text-sm font-black text-indigo-700 uppercase tracking-tighter">Habilitar correios API ?</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div><label className={labelClass}>Usuário acesso API</label><input className={inputClass} value={formData.correios_api_usuario} onChange={e => setFormData({...formData, correios_api_usuario: e.target.value})} /></div>
                  <div><label className={labelClass}>Senha acesso API</label><input type="password" className={inputClass} value={formData.correios_api_senha} onChange={e => setFormData({...formData, correios_api_senha: e.target.value})} /></div>
                  <div className="md:col-span-2"><label className={labelClass}>Código acesso API (Token)</label><textarea className={`${inputClass} h-20 resize-none font-mono text-xs`} value={formData.correios_api_token} onChange={e => setFormData({...formData, correios_api_token: e.target.value})} /></div>
                </div>
              </div>
            </div>
          )}

         {/* ABA ENDEREÇO */}
{activeTab === "endereco" && (
  <div className="space-y-6 animate-in fade-in duration-300">
     <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
       <div className="relative">
          <label className={labelClass}>CEP</label>
          <input className={inputClass} value={formData.cep} onChange={handleCepChange} />
          {loadingCep && <Loader2 size={16} className="absolute right-4 bottom-4 animate-spin text-indigo-600" />}
       </div>
       <div className="md:col-span-2">
          <label className={labelClass}>Endereço</label>
          <input className={inputClass} value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} />
       </div>
        <div>
          <label className={labelClass}>Número</label>
          <input className={inputClass} value={formData.numero} onChange={e => setFormData({...formData, numero: e.target.value})} />
       </div>
       <div className="md:col-span-2">
          <label className={labelClass}>Complemento</label>
          <input className={inputClass} placeholder="Apto, Bloco, Referência..." value={formData.complemento} onChange={e => setFormData({...formData, complemento: e.target.value})} />
       </div>

       <div><label className={labelClass}>Bairro</label><input className={inputClass} value={formData.bairro} onChange={e => setFormData({...formData, bairro: e.target.value})} /></div>
       <div><label className={labelClass}>Cidade</label><input className={inputClass} value={formData.cidade} onChange={e => setFormData({...formData, cidade: e.target.value})} /></div>
       <div><label className={labelClass}>UF</label><input className={inputClass} value={formData.uf} onChange={e => setFormData({...formData, uf: e.target.value})} /></div>
    </div>
  </div>
)}

          {/* AS DEMAIS ABAS CONTINUAM IGUAIS (Financeiro, Fiscal, etc) */}
          {activeTab === "financeiro" && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100 flex items-start gap-4">
                <div className="p-3 bg-white rounded-2xl text-indigo-600 shadow-sm"><Landmark size={24}/></div>
                <div>
                  <h4 className="font-bold text-indigo-900">Conta Bancária Principal</h4>
                  <p className="text-xs text-indigo-600/70 font-medium">Defina qual conta será utilizada por padrão nos lançamentos financeiros.</p>
                </div>
              </div>
              <div>
                <label className={labelClass}>Selecionar Conta Padrão</label>
                <select className={inputClass} value={formData.conta_bancaria_padrao_id ?? ""} onChange={e => setFormData({...formData, conta_bancaria_padrao_id: e.target.value})}>
                  <option value="">Nenhuma conta selecionada</option>
                  {contasBancarias.map((c: any) => (<option key={c.id} value={c.id}>{c.descricao} ({c.bancoNome})</option>))}
                </select>
              </div>
            </div>
          )}

          {activeTab === "fiscal" && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className={labelClass}>Regime Tributário</label>
                  <select className={inputClass} value={formData.regimeTributario} onChange={e => setFormData({...formData, regimeTributario: e.target.value})}>
                    <option value="Simples Nacional">Simples Nacional</option>
                    <option value="Lucro Presumido">Lucro Presumido</option>
                    <option value="Lucro Real">Lucro Real</option>
                  </select>
                </div>
                <div><label className={labelClass}>RNTRC</label><input className={inputClass} value={formData.rntrc} onChange={e => setFormData({...formData, rntrc: e.target.value})} /></div>
              </div>

              {/* Certificado Digital */}
              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-200 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-600 text-white rounded-xl"><KeyRound size={18} /></div>
                  <div>
                    <p className="font-black text-gray-800 text-sm">Certificado Digital A1</p>
                    <p className="text-xs text-gray-400">Arquivo .pfx utilizado para assinar documentos fiscais e consultar a SEFAZ</p>
                  </div>
                </div>

                {/* Certificado atual */}
                {formData.nomeCertificado && !certUploadOk && (
                  <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-4 py-3">
                    <FileCheck2 size={18} className="text-green-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-green-700 uppercase tracking-widest">Certificado vinculado</p>
                      <p className="text-sm text-green-800 font-medium truncate">{formData.nomeCertificado}</p>
                    </div>
                  </div>
                )}

                {certUploadOk && (
                  <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-4 py-3">
                    <FileCheck2 size={18} className="text-green-600 shrink-0" />
                    <p className="text-sm font-bold text-green-700">Certificado enviado com sucesso!</p>
                  </div>
                )}

                {/* Upload */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Arquivo .pfx</label>
                    <label className="flex items-center gap-3 w-full px-4 py-3 bg-white border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all">
                      <UploadCloud size={18} className="text-indigo-400 shrink-0" />
                      <span className="text-sm text-gray-500 truncate">
                        {certFile ? certFile.name : "Clique para selecionar..."}
                      </span>
                      {certFile && (
                        <button type="button" onClick={e => { e.preventDefault(); setCertFile(null); }} className="ml-auto shrink-0">
                          <X size={14} className="text-gray-400 hover:text-red-500" />
                        </button>
                      )}
                      <input
                        type="file"
                        accept=".pfx,.p12"
                        className="hidden"
                        onChange={e => { setCertFile(e.target.files?.[0] ?? null); setCertUploadOk(false); }}
                      />
                    </label>
                  </div>
                  <div>
                    <label className={labelClass}>Senha do Certificado</label>
                    <input
                      type="password"
                      className={inputClass}
                      placeholder="••••••••"
                      value={certSenha}
                      onChange={e => setCertSenha(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleUploadCertificado}
                  disabled={uploadingCert || !certFile || !certSenha}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs uppercase px-6 py-3 rounded-2xl transition-all shadow-md shadow-indigo-100"
                >
                  {uploadingCert ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                  {uploadingCert ? "Enviando..." : "Enviar Certificado"}
                </button>
              </div>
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
                  <span className="text-sm font-bold text-gray-700">Modo Homologação?</span>
                  <button type="button" onClick={() => setFormData({...formData, homologacaoCte: !formData.homologacaoCte})} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.homologacaoCte ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.homologacaoCte ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
               </div>
               <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="col-span-1"><label className={labelClass}>Série CT-e</label><input className={inputClass} value={formData.serieCte} onChange={e => setFormData({...formData, serieCte: e.target.value})} /></div>
                  <div className="col-span-3"><label className={labelClass}>Licença CT-e</label><input className={inputClass} value={formData.licencaCte} onChange={e => setFormData({...formData, licencaCte: e.target.value})} /></div>
               </div>
            </div>
          )}

          {activeTab === "mdfe" && (
            <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-sm font-bold text-gray-700">Modo Homologação?</span>
                  <button type="button" onClick={() => setFormData({...formData, homologacaoMdfe: !formData.homologacaoMdfe})} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.homologacaoMdfe ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.homologacaoMdfe ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
               </div>
               <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="col-span-1"><label className={labelClass}>Série MDF-e</label><input className={inputClass} value={formData.serieMdfe} onChange={e => setFormData({...formData, serieMdfe: e.target.value})} /></div>
                  <div className="col-span-3"><label className={labelClass}>Licença MDF-e</label><input className={inputClass} value={formData.licencaMdfe} onChange={e => setFormData({...formData, licencaMdfe: e.target.value})} /></div>
               </div>
            </div>
          )}
        </form>
      </div>
<div className="px-4 py-4 sm:px-8 sm:py-6 bg-gray-50 border-t flex items-center justify-between gap-4">
        {/* Lado Esquerdo: Cancelar */}
        <button 
          type="button" 
          onClick={onClose} 
          className="text-xs font-black uppercase text-gray-400 hover:text-gray-600 transition-all"
        >
          Cancelar
        </button>

        <div className="flex items-center gap-3">
          {/* Botão Próximo: Só aparece se não estiver na última aba (mdfe) */}
          {activeTab !== "mdfe" && (
            <button 
              type="button" 
              onClick={handleNextTab} 
              className="flex items-center gap-3 bg-white border border-indigo-200 text-indigo-600 font-black uppercase text-xs px-8 py-4 rounded-2xl shadow-sm hover:bg-indigo-50 transition-all active:scale-95"
            >
              Próximo <ArrowRight size={18} />
            </button>
          )}

          {/* Botão Salvar: SEMPRE VISÍVEL */}
          <button 
            form="form-empresa" 
            type="submit" 
            disabled={loading} 
            className="flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs px-10 py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all disabled:opacity-50 active:scale-95"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <>
                <Save size={18} /> 
                {activeTab === "mdfe" ? "Finalizar Configurações" : "Salvar Agora"}
              </>
            )}
          </button>
        </div>
    </div>
    </div>
  );
}