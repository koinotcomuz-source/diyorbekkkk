import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Search,
  Shuffle,
  Terminal,
} from 'lucide-react';
import { CODE_LIBRARY_CATEGORIES, getMassiveCodeLibrary } from '../data/massiveCodeLibrary';
import { CodeSnippetItem } from '../types';

interface CodeLibraryProps {
  onRunInTerminal: (cmd: string) => void;
  onOpenInIde: (name: string, content: string, language: string) => void;
}

const PAGE_SIZE = 24;

export function CodeLibrary({ onRunInTerminal, onOpenInIde }: CodeLibraryProps) {
  const allCodes = useMemo(() => getMassiveCodeLibrary(), []);
  const [category, setCategory] = useState<'Hammasi' | CodeSnippetItem['category']>('Hammasi');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Hammasi: allCodes.length };
    for (const item of allCodes) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [allCodes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCodes.filter((item) => {
      if (category !== 'Hammasi' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allCodes, category, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const handleCopy = (item: CodeSnippetItem) => {
    navigator.clipboard.writeText(item.code).catch(() => {});
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const handleRandomPage = () => {
    const rand = Math.floor(Math.random() * totalPages) + 1;
    setPage(rand);
  };

  const handleExport = () => {
    const sample = filtered.slice(0, 500).map((item) => ({
      category: item.category,
      title: item.title,
      code: item.code,
      explanation: item.explanation,
    }));
    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wcode-kodlar-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
            06. Kodlar Kutubxonasi ({allCodes.length.toLocaleString('uz-UZ')} ta)
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Terminal, Kali Linux, Kiberxavfsizlik, Docker, Tarmoq, Frontend, Backend, Python, SQL, Git va W.Code bo'yicha 10 000 dan ortiq izohlangan kod va buyruqlar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="10 500+ kod ichidan qidirish..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
          <button
            onClick={handleRandomPage}
            title="Tasodifiy sahifa"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Tasodifiy
          </button>
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CODE_LIBRARY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setPage(1);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors tabular-nums ${
              category === cat
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {cat} · {(categoryCounts[cat] || 0).toLocaleString('uz-UZ')}
          </button>
        ))}
      </div>

      {/* Summary & Pagination Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          Topildi: <strong className="text-slate-900 dark:text-slate-100">{filtered.length.toLocaleString('uz-UZ')}</strong> ta kod · Sahifa {safePage} / {totalPages.toLocaleString('uz-UZ')}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Oldingi
          </button>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={safePage}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (Number.isFinite(v) && v >= 1 && v <= totalPages) setPage(v);
            }}
            aria-label="Sahifa raqami"
            className="w-16 px-2 py-1.5 rounded-lg bg-white dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-center font-mono tabular-nums text-slate-900 dark:text-slate-100"
          />
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200"
          >
            Keyingi
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grid of snippets */}
      {pageItems.length === 0 ? (
        <div className="p-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-center text-sm text-slate-500">
          Qidiruv bo'yicha buyruq topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pageItems.map((item) => {
            const isTerm =
              item.category === 'Terminal' ||
              item.category === 'Kali Linux' ||
              item.category === 'Git' ||
              item.category === 'Kiberxavfsizlik' ||
              item.category === 'Docker & DevOps' ||
              item.category === 'Tarmoq & HTTP';
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      {item.category}
                    </div>
                    <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {item.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => handleCopy(item)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 shrink-0"
                    title="Nusxalash"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <pre className="mt-3 p-3 rounded-xl bg-[#0A0F1A] text-emerald-400 font-mono text-[11px] overflow-x-auto leading-relaxed">
                  {item.code}
                </pre>

                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                  {item.explanation}
                </p>

                <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                  {isTerm ? (
                    <button
                      onClick={() => onRunInTerminal(item.code.split('&&')[0].trim())}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      Terminalda sinash
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        onOpenInIde(
                          `${item.id}.${
                            item.category === 'Python'
                              ? 'py'
                              : item.category === 'SQL'
                                ? 'sql'
                                : item.category === 'JavaScript / TS' || item.category === 'Backend'
                                  ? 'ts'
                                  : 'txt'
                          }`,
                          item.code,
                          item.category === 'Python'
                            ? 'python'
                            : item.category === 'SQL'
                              ? 'sql'
                              : 'typescript'
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      W.Code da ochish
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            disabled={safePage <= 1}
            onClick={() => setPage(1)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs disabled:opacity-40"
          >
            Birinchi
          </button>
          <button
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs disabled:opacity-40"
          >
            Oldingi
          </button>
          <span className="px-3 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            {safePage} / {totalPages}
          </span>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs disabled:opacity-40"
          >
            Keyingi
          </button>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage(totalPages)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs disabled:opacity-40"
          >
            Oxirgi
          </button>
        </div>
      )}
    </div>
  );
}
