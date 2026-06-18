import React from 'react';
import { 
  LayoutDashboard, 
  User as UserIcon, 
  Clock, 
  ClipboardList, 
  BookOpen, 
  MessageSquare, 
  Award, 
  FileText, 
  Settings,
  LogOut,
  Sparkles
} from 'lucide-react';
import { getTranslation } from '../lib/translations';

interface SidebarProps {
  role: 'siswa' | 'perusahaan' | 'sekolah';
  currentPage: string;
  onPageChange: (page: string) => void;
  userName: string;
  onLogout: () => void;
  bahasa?: string;
}

export default function Sidebar({ role, currentPage, onPageChange, userName, onLogout, bahasa = 'id' }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: getTranslation(bahasa, 'sidebar.dashboard'), icon: LayoutDashboard },
    { id: 'profil', label: getTranslation(bahasa, 'sidebar.profile'), icon: UserIcon },
    { id: 'absensi', label: getTranslation(bahasa, 'sidebar.attendance'), icon: Clock },
    { id: 'tugas', label: getTranslation(bahasa, 'sidebar.tasks'), icon: ClipboardList },
    { id: 'jurnal', label: getTranslation(bahasa, 'sidebar.journal'), icon: BookOpen },
    { id: 'bimbingan', label: getTranslation(bahasa, 'sidebar.guidance'), icon: MessageSquare },
    { id: 'penilaian', label: getTranslation(bahasa, 'sidebar.grades'), icon: Award },
    { id: 'dokumentasi', label: getTranslation(bahasa, 'sidebar.docs'), icon: FileText },
    { id: 'pengaturan', label: getTranslation(bahasa, 'sidebar.settings'), icon: Settings },
  ];

  const translatedRole = role === 'siswa' 
    ? getTranslation(bahasa, 'sidebar.student')
    : role === 'sekolah' 
    ? getTranslation(bahasa, 'sidebar.coord')
    : getTranslation(bahasa, 'sidebar.supervisor');

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 min-h-screen hidden md:flex flex-col sticky top-0 text-slate-300">
      {/* Brand logo */}
      <div className="p-6 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center gap-2 font-black text-white">
          <div className="bg-blue-600 text-white p-1.5 rounded-lg shadow-sm">
            <Sparkles size={18} className="animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-wider block">PKL CONNECT</span>
            <span className="text-[10px] text-blue-400 font-mono tracking-widest block font-bold">LITE v0.1 ALPHA</span>
          </div>
        </div>
      </div>

      {/* Nav Link Listings */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const displayLabel = item.label;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition duration-150 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
              <span>{displayLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Account / Logout section footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between gap-2 text-xs">
         <div className="overflow-hidden">
          <p className="text-[9px] text-blue-400 font-black font-mono uppercase tracking-widest">
            {translatedRole}
          </p>
          <p className="font-extrabold text-white truncate" title={userName}>{userName}</p>
        </div>
        <button
          onClick={onLogout}
          className="text-slate-400 hover:text-rose-500 p-2 rounded-lg hover:bg-slate-800/80 transition"
          title={bahasa === 'en' ? 'Logout Session' : 'Keluar Sesi'}
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
