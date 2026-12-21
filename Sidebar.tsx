import {
  Award,
  BookOpen,
  CandlestickChart,
  Code2,
  Database,
  Film,
  Flag,
  Globe,
  Home,
  Layers,
  Lock,
  PlaySquare,
  Rocket,
  Shield,
  TerminalSquare,
  UserCircle2,
  Wrench,
  X,
} from 'lucide-react';
import { NavSectionId, UserProfile } from '../types';

interface SidebarProps {
  active: NavSectionId;
  onSelect: (id: NavSectionId) => void;
  siteName: string;
  user: UserProfile | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: NavSectionId; label: string; shortIndex: string; icon: typeof Home }[] = [
  { id: 'overview', label: 'Bosh sahifa', shortIndex: '00', icon: Home },
  { id: 'wcode', label: 'W.Code & Terminal', shortIndex: '01', icon: Code2 },
  { id: 'academy', label: 'Darslar & Treding', shortIndex: '02', icon: PlaySquare },
  { id: 'studio', label: 'AI Video Studio', shortIndex: '03', icon: Film },
  { id: 'cyber', label: 'Kiberxavfsizlik', shortIndex: '04', icon: Shield },
  { id: 'fullstack', label: 'Full-Stack & Deploy', shortIndex: '05', icon: Layers },
  { id: 'library', label: 'Kodlar Kutubxonasi', shortIndex: '06', icon: BookOpen },
  { id: 'startup', label: 'Start-Up Akademiya', shortIndex: '07', icon: Rocket },
  { id: 'toolbox', label: 'Amaliy Vositalar', shortIndex: '08', icon: Wrench },
  { id: 'quizzes', label: 'Imtihon & Sertifikat', shortIndex: '09', icon: Award },
  { id: 'ctf', label: 'CTF Laboratoriya', shortIndex: '10', icon: Flag },
  { id: 'simulator', label: 'Treding Simulyatori', shortIndex: '11', icon: CandlestickChart },
  { id: 'apitester', label: 'API Sinovchi', shortIndex: '12', icon: TerminalSquare },
  { id: 'seo', label: 'Google & SEO', shortIndex: '13', icon: Globe },
  { id: 'settings', label: 'Sozlamalar & Baza', shortIndex: '14', icon: Database },
  { id: 'admin', label: 'Admin Panel', shortIndex: '15', icon: Lock },
  { id: 'profile', label: 'Profil & Akkaunt', shortIndex: '16', icon: UserCircle2 },
];

export function Sidebar({
  active,
  onSelect,
  siteName,
  user,
  mobileOpen,
  onCloseMobile,
  onOpenAuth,
}: SidebarProps) {
  const handleClick = (id: NavSectionId) => {
    onSelect(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0D1320] border-r border-slate-200 dark:border-slate-800/80">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800/80">
        <button
          onClick={() => handleClick('overview')}
          className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap truncate"
        >
          {siteName}
        </button>
        <button
          onClick={onCloseMobile}
          aria-label="Menyuni yopish"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate flex-1">{item.label}</span>
              <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                {item.shortIndex}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80">
        {user ? (
          <button
            onClick={() => handleClick('profile')}
            className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-display font-semibold text-sm flex items-center justify-center shrink-0">
              {(user.lastName[0] || '') + (user.firstName[0] || '')}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {user.fullName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user.role === 'admin'
                  ? user.fcIdVerified
                    ? 'Admin · FC ID faol'
                    : 'Admin · FC ID kutilmoqda'
                  : 'Foydalanuvchi'}
              </div>
            </div>
          </button>
        ) : (
          <button
            onClick={() => {
              onCloseMobile();
              onOpenAuth();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            Kirish / Ro'yxatdan o'tish
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 z-30">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[82vw] h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
