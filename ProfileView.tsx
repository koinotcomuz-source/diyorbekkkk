import React, { useEffect, useState } from 'react';
import { KeyRound, Laptop, LogOut, ScanFace, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { ActiveSessionInfo, PublicProfileSummary, UserProfile } from '../types';

interface ProfileViewProps {
  user: UserProfile | null;
  token: string | null;
  profiles: PublicProfileSummary[];
  onOpenAuth: (mode: 'login' | 'register' | 'fcid') => void;
  onLogout: () => Promise<void>;
}

export function ProfileView({
  user,
  token,
  profiles,
  onOpenAuth,
  onLogout,
}: ProfileViewProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeSessions, setActiveSessions] = useState<ActiveSessionInfo[]>([]);
  const [sessMsg, setSessMsg] = useState('');

  const loadSessions = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/sessions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const d = await res.json();
        setActiveSessions(d.sessions || []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (token && user) loadSessions();
    else setActiveSessions([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?.id]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setPwError('');
    setPwMessage('');
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwError(data.error || 'Parolni o\'zgartirib bo\'lmadi.');
      } else {
        setPwMessage('Parol muvaffaqiyatli yangilandi va ma\'lumotlar bazasida saqlandi.');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch {
      setPwError('Server xatosi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
          16. Foydalanuvchi Profili & Akkaunt
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Profilingizni boshqaring, parolni yangilang, boshqa profilga o'ting yoki tizimdan chiqing.
        </p>
      </div>

      {!user ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-10 text-center space-y-5 max-w-xl">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
              Hali profilga kirmadingiz
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Ism, familiya, tug'ilgan sana va parol bilan kirib, barcha darslar va istoriyangizni saqlang.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onOpenAuth('login')}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              Kirish
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <UserPlus className="w-4 h-4" />
              Yangi profil yaratish
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Profile Card */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-blue-600 text-white font-display text-xl font-semibold flex items-center justify-center">
                  {(user.lastName[0] || '') + (user.firstName[0] || '')}
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                    {user.fullName}
                  </h2>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {user.role === 'admin' ? 'Administrator' : 'Foydalanuvchi'} · Tug'ilgan sana: {user.birthDate}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Boshqa profil
                </button>
                <button
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600/10 border border-red-500/30 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-600/20"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Chiqish
                </button>
              </div>
            </div>

            {user.role === 'admin' && (
              <div className="p-4 rounded-xl bg-blue-600/10 border border-blue-500/30 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm text-blue-900 dark:text-blue-200">
                  {user.fcIdVerified ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <ScanFace className="w-5 h-5 text-blue-500" />
                  )}
                  <span>
                    {user.fcIdVerified
                      ? 'FC ID tasdiqlangan — barcha pullik darslar siz uchun bepul!'
                      : 'Barcha pullik darslarni bepul ochish uchun FC ID tasdiqlang.'}
                  </span>
                </div>
                {!user.fcIdVerified && (
                  <button
                    onClick={() => onOpenAuth('fcid')}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                  >
                    FC ID dan o'tish
                  </button>
                )}
              </div>
            )}

            {/* Password Management */}
            <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 mb-3 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-slate-400" />
                Parolni o'zgartirish
              </h3>
              {user.role === 'admin' ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Administrator paroli tizim xavfsizligi siyosati bilan himoyalangan. Hech kim admin
                  parolini o'zgartira olmaydi yoki o'z profiliga o'rnata olmaydi.
                </p>
              ) : (
                <form onSubmit={handleChangePassword} className="space-y-3 max-w-sm">
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Joriy parol"
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Yangi parol (kamida 6 belgi)"
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  />
                  {pwError && <div className="text-xs text-red-500">{pwError}</div>}
                  {pwMessage && <div className="text-xs text-emerald-500">{pwMessage}</div>}
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                  >
                    {saving ? 'Saqlanmoqda...' : 'Parolni yangilash'}
                  </button>
                </form>
              )}
            </div>

            {/* Active Sessions Control */}
            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-slate-400" />
                  Faol sessiyalar ({activeSessions.length})
                </h3>
                {activeSessions.length > 1 && (
                  <button
                    onClick={async () => {
                      if (!token) return;
                      const res = await fetch('/api/auth/sessions/revoke-all', {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${token}` },
                      });
                      if (res.ok) {
                        const d = await res.json();
                        setSessMsg(`${d.removed} ta boshqa sessiya yopildi.`);
                        loadSessions();
                      }
                    }}
                    className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                  >
                    Boshqa qurilmalardan chiqish
                  </button>
                )}
              </div>
              {sessMsg && <div className="text-xs text-emerald-500">{sessMsg}</div>}
              <div className="space-y-2">
                {activeSessions.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {s.isCurrent ? 'Joriy qurilma' : `Sessiya #${s.id}`} · {s.ip}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{s.userAgent}</div>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono tabular-nums shrink-0">
                      {new Date(s.lastSeen).toLocaleTimeString('uz-UZ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Account Switcher Directory */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Saqlangan profillar ({profiles.length})
              </h3>
              <button
                onClick={() => onOpenAuth('register')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                + Yangi profil
              </button>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {profiles.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                      {p.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        {p.fullName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {p.role === 'admin' ? 'Admin' : 'Foydalanuvchi'}
                      </div>
                    </div>
                  </div>
                  {user.id === p.id ? (
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      Faol
                    </span>
                  ) : (
                    <button
                      onClick={() => onOpenAuth('login')}
                      className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Kirish
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
