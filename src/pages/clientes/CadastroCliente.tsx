import { useState, useEffect } from "react";
import { Save, User, MapPin, DollarSign, Phone, Loader2, Building2, CheckCircle2, Mail, Lock, ArrowRight } from "lucide-react";
import { PatternFormat } from 'react-number-format';

export default function CadastroCliente({ clienteExistente, onClose, onSuccess, isReadOnly }: any) {
  const [activeTab, setActiveTab] = useState("dados");
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";

  const empresaIdLogada = localStorage.getItem("empresaId");

  const [formData, setFormData] = useState({
    empresaId: empresaIdLogada,
    ativo: true,
    razaoSocial: "", 
    nomeFantasia: "", 
    tipoPessoa: "JURIDICA", 
    documento: "", 
    inscricaoMunicipal: "", 
    inscricaoEstadual: "", 
    ramoAtividade: "", 
    papelTomador: "REMETENTE", 
    cep: "", 
    endereco: "", 
    numero: "", 
    bairro: "", 
    cidade: "", 
    uf: "", 
    complemento: "",
    pontoReferencia: "",
    email: "", 
    telefone: "", 
    celular: "", 
    nomeContato: "",
    emailFatura: "",
    bloqueadoFinanceiro: false, 
    cobrarColeta: false, 
    valorColetaDia: 0,
    tabelaFreteId: "",
    qtdeMediaPedidos: 0,
    cobrarTaxaExtraMedia: false,
    fecharFaturaAuto: false, 
    fecharFaturaCteApenas: false,
  });

  // FUNÇÃO PARA BOTÃO PRÓXIMO
  const handleNextTab = () => {
    const tabs = ["dados", "endereco", "contato", "financeiro"];
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) {
      setActiveTab(tabs[currentIndex + 1]);
    }
  };

  useEffect(() => {
    if (clienteExistente) {
      setFormData({
        ...clienteExistente,
        valorColetaDia: clienteExistente.valorColetaDia || 0,
        qtdeMediaPedidos: clienteExistente.qtdeMediaPedidos || 0,
        tabelaFreteId: clienteExistente.tabelaFreteId || ""
      });
    }
  }, [clienteExistente]);

  const buscarCEP = async (cepValue: string) => {
    if (isReadOnly) return;
    const cleanCep = cepValue.replace(/\D/g, "");
    if (cleanCep.length === 8) {
      setLoadingCep(true);
      try {
        const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
        const data = await res.json();
        if (!data.erro) {
          setFormData(prev => ({ 
            ...prev, 
            endereco: data.logradouro, 
            bairro: data.bairro, 
            cidade: data.localidade, 
            uf: data.uf,
            cep: cleanCep
          }));
        }
      } catch (err) {
        console.error("Erro ao buscar CEP", err);
      } finally { setLoadingCep(false); }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isReadOnly) return;
    setLoading(true);

    const dadosParaEnviar = {
        ...formData,
        documento: formData.documento.replace(/\D/g, ""),
        cep: formData.cep.replace(/\D/g, ""),
        telefone: formData.telefone.replace(/\D/g, ""),
    };

    try {
      const method = clienteExistente ? "PUT" : "POST";
      const url = clienteExistente 
        ? `${API_BASE}/api/clientes/${clienteExistente.id}` 
        : `${API_BASE}/api/clientes`;
      
      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "X-Empresa-Id": empresaIdLogada || ""
        },
        body: JSON.stringify(dadosParaEnviar)
      });

      if (res.ok) {
        setShowSuccess(true);
        setTimeout(() => onSuccess(), 1500);
      }
    } catch (error) {
      console.error(error);
    } finally { setLoading(false); }
  };

  const inputClass = `px-4 py-2.5 border border-gray-200 rounded-xl outline-none transition-all ${
    isReadOnly ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "bg-gray-50 focus:ring-2 focus:ring-indigo-500/20"
  }`;

  const ToggleField = ({ label, value, onChange }: any) => (
    <div className="flex flex-col gap-2">
      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</label>
      <button 
        type="button"
        disabled={isReadOnly}
        onClick={() => !isReadOnly && onChange(!value)}
        className={`flex items-center w-14 h-7 p-1 rounded-full transition-colors ${
            value ? 'bg-indigo-600' : 'bg-gray-200'
        } ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${value ? 'translate-x-7' : 'translate-x-0'}`} />
      </button>
    </div>
  );

  if (showSuccess) {
    return (
      <div className="flex flex-col items-center justify-center p-20 animate-in zoom-in duration-300">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 shadow-sm">
          <CheckCircle2 size={60} strokeWidth={2.5} />
        </div>
        <h2 className="text-3xl font-bold text-gray-800">Cliente Salvo!</h2>
        <p className="text-gray-500 mt-2 text-lg">Cadastro atualizado com sucesso.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="px-4 pt-4 sm:px-8 sm:pt-8 bg-gray-50/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
              <User size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {isReadOnly ? "Visualizar Cliente" : clienteExistente ? "Editar Cliente" : "Novo Cliente"}
              </h2>
              <p className="text-sm text-gray-500">
                {isReadOnly ? "Você está em modo de apenas leitura." : "Gestão de dados cadastrais e regras de negócio."}
              </p>
            </div>
          </div>
          {isReadOnly && (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl text-xs font-bold uppercase tracking-wider">
               <Lock size={14} /> Modo Leitura
            </div>
          )}
        </div>

        <div className="flex gap-2">
          {[
            { id: "dados", label: "Geral", icon: <Building2 size={16} /> },
            { id: "endereco", label: "Endereço", icon: <MapPin size={16} /> },
            { id: "contato", label: "Contato", icon: <Phone size={16} /> },
            { id: "financeiro", label: "Financeiro/Faturamento", icon: <DollarSign size={16} /> },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-widest transition-all rounded-t-xl ${
                activeTab === t.id ? "bg-white text-indigo-600 border-b-2 border-indigo-600 shadow-sm" : "text-gray-400 hover:bg-gray-100"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-8 flex-1 overflow-y-auto">
        <form id="main-form" onSubmit={handleSubmit} className="space-y-6">
          {activeTab === "dados" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-bottom-2 duration-300">
              <div className="col-span-4 md:col-span-3 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Razão Social</label>
                <input required disabled={isReadOnly} className={inputClass} value={formData.razaoSocial} onChange={e => setFormData({...formData, razaoSocial: e.target.value})} />
              </div>
              <ToggleField label="Ativo?" value={formData.ativo} onChange={(v:any) => setFormData({...formData, ativo: v})} />
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Nome Fantasia</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.nomeFantasia} onChange={e => setFormData({...formData, nomeFantasia: e.target.value})} />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Documento (CPF/CNPJ)</label>
                <input
                  disabled={isReadOnly}
                  className={inputClass}
                  placeholder="000.000.000-00 ou 00.000.000/0000-00"
                  value={formData.documento}
                  onChange={e => {
                    const v = e.target.value.replace(/\D/g, "");
                    let masked = v;
                    if (v.length <= 11) {
                      masked = v.replace(/(\d{3})(\d)/, "$1.$2")
                                .replace(/(\d{3})(\d)/, "$1.$2")
                                .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
                    } else {
                      masked = v.replace(/^(\d{2})(\d)/, "$1.$2")
                                .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
                                .replace(/\.(\d{3})(\d)/, ".$1/$2")
                                .replace(/(\d{4})(\d)/, "$1-$2")
                                .substring(0, 18);
                    }
                    setFormData({...formData, documento: masked});
                  }}
                />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Inscrição Estadual</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.inscricaoEstadual} onChange={e => setFormData({...formData, inscricaoEstadual: e.target.value})} />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Inscrição Municipal</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.inscricaoMunicipal} onChange={e => setFormData({...formData, inscricaoMunicipal: e.target.value})} />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Ramo de Atividade</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.ramoAtividade} onChange={e => setFormData({...formData, ramoAtividade: e.target.value})} />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Indicador de Tomador</label>
                <select disabled={isReadOnly} className={inputClass} value={formData.papelTomador} onChange={e => setFormData({...formData, papelTomador: e.target.value})}>
                  <option value="REMETENTE">Remetente</option>
                  <option value="DESTINATARIO">Destinatário</option>
                  <option value="EXPEDIDOR">Expedidor</option>
                  <option value="RECEBEDOR">Recebedor</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === "endereco" && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6 animate-in slide-in-from-right-2 duration-300">
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">CEP</label>
                <div className="relative">
                  <PatternFormat
                    format="#####-###"
                    mask="_"
                    disabled={isReadOnly}
                    className={inputClass + " w-full"}
                    value={formData.cep}
                    onValueChange={(values) => {
                      const { value } = values;
                      setFormData({ ...formData, cep: value });
                      if (value.length === 8) buscarCEP(value);
                    }}
                  />
                  {loadingCep && <Loader2 size={16} className="absolute right-3 top-3 animate-spin text-indigo-500" />}
                </div>
              </div>
              <div className="col-span-4 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Logradouro</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.endereco} onChange={e => setFormData({...formData, endereco: e.target.value})} />
              </div>
              <div className="col-span-1 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Número</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.numero} onChange={e => setFormData({...formData, numero: e.target.value})} />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Bairro</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.bairro} onChange={e => setFormData({...formData, bairro: e.target.value})} />
              </div>
              <div className="col-span-3 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Ponto de Referência</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.pontoReferencia} onChange={e => setFormData({...formData, pontoReferencia: e.target.value})} />
              </div>
              <div className="col-span-4 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Cidade</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.cidade} onChange={e => setFormData({...formData, cidade: e.target.value})} />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">UF</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.uf} onChange={e => setFormData({...formData, uf: e.target.value})} />
              </div>
            </div>
          )}

          {activeTab === "financeiro" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 sm:gap-x-12 sm:gap-y-8 animate-in fade-in duration-300">
              <div className="space-y-6">
                <h4 className="text-xs font-black text-indigo-900 uppercase border-b pb-2">Configurações de Coleta</h4>
                <div className="flex gap-8">
                  <ToggleField label="Bloqueado Fin.?" value={formData.bloqueadoFinanceiro} onChange={(v:any) => setFormData({...formData, bloqueadoFinanceiro: v})} />
                  <ToggleField label="Cobrar Coleta?" value={formData.cobrarColeta} onChange={(v:any) => setFormData({...formData, cobrarColeta: v})} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Valor Coleta (Dia)</label>
                    <input disabled={isReadOnly} type="number" step="0.01" className={inputClass} value={formData.valorColetaDia} onChange={e => setFormData({...formData, valorColetaDia: Number(e.target.value)})} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Qtde Média Pedidos</label>
                    <input disabled={isReadOnly} type="number" className={inputClass} value={formData.qtdeMediaPedidos} onChange={e => setFormData({...formData, qtdeMediaPedidos: Number(e.target.value)})} />
                  </div>
                </div>
                <div className="flex flex-col gap-1 pt-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Tabela de Frete (ID)</label>
                  <input disabled={isReadOnly} className={inputClass} value={formData.tabelaFreteId} onChange={e => setFormData({...formData, tabelaFreteId: e.target.value})} />
                </div>
              </div>
              <div className="space-y-6">
                <h4 className="text-xs font-black text-indigo-900 uppercase border-b pb-2">Regras de Faturamento</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6">
                  <ToggleField label="Cobrar Taxa Extra?" value={formData.cobrarTaxaExtraMedia} onChange={(v:any) => setFormData({...formData, cobrarTaxaExtraMedia: v})} />
                  <ToggleField label="Fatura Auto?" value={formData.fecharFaturaAuto} onChange={(v:any) => setFormData({...formData, fecharFaturaAuto: v})} />
                  <ToggleField label="Fechar por CT-e?" value={formData.fecharFaturaCteApenas} onChange={(v:any) => setFormData({...formData, fecharFaturaCteApenas: v})} />
                </div>
                <div className="flex flex-col gap-1 pt-4">
                  <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1"><Mail size={10}/> Email Faturamento</label>
                  <input disabled={isReadOnly} className={inputClass} value={formData.emailFatura} onChange={e => setFormData({...formData, emailFatura: e.target.value})} />
                </div>
              </div>
            </div>
          )}

          {activeTab === "contato" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-in slide-in-from-right-2 duration-300">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1 flex items-center gap-2"><Mail size={12} /> Email Principal</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1 flex items-center gap-2"><Phone size={12} /> Telefone</label>
                <PatternFormat
                  format={formData.telefone.length <= 10 ? "(##) ####-####" : "(##) #####-####"}
                  disabled={isReadOnly}
                  className={inputClass}
                  value={formData.telefone}
                  onValueChange={(values) => setFormData({ ...formData, telefone: values.value })}
                />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Nome do Contato</label>
                <input disabled={isReadOnly} className={inputClass} value={formData.nomeContato} onChange={e => setFormData({...formData, nomeContato: e.target.value})} />
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="p-6 border-t border-gray-100 flex justify-end gap-4 bg-gray-50/50">
        <button type="button" onClick={onClose} className="px-8 py-3 text-sm font-bold text-gray-500 hover:bg-gray-200 rounded-2xl transition-all">
          {isReadOnly ? "Fechar" : "Cancelar"}
        </button>

        {activeTab !== "financeiro" && (
          <button 
            type="button" 
            onClick={handleNextTab}
            className="flex items-center gap-2 bg-white border border-indigo-200 text-indigo-600 px-10 py-3 rounded-2xl font-bold shadow-sm hover:bg-indigo-50 transition-all active:scale-95"
          >
            Próximo <ArrowRight size={18} />
          </button>
        )}
        
        {!isReadOnly && activeTab === "financeiro" && (
          <button 
            type="button" 
            onClick={handleSubmit} 
            disabled={loading} 
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <><Save size={20} /> Salvar Cliente</>}
          </button>
        )}
      </div>
    </div>
  );
}