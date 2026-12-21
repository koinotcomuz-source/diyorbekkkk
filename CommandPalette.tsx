import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Code2, PlaySquare, Search, X } from 'lucide-react';
import { TRACK_LESSONS } from '../data/curriculum';
import { getMassiveCodeLibrary } from '../data/massiveCodeLibrary';
import { NavSectionId } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: NavSectionId) => void;
  onRunCode: (cmd: string) => void;
}

const QUICK_SECTIONS: { id: NavSectionId; label: string }[] = [
  { id: 'overview', label: 'Bosh sahifa' },
  { id: 'wcode', label: '01. W.Code IDE & Kali Linux Terminal' },
  { id: 'academy', label: '02. Video Darslar & Treding' },
  { id: 'studio', label: '03. AI Video Studio' },
  { id: 'cyber', label: '04. Kiberxavfsizlik' },
  { id: 'fullstack', label: '05. Full-Stack & Deploy (Netlify / Render)' },
  { id: 'library', label: '06. Kodlar Kutubxonasi (10 500+)' },
  { id: 'startup', label: '07. Start-Up Akademiya' },
  { id: 'toolbox', label: '08. Amaliy Dasturchi & Xavfsizlik Vositalari' },
  { id: 'quizzes', label: '09. Imtihon & Sertifikat Markazi' },
  { id: 'ctf', label: '10. CTF Amaliy Laboratoriya' },
  { id: 'simulator', label: '11. Treding Simulyatori & Jurnal' },
  { id: 'apitester', label: '12. REST API Sinovchi' },
  { id: 'seo', label: '13. Google & SEO Markazi' },
  { id: 'settings', label: '14. Sozlamalar, Baza & Istoriya' },
  { id: 'admin', label: '15. Admin Panel' },
  { id: 'profile', label: '16. Profil & Faol Sessiyalar' },
];

export function CommandPalette({ open, onClose, onNavigate, onRunCode }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const allLessons = useMemo(
    () => [
      ...TRACK_LESSONS.wcode_kali,
      ...TRACK_LESSONS.trading,
      ...TRACK_LESSONS.cyber,
      ...TRACK_LESSONS.fullstack,
    ],
    []
  );

  const allCodes = useMemo(() => (open ? getMassiveCodeLibrary() : []), [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        sections: QUICK_SECTIONS.slice(0, 8),
        lessons: [],
        codes: [],
      };
    }
    return {
      sections: QUICK_SECTIONS.filter((s) => s.label.toLowerCase().includes(q)).slice(0, 5),
      lessons: allLessons.filter((l) => l.title.toLowerCase().includes(q)).slice(0, 5),
      codes: allCodes
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.code.toLowerCase().includes(q)
        )
        .slice(0, 6),
    };
  }, [query, allLessons, allCodes]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bo'lim, 440+ dars yoki 10 500+ kod qidirish..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Yopish"
            className="p-1 rounded text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {results.sections.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-medium text-slate-500">Bo'limlar</div>
              {results.sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    onNavigate(s.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>{s.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          )}

          {results.lessons.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-medium text-slate-500">Video darslar</div>
              {results.lessons.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    onNavigate(
                      l.track === 'cyber'
                        ? 'cyber'
                        : l.track === 'fullstack'
                          ? 'fullstack'
                          : 'academy'
                    );
                    onClose();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <PlaySquare className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span className="truncate flex-1">{l.title}</span>
                  <span className="text-[11px] text-slate-500">{l.duration}</span>
                </button>
              ))}
            </div>
          )}

          {results.codes.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-medium text-slate-500">Kodlar & Buyruqlar</div>
              {results.codes.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onRunCode(c.code.split('\n')[0]);
                    onClose();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Code2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{c.title}</div>
                    <div className="truncate font-mono text-[11px] text-slate-500">{c.code}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {query &&
            results.sections.length === 0 &&
            results.lessons.length === 0 &&
            results.codes.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-500">
                Hech qanday natija topilmadi.
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
