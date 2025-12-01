
import React, { useState, useRef, useEffect } from 'react';
import { LayoutDashboard, ClipboardList, MapPin, Package, FileText, UserCircle, Menu, LogOut, Users, Settings, Moon, Sun, Briefcase, BarChart2, Database, MessageSquare, ChevronDown, Plus, Building2 } from 'lucide-react';
import { User, Company } from '../types';
import { AIAssistant } from './AIAssistant';
import { SmildersLogo } from './SmildersLogo';
import { GlobalChat } from './GlobalChat';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  
  // Multi-company props
  companies?: Company[];
  selectedCompanyId?: string;
  onSelectCompany?: (companyId: string) => void;
  onCreateCompany?: (name: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  activeTab, 
  onTabChange, 
  onLogout,
  isDarkMode,
  onToggleTheme,
  companies = [],
  selectedCompanyId,
  onSelectCompany,
  onCreateCompany
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [showGlobalChat, setShowGlobalChat] = useState(false);
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [showNewCompanyInput, setShowNewCompanyInput] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const companyMenuRef = useRef<HTMLDivElement>(null);

  const menuItems = [
    { id: 'projects', label: 'Projects', icon: Briefcase, roles: ['OWNER', 'EXECUTIVE', 'SITE_ENGINEER'] },
    { id: 'updates', label: 'Project Updates', icon: LayoutDashboard, roles: ['OWNER', 'EXECUTIVE', 'SITE_ENGINEER'] },
    { id: 'gantt', label: 'Gantt Charts', icon: BarChart2, roles: ['OWNER', 'EXECUTIVE', 'SITE_ENGINEER'] },
    { id: 'attendance', label: 'Attendance', icon: UserCircle, roles: ['SITE_ENGINEER', 'EXECUTIVE', 'OWNER'] },
    { id: 'tasks', label: 'Tasks & Chat', icon: ClipboardList, roles: ['SITE_ENGINEER', 'EXECUTIVE', 'OWNER'] },
    { id: 'issues', label: 'Issues/Snagging', icon: MapPin, roles: ['SITE_ENGINEER', 'EXECUTIVE', 'OWNER'] },
    { id: 'inventory', label: 'Inventory', icon: Package, roles: ['SITE_ENGINEER', 'EXECUTIVE', 'OWNER'] },
    { id: 'dossier', label: 'Project Dossier', icon: FileText, roles: ['OWNER', 'EXECUTIVE'] },
    { id: 'team', label: 'Team Access', icon: Users, roles: ['OWNER'] }, 
    { id: 'database', label: 'System DB', icon: Database, roles: ['OWNER'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(currentUser.role));
  
  const currentCompany = companies.find(c => c.id === selectedCompanyId);

  // Close company menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (companyMenuRef.current && !companyMenuRef.current.contains(event.target as Node)) {
        setShowCompanyMenu(false);
        setShowNewCompanyInput(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCreateCompanySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (newCompanyName && onCreateCompany) {
          onCreateCompany(newCompanyName);
          setNewCompanyName('');
          setShowNewCompanyInput(false);
          setShowCompanyMenu(false);
      }
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono transition-colors duration-300`}>
      {/* Mobile Header */}
      <div className="md:hidden bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
            <SmildersLogo className="w-8 h-8" />
            <div>
                <div className="font-bold text-lg tracking-tighter leading-none">SMILDER'S</div>
                <div className="text-[10px] text-amber-500 tracking-widest leading-none">SMART BUILDERS</div>
            </div>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setShowGlobalChat(!showGlobalChat)} className="text-slate-600 dark:text-white relative hover:text-amber-500">
             <MessageSquare className="w-6 h-6" />
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed md:sticky md:top-0 top-16 h-[calc(100vh-4rem)] md:h-screen bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-300 w-64 flex flex-col transition-transform duration-300 z-40
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        border-r border-slate-200 dark:border-slate-800 shadow-2xl
      `}>
        {/* Company Switcher / Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 relative" ref={companyMenuRef}>
           <div 
             className={`flex items-center gap-3 ${currentUser.role === 'OWNER' ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg -m-2 p-2 transition-colors' : ''}`}
             onClick={() => currentUser.role === 'OWNER' && setShowCompanyMenu(!showCompanyMenu)}
           >
                <SmildersLogo className="w-10 h-10 text-slate-900 dark:text-white shrink-0" />
                <div className="flex-1 min-w-0">
                    <div className="font-bold text-lg tracking-tighter text-slate-900 dark:text-white truncate">
                        {currentUser.role === 'OWNER' && currentCompany ? currentCompany.name : "SMILDER'S"}
                    </div>
                    <div className="text-[10px] text-amber-500 mt-0.5 tracking-widest uppercase flex items-center gap-1">
                        {currentUser.role === 'OWNER' && currentCompany ? (
                            <>
                                {currentCompany.id}
                                <ChevronDown className="w-3 h-3" />
                            </>
                        ) : (
                            "SMART BUILDERS"
                        )}
                    </div>
                </div>
           </div>

           {/* Company Dropdown */}
           {showCompanyMenu && currentUser.role === 'OWNER' && (
               <div className="absolute top-full left-0 right-0 mt-2 mx-4 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                   <div className="p-2 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-500 uppercase">
                       Select Organization
                   </div>
                   <div className="max-h-48 overflow-y-auto">
                       {companies.map(c => (
                           <button 
                                key={c.id} 
                                onClick={() => { onSelectCompany?.(c.id); setShowCompanyMenu(false); }}
                                className={`w-full text-left px-4 py-3 text-sm flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${selectedCompanyId === c.id ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-500' : 'text-slate-700 dark:text-slate-300'}`}
                           >
                               <span className="font-bold truncate">{c.name}</span>
                               <span className="text-[10px] font-mono opacity-60 ml-2">{c.id}</span>
                           </button>
                       ))}
                   </div>
                   
                   {showNewCompanyInput ? (
                       <form onSubmit={handleCreateCompanySubmit} className="p-2 border-t border-slate-200 dark:border-slate-700">
                           <input 
                                autoFocus
                                className="w-full text-xs p-2 border rounded dark:bg-slate-900 dark:border-slate-600 dark:text-white mb-2"
                                placeholder="Enter Company Name"
                                value={newCompanyName}
                                onChange={e => setNewCompanyName(e.target.value)}
                           />
                           <button type="submit" className="w-full bg-amber-500 text-black text-xs font-bold py-1.5 rounded">Create</button>
                       </form>
                   ) : (
                       <button 
                            onClick={() => setShowNewCompanyInput(true)}
                            className="w-full text-left px-4 py-3 text-xs font-bold text-slate-500 hover:text-amber-600 hover:bg-slate-50 dark:hover:bg-slate-700 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2"
                       >
                           <Plus className="w-3 h-3" /> Register New Company
                       </button>
                   )}
               </div>
           )}
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4 md:mt-4 overflow-y-auto no-scrollbar">
          {filteredMenu.map(item => (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 border-l-4 ${
                activeTab === item.id 
                  ? 'bg-slate-100 dark:bg-slate-800 text-amber-600 dark:text-amber-500 font-bold border-amber-500' 
                  : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex justify-between items-center mb-4 px-2">
             <span className="text-xs font-medium text-slate-500 uppercase">Preferences</span>
             <button 
                onClick={onToggleTheme}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-amber-600 dark:text-amber-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
             >
                {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
             </button>
          </div>

          <div 
            onClick={() => onTabChange('profile')}
            className="flex items-center gap-3 mb-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-lg transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
          >
            <img src={currentUser.avatar} alt="User" className="w-10 h-10 rounded-full border-2 border-amber-500 object-cover" />
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{currentUser.name}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{currentUser.jobTitle}</div>
            </div>
            <Settings className="w-4 h-4 ml-auto text-slate-400" />
          </div>
          
          <button 
            onClick={onLogout}
            className="w-full py-2 text-xs text-center border border-slate-200 dark:border-slate-800 rounded text-slate-500 dark:text-slate-400 hover:text-red-700 hover:border-red-200 hover:bg-red-50 dark:hover:text-white dark:hover:border-red-900 dark:hover:bg-red-900/20 flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-3 h-3" /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors relative blueprint-grid">
        <div className="hidden md:flex justify-end mb-4">
            <button 
                onClick={() => setShowGlobalChat(!showGlobalChat)}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-slate-200 dark:border-slate-700 transition-colors group"
            >
                <MessageSquare className="w-4 h-4 group-hover:text-amber-500" /> Chats
            </button>
        </div>
        {children}
        <AIAssistant />
        {showGlobalChat && <GlobalChat currentUser={currentUser} onClose={() => setShowGlobalChat(false)} />}
      </main>
    </div>
  );
};
