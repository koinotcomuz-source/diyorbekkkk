import React, { useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Download,
  FileUp,
  Lock,
  Megaphone,
  PlaySquare,
  Save,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
} from 'lucide-react';
import {
  AdminFileItem,
  AnnouncementItem,
  CustomLessonItem,
  SecurityStatusSummary,
  SiteSettings,
  StartupIdea,
  UserProfile,
} from '../types';

interface AdminPanelProps {
  panelToken: string | null;
  onSetPanelToken: (token: string | null) => void;
  announcements: AnnouncementItem[];
  customLessons: CustomLessonItem[];
  files: AdminFileItem[];
  settings: SiteSettings;
  onRefreshContent: () => Promise<void>;
}

interface LockState {
  failedAttempts: number;
  lockedUntil: number;
  isLocked: boolean;
  remainingMs: number;
  maxAttempts: number;
  isUnlocked: boolean;
}

export function AdminPanel({
  panelToken,
  onSetPanelToken,
  announcements,
  customLessons,
  files,
  settings,
  onRefreshContent,
}: AdminPanelProps) {
  const [lockState, setLockState] = useState<LockState>({
    failedAttempts: 0,
    lockedUntil: 0,
    isLocked: false,
    remainingMs: 0,
    maxAttempts: 3,
    isUnlocked: false,
  });
  const [codeInput, setCodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'files' | 'announcements' | 'lessons' | 'settings' | 'users' | 'security'>('files');

  // Forms inside admin
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPriority, setAnnPriority] = useState<'info' | 'important' | 'new'>('info');

  const [lessonTrack, setLessonTrack] = useState('wcode_kali');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonUrl, setLessonUrl] = useState('');
  const [lessonDuration, setLessonDuration] = useState('15:00');
  const [lessonDesc, setLessonDesc] = useState('');
  const [lessonFree, setLessonFree] = useState(true);

  const [fileCategory, setFileCategory] = useState('Kod to\'plami');
  const [fileDesc, setFileDesc] = useState('');
  const [fileMsg, setFileMsg] = useState('');

  const [siteForm, setSiteForm] = useState<SiteSettings>(settings);
  const [saveMsg, setSaveMsg] = useState('');

  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [allIdeas, setAllIdeas] = useState<StartupIdea[]>([]);
  const [securityData, setSecurityData] = useState<SecurityStatusSummary | null>(null);
  const [blockIpInput, setBlockIpInput] = useState('');
  const [secMsg, setSecMsg] = useState('');
  const [secFilter, setSecFilter] = useState<'all' | 'info' | 'warning' | 'critical'>('all');
  const [integrityCheck, setIntegrityCheck] = useState<{
    valid: boolean;
    checkedCount: number;
    checkedAt: string;
  } | null>(null);

  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/admin/status', {
        headers: panelToken ? { 'X-Admin-Panel-Token': panelToken } : {},
      });
      const data = await res.json();
      setLockState(data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelToken]);

  // Countdown tick when locked
  useEffect(() => {
    if (!lockState.isLocked) return;
    const t = window.setInterval(() => {
      setLockState((prev) => {
        const nextRem = Math.max(0, prev.lockedUntil - Date.now());
        if (nextRem <= 0) {
          return { ...prev, isLocked: false, remainingMs: 0, failedAttempts: 0, lockedUntil: 0 };
        }
        return { ...prev, remainingMs: nextRem };
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [lockState.isLocked]);

  const fetchSecurity = async () => {
    if (!panelToken) return;
    try {
      const res = await fetch('/api/admin/security', {
        headers: { 'X-Admin-Panel-Token': panelToken },
      });
      if (res.ok) {
        const data = await res.json();
        setSecurityData(data);
      }
    } catch {
      // ignore
    }
  };

  // Load users or security when unlocked and tab active
  useEffect(() => {
    if (!panelToken) return;
    if (tab === 'users') {
      fetch('/api/admin/users', {
        headers: { 'X-Admin-Panel-Token': panelToken },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            setUsersList(data.users || []);
            setAllIdeas(data.ideas || []);
          }
        })
        .catch(() => {});
    } else if (tab === 'security') {
      fetchSecurity();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelToken, tab]);

  const formatRemaining = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeInput }),
      });
      const data = await res.json();
      setLockState((prev) => ({
        ...prev,
        failedAttempts: data.failedAttempts ?? prev.failedAttempts,
        lockedUntil: data.lockedUntil ?? prev.lockedUntil,
        isLocked: Boolean(data.isLocked),
        remainingMs: data.remainingMs ?? prev.remainingMs,
        isUnlocked: Boolean(data.isUnlocked),
      }));
      if (!res.ok) {
        setAuthError(data.error || 'Kod noto\'g\'ri.');
        setCodeInput('');
        return;
      }
      setCodeInput('');
      onSetPanelToken(data.panelToken);
    } catch {
      setAuthError('Server bilan aloqa xatosi.');
    } finally {
      setLoading(false);
    }
  };

  const handleLock = async () => {
    if (panelToken) {
      await fetch('/api/admin/lock', {
        method: 'POST',
        headers: { 'X-Admin-Panel-Token': panelToken },
      }).catch(() => {});
    }
    onSetPanelToken(null);
    fetchStatus();
  };

  if (!panelToken || !lockState.isUnlocked) {
    return (
      <div className="max-w-md mx-auto py-12">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
              15. Admin Panel
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Kirish uchun maxsus admin kodini kiriting. 3 ta noto'g'ri urinishdan so'ng panel 1 kunga (24 soat) qulflanadi.
            </p>
          </div>

          {lockState.isLocked ? (
            <div className="p-5 rounded-xl bg-red-500/10 border border-red-500/30 text-center space-y-2">
              <div className="text-xs font-medium text-red-600 dark:text-red-400">
                Admin panel 1 kunga qulflangan
              </div>
              <div className="font-mono text-2xl font-semibold text-red-500 tabular-nums">
                {formatRemaining(lockState.remainingMs)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Qayta ochilishigacha qolgan vaqt
              </div>
            </div>
          ) : (
            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Admin panel kodi
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Maxfiy kodni kiriting"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono tracking-widest text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Urinishlar</span>
                <span className="font-mono tabular-nums">
                  {lockState.failedAttempts} / {lockState.maxAttempts}
                </span>
              </div>

              {authError && (
                <div className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
              >
                <Unlock className="w-4 h-4" />
                {loading ? 'Tekshirilmoqda...' : 'Admin panelni ochish'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Panel-Token': panelToken,
      },
      body: JSON.stringify({ title: annTitle, body: annBody, priority: annPriority }),
    });
    if (res.ok) {
      setAnnTitle('');
      setAnnBody('');
      await onRefreshContent();
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await fetch(`/api/admin/announcements/${id}`, {
      method: 'DELETE',
      headers: { 'X-Admin-Panel-Token': panelToken },
    });
    await onRefreshContent();
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/lessons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Panel-Token': panelToken,
      },
      body: JSON.stringify({
        track: lessonTrack,
        title: lessonTitle,
        youtubeUrl: lessonUrl,
        duration: lessonDuration,
        description: lessonDesc,
        isFree: lessonFree,
      }),
    });
    if (res.ok) {
      setLessonTitle('');
      setLessonUrl('');
      setLessonDesc('');
      await onRefreshContent();
    }
  };

  const handleDeleteLesson = async (id: string) => {
    await fetch(`/api/admin/lessons/${id}`, {
      method: 'DELETE',
      headers: { 'X-Admin-Panel-Token': panelToken },
    });
    await onRefreshContent();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setFileMsg('Fayl hajmi 3 MB dan oshmasligi kerak.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      setFileMsg('Yuklanmoqda...');
      const res = await fetch('/api/admin/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Panel-Token': panelToken,
        },
        body: JSON.stringify({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          category: fileCategory,
          description: fileDesc,
          dataBase64: String(reader.result || ''),
        }),
      });
      if (res.ok) {
        setFileDesc('');
        setFileMsg('Fayl muvaffaqiyatli yuklandi.');
        await onRefreshContent();
      } else {
        const d = await res.json().catch(() => ({}));
        setFileMsg(d.error || 'Yuklashda xatolik.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteFile = async (id: string) => {
    await fetch(`/api/admin/files/${id}`, {
      method: 'DELETE',
      headers: { 'X-Admin-Panel-Token': panelToken },
    });
    await onRefreshContent();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Panel-Token': panelToken,
      },
      body: JSON.stringify(siteForm),
    });
    if (res.ok) {
      setSaveMsg('Sayt sozlamalari saqlandi.');
      await onRefreshContent();
      window.setTimeout(() => setSaveMsg(''), 2500);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
            15. Admin Boshqaruv Paneli
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Fayllar, axborotlar, video dars havolalari, sayt sozlamalari va foydalanuvchilarni boshqaring.
          </p>
        </div>
        <button
          onClick={handleLock}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Lock className="w-3.5 h-3.5" />
          Panelni qulflash
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'files', label: 'Fayllar', icon: FileUp },
          { id: 'announcements', label: 'Axborotlar', icon: Megaphone },
          { id: 'lessons', label: 'Video & Silkalar', icon: PlaySquare },
          { id: 'settings', label: 'Sayt sozlamalari', icon: Settings },
          { id: 'users', label: 'Foydalanuvchilar', icon: Users },
          { id: 'security', label: 'Xavfsizlik', icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'files' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Kategoriya
              </label>
              <input
                type="text"
                value={fileCategory}
                onChange={(e) => setFileCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Qisqa izoh
              </label>
              <input
                type="text"
                value={fileDesc}
                onChange={(e) => setFileDesc(e.target.value)}
                placeholder="Fayl haqida qisqa ma'lumot"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <label className="inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
              <FileUp className="w-4 h-4" />
              Fayl yuklash (max 3 MB)
              <input type="file" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
          {fileMsg && <div className="text-xs text-emerald-600 dark:text-emerald-400">{fileMsg}</div>}

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {files.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">Hozircha fayllar yuklanmagan.</p>
            ) : (
              files.map((f) => (
                <div key={f.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {f.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {f.category} · {(f.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteFile(f.id)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                    aria-label="Faylni o'chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
          <form onSubmit={handleAddAnnouncement} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Axborot sarlavhasi"
                className="sm:col-span-2 px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
              <select
                value={annPriority}
                onChange={(e) => setAnnPriority(e.target.value as typeof annPriority)}
                className="px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="info">Ma'lumot</option>
                <option value="new">Yangi</option>
                <option value="important">Muhim</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Axborot matnini yozing..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
            >
              Axborot chiqarish
            </button>
          </form>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {announcements.map((a) => (
              <div key={a.id} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {a.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{a.body}</div>
                </div>
                <button
                  onClick={() => handleDeleteAnnouncement(a.id)}
                  className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 shrink-0"
                  aria-label="O'chirish"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'lessons' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
          <form onSubmit={handleAddLesson} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={lessonTrack}
                onChange={(e) => setLessonTrack(e.target.value)}
                className="px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="wcode_kali">W.Code & Kali Linux</option>
                <option value="trading">Treding Akademiya</option>
                <option value="cyber">Kiberxavfsizlik</option>
                <option value="fullstack">Full-Stack & Deploy</option>
              </select>
              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Video dars nomi"
                className="px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={lessonUrl}
                onChange={(e) => setLessonUrl(e.target.value)}
                placeholder="YouTube silka yoki 11 belgili ID"
                className="sm:col-span-2 px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={lessonDuration}
                onChange={(e) => setLessonDuration(e.target.value)}
                placeholder="15:00"
                className="px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <textarea
              rows={2}
              value={lessonDesc}
              onChange={(e) => setLessonDesc(e.target.value)}
              placeholder="Dars tavsifi..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={lessonFree}
                  onChange={(e) => setLessonFree(e.target.checked)}
                />
                Bepul dars sifatida qo'shish
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
              >
                Darsni qo'shish
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {customLessons.length === 0 ? (
              <p className="text-xs text-slate-500">Hozircha maxsus qo'shilgan video darslar yo'q.</p>
            ) : (
              customLessons.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {l.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {l.track} · {l.youtubeId} · {l.isFree ? 'Bepul' : 'Pullik'}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteLesson(l.id)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                    aria-label="O'chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 max-w-2xl"
        >
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Sayt nomi
            </label>
            <input
              type="text"
              value={siteForm.siteName}
              onChange={(e) => setSiteForm({ ...siteForm, siteName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                10 ta pullik dars narxi (so'm)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={siteForm.bundlePriceUzs}
                onChange={(e) =>
                  setSiteForm({ ...siteForm, bundlePriceUzs: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Telegram aloqa raqami
              </label>
              <input
                type="text"
                value={siteForm.telegramContact}
                onChange={(e) => setSiteForm({ ...siteForm, telegramContact: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Bosh sahifa e'loni
            </label>
            <textarea
              rows={2}
              value={siteForm.heroNotice}
              onChange={(e) => setSiteForm({ ...siteForm, heroNotice: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={siteForm.allowRegistration}
              onChange={(e) =>
                setSiteForm({ ...siteForm, allowRegistration: e.target.checked })
              }
            />
            Yangi foydalanuvchilar ro'yxatdan o'tishiga ruxsat berish
          </label>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
            >
              <Save className="w-3.5 h-3.5" />
              Saqlash
            </button>
            {saveMsg && <span className="text-xs text-emerald-500">{saveMsg}</span>}
          </div>
        </form>
      )}

      {tab === 'users' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Ro'yxatdan o'tgan profillar ({usersList.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-500">
                  <tr>
                    <th className="py-3 px-5">Ism-familiya</th>
                    <th className="py-3 px-5">Rol</th>
                    <th className="py-3 px-5">Tug'ilgan sana</th>
                    <th className="py-3 px-5 text-right">Modullar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {usersList.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100">
                        {u.fullName}
                      </td>
                      <td className="py-3 px-5 text-slate-500">{u.role}</td>
                      <td className="py-3 px-5 font-mono tabular-nums text-slate-500">
                        {u.birthDate}
                      </td>
                      <td className="py-3 px-5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {u.unlockedBundles.length}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {allIdeas.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
              <div className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Yuborilgan Start-up g'oyalar ({allIdeas.length})
              </div>
              {allIdeas.map((idea) => (
                <div key={idea.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs">
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    {idea.title} · {idea.authorName} ({idea.contactTg || 'TG ko\'rsatilmagan'})
                  </div>
                  <div className="text-slate-500 mt-1">{idea.problem} — {idea.solution}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
              <div className="text-xs text-slate-500">Xavfsizlik balli</div>
              <div className="mt-1 font-display text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {securityData?.securityScore ?? 100}/100
              </div>
            </div>
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
              <div className="text-xs text-slate-500">Jami yozuvlar</div>
              <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                {securityData?.totalEvents ?? 0}
              </div>
            </div>
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
              <div className="text-xs text-slate-500">Bloklangan hujumlar</div>
              <div className="mt-1 font-display text-2xl font-semibold text-red-500 tabular-nums">
                {securityData?.criticalCount ?? 0}
              </div>
            </div>
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
              <div className="text-xs text-slate-500">Faol sessiyalar</div>
              <div className="mt-1 font-display text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                {securityData?.activeSessions ?? 0}
              </div>
            </div>
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
              <div className="text-xs text-slate-500">Rate limit to'xtatish</div>
              <div className="mt-1 font-display text-2xl font-semibold text-amber-500 tabular-nums">
                {securityData?.rateLimitedCount ?? 0}
              </div>
            </div>
          </div>

          {/* Emergency Lockdown, Integrity Verification & Audit Export */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>
                  Himoya nazorati ·{' '}
                  {securityData?.lockdownMode ? (
                    <span className="text-red-500">Lockdown FAOL</span>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400">Odatiy rejim</span>
                  )}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lockdown yoqilganda oddiy o'zgartirishlar va yangi ro'yxatdan o'tish vaqtincha to'xtatiladi.
              </p>
              {integrityCheck && (
                <div className={`inline-flex items-center gap-1.5 text-xs pt-1 ${integrityCheck.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {integrityCheck.valid
                      ? `Jurnal yaxlitligi tasdiqlandi (${integrityCheck.checkedCount} ta SHA-256 bog'langan yozuv).`
                      : 'Diqqat: jurnal zanjirida o\'zgarish aniqlandi!'}
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={async () => {
                  const res = await fetch('/api/admin/security/verify-integrity', {
                    headers: { 'X-Admin-Panel-Token': panelToken },
                  });
                  if (res.ok) {
                    const data = await res.json();
                    setIntegrityCheck(data);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Yaxlitlikni tekshirish
              </button>
              <button
                onClick={async () => {
                  const res = await fetch('/api/admin/security/export', {
                    headers: { 'X-Admin-Panel-Token': panelToken },
                  });
                  if (!res.ok) return;
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'wcode-security-audit.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Audit JSON
              </button>
              <button
                onClick={async () => {
                  const next = !securityData?.lockdownMode;
                  const res = await fetch('/api/admin/security/lockdown', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'X-Admin-Panel-Token': panelToken,
                    },
                    body: JSON.stringify({ enabled: next }),
                  });
                  if (res.ok) {
                    setSecMsg(next ? 'Favqulodda Lockdown rejimi yoqildi.' : 'Lockdown o\'chirildi.');
                    fetchSecurity();
                    onRefreshContent();
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap text-white ${
                  securityData?.lockdownMode
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {securityData?.lockdownMode ? 'Lockdownni o\'chirish' : 'Lockdown yoqish'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* IP Blocklist */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Ban className="w-4 h-4 text-red-500" />
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  IP bloklash ro'yxati
                </h2>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSecMsg('');
                  const res = await fetch('/api/admin/security/block-ip', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'X-Admin-Panel-Token': panelToken,
                    },
                    body: JSON.stringify({ ip: blockIpInput }),
                  });
                  const d = await res.json();
                  if (!res.ok) {
                    setSecMsg(d.error || 'Xatolik');
                  } else {
                    setBlockIpInput('');
                    setSecMsg('IP bloklandi.');
                    fetchSecurity();
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  value={blockIpInput}
                  onChange={(e) => setBlockIpInput(e.target.value)}
                  placeholder="Masalan: 203.0.113.42"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap"
                >
                  Bloklash
                </button>
              </form>
              {secMsg && <div className="text-xs text-amber-500">{secMsg}</div>}
              <div className="space-y-2">
                {!securityData || securityData.blockedIps.length === 0 ? (
                  <p className="text-xs text-slate-500">Hozircha bloklangan IP manzillar yo'q.</p>
                ) : (
                  securityData.blockedIps.map((ip) => (
                    <div
                      key={ip}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs font-mono"
                    >
                      <span>{ip}</span>
                      <button
                        onClick={async () => {
                          await fetch('/api/admin/security/block-ip', {
                            method: 'DELETE',
                            headers: {
                              'Content-Type': 'application/json',
                              'X-Admin-Panel-Token': panelToken,
                            },
                            body: JSON.stringify({ ip }),
                          });
                          fetchSecurity();
                        }}
                        className="text-blue-600 dark:text-blue-400 hover:underline font-sans"
                      >
                        Ochish
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Active Auto-Quarantined IPs */}
              {(securityData?.quarantinedIps?.length || 0) > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-medium text-amber-500">
                    Avto-karantindagi IP manzillar
                  </div>
                  {(securityData?.quarantinedIps || []).map((q) => (
                    <div
                      key={q.ip}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-500/10 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-slate-900 dark:text-slate-100">{q.ip}</div>
                        <div className="text-[11px] text-slate-500 truncate">{q.reason}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await fetch('/api/admin/security/quarantine', {
                            method: 'DELETE',
                            headers: {
                              'Content-Type': 'application/json',
                              'X-Admin-Panel-Token': panelToken,
                            },
                            body: JSON.stringify({ ip: q.ip }),
                          });
                          fetchSecurity();
                        }}
                        className="text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                      >
                        Chiqarish
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={async () => {
                    const res = await fetch('/api/admin/security/revoke-all-sessions', {
                      method: 'POST',
                      headers: { 'X-Admin-Panel-Token': panelToken },
                    });
                    if (res.ok) {
                      setSecMsg('Barcha foydalanuvchi sessiyalari yopildi.');
                      fetchSecurity();
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/40 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Barcha faol sessiyalarni favqulodda yopish
                </button>
              </div>
            </div>

            {/* Active HTTP Headers */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Faol HTTP himoya sarlavhalari
                </h2>
              </div>
              <div className="space-y-2">
                {(securityData?.headersActive || []).map((hdr) => (
                  <div
                    key={hdr}
                    className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 font-mono text-[11px] text-emerald-600 dark:text-emerald-400"
                  >
                    {hdr}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Security Event Log Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Xavfsizlik hodisalari jurnali
              </h2>
              <div className="flex items-center gap-2">
                <select
                  value={secFilter}
                  onChange={(e) => setSecFilter(e.target.value as typeof secFilter)}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                >
                  <option value="all">Barchasi</option>
                  <option value="critical">Kritik</option>
                  <option value="warning">Ogohlantirish</option>
                  <option value="info">Ma'lumot</option>
                </select>
                <button
                  onClick={async () => {
                    await fetch('/api/admin/security/logs', {
                      method: 'DELETE',
                      headers: { 'X-Admin-Panel-Token': panelToken },
                    });
                    fetchSecurity();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                >
                  Tozalash
                </button>
              </div>
            </div>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Daraja</th>
                    <th className="py-3 px-4">Hodisa</th>
                    <th className="py-3 px-4">Tafsilot</th>
                    <th className="py-3 px-4">IP</th>
                    <th className="py-3 px-4 text-right">Vaqt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {(securityData?.logs || [])
                    .filter((l) => secFilter === 'all' || l.severity === secFilter)
                    .map((log) => (
                      <tr key={log.id}>
                        <td
                          className={`py-2.5 px-4 font-medium whitespace-nowrap ${
                            log.severity === 'critical'
                              ? 'text-red-500'
                              : log.severity === 'warning'
                                ? 'text-amber-500'
                                : 'text-emerald-500'
                          }`}
                        >
                          {log.severity}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          {log.event}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                          {log.detail}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                          {log.ip}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString('uz-UZ')}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
