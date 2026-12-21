import { useState } from 'react';
import { Clock, Play, RotateCcw, Send, Trash2 } from 'lucide-react';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface ApiHistoryItem {
  id: string;
  method: HttpMethod;
  url: string;
  status: number;
  durationMs: number;
  at: string;
}

const PRESETS: { label: string; method: HttpMethod; url: string; body?: string }[] = [
  { label: 'Xavfsizlik holati', method: 'GET', url: '/api/security/public-check' },
  { label: 'Platforma kontenti', method: 'GET', url: '/api/content' },
  { label: 'Profillar ro\'yxati', method: 'GET', url: '/api/auth/profiles' },
  { label: 'Admin panel status', method: 'GET', url: '/api/admin/status' },
];

const STORAGE_KEY = 'wcode_api_tester_history_v1';

export function ApiTester() {
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [url, setUrl] = useState('/api/security/public-check');
  const [bodyText, setBodyText] = useState('{\n  \n}');
  const [loading, setLoading] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [errorText, setErrorText] = useState('');
  const [history, setHistory] = useState<ApiHistoryItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const saveHistory = (items: ApiHistoryItem[]) => {
    setHistory(items);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const target = url.trim();
    if (!target) return;

    // Security safeguard: allow only relative same-origin API paths or https:// URLs
    const isRelativeApi = target.startsWith('/') && !target.startsWith('//');
    let isSafeHttps = false;
    if (!isRelativeApi) {
      try {
        const parsed = new URL(target);
        isSafeHttps = parsed.protocol === 'https:';
      } catch {
        isSafeHttps = false;
      }
    }
    if (!isRelativeApi && !isSafeHttps) {
      setErrorText('Faqat ichki "/api/..." manzillar yoki xavfsiz "https://" havolalardan foydalanish mumkin.');
      return;
    }

    setLoading(true);
    setErrorText('');
    setResponseText('');
    const start = performance.now();

    try {
      const init: RequestInit = { method, headers: {} };
      if (method === 'POST' || method === 'PUT') {
        (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
        if (bodyText.trim()) {
          JSON.parse(bodyText); // validate JSON
          init.body = bodyText;
        }
      }

      const res = await fetch(target, init);
      const elapsed = Math.round(performance.now() - start);
      const text = await res.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // leave raw text
      }

      setStatusCode(res.status);
      setDurationMs(elapsed);
      setResponseText(formatted || '(Bo\'sh javob)');

      saveHistory(
        [
          {
            id: `${Date.now()}`,
            method,
            url: target,
            status: res.status,
            durationMs: elapsed,
            at: new Date().toLocaleTimeString('uz-UZ'),
          },
          ...history,
        ].slice(0, 15)
      );
    } catch (err) {
      setStatusCode(null);
      setDurationMs(null);
      setErrorText(
        err instanceof SyntaxError
          ? 'So\'rov tanasi (JSON) formatida xatolik bor.'
          : 'So\'rov yuborishda xatolik yuz berdi (CORS yoki tarmoq cheklovi).'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
          12. REST API Sinovchi
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Backend yo'nalishlarini (GET, POST, PUT, DELETE) to'g'ridan-to'g'ri brauzerda sinab ko'ring va JSON javoblarni tekshiring.
        </p>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.url}
            onClick={() => {
              setMethod(p.method);
              setUrl(p.url);
              if (p.body) setBodyText(p.body);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-blue-500/60 text-xs text-slate-700 dark:text-slate-300 transition-colors"
          >
            <Play className="w-3 h-3 text-blue-500" />
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {/* Request Form */}
      <form
        onSubmit={handleSend}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as HttpMethod)}
            className="px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono font-semibold text-blue-600 dark:text-blue-400"
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
          <input
            type="text"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="/api/security/public-check"
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-medium whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            {loading ? 'Yuborilmoqda...' : 'Yuborish'}
          </button>
        </div>

        {(method === 'POST' || method === 'PUT') && (
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-500">JSON Request Body</span>
            <textarea
              rows={5}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
        )}

        {errorText && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400">
            {errorText}
          </div>
        )}
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Response Viewer */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-display font-semibold text-slate-900 dark:text-slate-50">
              Server javobi (JSON)
            </span>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              {statusCode !== null && (
                <span
                  className={
                    statusCode >= 200 && statusCode < 300
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : statusCode >= 400
                        ? 'text-red-500 font-semibold'
                        : 'text-amber-500 font-semibold'
                  }
                >
                  HTTP {statusCode}
                </span>
              )}
              {durationMs !== null && (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  {durationMs} ms
                </span>
              )}
            </div>
          </div>
          <pre className="p-4 bg-slate-950 text-xs font-mono text-slate-200 overflow-x-auto max-h-[420px] overflow-y-auto leading-relaxed">
            {responseText || '// "Yuborish" tugmasini bosing — javob shu yerda ko\'rinadi.'}
          </pre>
        </div>

        {/* History */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
              Oxirgi so'rovlar
            </span>
            {history.length > 0 && (
              <button
                onClick={() => saveHistory([])}
                className="text-slate-400 hover:text-red-500"
                title="Tarixni tozalash"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              <span>Hali so'rov yuborilmagan.</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
              {history.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    setMethod(h.method);
                    setUrl(h.url);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">{h.method}</span>
                    <span className={h.status < 300 ? 'text-emerald-500' : 'text-red-500'}>
                      {h.status} · {h.durationMs}ms
                    </span>
                  </div>
                  <div className="truncate font-mono text-slate-700 dark:text-slate-300">{h.url}</div>
                  <div className="text-[11px] text-slate-500">{h.at}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
