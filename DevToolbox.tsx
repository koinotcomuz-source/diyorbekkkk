import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, KeyRound, RefreshCw, Shield, TrendingUp, Wrench } from 'lucide-react';

type ToolTab = 'password' | 'crypto' | 'trading' | 'regex';

export function DevToolbox() {
  const [tab, setTab] = useState<ToolTab>('password');

  // Password Tool
  const [pwLen, setPwLen] = useState(18);
  const [useUpper, setUseUpper] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [generatedPw, setGeneratedPw] = useState('');
  const [pwInput, setPwInput] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  // Hash / Encoding Tool
  const [cryptoInput, setCryptoInput] = useState('W.Code Akademiya 2026');
  const [sha256, setSha256] = useState('');
  const [sha512, setSha512] = useState('');
  const [jwtInput, setJwtInput] = useState('');

  // Trading Risk Calculator
  const [balance, setBalance] = useState(1000);
  const [riskPct, setRiskPct] = useState(1.5);
  const [entryPrice, setEntryPrice] = useState(1.085);
  const [stopPrice, setStopPrice] = useState(1.082);
  const [targetPrice, setTargetPrice] = useState(1.094);

  // Regex Tester
  const [regexPattern, setRegexPattern] = useState('\\+?998\\s?\\d{2}\\s?\\d{3}\\s?\\d{2}\\s?\\d{2}');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexText, setRegexText] = useState(
    'Aloqa raqami: +998 88 142 08 18 yoki 998901234567. Noto\'g\'ri: 12345.'
  );

  const generatePassword = () => {
    let charset = 'abcdefghijklmnopqrstuvwxyz';
    if (useUpper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useNumbers) charset += '0123456789';
    if (useSymbols) charset += '!@#$%^&*()-_=+[]{}';
    const arr = new Uint32Array(pwLen);
    crypto.getRandomValues(arr);
    let out = '';
    for (let i = 0; i < pwLen; i++) {
      out += charset[arr[i] % charset.length];
    }
    setGeneratedPw(out);
    setPwInput(out);
  };

  useEffect(() => {
    generatePassword();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 1400);
  };

  const pwStats = useMemo(() => {
    const s = pwInput;
    let pool = 0;
    if (/[a-z]/.test(s)) pool += 26;
    if (/[A-Z]/.test(s)) pool += 26;
    if (/\d/.test(s)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(s)) pool += 32;
    const entropy = s.length && pool ? Math.round(s.length * Math.log2(pool)) : 0;
    const level =
      entropy >= 80
        ? { label: 'Juda kuchli', color: 'text-emerald-500', pct: 100 }
        : entropy >= 60
          ? { label: 'Kuchli', color: 'text-blue-500', pct: 75 }
          : entropy >= 40
            ? { label: 'O\'rtacha', color: 'text-amber-500', pct: 50 }
            : { label: 'Zaif', color: 'text-red-500', pct: 25 };
    return { entropy, level };
  }, [pwInput]);

  useEffect(() => {
    let cancelled = false;
    const runHashes = async () => {
      try {
        const enc = new TextEncoder().encode(cryptoInput);
        const [b256, b512] = await Promise.all([
          crypto.subtle.digest('SHA-256', enc),
          crypto.subtle.digest('SHA-512', enc),
        ]);
        const toHex = (buf: ArrayBuffer) =>
          Array.from(new Uint8Array(buf))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
        if (!cancelled) {
          setSha256(toHex(b256));
          setSha512(toHex(b512));
        }
      } catch {
        // ignore if subtle crypto unavailable
      }
    };
    runHashes();
    return () => {
      cancelled = true;
    };
  }, [cryptoInput]);

  const base64Encoded = useMemo(() => {
    try {
      const bytes = new TextEncoder().encode(cryptoInput);
      const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
      return btoa(bin);
    } catch {
      return '';
    }
  }, [cryptoInput]);

  const jwtDecoded = useMemo(() => {
    const trimmed = jwtInput.trim();
    if (!trimmed) return null;
    const parts = trimmed.split('.');
    if (parts.length < 2) return { error: 'JWT kamida 2 qismdan (header.payload) iborat bo\'lishi kerak.' };
    try {
      const parsePart = (p: string) => {
        const pad = p.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.stringify(JSON.parse(atob(pad)), null, 2);
      };
      return { header: parsePart(parts[0]), payload: parsePart(parts[1]) };
    } catch {
      return { error: 'Tokenni o\'qib bo\'lmadi (Base64URL formati noto\'g\'ri).' };
    }
  }, [jwtInput]);

  const riskCalc = useMemo(() => {
    const riskAmount = (balance * riskPct) / 100;
    const slDist = Math.abs(entryPrice - stopPrice);
    const tpDist = Math.abs(targetPrice - entryPrice);
    const units = slDist > 0 ? riskAmount / slDist : 0;
    const rr = slDist > 0 ? tpDist / slDist : 0;
    const potentialProfit = riskAmount * rr;
    return { riskAmount, slDist, tpDist, units, rr, potentialProfit };
  }, [balance, riskPct, entryPrice, stopPrice, targetPrice]);

  const regexResult = useMemo(() => {
    if (!regexPattern) return { matches: [] as string[], error: '' };
    try {
      const safeFlags = regexFlags.includes('g') ? regexFlags : regexFlags + 'g';
      const re = new RegExp(regexPattern, safeFlags);
      const matches = Array.from(regexText.matchAll(re)).map((m) => m[0]);
      return { matches, error: '' };
    } catch (err) {
      return { matches: [], error: (err as Error).message };
    }
  }, [regexPattern, regexFlags, regexText]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
          08. Amaliy Dasturchi & Xavfsizlik Vositalari
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Kriptografik parol generatori, SHA-256/Base64/JWT tahlilchisi, Treding risk kalkulyatori va Regex sinovchisi — barchasi brauzerda xavfsiz ishlaydi.
        </p>
      </div>

      {/* Tool Switcher */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'password', label: 'Parol Generator & Audit', icon: KeyRound },
          { id: 'crypto', label: 'Hash, Base64 & JWT', icon: Shield },
          { id: 'trading', label: 'Treding Risk Kalkulyator', icon: TrendingUp },
          { id: 'regex', label: 'Regex Sinovchisi', icon: Wrench },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as ToolTab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Password Tool */}
      {tab === 'password' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Kriptografik parol generatori
            </h2>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={generatedPw}
                className="flex-1 min-w-0 px-3.5 py-3 rounded-lg bg-[#0A0F1A] text-emerald-400 font-mono text-sm border border-slate-800"
              />
              <button
                onClick={generatePassword}
                className="p-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Yangi parol yaratish"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => copyText('pw', generatedPw)}
                className="p-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                title="Nusxalash"
              >
                {copiedKey === 'pw' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <label className="block text-xs text-slate-600 dark:text-slate-400">
              Uzunligi: <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">{pwLen} belgi</strong>
              <input
                type="range"
                min={8}
                max={48}
                value={pwLen}
                onChange={(e) => setPwLen(Number(e.target.value))}
                className="w-full mt-2"
              />
            </label>

            <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} />
                Katta harflar (A-Z)
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={useNumbers} onChange={(e) => setUseNumbers(e.target.checked)} />
                Raqamlar (0-9)
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} />
                Belgilar (!@#$)
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Parol kuchini tekshirish
            </h2>
            <input
              type="text"
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
              placeholder="Tekshirish uchun parol yozing..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={pwStats.level.color + ' font-semibold'}>{pwStats.level.label}</span>
                <span className="font-mono tabular-nums text-slate-500">Entropiya: {pwStats.entropy} bit</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all"
                  style={{ width: `${pwStats.level.pct}%` }}
                />
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Eslatma: Kiritilgan parollar hech qayerga yuborilmaydi — barcha hisob-kitob faqat sizning brauzeringizda bajariladi.
            </p>
          </div>
        </div>
      )}

      {/* Hash / Encoding / JWT Tool */}
      {tab === 'crypto' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              SHA-256, SHA-512 va Base64
            </h2>
            <textarea
              rows={3}
              value={cryptoInput}
              onChange={(e) => setCryptoInput(e.target.value)}
              placeholder="Xeshlash uchun matn..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
            {[
              { key: 'sha256', label: 'SHA-256', val: sha256 },
              { key: 'sha512', label: 'SHA-512', val: sha512 },
              { key: 'b64', label: 'Base64', val: base64Encoded },
            ].map((row) => (
              <div key={row.key}>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span>{row.label}</span>
                  <button
                    onClick={() => copyText(row.key, row.val)}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {copiedKey === row.key ? 'Nusxalandi' : 'Nusxalash'}
                  </button>
                </div>
                <div className="p-2.5 rounded-lg bg-[#0A0F1A] text-emerald-400 font-mono text-[11px] break-all">
                  {row.val || '—'}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              JWT Token Tekshirgich
            </h2>
            <textarea
              rows={4}
              value={jwtInput}
              onChange={(e) => setJwtInput(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
            {jwtDecoded?.error && <div className="text-xs text-red-500">{jwtDecoded.error}</div>}
            {jwtDecoded?.header && (
              <div className="space-y-2">
                <div className="text-xs text-slate-500">Header</div>
                <pre className="p-3 rounded-lg bg-[#0A0F1A] text-blue-400 font-mono text-[11px] overflow-x-auto">
                  {jwtDecoded.header}
                </pre>
                <div className="text-xs text-slate-500">Payload</div>
                <pre className="p-3 rounded-lg bg-[#0A0F1A] text-emerald-400 font-mono text-[11px] overflow-x-auto">
                  {jwtDecoded.payload}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trading Risk Calculator */}
      {tab === 'trading' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Pozitsiya va Risk parametrlari
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Depozit ($)
                <input
                  type="number"
                  min={10}
                  value={balance}
                  onChange={(e) => setBalance(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Bitim riski (%)
                <input
                  type="number"
                  min={0.1}
                  max={20}
                  step={0.1}
                  value={riskPct}
                  onChange={(e) => setRiskPct(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Kirish (Entry)
                <input
                  type="number"
                  step={0.0001}
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Stop-Loss
                <input
                  type="number"
                  step={0.0001}
                  value={stopPrice}
                  onChange={(e) => setStopPrice(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Take-Profit
                <input
                  type="number"
                  step={0.0001}
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 grid grid-cols-2 gap-4 content-start">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Maksimal zarar (Risk)</div>
              <div className="mt-1 font-display text-2xl font-semibold text-red-500 tabular-nums">
                ${riskCalc.riskAmount.toFixed(2)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Kutilayotgan foyda</div>
              <div className="mt-1 font-display text-2xl font-semibold text-emerald-500 tabular-nums">
                ${riskCalc.potentialProfit.toFixed(2)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Risk / Reward nisbati</div>
              <div className="mt-1 font-display text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                1 : {riskCalc.rr.toFixed(2)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Pozitsiya hajmi (birlik)</div>
              <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {Math.round(riskCalc.units).toLocaleString('uz-UZ')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Regex Tester */}
      {tab === 'regex' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'O\'zbek telefon', pat: '\\+?998\\s?\\d{2}\\s?\\d{3}\\s?\\d{2}\\s?\\d{2}' },
              { label: 'Email', pat: '[\\w.-]+@[\\w.-]+\\.\\w{2,}' },
              { label: 'IPv4 manzil', pat: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b' },
              { label: 'HTTPS havola', pat: 'https://[^\\s]+' },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => setRegexPattern(p.pat)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:border-blue-500"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              placeholder="Regex ifoda"
              className="sm:col-span-3 px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
              placeholder="Bayroqlar (gi)"
              className="px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
          </div>

          <textarea
            rows={4}
            value={regexText}
            onChange={(e) => setRegexText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100"
          />

          {regexResult.error ? (
            <div className="text-xs text-red-500">{regexResult.error}</div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs text-slate-500 tabular-nums">
                Topilgan mosliklar: <strong className="text-slate-900 dark:text-slate-100">{regexResult.matches.length}</strong>
              </div>
              <div className="flex flex-wrap gap-2">
                {regexResult.matches.map((m, idx) => (
                  <span
                    key={`${m}-${idx}`}
                    className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
