import { useState, useEffect } from "react";
import { Save, Banknote, CheckCircle2, Loader2, Landmark, CreditCard, Wallet, Building2, Mail, Phone, Hash } from "lucide-react";
import { PatternFormat, NumericFormat } from "react-number-format";

export default function CadastroContaBancaria({ contaExistente, onClose, onSuccess, isReadOnly }: any) {
  const [activeTab, setActiveTab] = useState("banco");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
const API_BASE = import.meta.env.VITE_API_URL || "http://192.168.15.22:8080";
  // Taxa fixa para a conversão
  const TAXA_DOLAR = 5.29;

  const empresaIdLogada = localStorage.getItem("empresaId") ? Number(localStorage.getItem("empresaId")) : null;

  const [formData, setFormData] = useState({
    id: undefined as number | undefined,
    empresaId: empresaIdLogada,
    descricao: "",
    tipoConta: "Conta corrente",
    bancoNome: "",
    agencia: "",
    agenciaDigito: "",
    conta: "",
    contaDigito: "",
    tipoChavePix: "Cpf/cnpj",
    chavePix: "",
    emailsAvisos: "",
    celularesAvisos: "",
    ativo: true,
    saldoInicial: 0,
    limiteCredito: 0,
    tipoMoeda: "Real", // "Real" ou "Dolar"
    dataAbertura: new Date().toISOString().split('T')[0],
    categoriaPadraoDebito: "",
    categoriaPadraoCredito: ""
  });

  // 1. MAPEAMENTO AO CARREGAR: Garante que tipo_conta do banco vire tipoConta no React
  useEffect(() => {
    if (contaExistente) {
        setFormData({ 
            ...contaExistente,
            tipoConta: contaExistente.tipo_conta || contaExistente.tipoConta || "Conta corrente",
            empresaId: empresaIdLogada 
        });
    }
  }, [contaExistente, empresaIdLogada]);

  const handleMoedaChange = (novaMoeda: string) => {
    const moedaAnterior = formData.tipoMoeda;
    if (moedaAnterior === novaMoeda) return;

    let novoSaldo = formData.saldoInicial;
    let novoLimite = formData.limiteCredito;

    if (novaMoeda === "Dolar") {
      novoSaldo = formData.saldoInicial / TAXA_DOLAR;
      novoLimite = formData.limiteCredito / TAXA_DOLAR;
    } else {
      novoSaldo = formData.saldoInicial * TAXA_DOLAR;
      novoLimite = formData.limiteCredito * TAXA_DOLAR;
    }

    setFormData({
      ...formData,
      tipoMoeda: novaMoeda,
      saldoInicial: Number(novoSaldo.toFixed(2)),
      limiteCredito: Number(novoLimite.toFixed(2))
    });
  };

  const handleCpfCnpjChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 14) value = value.slice(0, 14);

    if (value.length <= 11) {
      value = value.replace(/(\d{3})(\d)/, "$1.$2");
      value = value.replace(/(\d{3})(\d)/, "$1.$2");
      value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else {
      value = value.replace(/^(\d{2})(\d)/, "$1.$2");
      value = value.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3");
      value = value.replace(/\.(\d{3})(\d)/, ".$1/$2");
      value = value.replace(/(\d{4})(\d)/, "$1-$2");
    }
    setFormData({ ...formData, chavePix: value });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isReadOnly) return;
    setLoading(true);

    try {
      const method = formData.id ? "PUT" : "POST";
      const url = formData.id 
        ? `${API_BASE}/api/contas-bancarias/${formData.id}` 
        : `${API_BASE}/api/contas-bancarias"`;
      
      // 2. MAPEAMENTO AO SALVAR: Cria o campo com underline e remove o sem underline
      const payload = {
        ...formData,
        tipo_conta: formData.tipoConta
      };
      
      // Removemos o campo camelCase para evitar conflitos no backend
      delete (payload as any).tipoConta;

      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`,
          "X-Empresa-Id": String(empresaIdLogada)
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowSuccess(true);
        setTimeout(() => onSuccess(), 1500);
      } else {
        const errorData = await res.json().catch(() => ({ message: "Erro de permissão ou validação." }));
        alert(`Erro: ${errorData.message}`);
      }
    } catch (error) {
      console.error(error);
      alert("Erro ao conectar com o servidor.");
    } finally { 
        setLoading(false); 
    }
  };

  const inputClass = `w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none transition-all text-sm placeholder:text-gray-400 ${
    isReadOnly ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500"
  }`;

  const labelClass = "text-[11px] font-black text-indigo-600 uppercase mb-2 ml-1 tracking-widest flex items-center gap-2";

  const currencyConfig = formData.tipoMoeda === "Dolar" 
    ? { prefix: "US$ ", thousandSeparator: ",", decimalSeparator: "." }
    : { prefix: "R$ ", thousandSeparator: ".", decimalSeparator: "," };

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
    <div className="flex flex-col h-full bg-white max-h-[95vh]">
      <div className="px-4 pt-4 pb-2 sm:px-8 sm:pt-8">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-indigo-600 text-white rounded-[28px] shadow-2xl shadow-indigo-200">
              <Banknote size={32} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-800 tracking-tight">
                {formData.id ? "Editar Conta" : "Nova Conta Bancária"}
              </h2>
              <p className="text-gray-500 font-bold text-sm">Configure os dados bancários e regras de negócio.</p>
            </div>
          </div>
        </div>

        <div className="flex gap-4 sm:gap-8 mt-6 sm:mt-10 border-b border-gray-100">
          {[
            { id: "banco", label: "Geral", icon: Landmark },
            { id: "dados", label: "Valores", icon: Wallet },
            { id: "pagar", label: "Financeiro", icon: CreditCard },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 pb-4 text-[11px] font-black uppercase tracking-widest transition-all relative ${
                activeTab === t.id ? "text-indigo-600" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <t.icon size={16} strokeWidth={3} />
              {t.label}
              {activeTab === t.id && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-6 sm:px-8 sm:pb-10 flex-1 overflow-y-auto mt-4 sm:mt-6">
        <form onSubmit={handleSubmit} className="space-y-8 py-4">
          
          {activeTab === "banco" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label className={labelClass}><Landmark size={14}/> Descrição da Conta</label>
                  <div className="relative group">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                    <input required disabled={isReadOnly} className={inputClass} value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} />
                  </div>
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}><Building2 size={14}/> Instituição / Banco</label>
                  <div className="relative group">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                    <input disabled={isReadOnly} className={inputClass} value={formData.bancoNome} onChange={e => setFormData({...formData, bancoNome: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 sm:p-8 bg-gray-50/50 rounded-[40px] border border-gray-100 border-dashed">
                <div className="flex flex-col">
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Agência</label>
                  <PatternFormat format="####" disabled={isReadOnly} className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none text-center font-bold" value={formData.agencia} onValueChange={(v) => setFormData({...formData, agencia: v.value})} />
                </div>
                <div className="flex flex-col">
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Dígito</label>
                  <PatternFormat format="#" disabled={isReadOnly} className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none text-center font-bold" value={formData.agenciaDigito} onValueChange={(v) => setFormData({...formData, agenciaDigito: v.value})} />
                </div>
                <div className="flex flex-col">
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Nº Conta</label>
                  <PatternFormat format="############" disabled={isReadOnly} className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none text-center font-bold" value={formData.conta} onValueChange={(v) => setFormData({...formData, conta: v.value})} />
                </div>
                <div className="flex flex-col">
                  <label className="text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Dígito</label>
                  <PatternFormat format="#" disabled={isReadOnly} className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl outline-none text-center font-bold" value={formData.contaDigito} onValueChange={(v) => setFormData({...formData, contaDigito: v.value})} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col">
                  <label className={labelClass}>Tipo de Conta</label>
                  <select 
                    disabled={isReadOnly} 
                    className={inputClass.replace('pl-12', 'pl-6')} 
                    value={formData.tipoConta} 
                    onChange={e => setFormData({...formData, tipoConta: e.target.value})}
                  >
                    <option value="Conta corrente">Conta Corrente</option>
                    <option value="Conta poupança">Conta Poupança</option>
                    <option value="Investimento">Investimento</option>
                    <option value="Caixa interno">Caixa Interno (Dinheiro)</option>
                  </select>
                </div>

                <div className="flex flex-col">
                  <label className={labelClass}>Tipo de Chave PIX</label>
                  <select disabled={isReadOnly} className={inputClass.replace('pl-12', 'pl-6')} value={formData.tipoChavePix} onChange={e => setFormData({...formData, tipoChavePix: e.target.value, chavePix: ""})}>
                    <option value="Cpf/cnpj">CPF ou CNPJ</option>
                    <option value="E-mail">E-mail</option>
                    <option value="Celular">Celular</option>
                    <option value="Chave aleatória">Chave Aleatória</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col">
                  <label className={labelClass}>Chave PIX</label>
                  {formData.tipoChavePix === "Cpf/cnpj" ? (
                    <input disabled={isReadOnly} className={inputClass.replace('pl-12', 'pl-6')} value={formData.chavePix} onChange={handleCpfCnpjChange} maxLength={18} />
                  ) : formData.tipoChavePix === "Celular" ? (
                    <PatternFormat format="(##) #####-####" disabled={isReadOnly} className={inputClass.replace('pl-12', 'pl-6')} value={formData.chavePix} onValueChange={(v) => setFormData({...formData, chavePix: v.value})} />
                  ) : (
                    <input disabled={isReadOnly} className={inputClass.replace('pl-12', 'pl-6')} value={formData.chavePix} onChange={e => setFormData({...formData, chavePix: e.target.value})} />
                  )}
              </div>
            </div>
          )}

          {activeTab === "dados" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
               <div className="flex flex-col">
                  <label className={labelClass}>Saldo Inicial ({formData.tipoMoeda})</label>
                  <NumericFormat
                    {...currencyConfig}
                    decimalScale={2} 
                    fixedDecimalScale
                    disabled={isReadOnly} 
                    className={inputClass.replace('pl-12', 'pl-6')}
                    value={formData.saldoInicial}
                    onValueChange={(v) => setFormData({...formData, saldoInicial: v.floatValue || 0})}
                  />
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}>Limite de Crédito</label>
                  <NumericFormat
                    {...currencyConfig}
                    decimalScale={2} 
                    fixedDecimalScale
                    disabled={isReadOnly} 
                    className={inputClass.replace('pl-12', 'pl-6')}
                    value={formData.limiteCredito}
                    onValueChange={(v) => setFormData({...formData, limiteCredito: v.floatValue || 0})}
                  />
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}>Moeda da Conta</label>
                  <select 
                    disabled={isReadOnly} 
                    className={inputClass.replace('pl-12', 'pl-6')} 
                    value={formData.tipoMoeda} 
                    onChange={e => handleMoedaChange(e.target.value)}
                  >
                    <option value="Real">Real Brasileiro (R$)</option>
                    <option value="Dolar">Dólar Americano (US$)</option>
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}>Data de Abertura</label>
                  <input type="date" disabled={isReadOnly} className={inputClass.replace('pl-12', 'pl-6')} value={formData.dataAbertura} onChange={e => setFormData({...formData, dataAbertura: e.target.value})} />
                </div>
            </div>
          )}

          {activeTab === "pagar" && (
            <div className="space-y-6">
                <div className="flex flex-col">
                  <label className={labelClass}><Mail size={14}/> E-mail para Avisos</label>
                  <input disabled={isReadOnly} className={inputClass.replace('pl-12', 'pl-6')} value={formData.emailsAvisos} onChange={e => setFormData({...formData, emailsAvisos: e.target.value})} />
                </div>
                <div className="flex flex-col">
                  <label className={labelClass}><Phone size={14}/> Celular Avisos</label>
                  <PatternFormat format="(##) #####-####" disabled={isReadOnly} className={inputClass.replace('pl-12', 'pl-6')} value={formData.celularesAvisos} onValueChange={(v) => setFormData({...formData, celularesAvisos: v.value})} />
                </div>
            </div>
          )}
        </form>
      </div>

      <div className="px-4 py-4 sm:px-8 sm:py-6 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between">
        <label className="flex items-center gap-4 cursor-pointer">
          <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-indigo-600" checked={formData.ativo} onChange={e => setFormData({...formData, ativo: e.target.checked})} />
          <span className="text-xs font-black uppercase text-indigo-900">Conta Ativa</span>
        </label>

        <div className="flex gap-4">
          <button onClick={onClose} className="px-8 py-4 text-xs font-black uppercase text-gray-400 hover:text-red-500 transition-colors">Cancelar</button>
          <button 
            onClick={() => handleSubmit()} 
            disabled={loading || isReadOnly}
            className="flex items-center gap-3 bg-indigo-600 text-white px-12 py-4 rounded-2xl text-xs font-black uppercase shadow-xl hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {formData.id ? "Atualizar Registro" : "Salvar Registro"}
          </button>
        </div>
      </div>
    </div>
  );
}