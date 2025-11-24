
import React, { useState } from 'react';
import { 
  LogOut,
  Menu,
  X,
  Briefcase,
  Save,
  BrainCircuit,
  Users
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  userName: string;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate, onLogout, userName }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'prospects', label: 'Criar Orçamento', icon: Briefcase },
    { id: 'saved-budgets', label: 'Orçamentos Salvos', icon: Save },
    { id: 'gen-obras-ai', label: 'Gen Obras AI', icon: BrainCircuit },
    { id: 'gen-equipes-ai', label: 'Gen Equipes AI', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4D5156] to-[#3B82F6] flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-[#4D5156] text-white shadow-xl z-10 sticky top-0 h-screen">
        <div className="p-6 flex flex-col items-center border-b border-gray-600/50">
          {/* NEW AG.O LOGO - SIDEBAR */}
          <div className="mb-3 flex items-baseline select-none">
             <span className="text-5xl font-black text-white tracking-tighter">AG</span>
             <span className="text-5xl font-black text-[#3B82F6] tracking-tighter">.O</span>
          </div>
          <h1 className="text-[10px] font-medium text-center tracking-[0.2em] uppercase opacity-60 text-gray-300">AzureGen Obras</h1>
        </div>
        
        <nav className="flex-1 py-6 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-6 py-4 transition-all duration-200 group
                ${currentPage === item.id 
                  ? 'bg-[#3B82F6] text-white border-r-4 border-white shadow-lg' 
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
            >
              <item.icon size={22} className={`transition-transform group-hover:scale-110 ${currentPage === item.id ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
              <span className="font-medium text-sm tracking-wide">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-600/50 bg-[#4D5156]">
          <div className="flex items-center mb-4 px-3 py-2 bg-white/5 rounded-lg">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-sm font-bold shadow-md">
              {userName.charAt(0)}
            </div>
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium truncate text-white">{userName}</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">Administrador</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 py-2.5 rounded-lg text-xs font-bold transition-colors text-red-200 hover:text-red-100 uppercase tracking-wider"
          >
            <LogOut size={14} />
            <span>Sair do Sistema</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#4D5156] text-white h-16 flex items-center justify-between px-5 z-30 shadow-lg border-b border-white/5">
        <div className="flex items-center space-x-2">
           {/* NEW AG.O LOGO - MOBILE */}
           <div className="flex items-baseline select-none">
             <span className="text-2xl font-black text-white tracking-tighter">AG</span>
             <span className="text-2xl font-black text-[#3B82F6] tracking-tighter">.O</span>
           </div>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-md hover:bg-white/10 transition-colors focus:outline-none"
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-[#4D5156] z-20 pt-20 md:hidden flex flex-col animate-fade-in">
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-4 px-5 py-4 rounded-xl transition-all duration-200
                  ${currentPage === item.id 
                    ? 'bg-[#3B82F6] text-white shadow-lg translate-x-1' 
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
              >
                <item.icon size={24} />
                <span className="font-medium text-lg">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="p-6 border-t border-white/10 bg-black/10 backdrop-blur-sm">
             <div className="flex items-center mb-6 text-white/80">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-lg mr-3">
                  {userName.charAt(0)}
                </div>
                <div>
                  <p className="font-bold">{userName}</p>
                  <p className="text-xs opacity-70">Sessão Ativa</p>
                </div>
             </div>
             <button 
              onClick={onLogout}
              className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white py-4 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-transform"
            >
              <LogOut size={20} />
              <span>SAIR</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:p-8 pt-20 p-4 overflow-y-auto h-screen scroll-smooth md:ml-0">
        <div className="max-w-7xl mx-auto w-full pb-20 md:pb-0">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
