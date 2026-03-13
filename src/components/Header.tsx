import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ClickAwayListener from "@mui/material/ClickAwayListener";

// Ícones Material UI
import MenuIcon from "@mui/icons-material/Menu";
import NotificationsIcon from "@mui/icons-material/Notifications";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PersonIcon from "@mui/icons-material/Person";

// Ícones Lucide
import { 
  Truck, Boxes, BarChart2, Wallet, Wrench, Settings, 
  ChevronDown, Search, ChevronRight, LogOut, User 
} from "lucide-react";

import logo from "../logo.png";

type MenuType = "tms" | "wms" | "gestao" | "financeiro" | "ferramentas" | "cadastros" | null;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hoverItem, setHoverItem] = useState<MenuType>(null);
  const [openSearchSelect, setOpenSearchSelect] = useState(false);
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const [selectedSearch, setSelectedSearch] = useState("Código");
  const [searchText, setSearchText] = useState("");
  
  const navigate = useNavigate();
  const location = useLocation();
  const calendarInputRef = useRef<HTMLInputElement>(null);

  const isUsuariosPage = location.pathname === "/usuarios";
  const isEmpresasPage = location.pathname === "/empresas";
  const isClientesPage = location.pathname === "/clientes"; 
  const isContasPage = location.pathname === "/contas"; 
  const isFuncionariosPage = location.pathname === "/funcionarios"; 



  const nomeCompleto = localStorage.getItem("usuarioNome") || "";
  const doisPrimeirosNomes = nomeCompleto
  .split(" ")
  .slice(0, 2)
  .join(" ");
  const searchOptions = [
    "Código", "Número do pedido", "Número do cliente", "CNPJ/CPF do destinatário",
    "Número da nota fiscal", "Chave da NF-e", "Número do volume", "Número dos Correios"
  ];

  // Função para abrir o calendário nativo
  const handleCalendarClick = () => {
    if (calendarInputRef.current) {
      calendarInputRef.current.showPicker(); // Abre o seletor de data nativo do browser
    }
  };
  const formatarNome = (nome: string) => {
    return nome
      .toLowerCase()
      .split(" ")
      .filter(Boolean)
      .map(palavra => 
        palavra.charAt(0).toUpperCase() + palavra.slice(1)
      )
      .join(" ");
  };
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-100 font-sans">
      
      {/* --- LADO ESQUERDO: LOGO E MENU --- */}
      <div className="flex items-center gap-6">
        <img 
          src={logo} 
          className="h-10 w-auto object-contain cursor-pointer transition-transform hover:scale-105" 
          alt="logo" 
          onClick={() => navigate("/dashboard")} 
        />

        <ClickAwayListener onClickAway={() => { setOpen(false); setHoverItem(null); }}>
          <div className="relative">
            <button 
              onClick={() => setOpen(!open)}
              className={`p-2 rounded-lg cursor-pointer transition-colors ${open ? 'bg-gray-100 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <MenuIcon />
            </button>

            {open && (
              <div 
                className="absolute top-12 left-0 flex bg-white shadow-2xl border border-gray-200 rounded-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                onMouseLeave={() => setHoverItem(null)}
              >
                <div className="w-64 bg-gray-50 border-r border-gray-100 py-2">
                  <MenuListItem icon={<Truck size={18} />} label="Transporte (TMS)" onHover={() => setHoverItem("tms")} active={hoverItem === "tms"} />
                  <MenuListItem icon={<Boxes size={18} />} label="Estoque (WMS)" onHover={() => setHoverItem("wms")} active={hoverItem === "wms"} />
                  <MenuListItem icon={<BarChart2 size={18} />} label="Gestão" onHover={() => setHoverItem("gestao")} active={hoverItem === "gestao"} />
                  <MenuListItem icon={<Wallet size={18} />} label="Financeiro" onHover={() => setHoverItem("financeiro")} active={hoverItem === "financeiro"} />
                  <MenuListItem icon={<Wrench size={18} />} label="Ferramentas" onHover={() => setHoverItem("ferramentas")} active={hoverItem === "ferramentas"} />
                  <MenuListItem 
                    icon={<Settings size={18} />} 
                    label="Cadastros" 
                    onHover={() => setHoverItem("cadastros")} 
                    active={hoverItem === "cadastros" || (hoverItem === null && isUsuariosPage)}
                    isPageActive={isUsuariosPage || isEmpresasPage || isClientesPage || isContasPage || isFuncionariosPage}
                  />
                </div>

                <div className="min-w-212.5 p-8 bg-white grid grid-cols-4 gap-8">
                  {hoverItem === "tms" && <MegaMenuTMS />}
                  {hoverItem === "wms" && <MegaMenuWMS />}
                  {hoverItem === "gestao" && <MegaMenuGestao />}
                  {hoverItem === "financeiro" && <MegaMenuFinanceiro />}
                  {hoverItem === "ferramentas" && <MegaMenuFerramentas />}
                  {(hoverItem === "cadastros" || (hoverItem === null && isUsuariosPage)) && (
                    <MegaMenuCadastros navigate={navigate} currentPath={location.pathname} close={() => setOpen(false)} />
                  )}
                </div>
              </div>
            )}
          </div>
        </ClickAwayListener>
      </div>

      {/* --- BARRA DE PESQUISA CENTRAL --- */}
      <div className="hidden lg:flex flex-1 max-w-2xl mx-10 relative items-center">
        <ClickAwayListener onClickAway={() => setOpenSearchSelect(false)}>
          <div className="flex w-full bg-gray-50 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all relative">
            <button 
              onClick={() => setOpenSearchSelect(!openSearchSelect)} 
              className="px-4 py-2 text-[11px] font-bold text-gray-500 border-r border-gray-300 uppercase whitespace-nowrap flex items-center gap-2 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              {selectedSearch} <ChevronDown size={14} />
            </button>

            {openSearchSelect && (
              <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 shadow-xl rounded-lg py-2 z-110 animate-in fade-in slide-in-from-top-1">
                {searchOptions.map((option) => (
                  <div 
                    key={option}
                    onClick={() => {
                      setSelectedSearch(option);
                      setOpenSearchSelect(false);
                    }}
                    className="px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer transition-colors"
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}

            <input 
              className="flex-1 bg-transparent px-4 py-2 text-sm outline-none text-gray-700" 
              placeholder="Pesquisar no sistema..." 
              value={searchText} 
              onChange={(e) => setSearchText(e.target.value)} 
            />
            
            <div className="px-4 flex items-center text-gray-400 border-l border-gray-200 hover:text-indigo-600 cursor-pointer transition-colors">
              <Search size={18} />
            </div>
          </div>
        </ClickAwayListener>
      </div>

      {/* --- DIREITA: ÍCONES --- */}
      <div className="flex items-center gap-1">
        {/* Calendário Funcional */}
        <div className="relative">
          <input 
            type="date" 
            ref={calendarInputRef}
            className="absolute opacity-0 pointer-events-none" 
            defaultValue={new Date().toISOString().split('T')[0]}
          />
          <IconButton 
            onClick={handleCalendarClick}
            icon={<CalendarMonthIcon fontSize="small" />} 
          />
        </div>

        <IconButton icon={<NotificationsIcon fontSize="small" />} />
        <IconButton icon={<HelpOutlineIcon fontSize="small" />} />

        {/* Menu do Usuário Funcional */}
        <ClickAwayListener onClickAway={() => setOpenUserMenu(false)}>
          <div className="relative ml-3">
            <div 
              onClick={() => setOpenUserMenu(!openUserMenu)}
              className="w-9 h-9 bg-indigo-600 text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-indigo-700 transition-all shadow-sm active:scale-90"
            >
              <PersonIcon fontSize="small" />
            </div>

            {openUserMenu && (
              <div className="absolute top-11 right-0 w-48 bg-white border border-gray-200 shadow-2xl rounded-xl py-2 z-120 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2 border-b border-gray-50 mb-1">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Usuário Logado</p>
                  <p className="text-sm font-bold text-gray-700 truncate">{formatarNome(doisPrimeirosNomes)}</p>                
                  </div>
                
                <button 
                  onClick={() => { navigate("/perfil"); setOpenUserMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer"
                >
                  <User size={16} /> Meu Perfil
                </button>

                <button 
  onClick={() => {
    // 1. Remove o token para "deslogar" de fato
    localStorage.removeItem("token"); 
    
    // 2. Fecha o menu (opcional, já que vai mudar de página)
    setOpenUserMenu(false); 
    
    // 3. Manda o usuário de volta para a tela de login
    navigate("/"); 
  }}
  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
>
  <LogOut size={16} /> Sair
</button>
              </div>
            )}
          </div>
        </ClickAwayListener>
      </div>
    </header>
  );
}

// --- SUB-COMPONENTES ---

function IconButton({ icon, onClick }: { icon: any, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 rounded-lg cursor-pointer transition-colors"
    >
      {icon}
    </button>
  );
}

function MenuListItem({ icon, label, onHover, active, isPageActive }: any) {
  return (
    <div 
      onMouseEnter={onHover}
      className={`flex items-center justify-between px-4 py-3 text-[15px] font-bold cursor-pointer transition-all border-r-4 
      ${active 
        ? 'bg-white text-indigo-600 border-indigo-600 shadow-[2px_0_5px_rgba(0,0,0,0.05)]' 
        : isPageActive 
          ? 'text-indigo-600 border-indigo-300 bg-indigo-50/30' 
          : 'text-gray-600 border-transparent hover:bg-gray-100'}`}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span>{label}</span>
      </div>
      <ChevronRight size={14} className={active ? "opacity-100" : "opacity-0"} />
    </div>
  );
}

const MegaColumn = ({ title, items, currentPath, onClickItem }: any) => (
  <div className="space-y-4">
    <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-2">{title}</h4>
    <ul className="list-none p-0 m-0 space-y-2">
      {items.map((item: any) => {
        // Lógica atualizada para marcar como ativo se bater com o nome do item e a rota atual
        const isActive = 
          (item === "Usuários" && currentPath === "/usuarios") || 
          (item === "Empresas" && currentPath === "/empresas") ||
          (item === "Clientes" && currentPath === "/clientes") ||
          (item === "Contas bancárias" && currentPath === "/contas")||
          (item === "Funcionários" && currentPath === "/funcionarios");




        return (
          <li 
            key={item} 
            onClick={() => onClickItem && onClickItem(item)}
            className={`text-[15px] cursor-pointer transition-all flex items-center gap-2 
              ${isActive ? "text-indigo-600 font-bold" : "text-gray-600 hover:text-indigo-600 hover:translate-x-1"}`}
          >
            {isActive && <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />}
            {item}
          </li>
        );
      })}
    </ul>
  </div>
);

// --- CONTEÚDOS DOS MENUS (TMS, WMS, GESTÃO, FINANCEIRO, FERRAMENTAS, CADASTROS) ---

function MegaMenuTMS() {
  return (
    <>
      <MegaColumn title="Emissões, coletas e cotação" items={["Cadastrar pedidos", "Conferência na coleta", "Receber no centro de distribuição", "Gerenciar as coletas", "Cotação de frete"]} />
      <MegaColumn title="Manuseio e expedição" items={["Consolidar", "Expedir", "MDF-e", "Receber na base", "Colocar em rota", "Conferir expedição"]} />
      <MegaColumn title="Finalizações e ocorrências" items={["Finalizar pedidos", "Lançar ocorrências", "Arquivar comprovante", "Custodiar pedidos", "Fragmentar"]} />
      <MegaColumn title="Devoluções e outros" items={["Devolver p/ base origem", "Receber devolução", "Devolver para cliente", "Baixar devoluções", "Redirecionar pedidos", "Enviar para os Correios", "Lançar n.º dos correios"]} />
    </>
  );
}

function MegaMenuWMS() {
  return (
    <>
      <MegaColumn title="Entrada" items={["Recebimento", "Conferência cega", "Nota de entrada", "Descarregamento"]} />
      <MegaColumn title="Armazenagem" items={["Endereçamento", "Movimentação interna", "Inventário cíclico", "Gestão de posições"]} />
      <MegaColumn title="Separação" items={["Picking", "Packing", "Conferência de saída", "Etiquetagem"]} />
      <MegaColumn title="Expedição" items={["Carregamento", "Manifesto de carga", "Check-out"]} />
    </>
  );
}

function MegaMenuGestao() {
  return (
    <>
      <MegaColumn title="Consultas" items={["Pesquisar pedidos", "Pedidos emitidos", "Performance entrega", "Controle de expedição"]} />
      <MegaColumn title="Atendimento" items={["Abertura de chamados", "Painel do App", "Gestão de comprovantes", "Protocolos"]} />
      <MegaColumn title="Tratativas" items={["Insucessos", "Aguardando liberação", "Gestão de sinistros", "Reentrega"]} />
      <MegaColumn title="Pendenças" items={["Pendente coleta", "Pendente rota", "Falta de volume", "Avarias"]} />
    </>
  );
}

function MegaMenuFinanceiro() {
  return (
    <>
      <MegaColumn title="Remuneração" items={["Bases e franquias", "Motoristas", "Transportadoras", "Conciliação XML"]} />
      <MegaColumn title="Faturamento" items={["Emitir cobrança", "Notas fiscais serviço", "Gestão de boletos", "Tabela de preços"]} />
      <MegaColumn title="Controle" items={["Contas a receber", "Contas a pagar", "Fluxo de caixa", "DRE"]} />
      <MegaColumn title="Auditoria" items={["Auditoria de frete", "Glosa", "Estornos"]} />
    </>
  );
}

function MegaMenuFerramentas() {
  return (
    <>
      <MegaColumn title="Impressão" items={["Comprovantes", "Etiquetas Térmicas", "Reimpressão em massa", "Layouts"]} />
      <MegaColumn title="Arquivos" items={["Enviar FTP", "Baixar XML NF-e", "Importar planilha", "Exportar EDI"]} />
      <MegaColumn title="Manutenção" items={["Excluir pedidos", "Mudar serviço", "Corrigir CT-e", "Limpar cache"]} />
      <MegaColumn title="Configuração" items={["Parâmetros", "Integrações API", "Webhooks"]} />
    </>
  );
}

function MegaMenuCadastros({ navigate, close, currentPath }: any) {
  return (
    <>
      <MegaColumn 
        title="Implantação" 
        items={["Clientes", "Usuários", "Empresas"]} 
        currentPath={currentPath}
        onClickItem={(item: string) => { 
          if (item === "Clientes") { navigate("/clientes"); close(); }
          if (item === "Usuários") { navigate("/usuarios"); close(); }
          if (item === "Empresas") { navigate("/empresas"); close(); }
          
         }} 

      />
      <MegaColumn title="Rede" items={["Bases", "Rotas", "Veículos", "Fornecedores"]} />

      <MegaColumn title="Recursos Humanos" 
      items={["Motoristas", "Funcionários"]} 
      currentPath={currentPath}
      onClickItem={(item: string) => { 
      if (item === "Funcionários") { navigate("/funcionarios"); close(); }
      }}
      />
      <MegaColumn 
      title="Financeiro" 
      items={["Apólices seguros", "Categorias financeiras", "Contas bancárias"]}
      currentPath={currentPath}
      onClickItem={(item: string) => { 
        if (item === "Contas bancárias") { navigate("/contas"); close(); }
      }}
      />

    </>
  );
}