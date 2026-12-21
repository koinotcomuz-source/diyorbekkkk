import { useEffect, useState } from 'react';
import { Database, Download, Moon, ShieldCheck, Sun, Trash2 } from 'lucide-react';
import { HistoryEntry, StartupIdea, UserProfile } from '../types';

interface SettingsDatabaseProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  editorFontSize: number;
  onChangeFontSize: (size: number) => void;
  user: UserProfile | null;
  token: string | null;
  history: HistoryEntry[];
  ideas: StartupIdea[];
  onClearHistory: () => Promise<void>;
  onOpenAuth: () => void;
}

export function SettingsDatabase({
  theme,
  onToggleTheme,
  editorFontSize,
  onChangeFontSize,
  user,
  token,
  history,
  ideas,
  onClearHistory,
  onOpenAuth,
}: SettingsDatabaseProps) {
  const [filterType, setFilterType] = useState<string>('all');
  const [clearing, setClearing] = useState(false);
  const [secFeatures, setSecFeatures] = useState<string[]>([]);
  const [secHeaders, setSecHeaders] = useState<string[]>([]);
  const [secScore, setSecScore] = useState<number>(100);
  const [secIntegrity, setSecIntegrity] = useState<boolean>(true);
  const [secLockdown, setSecLockdown] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/security/public-check')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setSecFeatures(data.features || []);
          setSecHeaders(data.activeHeaders || []);
          if (typeof data.securityScore === 'number') setSecScore(data.securityScore);
          if (typeof data.integrityValid === 'boolean') setSecIntegrity(data.integrityValid);
          setSecLockdown(Boolean(data.lockdownMode));
        }
      })
      .catch(() => {});
  }, []);

  const filteredHistory = history.filter((h) => filterType === 'all' || h.type === filterType);

  const handleExport = async () => {
    if (!token) {
      onOpenAuth();
      return;
    }
    const res = await fetch('/api/database/export', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wcode-database.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
          14. Sozlamalar, Ma'lumotlar Bazasi & Istoriya
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Interfeys sozlamalari, shaxsiy ma'lumotlar bazangiz holati va barcha amallar tarixi.
        </p>
      </div>

      {/* Settings Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Platforma sozlamalari
          </h2>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Mavzu rejimi
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Qorong'i (Dark) yoki Yorug' (Light) interfeys
              </div>
            </div>
            <button
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {theme === 'dark' ? 'Yorug\' rejim' : 'Qorong\'i rejim'}
            </button>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
              W.Code muharrir shrift o'lchami: <span className="font-mono tabular-nums">{editorFontSize}px</span>
            </label>
            <input
              type="range"
              min={11}
              max={20}
              value={editorFontSize}
              onChange={(e) => onChangeFontSize(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                Shaxsiy ma'lumotlar bazasi
              </h2>
            </div>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              JSON eksport
            </button>
          </div>

          {user ? (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500">Ochilgan modullar</div>
                <div className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {user.role === 'admin' && user.fcIdVerified ? 'Barchasi' : user.unlockedBundles.length}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500">Tugatilgan darslar</div>
                <div className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {user.completedLessons.length}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500">Start-up g'oyalar</div>
                <div className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {ideas.length}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500">Istoriya yozuvlari</div>
                <div className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {history.length}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Shaxsiy bazangiz va istoriyangizni ko'rish uchun profilingizga kiring.
              </p>
              <button
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium"
              >
                Profilga kirish
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Live Website Security Status */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Faol veb-sayt xavfsizlik qatlamlari
            </h2>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Himoya darajasi:{' '}
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {secScore}/100
            </span>{' '}
            · {secIntegrity ? 'Zanjir butun' : 'Tekshirish kerak'}
            {secLockdown && <span className="ml-2 text-red-500 font-semibold">Lockdown</span>}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
          {secFeatures.map((feat) => (
            <div
              key={feat}
              className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              {feat}
            </div>
          ))}
        </div>
        {secHeaders.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-medium text-slate-500 mb-2">
              HTTP himoya sarlavhalari
            </div>
            <div className="flex flex-wrap gap-2">
              {secHeaders.map((h) => (
                <span
                  key={h}
                  className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* History Log Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Istoriya (Amallar jurnali)
          </h2>
          <div className="flex items-center gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="all">Barchasi</option>
              <option value="lesson">Video darslar</option>
              <option value="code">W.Code</option>
              <option value="terminal">Terminal</option>
              <option value="video">AI Video</option>
              <option value="startup">Start-up</option>
              <option value="purchase">Modullar</option>
              <option value="auth">Kirish/Profil</option>
            </select>
            {user && history.length > 0 && (
              <button
                disabled={clearing}
                onClick={async () => {
                  setClearing(true);
                  await onClearHistory();
                  setClearing(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Tozalash
              </button>
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            Hozircha istoriya yozuvlari mavjud emas.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-5 font-medium">Tur</th>
                  <th className="py-3 px-5 font-medium">Harakat</th>
                  <th className="py-3 px-5 font-medium">Tafsilot</th>
                  <th className="py-3 px-5 font-medium text-right">Vaqt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-5 font-mono text-slate-500 whitespace-nowrap">{h.type}</td>
                    <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100">{h.title}</td>
                    <td className="py-3 px-5 text-slate-600 dark:text-slate-400">{h.detail}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {new Date(h.createdAt).toLocaleString('uz-UZ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
