import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { SubmittedSiteItem, UserProfile } from '../types';

type SeoTab = 'inspect' | 'generator' | 'catalog';

interface InspectResult {
  url: string;
  status: number;
  responseMs: number;
  score: number;
  title: string;
  description: string;
  checks: {
    isHttps: boolean;
    hasTitle: boolean;
    hasDescription: boolean;
    hasViewport: boolean;
    hasOgTitle: boolean;
    hasOgDesc: boolean;
    hasTwitterCard: boolean;
    hasCanonical: boolean;
    hasJsonLd: boolean;
    hasGoogleVerification: boolean;
    hasRobotsTxt: boolean;
    hasSitemapXml: boolean;
    isNoIndex: boolean;
  };
  tips: string[];
}

interface GoogleSeoHubProps {
  user: UserProfile | null;
  token: string | null;
  onOpenAuth: () => void;
}

export function GoogleSeoHub({ user, token, onOpenAuth }: GoogleSeoHubProps) {
  const [tab, setTab] = useState<SeoTab>('inspect');

  // Scanner state
  const [scanUrl, setScanUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [scanResult, setScanResult] = useState<InspectResult | null>(null);

  // Generator state
  const [siteName, setSiteName] = useState('Mening Saytim – Xizmatlar va Portfel');
  const [siteUrl, setSiteUrl] = useState('https://meningsaytim.uz');
  const [siteDesc, setSiteDesc] = useState(
    'Zamonaviy veb xizmatlar, tezkor buyurtma va professional yechimlar. Batafsil ma\'lumot uchun saytimizga tashrif buyuring.'
  );
  const [gscCode, setGscCode] = useState('');
  const [schemaType, setSchemaType] = useState<'WebApplication' | 'Organization' | 'LocalBusiness' | 'WebSite'>('WebSite');
  const [pathsText, setPathsText] = useState('/\n/xizmatlar\n/haqida\n/aloqa');
  const [copiedKey, setCopiedKey] = useState('');

  // Catalog state
  const [sites, setSites] = useState<SubmittedSiteItem[]>([]);
  const [catTitle, setCatTitle] = useState('');
  const [catUrl, setCatUrl] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catCategory, setCatCategory] = useState('Veb-sayt');
  const [catMsg, setCatMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadSites = async () => {
    try {
      const res = await fetch('/api/seo/sites');
      if (res.ok) {
        const data = await res.json();
        setSites(data.sites || []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSites();
  }, []);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setScanning(true);
    setScanError('');
    setScanResult(null);
    try {
      const res = await fetch('/api/seo/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: scanUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScanError(data.error || 'Tekshiruvda xatolik yuz berdi.');
      } else {
        setScanResult(data);
        setCatTitle(data.title?.slice(0, 80) || '');
        setCatUrl(data.url || '');
        setCatDesc(data.description?.slice(0, 220) || '');
      }
    } catch {
      setScanError('Server bilan bog\'lanishda xatolik.');
    } finally {
      setScanning(false);
    }
  };

  const cleanOrigin = useMemo(() => {
    const raw = siteUrl.trim() || 'https://example.com';
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      return new URL(withProto).origin;
    } catch {
      return 'https://example.com';
    }
  }, [siteUrl]);

  const safeHtmlAttr = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const metaSnippet = useMemo(() => {
    const verifyLine = gscCode.trim()
      ? `\n<meta name="google-site-verification" content="${safeHtmlAttr(gscCode.trim())}" />`
      : '';
    const jsonLd = JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': schemaType,
        name: siteName.trim() || 'Veb-sayt',
        url: `${cleanOrigin}/`,
        description: siteDesc.trim(),
      },
      null,
      2
    );
    return `<title>${safeHtmlAttr(siteName.trim())}</title>
<meta name="description" content="${safeHtmlAttr(siteDesc.trim())}" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="${cleanOrigin}/" />${verifyLine}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="${safeHtmlAttr(siteName.trim())}" />
<meta property="og:title" content="${safeHtmlAttr(siteName.trim())}" />
<meta property="og:description" content="${safeHtmlAttr(siteDesc.trim())}" />
<meta property="og:url" content="${cleanOrigin}/" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${safeHtmlAttr(siteName.trim())}" />
<meta name="twitter:description" content="${safeHtmlAttr(siteDesc.trim())}" />
<script type="application/ld+json">
${jsonLd}
</script>`;
  }, [siteName, siteDesc, gscCode, schemaType, cleanOrigin]);

  const sitemapXml = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const lines = pathsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((p) => (p.startsWith('/') ? p : `/${p}`));
    const unique = Array.from(new Set(lines.length > 0 ? lines : ['/']));
    const body = unique
      .map(
        (p, idx) =>
          `  <url>\n    <loc>${safeHtmlAttr(cleanOrigin + p)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${idx === 0 ? '1.0' : '0.8'}</priority>\n  </url>`
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
  }, [pathsText, cleanOrigin]);

  const robotsTxt = useMemo(
    () => `User-agent: *\nAllow: /\n\nSitemap: ${cleanOrigin}/sitemap.xml\n`,
    [cleanOrigin]
  );

  const copyText = (key: string, value: string) => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(''), 1600);
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      onOpenAuth();
      return;
    }
    setSubmitting(true);
    setCatMsg('');
    try {
      const res = await fetch('/api/seo/sites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: catTitle,
          url: catUrl,
          description: catDesc,
          category: catCategory,
          seoScore: scanResult?.url === catUrl ? scanResult.score : 80,
          sitemapReady: Boolean(scanResult?.checks.hasSitemapXml),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCatMsg(data.error || 'Qo\'shishda xatolik.');
      } else {
        setCatMsg('Sayt muvaffaqiyatli katalogga va /sitemap.xml ro\'yxatiga qo\'shildi!');
        setCatTitle('');
        setCatUrl('');
        setCatDesc('');
        loadSites();
      }
    } catch {
      setCatMsg('Server xatosi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSite = async (id: string) => {
    if (!token) return;
    await fetch(`/api/seo/sites/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadSites();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
            13. Google & SEO Markazi
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Har qanday veb-saytni Google qidiruviga chiqarish uchun tekshiring, SEO teglar, `sitemap.xml` va `robots.txt` yarating.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 text-blue-500" />
            sitemap.xml
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            robots.txt
          </a>
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium whitespace-nowrap"
          >
            Google Search Console
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'inspect', label: 'Saytni tekshirish' },
          { id: 'generator', label: 'Meta, Sitemap & Robots yaratish' },
          { id: 'catalog', label: `Katalog & Google qadamlar (${sites.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as SeoTab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: LIVE SEO SCANNER */}
      {tab === 'inspect' && (
        <div className="space-y-6">
          <form
            onSubmit={handleScan}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4"
          >
            <label className="block text-sm font-medium text-slate-900 dark:text-slate-100">
              Google uchun tekshiriladigan sayt manzili (URL)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={scanUrl}
                onChange={(e) => setScanUrl(e.target.value)}
                placeholder="Masalan: https://sizningsaytingiz.uz"
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={scanning}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                {scanning ? 'Tekshirilmoqda...' : 'SEO Tekshirish'}
              </button>
            </div>
            {scanError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400">
                {scanError}
              </div>
            )}
          </form>

          {scanResult && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500">Google tayyorlik balli</div>
                  <div
                    className={`mt-1 font-display text-3xl font-semibold tabular-nums ${
                      scanResult.score >= 75
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : scanResult.score >= 45
                          ? 'text-amber-500'
                          : 'text-red-500'
                    }`}
                  >
                    {scanResult.score}/100
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500">HTTP Status</div>
                  <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                    {scanResult.status}
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500">Javob tezligi</div>
                  <div className="mt-1 font-display text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    {scanResult.responseMs} ms
                  </div>
                </div>
                <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500">Indekslash holati</div>
                  <div
                    className={`mt-1 font-display text-lg font-semibold ${
                      scanResult.checks.isNoIndex ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {scanResult.checks.isNoIndex ? 'Bloklangan' : 'Ruxsat etilgan'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                    Texnik tekshiruv natijalari
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {[
                      { label: 'HTTPS (SSL sertifikat)', ok: scanResult.checks.isHttps },
                      { label: '<title> sarlavhasi', ok: scanResult.checks.hasTitle },
                      { label: 'Meta description', ok: scanResult.checks.hasDescription },
                      { label: 'Mobil viewport', ok: scanResult.checks.hasViewport },
                      { label: 'OpenGraph (og:title)', ok: scanResult.checks.hasOgTitle },
                      { label: 'Twitter card', ok: scanResult.checks.hasTwitterCard },
                      { label: 'Canonical havola', ok: scanResult.checks.hasCanonical },
                      { label: 'Schema.org JSON-LD', ok: scanResult.checks.hasJsonLd },
                      { label: 'robots.txt fayli', ok: scanResult.checks.hasRobotsTxt },
                      { label: 'sitemap.xml fayli', ok: scanResult.checks.hasSitemapXml },
                      { label: 'Google tasdiqlash kodi', ok: scanResult.checks.hasGoogleVerification },
                      { label: 'noindex yo\'q', ok: !scanResult.checks.isNoIndex },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900"
                      >
                        {row.ok ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                        )}
                        <span className="text-slate-800 dark:text-slate-200">{row.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                    Tavsiyalar
                  </h2>
                  {scanResult.tips.length === 0 ? (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400">
                      Ajoyib! Saytingiz Google indeksatsiyasi uchun barcha asosiy talablarga javob beradi.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {scanResult.tips.map((tip) => (
                        <li key={tip} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900">
                          {tip}
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    onClick={() => setTab('catalog')}
                    className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                  >
                    Ushbu saytni katalog va sitemapga qo'shish
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GENERATOR */}
      {tab === 'generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 text-xs">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              Sayt ma'lumotlari
            </h2>
            <label className="block space-y-1">
              <span className="text-slate-500">Sayt sarlavhasi (30–60 belgi)</span>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-slate-500">Sayt domeni (URL)</span>
              <input
                type="text"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                placeholder="https://meningsaytim.uz"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-slate-500">Tavsif (120–160 belgi) · {siteDesc.length} belgi</span>
              <textarea
                rows={3}
                value={siteDesc}
                onChange={(e) => setSiteDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-slate-500">Schema turi</span>
                <select
                  value={schemaType}
                  onChange={(e) => setSchemaType(e.target.value as typeof schemaType)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="WebSite">WebSite</option>
                  <option value="WebApplication">WebApplication</option>
                  <option value="Organization">Organization</option>
                  <option value="LocalBusiness">LocalBusiness</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-slate-500">GSC tasdiqlash kodi (ixtiyoriy)</span>
                <input
                  type="text"
                  value={gscCode}
                  onChange={(e) => setGscCode(e.target.value)}
                  placeholder="google-site-verification"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-slate-500">Sitemap sahifalari (har qatorda 1 ta)</span>
              <textarea
                rows={4}
                value={pathsText}
                onChange={(e) => setPathsText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {/* Live Google Search Snippet Preview */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-1.5">
              <div className="text-[11px] font-medium text-slate-500 mb-2">
                Google qidiruv natijasida ko'rinishi
              </div>
              <div className="text-xs text-slate-500 truncate">{cleanOrigin}</div>
              <div className="text-lg font-medium text-blue-600 dark:text-blue-400 leading-snug">
                {siteName || 'Sayt sarlavhasi'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                {siteDesc}
              </p>
            </div>

            {/* HTML Head Output */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  index.html &lt;head&gt; kodi
                </span>
                <button
                  onClick={() => copyText('meta', metaSnippet)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {copiedKey === 'meta' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'meta' ? 'Nusxalandi' : 'Nusxalash'}
                </button>
              </div>
              <pre className="p-4 bg-slate-950 text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-64 overflow-y-auto">
                {metaSnippet}
              </pre>
            </div>

            {/* Sitemap & Robots downloads */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold">sitemap.xml</span>
                  <button
                    onClick={() => downloadFile('sitemap.xml', sitemapXml, 'application/xml')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Yuklash
                  </button>
                </div>
                <pre className="p-2.5 rounded-lg bg-slate-950 text-[10px] font-mono text-slate-300 overflow-x-auto max-h-32">
                  {sitemapXml}
                </pre>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold">robots.txt</span>
                  <button
                    onClick={() => downloadFile('robots.txt', robotsTxt, 'text/plain')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Yuklash
                  </button>
                </div>
                <pre className="p-2.5 rounded-lg bg-slate-950 text-[10px] font-mono text-slate-300 overflow-x-auto max-h-32">
                  {robotsTxt}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CATALOG & GOOGLE LAUNCH STEPS */}
      {tab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleSubmitSite}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 text-xs"
            >
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Saytni katalog & sitemapga qo'shish
              </h2>
              <p className="text-slate-500 leading-relaxed">
                Qo'shilgan har bir sayt ushbu platformaning ochiq <span className="font-mono">/sitemap.xml</span> ro'yxatida ham ko'rinadi.
              </p>
              <label className="block space-y-1">
                <span className="text-slate-500">Sayt nomi</span>
                <input
                  type="text"
                  required
                  value={catTitle}
                  onChange={(e) => setCatTitle(e.target.value)}
                  placeholder="Masalan: Mening Portfolio Saytim"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-slate-500">To'liq URL</span>
                <input
                  type="text"
                  required
                  value={catUrl}
                  onChange={(e) => setCatUrl(e.target.value)}
                  placeholder="https://example.uz"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-slate-500">Kategoriya</span>
                <select
                  value={catCategory}
                  onChange={(e) => setCatCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="Veb-sayt">Veb-sayt</option>
                  <option value="Portfolio">Portfolio</option>
                  <option value="Do'kon">Internet do'kon</option>
                  <option value="Start-up">Start-up / SaaS</option>
                  <option value="Blog">Blog / Yangiliklar</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-slate-500">Qisqa tavsif</span>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Sayt nima haqida?"
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium"
              >
                <Plus className="w-4 h-4" />
                {user ? (submitting ? 'Qo\'shilmoqda...' : 'Katalogga qo\'shish') : 'Kirish va qo\'shish'}
              </button>
              {catMsg && <div className="text-emerald-600 dark:text-emerald-400">{catMsg}</div>}
            </form>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-3 text-xs">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
                Google Search Console da chiqarish (5 qadam)
              </h3>
              <ol className="space-y-2 text-slate-600 dark:text-slate-300 list-decimal pl-4 leading-relaxed">
                <li>Saytni Netlify, Render yoki o'z domeningizga HTTPS bilan joylang.</li>
                <li>"Meta, Sitemap & Robots" bo'limidan tayyor kod va fayllarni saytga qo'shing.</li>
                <li>Google Search Console ga kirib sayt manzilini (URL prefix) tasdiqlang.</li>
                <li>"Sitemaps" bo'limiga <span className="font-mono">sitemap.xml</span> manzilini yuboring.</li>
                <li>"URL Inspection" orqali <strong>Request Indexing</strong> tugmasini bosing.</li>
              </ol>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Ro'yxatdan o'tgan saytlar ({sites.length})
              </h2>
            </div>
            {sites.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                Hali birorta sayt qo'shilmagan. Chapdagi forma orqali birinchi saytingizni qo'shing.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {sites.map((s) => {
                  const canDelete = user && (user.id === s.userId || user.role === 'admin');
                  return (
                    <div key={s.id} className="p-5 flex items-start justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-sm text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                          >
                            {s.title}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <span className="text-xs text-slate-500">· {s.category}</span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 truncate">{s.url}</div>
                        {s.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-400">{s.description}</p>
                        )}
                        <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                          SEO: {s.seoScore}/100 · {s.ownerName}
                        </div>
                      </div>
                      {canDelete && (
                        <button
                          onClick={() => handleDeleteSite(s.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 shrink-0"
                          title="O'chirish"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
