import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, KeyRound, ScanFace, ShieldCheck, UserPlus, X } from 'lucide-react';
import { PublicProfileSummary, UserProfile } from '../types';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register' | 'fcid';
  onClose: () => void;
  profiles: PublicProfileSummary[];
  token: string | null;
  onAuthenticated: (token: string, user: UserProfile, requireFcId: boolean) => void;
  onFcIdVerified: (user: UserProfile) => void;
}

export function AuthModal({
  open,
  initialMode = 'login',
  onClose,
  profiles,
  token,
  onAuthenticated,
  onFcIdVerified,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'fcid'>(initialMode);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // FC ID Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraNote, setCameraNote] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode, open]);

  useEffect(() => {
    if (!open || mode !== 'fcid') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraReady(false);
      setScanning(false);
      setScanProgress(0);
      return;
    }

    let cancelled = false;
    setCameraNote('Kamera ishga tushirilmoqda...');
    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'user', width: 480, height: 360 } })
        .then((stream) => {
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
          setCameraReady(true);
          setCameraNote('Yuzingizni ramka ichida ushlab, tasdiqlash tugmasini bosing.');
        })
        .catch(() => {
          if (!cancelled) {
            setCameraReady(false);
            setCameraNote(
              'Brauzer kameraga ruxsat bermadi. Biometrik tasdiqlashni qo\'lda yakunlashingiz mumkin.'
            );
          }
        });
    } else {
      setCameraNote('Kamera mavjud emas. Biometrik tasdiqlashni davom ettiring.');
    }

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open, mode]);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, password, birthDate }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Kirishda xatolik yuz berdi.');
        return;
      }
      setPassword('');
      onAuthenticated(data.token, data.user, Boolean(data.requireFcId));
      if (data.requireFcId) {
        setMode('fcid');
      } else {
        onClose();
      }
    } catch {
      setError('Server bilan aloqa o\'rnatib bo\'lmadi.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, birthDate, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Ro\'yxatdan o\'tishda xatolik.');
        return;
      }
      setPassword('');
      onAuthenticated(data.token, data.user, false);
      onClose();
    } catch {
      setError('Server bilan aloqa o\'rnatib bo\'lmadi.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartFcIdScan = () => {
    if (!token || scanning) return;
    setError('');
    setScanning(true);
    setScanProgress(10);

    let p = 10;
    const timer = window.setInterval(async () => {
      p += 18;
      if (p >= 100) {
        window.clearInterval(timer);
        setScanProgress(100);
        try {
          const res = await fetch('/api/auth/fc-id-verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ confirmed: true }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || 'FC ID tasdiqlanmadi.');
            setScanning(false);
            return;
          }
          onFcIdVerified(data.user);
          window.setTimeout(() => {
            onClose();
          }, 450);
        } catch {
          setError('Server xatosi.');
          setScanning(false);
        }
      } else {
        setScanProgress(p);
      }
    }, 260);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            {mode === 'login' && 'Profilga kirish'}
            {mode === 'register' && 'Yangi profil yaratish'}
            {mode === 'fcid' && 'Admin FC ID tasdiqlash'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Yopish"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {mode !== 'fcid' && (
            <div className="flex gap-1 p-1 mb-5 rounded-lg bg-slate-100 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Kirish
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Ro'yxatdan o'tish
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              {profiles.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                    Mavjud profillar (tez tanlash)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {profiles.slice(0, 5).map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => setFullName(p.fullName)}
                        className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 transition-colors"
                      >
                        {p.fullName}
                        {p.role === 'admin' ? ' · Admin' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Ism va familiya
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Masalan: Alimov Sardor"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Tug'ilgan sana (ixtiyoriy)
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Parol
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Parolingizni kiriting"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                {loading ? 'Tekshirilmoqda...' : 'Kirish'}
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Ism
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Sardor"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Familiya
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Alimov"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Tug'ilgan sana
                </label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Profil paroli (kamida 6 belgi, harf va raqam)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kuchli parol yarating"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                {loading ? 'Saqlanmoqda...' : 'Profil yaratish'}
              </button>
            </form>
          )}

          {mode === 'fcid' && (
            <div className="space-y-4">
              <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 flex items-center justify-center">
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className={`w-full h-full object-cover ${cameraReady ? 'opacity-100' : 'opacity-0'}`}
                />
                {!cameraReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                    <Camera className="w-10 h-10 mb-2 opacity-60" />
                    <span className="text-xs">{cameraNote}</span>
                  </div>
                )}
                {/* Oval FC ID Framing */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div
                    className={`w-40 h-52 rounded-[999px] border-2 transition-colors ${
                      scanProgress >= 100
                        ? 'border-emerald-400'
                        : scanning
                          ? 'border-blue-400'
                          : 'border-white/50'
                    }`}
                  />
                </div>
                {scanning && (
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-blue-500 transition-all duration-200"
                        style={{ width: `${scanProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span>
                  FC ID tasdiqlangach, barcha pullik darslar (W.Code, Treding, Kiberxavfsizlik,
                  Full-Stack) siz uchun to'liq bepul ochiladi.
                </span>
              </div>

              <button
                type="button"
                disabled={scanning}
                onClick={handleStartFcIdScan}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white text-sm font-medium transition-colors"
              >
                {scanProgress >= 100 ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    FC ID tasdiqlandi
                  </>
                ) : (
                  <>
                    <ScanFace className="w-4 h-4" />
                    {scanning ? `Tekshirilmoqda... ${scanProgress}%` : 'FC ID ni tasdiqlash'}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
