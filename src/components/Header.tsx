import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ClickAwayListener from "@mui/material/ClickAwayListener";

import MenuIcon from "@mui/icons-material/Menu";
import NotificationsIcon from "@mui/icons-material/Notifications";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PersonIcon from "@mui/icons-material/Person";
import CadastroPedidoModal from "../components/CadastroPedidoModal";

import {
  Truck, Boxes, BarChart2, Wallet, Wrench, Settings,
  ChevronDown, Search, ChevronRight, ChevronLeft, LogOut, User, X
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
  const [openOrderModal, setOpenOrderModal] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const calendarInputRef = useRef<HTMLInputElement>(null);

  const isUsuariosPage     = location.pathname === "/usuarios";
  const isEmpresasPage     = location.pathname === "/empresas";
  const isClientesPage     = location.pathname === "/clientes";
  const isContasPage       = location.pathname === "/contas";
  const isFuncionariosPage = location.pathname === "/funcionarios";
  const isTabelasPage      = location.pathname === "/tabelas";
  const isTmsPage          = location.pathname === "/novopedido";
  const isPedidoBuscaPage  = location.pathname === "/pedidos/buscar";

  const nomeCompleto = localStorage.getItem("usuarioNome") || "";
  const doisPrimeirosNomes = nomeCompleto.split(" ").slice(0, 2).join(" ");

  const searchOptions = [
    "Código", "Número do pedido", "CNPJ/CPF do destinatário",
    "Número da nota fiscal", "Chave da NF-e", "Número dos Correios"
  ];

  const handleCalendarClick = () => {
    if (calendarInputRef.current) calendarInputRef.current.showPicker();
  };

  const formatarNome = (nome: string) =>
    nome.toLowerCase().split(" ").filter(Boolean)
      .map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");

  const getInitialHoverItem = (): MenuType => {
    if (isUsuariosPage || isEmpresasPage || isClientesPage || isContasPage || isFuncionariosPage) return "cadastros";
    if (isTabelasPage || isPedidoBuscaPage) return "gestao";
    if (isTmsPage) return "tms";
    return null;
  };

  const closeMenu = () => { setOpen(false); setHoverItem(null); };

  const handleOpenMenu = () => {
    if (open) {
      closeMenu();
    } else {
      setOpen(true);
      setHoverItem(getInitialHoverItem());
    }
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-100 font-sans">

        {/* ESQUERDA: Logo + Menu */}
        <div className="flex items-center gap-3 sm:gap-6">
          <img
            src={logo}
            className="h-8 sm:h-10 w-auto object-contain cursor-pointer transition-transform hover:scale-105"
            alt="logo"
            onClick={() => navigate("/dashboard")}
          />

          <ClickAwayListener onClickAway={closeMenu}>
            <div className="relative">
              <button
                onClick={handleOpenMenu}
                className={`p-2 rounded-lg cursor-pointer transition-colors ${open ? "bg-gray-100 text-indigo-600" : "text-gray-600 hover:bg-gray-50"}`}
              >
                <MenuIcon />
              </button>

              {open && (
                <>
                  {/* Backdrop mobile */}
                  <div
                    className="fixed inset-0 bg-black/20 sm:hidden z-90"
                    onClick={closeMenu}
                  />

                  <div
                    className="absolute top-12 left-0 z-100 flex bg-white shadow-2xl border border-gray-200 rounded-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 w-[calc(100vw-16px)] lg:w-auto lg:max-w-[calc(100vw-16px)]"
                    onMouseLeave={() => setHoverItem(null)}
                  >
                    {/* Sidebar de categorias — esconde no mobile quando sub-menu está aberto */}
                    <div className={`${hoverItem ? "hidden sm:flex sm:w-64" : "flex w-full"} flex-col shrink-0 bg-gray-50 border-r border-gray-100 py-2`}>
                      <MenuListItem icon={<Truck size={18} />} label="Transporte (TMS)" onHover={() => setHoverItem("tms")} active={hoverItem === "tms"} isPageActive={isTmsPage} />
                      <MenuListItem icon={<Boxes size={18} />} label="Estoque (WMS)" onHover={() => setHoverItem("wms")} active={hoverItem === "wms"} />
                      <MenuListItem
                        icon={<BarChart2 size={18} />}
                        label="Gestão"
                        onHover={() => setHoverItem("gestao")}
                        active={hoverItem === "gestao"}
                        isPageActive={isTabelasPage || isPedidoBuscaPage}
                      />
                      <MenuListItem icon={<Wallet size={18} />} label="Financeiro" onHover={() => setHoverItem("financeiro")} active={hoverItem === "financeiro"} />
                      <MenuListItem icon={<Wrench size={18} />} label="Ferramentas" onHover={() => setHoverItem("ferramentas")} active={hoverItem === "ferramentas"} />
                      <MenuListItem
                        icon={<Settings size={18} />}
                        label="Cadastros"
                        onHover={() => setHoverItem("cadastros")}
                        active={hoverItem === "cadastros"}
                        isPageActive={isUsuariosPage || isEmpresasPage || isClientesPage || isContasPage || isFuncionariosPage}
                      />
                    </div>

                    {/* Painel de conteúdo */}
                    {hoverItem && (
                      <div className="flex flex-col min-w-0 lg:min-w-212.5 bg-white overflow-hidden">
                        {/* Botão voltar — apenas mobile */}
                        <button
                          className="sm:hidden flex items-center gap-2 px-4 py-3 text-sm font-bold text-gray-500 border-b border-gray-100 hover:bg-gray-50 shrink-0"
                          onClick={() => setHoverItem(null)}
                        >
                          <ChevronLeft size={16} /> Voltar ao menu
                        </button>

                        <div className="overflow-y-auto max-h-[70vh] p-4 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
                          {hoverItem === "tms" && (
                            <MegaMenuTMS
                              onOpenModal={() => { setOpenOrderModal(true); closeMenu(); }}
                              currentPath={location.pathname}
                            />
                          )}
                          {hoverItem === "wms" && <MegaMenuWMS />}
                          {hoverItem === "gestao" && (
                            <MegaMenuGestao navigate={navigate} currentPath={location.pathname} close={closeMenu} />
                          )}
                          {hoverItem === "financeiro" && <MegaMenuFinanceiro />}
                          {hoverItem === "ferramentas" && <MegaMenuFerramentas />}
                          {hoverItem === "cadastros" && (
                            <MegaMenuCadastros navigate={navigate} currentPath={location.pathname} close={closeMenu} />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </ClickAwayListener>
        </div>

        {/* PESQUISA CENTRAL — visível só em lg+ */}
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
                      onClick={() => { setSelectedSearch(option); setOpenSearchSelect(false); }}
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
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchText.trim()) {
                    navigate(`/pedidos/buscar?q=${encodeURIComponent(searchText.trim())}`);
                    setSearchText("");
                  }
                }}
              />

              <div
                onClick={() => {
                  if (searchText.trim()) {
                    navigate(`/pedidos/buscar?q=${encodeURIComponent(searchText.trim())}`);
                    setSearchText("");
                  }
                }}
                className="px-4 flex items-center text-gray-400 border-l border-gray-200 hover:text-indigo-600 cursor-pointer transition-colors"
              >
                <Search size={18} />
              </div>
            </div>
          </ClickAwayListener>
        </div>

        {/* DIREITA: Ícones */}
        <div className="flex items-center gap-1">

          {/* Busca mobile */}
          <button
            className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 rounded-lg transition-colors"
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
          >
            <Search size={18} />
          </button>

          {/* Calendário — esconde no mobile */}
          <div className="relative hidden sm:block">
            <input
              type="date"
              ref={calendarInputRef}
              className="absolute opacity-0 pointer-events-none"
              defaultValue={new Date().toISOString().split("T")[0]}
            />
            <IconButton onClick={handleCalendarClick} icon={<CalendarMonthIcon fontSize="small" />} />
          </div>

          <IconButton icon={<NotificationsIcon fontSize="small" />} />

          {/* Ajuda — esconde no mobile */}
          <div className="hidden sm:block">
            <IconButton icon={<HelpOutlineIcon fontSize="small" />} />
          </div>

          <ClickAwayListener onClickAway={() => setOpenUserMenu(false)}>
            <div className="relative ml-2 sm:ml-3">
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
                    onClick={() => { localStorage.removeItem("token"); setOpenUserMenu(false); navigate("/"); }}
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

      {/* Barra de pesquisa expandível — mobile */}
      {mobileSearchOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-2 animate-in slide-in-from-top-1 duration-200 z-99 relative">
          <button
            onClick={() => setOpenSearchSelect(!openSearchSelect)}
            className="px-3 py-2 text-[11px] font-bold text-gray-500 bg-gray-50 border border-gray-300 rounded-lg uppercase whitespace-nowrap flex items-center gap-1 shrink-0"
          >
            {selectedSearch} <ChevronDown size={12} />
          </button>
          <input
            className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none text-gray-700 focus:ring-2 focus:ring-indigo-500/20 min-w-0"
            placeholder="Pesquisar..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchText.trim()) {
                navigate(`/pedidos/buscar?q=${encodeURIComponent(searchText.trim())}`);
                setSearchText("");
                setMobileSearchOpen(false);
              }
            }}
            autoFocus
          />
          <button
            onClick={() => setMobileSearchOpen(false)}
            className="p-2 text-gray-400 hover:text-gray-600 shrink-0"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {openOrderModal && (
        <CadastroPedidoModal
          onClose={() => setOpenOrderModal(false)}
          navigate={navigate}
        />
      )}
    </>
  );
}

// --- SUB-COMPONENTES ---

function IconButton({ icon, onClick }: { icon: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="p-2 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 rounded-lg cursor-pointer transition-colors"
    >
      {icon}
    </button>
  );
}

function MenuListItem({ icon, label, onHover, active, isPageActive }: {
  icon: React.ReactNode;
  label: string;
  onHover: () => void;
  active: boolean;
  isPageActive?: boolean;
}) {
  return (
    <div
      onMouseEnter={onHover}
      onClick={onHover}
      className={`flex items-center justify-between px-4 py-3 text-[15px] font-bold cursor-pointer transition-all border-r-4
      ${active
        ? "bg-white text-indigo-600 border-indigo-600 shadow-[2px_0_5px_rgba(0,0,0,0.05)]"
        : isPageActive
          ? "text-indigo-600 border-indigo-300 bg-indigo-50/30"
          : "text-gray-600 border-transparent hover:bg-gray-100"}`}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span>{label}</span>
      </div>
      <ChevronRight size={14} className={active ? "opacity-100" : "opacity-0"} />
    </div>
  );
}

const MegaColumn = ({ title, items, currentPath, onClickItem }: {
  title: string;
  items: string[];
  currentPath?: string;
  onClickItem?: (item: string) => void;
}) => (
  <div className="space-y-4">
    <h4 className="text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 pb-2">{title}</h4>
    <ul className="list-none p-0 m-0 space-y-2">
      {items.map((item) => {
        const isActive =
          (item === "Usuários"                  && currentPath === "/usuarios") ||
          (item === "Empresas"                  && currentPath === "/empresas") ||
          (item === "Clientes"                  && currentPath === "/clientes") ||
          (item === "Contas bancárias"          && currentPath === "/contas") ||
          (item === "Funcionários"              && currentPath === "/funcionarios") ||
          (item === "Tabelas valores e prazos"  && currentPath === "/tabelas") ||
          (item === "Pesquisar pedidos"         && currentPath === "/pedidos/buscar") ||
          (item === "Cadastrar pedidos"         && currentPath === "/novopedido");

        return (
          <li
            key={item}
            onClick={() => onClickItem?.(item)}
            className={`text-[15px] cursor-pointer transition-all flex items-center gap-2
              ${isActive ? "text-indigo-600 font-bold" : "text-gray-600 hover:text-indigo-600 hover:translate-x-1"}`}
          >
            {isActive && <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full shrink-0" />}
            {item}
          </li>
        );
      })}
    </ul>
  </div>
);

// --- CONTEÚDOS DOS MENUS ---

function MegaMenuTMS({ onOpenModal, currentPath }: { onOpenModal: () => void; currentPath: string }) {
  return (
    <>
      <MegaColumn
        title="Emissões, coletas e cotação"
        items={["Cadastrar pedidos", "Conferência na coleta", "Receber no centro de distribuição", "Gerenciar as coletas", "Cotação de frete"]}
        currentPath={currentPath}
        onClickItem={(item) => { if (item === "Cadastrar pedidos") onOpenModal(); }}
      />
      <MegaColumn title="Manuseio e expedição" items={["Consolidar", "Expedir", "MDF-e", "Receber na base", "Colocar em rota", "Conferir expedição"]} />
      <MegaColumn title="Finalizações e ocorrências" items={["Finalizar pedidos", "Lançar ocorrências", "Arquivar comprovante", "Custodiar pedidos", "Fragmentar"]} />
      <MegaColumn title="Devoluções e outros" items={["Devolver p/ base origem", "Receber devolução", "Devolver para cliente", "Baixar devoluções", "Redirecionar pedidos", "Enviar para os Correios", "Lançar n.º dos correios"]} />
    </>
  );
}

function MegaMenuWMS() {
  return (
    <>
      <MegaColumn title="Entrada"      items={["Recebimento", "Conferência cega", "Nota de entrada", "Descarregamento"]} />
      <MegaColumn title="Armazenagem"  items={["Endereçamento", "Movimentação interna", "Inventário cíclico", "Gestão de posições"]} />
      <MegaColumn title="Separação"    items={["Picking", "Packing", "Conferência de saída", "Etiquetagem"]} />
      <MegaColumn title="Expedição"    items={["Carregamento", "Manifesto de carga", "Check-out"]} />
    </>
  );
}

function MegaMenuGestao({ navigate, close, currentPath }: { navigate: (p: string) => void; close: () => void; currentPath: string }) {
  return (
    <>
      <MegaColumn
        title="Consultas"
        items={["Pesquisar pedidos", "Pedidos emitidos", "Performance entrega", "Tabelas valores e prazos"]}
        currentPath={currentPath}
        onClickItem={(item) => {
          if (item === "Tabelas valores e prazos") { navigate("/tabelas"); close(); }
          if (item === "Pesquisar pedidos") { navigate("/pedidos/buscar"); close(); }
        }}
      />
      <MegaColumn title="Atendimento" items={["Abertura de chamados", "Painel do App", "Gestão de comprovantes", "Protocolos"]} />
      <MegaColumn title="Tratativas"  items={["Insucessos", "Aguardando liberação", "Gestão de sinistros", "Reentrega"]} />
      <MegaColumn title="Pendenças"   items={["Pendente coleta", "Pendente rota", "Falta de volume", "Avarias"]} />
    </>
  );
}

function MegaMenuFinanceiro() {
  return (
    <>
      <MegaColumn title="Remuneração" items={["Bases e franquias", "Motoristas", "Transportadoras", "Conciliação XML"]} />
      <MegaColumn title="Faturamento" items={["Emitir cobrança", "Notas fiscais serviço", "Gestão de boletos", "Tabela de preços"]} />
      <MegaColumn title="Controle"    items={["Contas a receber", "Contas a pagar", "Fluxo de caixa", "DRE"]} />
      <MegaColumn title="Auditoria"   items={["Auditoria de frete", "Glosa", "Estornos"]} />
    </>
  );
}

function MegaMenuFerramentas() {
  return (
    <>
      <MegaColumn title="Impressão"     items={["Comprovantes", "Etiquetas Térmicas", "Reimpressão em massa", "Layouts"]} />
      <MegaColumn title="Arquivos"      items={["Enviar FTP", "Baixar XML NF-e", "Importar planilha", "Exportar EDI"]} />
      <MegaColumn title="Manutenção"    items={["Excluir pedidos", "Mudar serviço", "Corrigir CT-e", "Limpar cache"]} />
      <MegaColumn title="Configuração"  items={["Parâmetros", "Integrações API", "Webhooks"]} />
    </>
  );
}

function MegaMenuCadastros({ navigate, close, currentPath }: { navigate: (p: string) => void; close: () => void; currentPath: string }) {
  return (
    <>
      <MegaColumn
        title="Implantação"
        items={["Clientes", "Usuários", "Empresas"]}
        currentPath={currentPath}
        onClickItem={(item) => {
          if (item === "Clientes")  { navigate("/clientes");  close(); }
          if (item === "Usuários")  { navigate("/usuarios");  close(); }
          if (item === "Empresas")  { navigate("/empresas");  close(); }
        }}
      />
      <MegaColumn title="Rede" items={["Bases", "Rotas", "Veículos", "Fornecedores"]} />
      <MegaColumn
        title="Recursos Humanos"
        items={["Motoristas", "Funcionários"]}
        currentPath={currentPath}
        onClickItem={(item) => { if (item === "Funcionários") { navigate("/funcionarios"); close(); } }}
      />
      <MegaColumn
        title="Financeiro"
        items={["Apólices seguros", "Categorias financeiras", "Contas bancárias"]}
        currentPath={currentPath}
        onClickItem={(item) => { if (item === "Contas bancárias") { navigate("/contas"); close(); } }}
      />
    </>
  );
}
