import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Lock,
  Play,
  Search,
  Server,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { APP_IMAGES, CODE_LIBRARY, TRACK_LESSONS } from '../data/curriculum';
import { CustomLessonItem, LessonRecord, SiteSettings, TrackId, UserProfile } from '../types';

interface VideoAcademyProps {
  mode: 'academy' | 'cyber' | 'fullstack';
  user: UserProfile | null;
  settings: SiteSettings;
  customLessons: CustomLessonItem[];
  onUnlockBundle: (track: TrackId, batchIndex: number) => Promise<void>;
  onToggleComplete: (lessonId: string) => Promise<void>;
  onOpenAuth: () => void;
  onLogHistory: (type: 'lesson', title: string, detail: string) => void;
  onOpenCodeInIde: (name: string, content: string, language: string) => void;
}

export function VideoAcademy({
  mode,
  user,
  settings,
  customLessons,
  onUnlockBundle,
  onToggleComplete,
  onOpenAuth,
  onLogHistory,
  onOpenCodeInIde,
}: VideoAcademyProps) {
  const [academyTrack, setAcademyTrack] = useState<'wcode_kali' | 'trading'>('wcode_kali');
  const activeTrack: TrackId =
    mode === 'cyber' ? 'cyber' : mode === 'fullstack' ? 'fullstack' : academyTrack;

  const [selectedBatch, setSelectedBatch] = useState<number>(0);
  const [search, setSearch] = useState('');
  const [activeLessonId, setActiveLessonId] = useState<string>('');
  const [unlockModal, setUnlockModal] = useState<{ track: TrackId; batchIndex: number } | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  // Deploy config generator state (for Full-Stack mode)
  const [appSlug, setAppSlug] = useState('my-wcode-app');
  const [deployTab, setDeployTab] = useState<'netlify' | 'render'>('netlify');
  const [copiedDeploy, setCopiedDeploy] = useState(false);

  const isAdminFree = Boolean(user?.role === 'admin' && user?.fcIdVerified);

  const lessons = useMemo(() => {
    const base = TRACK_LESSONS[activeTrack];
    const extras: LessonRecord[] = customLessons
      .filter((c) => c.track === activeTrack)
      .map((c, i) => ({
        id: c.id,
        track: activeTrack,
        number: base.length + i + 1,
        batchIndex: 0,
        title: `Admin: ${c.title}`,
        moduleName: 'Admin qo\'shgan darslar',
        duration: c.duration,
        youtubeId: c.youtubeId,
        description: c.description || 'Administrator tomonidan qo\'shilgan video dars.',
        level: "O'rta",
        isFree: c.isFree,
      }));
    return [...extras, ...base];
  }, [activeTrack, customLessons]);

  const batches = useMemo(() => {
    const count = Math.ceil(TRACK_LESSONS[activeTrack].length / 10);
    return Array.from({ length: count }).map((_, idx) => {
      const start = idx * 10 + 1;
      const end = Math.min(TRACK_LESSONS[activeTrack].length, (idx + 1) * 10);
      const sample = TRACK_LESSONS[activeTrack][idx * 10];
      return { idx, start, end, name: sample?.moduleName || `Modul ${idx + 1}` };
    });
  }, [activeTrack]);

  const isLessonUnlocked = (lesson: LessonRecord): boolean => {
    if (lesson.isFree) return true;
    if (isAdminFree) return true;
    if (!user) return false;
    return user.unlockedBundles.includes(`${lesson.track}:${lesson.batchIndex}`);
  };

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons.filter((l) => {
      if (q) {
        return (
          l.title.toLowerCase().includes(q) ||
          l.moduleName.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q)
        );
      }
      if (l.id.startsWith('custom-')) return selectedBatch === 0;
      return l.batchIndex === selectedBatch;
    });
  }, [lessons, search, selectedBatch]);

  const currentLesson =
    lessons.find((l) => l.id === activeLessonId) || filteredLessons[0] || lessons[0];

  const unlockedCurrent = currentLesson ? isLessonUnlocked(currentLesson) : false;

  const headingMeta =
    mode === 'cyber'
      ? {
          title: '04. Kiberxavfsizlik Akademiyasi',
          subtitle:
            '110 ta bosqichma-bosqich video dars, himoya kodlari va amaliy audit usullari. Birinchi 10 ta dars bepul.',
          banner: APP_IMAGES.cyberShield,
        }
      : mode === 'fullstack'
        ? {
            title: '05. Full-Stack W.Code & Deploy',
            subtitle:
              'Frontendni Netlify ga, o\'z backend serveringizni Render ga joylash bo\'yicha 110 ta video dars va konfiguratsiya generatori.',
            banner: APP_IMAGES.heroWorkspace,
          }
        : {
            title: '02. Video Darslar & Treding Akademiya',
            subtitle:
              'W.Code, Terminal, Kali Linux va Treding (Forex, Kripto, SMC) bo\'yicha 100+ YouTube video darslar. Har 10 ta pullik dars 70 000 so\'m.',
            banner: academyTrack === 'trading' ? APP_IMAGES.tradingCharts : APP_IMAGES.heroWorkspace,
          };

  const deploySnippet =
    deployTab === 'netlify'
      ? `[build]\n  command = "npm run build"\n  publish = "dist"\n\n[[redirects]]\n  from = "/*"\n  to = "/index.html"\n  status = 200`
      : `services:\n  - type: web\n    name: ${appSlug || 'my-wcode-app'}\n    env: node\n    buildCommand: npm install && npm run build\n    startCommand: npm start\n    envVars:\n      - key: NODE_ENV\n        value: production\n      - key: PORT\n        value: 3000`;

  const handleConfirmUnlock = async () => {
    if (!unlockModal) return;
    setUnlocking(true);
    try {
      await onUnlockBundle(unlockModal.track, unlockModal.batchIndex);
      setUnlockModal(null);
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src={headingMeta.banner}
          alt={headingMeta.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              {headingMeta.title}
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">{headingMeta.subtitle}</p>
          </div>
          {isAdminFree && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-xs font-medium text-emerald-200 whitespace-nowrap shrink-0">
              <ShieldCheck className="w-4 h-4" />
              Admin FC ID faol · Barcha darslar bepul
            </div>
          )}
        </div>
      </div>

      {/* Track switcher only for Section 2 */}
      {mode === 'academy' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => {
                setAcademyTrack('wcode_kali');
                setSelectedBatch(0);
                setActiveLessonId('');
              }}
              className={`px-4 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                academyTrack === 'wcode_kali'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              W.Code, Terminal & Kali (110 dars)
            </button>
            <button
              onClick={() => {
                setAcademyTrack('trading');
                setSelectedBatch(0);
                setActiveLessonId('');
              }}
              className={`px-4 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                academyTrack === 'trading'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Treding Akademiya (110 dars)
            </button>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Har 10 talik pullik modul: {settings.bundlePriceUzs.toLocaleString('uz-UZ')} so'm
          </div>
        </div>
      )}

      {/* Video Player + Curriculum Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Player */}
        <div className="xl:col-span-8 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
            <div className="aspect-16/9 w-full bg-slate-950 relative flex items-center justify-center">
              {currentLesson && unlockedCurrent ? (
                <iframe
                  title={currentLesson.title}
                  src={`https://www.youtube.com/embed/${currentLesson.youtubeId}?rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="p-8 text-center max-w-md space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    Bu modul pullik ({settings.bundlePriceUzs.toLocaleString('uz-UZ')} so'm)
                  </h3>
                  <p className="text-sm text-slate-400">
                    {currentLesson
                      ? `${currentLesson.batchIndex * 10 + 1}–${(currentLesson.batchIndex + 1) * 10} darslar to'plamini ochib, barcha 10 ta video darsni ko'ring.`
                      : ''}
                  </p>
                  <button
                    onClick={() => {
                      if (!user) {
                        onOpenAuth();
                        return;
                      }
                      if (currentLesson) {
                        setUnlockModal({
                          track: currentLesson.track,
                          batchIndex: currentLesson.batchIndex,
                        });
                      }
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                  >
                    <Unlock className="w-4 h-4" />
                    {user
                      ? `10 ta darsni ochish (${settings.bundlePriceUzs.toLocaleString('uz-UZ')} so'm)`
                      : 'Kirish va modulni ochish'}
                  </button>
                </div>
              )}
            </div>

            {currentLesson && (
              <div className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                    {currentLesson.moduleName} · {currentLesson.duration} · {currentLesson.level} ·{' '}
                    {currentLesson.isFree
                      ? 'Bepul'
                      : isAdminFree
                        ? 'Admin bepul'
                        : 'Pullik modul'}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                    {currentLesson.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    {currentLesson.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {unlockedCurrent && (
                    <a
                      href={`https://www.youtube.com/watch?v=${currentLesson.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      YouTube
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    onClick={() => {
                      if (!user) {
                        onOpenAuth();
                        return;
                      }
                      onToggleComplete(currentLesson.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      user?.completedLessons.includes(currentLesson.id)
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {user?.completedLessons.includes(currentLesson.id) ? 'Tugatildi' : 'Tugatilgan deb belgilash'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Extra Domain Panel for Cyber */}
          {mode === 'cyber' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">
                Asosiy himoya va audit kodlari
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CODE_LIBRARY.filter((c) => c.category === 'Kiberxavfsizlik' || c.category === 'Kali Linux')
                  .slice(0, 4)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.title}
                      </div>
                      <pre className="mt-2 p-2.5 rounded-lg bg-[#0A0F1A] text-emerald-400 text-[11px] overflow-x-auto">
                        {item.code}
                      </pre>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Extra Domain Panel for Full-Stack Netlify / Render Config Generator */}
          {mode === 'fullstack' && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Server className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                    Netlify & Render Deploy Generatori
                  </h3>
                </div>
                <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
                  <button
                    onClick={() => setDeployTab('netlify')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                      deployTab === 'netlify'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    Netlify (Frontend)
                  </button>
                  <button
                    onClick={() => setDeployTab('render')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                      deployTab === 'render'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    Render (Backend)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {deployTab === 'netlify' ? (
                    <>
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        Frontend saytni Netlify ga joylash qadamlari:
                      </p>
                      <ol className="list-decimal list-inside space-y-1.5">
                        <li>Loyihani GitHub repozitoriyga yuklang (`git push`).</li>
                        <li>Netlify.com da "Add new site" -&gt; GitHub ni ulang.</li>
                        <li>Build command: `npm run build`, Publish dir: `dist`.</li>
                        <li>Loyiha ildiziga o'ngdagi `netlify.toml` faylini qo'shing.</li>
                      </ol>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        O'z backend serveringizni Render ga joylash:
                      </p>
                      <ol className="list-decimal list-inside space-y-1.5">
                        <li>Serveringiz `process.env.PORT` portida ishlashiga ishonch hosil qiling.</li>
                        <li>Loyiha nomini kiriting va `render.yaml` faylini oling.</li>
                        <li>Render.com -&gt; "New Web Service" -&gt; GitHub repo tanlang.</li>
                        <li>Env Variables bo'limiga kalitlaringizni kiriting va Deploy bosing.</li>
                      </ol>
                      <input
                        type="text"
                        value={appSlug}
                        onChange={(e) => setAppSlug(e.target.value)}
                        placeholder="Loyiha nomi (masalan: my-server)"
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </>
                  )}
                </div>

                <div>
                  <pre className="p-4 rounded-xl bg-[#0A0F1A] text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed">
                    {deploySnippet}
                  </pre>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(deploySnippet).catch(() => {});
                        setCopiedDeploy(true);
                        window.setTimeout(() => setCopiedDeploy(false), 1500);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      {copiedDeploy ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedDeploy ? 'Nusxalandi' : 'Nusxalash'}
                    </button>
                    <button
                      onClick={() =>
                        onOpenCodeInIde(
                          deployTab === 'netlify' ? 'netlify.toml' : 'render.yaml',
                          deploySnippet,
                          'text'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium"
                    >
                      W.Code da ochish
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Modules & Lesson List */}
        <div className="xl:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="110 ta dars ichidan qidirish..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {!search && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {batches.map((b) => {
                  const unlocked =
                    b.idx === 0 ||
                    isAdminFree ||
                    Boolean(user?.unlockedBundles.includes(`${activeTrack}:${b.idx}`));
                  return (
                    <button
                      key={b.idx}
                      onClick={() => setSelectedBatch(b.idx)}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                        selectedBatch === b.idx
                          ? 'bg-blue-600 text-white'
                          : unlocked
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            : 'bg-slate-100/60 dark:bg-slate-900 text-slate-500 dark:text-slate-500'
                      }`}
                    >
                      {b.start}–{b.end}
                      {b.idx === 0 ? ' (bepul)' : unlocked ? '' : ' · pullik'}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
            {filteredLessons.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Mos dars topilmadi.
              </div>
            ) : (
              filteredLessons.map((lesson) => {
                const unlocked = isLessonUnlocked(lesson);
                const active = currentLesson?.id === lesson.id;
                const done = Boolean(user?.completedLessons.includes(lesson.id));
                return (
                  <button
                    key={lesson.id}
                    onClick={() => {
                      setActiveLessonId(lesson.id);
                      if (unlocked) {
                        onLogHistory('lesson', lesson.title, `${lesson.moduleName} (${lesson.duration})`);
                      }
                    }}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
                      active
                        ? 'bg-blue-600/10 dark:bg-blue-500/10'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : unlocked ? (
                        <Play className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Lock className="w-4 h-4 text-amber-500" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug">
                        {lesson.title}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {lesson.duration} · {lesson.isFree ? 'Bepul' : unlocked ? 'Ochilgan' : `${settings.bundlePriceUzs.toLocaleString('uz-UZ')} so'm / 10 ta`}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Unlock Bundle Modal */}
      {unlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              10 talik modulni ochish
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Darslar: <strong className="tabular-nums">{unlockModal.batchIndex * 10 + 1}–{(unlockModal.batchIndex + 1) * 10}</strong>.
              <br />
              Narx:{' '}
              <strong className="tabular-nums">
                {isAdminFree ? 'Bepul (Admin FC ID)' : `${settings.bundlePriceUzs.toLocaleString('uz-UZ')} so'm`}
              </strong>
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setUnlockModal(null)}
                className="flex-1 py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Bekor qilish
              </button>
              <button
                disabled={unlocking}
                onClick={handleConfirmUnlock}
                className="flex-1 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
              >
                {unlocking ? 'Ochilmoqda...' : 'Tasdiqlash va ochish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
