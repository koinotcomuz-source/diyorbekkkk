import { useCallback, useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, UserCircle2 } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { AuthModal } from './components/AuthModal';
import { OverviewHub } from './components/OverviewHub';
import { WCodeStudio } from './components/WCodeStudio';
import { VideoAcademy } from './components/VideoAcademy';
import { AIVideoStudio } from './components/AIVideoStudio';
import { CodeLibrary } from './components/CodeLibrary';
import { StartupHub } from './components/StartupHub';
import { DevToolbox } from './components/DevToolbox';
import { QuizCenter } from './components/QuizCenter';
import { CyberCtfLab } from './components/CyberCtfLab';
import { TradingSimulator } from './components/TradingSimulator';
import { ApiTester } from './components/ApiTester';
import { GoogleSeoHub } from './components/GoogleSeoHub';
import { CommandPalette } from './components/CommandPalette';
import { SettingsDatabase } from './components/SettingsDatabase';
import { AdminPanel } from './components/AdminPanel';
import { ProfileView } from './components/ProfileView';
import {
  AdminFileItem,
  AnnouncementItem,
  CustomLessonItem,
  HistoryEntry,
  NavSectionId,
  PublicProfileSummary,
  SiteSettings,
  StartupIdea,
  TrackId,
  UserProfile,
} from './types';

const SECTION_LABELS: Record<NavSectionId, string> = {
  overview: 'Bosh sahifa',
  wcode: '01. W.Code & Terminal',
  academy: '02. Video Darslar & Treding',
  studio: '03. AI Video Studio',
  cyber: '04. Kiberxavfsizlik',
  fullstack: '05. Full-Stack & Deploy',
  library: '06. Kodlar Kutubxonasi',
  startup: '07. Start-Up Akademiya',
  toolbox: '08. Amaliy Vositalar',
  quizzes: '09. Imtihon & Sertifikat',
  ctf: '10. CTF Laboratoriya',
  simulator: '11. Treding Simulyatori',
  apitester: '12. API Sinovchi',
  seo: '13. Google & SEO Markazi',
  settings: '14. Sozlamalar & Baza',
  admin: '15. Admin Panel',
  profile: '16. Profil & Akkaunt',
};

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'W.Code Akademiya',
  bundlePriceUzs: 70000,
  telegramContact: '881420818',
  heroNotice: 'Har bir yo\'nalishda dastlabki 10 ta video dars bepul. Keyingi har 10 talik modul 70 000 so\'m.',
  allowRegistration: true,
};

export default function App() {
  const [active, setActive] = useState<NavSectionId>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Theme & Editor preferences (UI-only in localStorage)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('wcode_theme');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [editorFontSize, setEditorFontSize] = useState<number>(() => {
    const saved = Number(localStorage.getItem('wcode_font_size'));
    return Number.isFinite(saved) && saved >= 11 && saved <= 20 ? saved : 13;
  });

  // Auth held in React memory (never localStorage tokens)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [panelToken, setPanelToken] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<PublicProfileSummary[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'fcid'>('login');

  // Shared backend content
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [customLessons, setCustomLessons] = useState<CustomLessonItem[]>([]);
  const [files, setFiles] = useState<AdminFileItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [ideas, setIdeas] = useState<StartupIdea[]>([]);

  // Cross-section IDE handoff
  const [pendingCommand, setPendingCommand] = useState<string | null>(null);
  const [pendingSnippet, setPendingSnippet] = useState<{
    name: string;
    content: string;
    language: string;
  } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('wcode_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('wcode_font_size', String(editorFontSize));
  }, [editorFontSize]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const fetchContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content');
      if (!res.ok) return;
      const data = await res.json();
      setAnnouncements(data.announcements || []);
      setCustomLessons(data.customLessons || []);
      setFiles(data.files || []);
      if (data.settings) setSettings(data.settings);
    } catch {
      // ignore transient errors
    }
  }, []);

  const fetchProfiles = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/profiles');
      if (!res.ok) return;
      const data = await res.json();
      setProfiles(data.profiles || []);
    } catch {
      // ignore
    }
  }, []);

  const fetchUserData = useCallback(async (authToken: string) => {
    try {
      const [hRes, iRes] = await Promise.all([
        fetch('/api/history', { headers: { Authorization: `Bearer ${authToken}` } }),
        fetch('/api/ideas', { headers: { Authorization: `Bearer ${authToken}` } }),
      ]);
      if (hRes.ok) {
        const hd = await hRes.json();
        setHistory(hd.history || []);
      }
      if (iRes.ok) {
        const id = await iRes.json();
        setIdeas(id.ideas || []);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchContent();
    fetchProfiles();
  }, [fetchContent, fetchProfiles]);

  const handleOpenAuth = (mode: 'login' | 'register' | 'fcid' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthenticated = (
    nextToken: string,
    nextUser: UserProfile,
    requireFcId: boolean
  ) => {
    setToken(nextToken);
    setUser(nextUser);
    fetchProfiles();
    fetchUserData(nextToken);
    if (requireFcId) {
      setAuthModalMode('fcid');
      setAuthModalOpen(true);
    }
  };

  const handleFcIdVerified = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    if (token) fetchUserData(token);
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    setHistory([]);
    setIdeas([]);
  };

  const handleLogHistory = useCallback(
    (type: HistoryEntry['type'], title: string, detail: string) => {
      if (!token) return;
      fetch('/api/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type, title, detail }),
      })
        .then(() => fetchUserData(token))
        .catch(() => {});
    },
    [token, fetchUserData]
  );

  const handleUnlockBundle = async (track: TrackId, batchIndex: number) => {
    if (!token) {
      handleOpenAuth('login');
      return;
    }
    const res = await fetch('/api/bundles/unlock', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ track, batchIndex }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      fetchUserData(token);
    }
  };

  const handleToggleComplete = async (lessonId: string) => {
    if (!token) return;
    const res = await fetch('/api/lessons/toggle-complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ lessonId }),
    });
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      fetchUserData(token);
    }
  };

  const handleClearHistory = async () => {
    if (!token) return;
    await fetch('/api/history', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setHistory([]);
  };

  const handleRunInTerminal = (cmd: string) => {
    setPendingCommand(cmd);
    setActive('wcode');
  };

  const handleOpenCodeInIde = (name: string, content: string, language: string) => {
    setPendingSnippet({ name, content, language });
    setActive('wcode');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100 flex">
      <Sidebar
        active={active}
        onSelect={setActive}
        siteName={settings.siteName}
        user={user}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenAuth={() => handleOpenAuth('login')}
      />

      <div className="flex-1 min-w-0 lg:pl-64 flex flex-col">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 bg-slate-50/90 dark:bg-[#0B0F17]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Menyuni ochish"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="font-display text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 truncate">
              {SECTION_LABELS[active]}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setPaletteOpen(true)}
              aria-label="Tezkor qidiruv"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs whitespace-nowrap"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Qidiruv</span>
              <span className="hidden md:inline font-mono text-[10px] text-slate-400">Ctrl+K</span>
            </button>
            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Mavzuni almashtirish"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => (user ? setActive('profile') : handleOpenAuth('login'))}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              <UserCircle2 className="w-4 h-4" />
              {user ? user.firstName : 'Kirish'}
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">
          {active === 'overview' && (
            <OverviewHub
              settings={settings}
              user={user}
              announcements={announcements}
              files={files}
              onNavigate={setActive}
              onOpenAuth={() => handleOpenAuth('login')}
            />
          )}

          {active === 'wcode' && (
            <WCodeStudio
              editorFontSize={editorFontSize}
              pendingCommand={pendingCommand}
              pendingSnippet={pendingSnippet}
              onConsumePending={() => {
                setPendingCommand(null);
                setPendingSnippet(null);
              }}
              onLogHistory={(type, title, detail) => handleLogHistory(type, title, detail)}
            />
          )}

          {(active === 'academy' || active === 'cyber' || active === 'fullstack') && (
            <VideoAcademy
              mode={active}
              user={user}
              settings={settings}
              customLessons={customLessons}
              onUnlockBundle={handleUnlockBundle}
              onToggleComplete={handleToggleComplete}
              onOpenAuth={() => handleOpenAuth('login')}
              onLogHistory={(type, title, detail) => handleLogHistory(type, title, detail)}
              onOpenCodeInIde={handleOpenCodeInIde}
            />
          )}

          {active === 'studio' && (
            <AIVideoStudio
              onLogHistory={(type, title, detail) => handleLogHistory(type, title, detail)}
              onOpenCodeInIde={handleOpenCodeInIde}
            />
          )}

          {active === 'library' && (
            <CodeLibrary
              onRunInTerminal={handleRunInTerminal}
              onOpenInIde={handleOpenCodeInIde}
            />
          )}

          {active === 'startup' && (
            <StartupHub
              settings={settings}
              user={user}
              token={token}
              ideas={ideas}
              onIdeaCreated={(idea) => {
                setIdeas((prev) => [idea, ...prev]);
                if (token) fetchUserData(token);
              }}
              onOpenAuth={() => handleOpenAuth('login')}
            />
          )}

          {active === 'toolbox' && <DevToolbox />}

          {active === 'quizzes' && (
            <QuizCenter
              user={user}
              onLogHistory={(type, title, detail) => handleLogHistory(type, title, detail)}
            />
          )}

          {active === 'ctf' && (
            <CyberCtfLab
              onLogHistory={(type, title, detail) => handleLogHistory(type, title, detail)}
            />
          )}

          {active === 'simulator' && <TradingSimulator />}

          {active === 'apitester' && <ApiTester />}

          {active === 'seo' && (
            <GoogleSeoHub
              user={user}
              token={token}
              onOpenAuth={() => handleOpenAuth('login')}
            />
          )}

          {active === 'settings' && (
            <SettingsDatabase
              theme={theme}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              editorFontSize={editorFontSize}
              onChangeFontSize={setEditorFontSize}
              user={user}
              token={token}
              history={history}
              ideas={ideas}
              onClearHistory={handleClearHistory}
              onOpenAuth={() => handleOpenAuth('login')}
            />
          )}

          {active === 'admin' && (
            <AdminPanel
              panelToken={panelToken}
              onSetPanelToken={setPanelToken}
              announcements={announcements}
              customLessons={customLessons}
              files={files}
              settings={settings}
              onRefreshContent={fetchContent}
            />
          )}

          {active === 'profile' && (
            <ProfileView
              user={user}
              token={token}
              profiles={profiles}
              onOpenAuth={handleOpenAuth}
              onLogout={handleLogout}
            />
          )}
        </main>

        <footer className="px-6 py-5 border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>{settings.siteName} · Gofurjonov Diyorbek</span>
          <span>Telegram: {settings.telegramContact}</span>
        </footer>
      </div>

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        profiles={profiles}
        token={token}
        onAuthenticated={handleAuthenticated}
        onFcIdVerified={handleFcIdVerified}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={setActive}
        onRunCode={handleRunInTerminal}
      />
    </div>
  );
}
