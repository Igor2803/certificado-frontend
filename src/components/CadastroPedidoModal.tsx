import { Pencil, FileText, FolderOpen, FileDigit, Copy, X } from "lucide-react";
import { useNavigate } from "react-router-dom"; // Importe o hook

export default function CadastroPedidoModal({ onClose }: { onClose: () => void,  navigate: any  }) {
  const navigate = useNavigate(); // Inicialize o navigate

  const opcoes = [
    { id: 'detalhado', label: 'Detalhado', icon: <Pencil size={22} />, desc: 'Formulário completo', path: '/novopedido' }, // Adicionei o path aqui
    { id: 'chaves', label: 'Informar Chaves', icon: <FileText size={22} />, desc: 'NF-e / CT-e', path: '#' },
    { id: 'arquivos', label: 'Enviar Arquivos', icon: <FolderOpen size={22} />, desc: 'Upload XML/PDF', path: '#' },
    { id: 'simplificado', label: 'Simplificado', icon: <FileDigit size={22} />, desc: 'Dados rápidos', path: '#' },
    { id: 'clonar', label: 'Clonar Pedido', icon: <Copy size={22} />, desc: 'Basear em anterior', path: '#' },
  ];

  const handleNavigation = (id: string, path: string) => {
    if (id === 'detalhado') {
      navigate(path); // Redireciona para /novopedido
      onClose(); // Fecha o modal após navegar
    } else {
      console.log("Opção ainda não implementada:", id);
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-start justify-center bg-slate-900/60 backdrop-blur-md pt-20 px-4 animate-in fade-in duration-300">
      
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative bg-white w-full max-w-xl rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] overflow-hidden border border-gray-100 animate-in slide-in-from-top-4 duration-300">
        
        <div className="flex justify-between items-center px-8 py-5 border-b border-gray-50">
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500 mb-1">IA Tecnologia e Sistemas</h2>
            <h3 className="text-xl font-bold text-slate-800">Novo Pedido</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 sm:p-8">
          <p className="text-sm text-slate-500 mb-6 sm:mb-8 text-center italic">
            Como você deseja iniciar este cadastro?
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {opcoes.map((op) => (
              <button
                key={op.id}
                onClick={() => handleNavigation(op.id, op.path)} // Chama a função de navegação
                className="group relative flex items-center gap-4 p-4 rounded-2xl border border-slate-100 bg-white transition-all hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/10 active:scale-[0.98]"
              >
                <div className="shrink-0 p-3 rounded-xl bg-slate-50 text-slate-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  {op.icon}
                </div>
                <div className="text-left">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-tight">
                    {op.label}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {op.desc}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-50 text-center">
            <button 
              onClick={onClose}
              className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
            >
              Cancelar Operação
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}