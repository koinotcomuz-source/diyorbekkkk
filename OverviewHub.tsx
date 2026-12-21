import { ArrowRight, Award, CandlestickChart, Code2, Download, Flag, Globe, Shield, TerminalSquare, Wrench } from 'lucide-react';
import { APP_IMAGES, TRACK_LESSONS } from '../data/curriculum';
import { getMassiveCodeLibrary } from '../data/massiveCodeLibrary';
import { AdminFileItem, AnnouncementItem, NavSectionId, SiteSettings, UserProfile } from '../types';

interface OverviewHubProps {
  settings: SiteSettings;
  user: UserProfile | null;
  announcements: AnnouncementItem[];
  files: AdminFileItem[];
  onNavigate: (id: NavSectionId) => void;
  onOpenAuth: () => void;
}

export function OverviewHub({
  settings,
  user,
  announcements,
  files,
  onNavigate,
  onOpenAuth,
}: OverviewHubProps) {
  const totalLessons =
    TRACK_LESSONS.wcode_kali.length +
    TRACK_LESSONS.trading.length +
    TRACK_LESSONS.cyber.length +
    TRACK_LESSONS.fullstack.length;
  const totalCodes = getMassiveCodeLibrary().length;

  const featuredTracks: {
    id: NavSectionId;
    chapter: string;
    title: string;
    meta: string;
    desc: string;
    image: string;
  }[] = [
    {
      id: 'academy',
      chapter: '02. Video Akademiya',
      title: 'Treding va Kali Linux kursi',
      meta: `${TRACK_LESSONS.trading.length + TRACK_LESSONS.wcode_kali.length} dars · 10 tasi bepul`,
      desc: 'W.Code, terminal, Kali Linux va moliyaviy bozorlar (Forex, Kripto, SMC) bo\'yicha YouTube video darslari.',
      image: APP_IMAGES.tradingCharts,
    },
    {
      id: 'cyber',
      chapter: '04. Himoya va Audit',
      title: 'Kiberxavfsizlik akademiyasi',
      meta: `${TRACK_LESSONS.cyber.length} dars · Amaliy kodlar`,
      desc: 'Tarmoq xavfsizligi, OWASP Top 10, Linux hardening, kriptografiya va SOC monitoring to\'liq dasturi.',
      image: APP_IMAGES.cyberShield,
    },
    {
      id: 'studio',
      chapter: '03. Kreativ Studio',
      title: 'AI Video va Web Studio',
      meta: 'Slaytli · Gapiradigan · Rasm animatsiya',
      desc: 'Veb sayt yaratishni o\'rganing, gapiradigan va slaytli videolar yasang, rasmlarni jonlantirib yuklab oling.',
      image: APP_IMAGES.aiVideoStudio,
    },
    {
      id: 'startup',
      chapter: '07. Biznes va G\'oya',
      title: 'Start-Up Akademiyasi',
      meta: `Telegram: ${settings.telegramContact}`,
      desc: 'G\'oyadan MVP gacha, monetizatsiya va investor pitch darslari. G\'oyangizni to\'g\'ridan-to\'g\'ri yuboring.',
      image: APP_IMAGES.startupLaunch,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between p-7 sm:p-9 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3 tabular-nums">
              {settings.siteName} · {totalLessons}+ video dars · {totalCodes.toLocaleString('uz-UZ')} tayyor kod
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-50 max-w-2xl">
              Dasturlash, kiberxavfsizlik va treding uchun yagona muhit
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-400 max-w-xl">
              {settings.heroNotice}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('wcode')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Code2 className="w-4 h-4" />
              W.Code ni ochish
            </button>
            <button
              onClick={() => (user ? onNavigate('academy') : onOpenAuth())}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap"
            >
              {user ? 'Darslarni ko\'rish' : 'Profilga kirish'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[260px] bg-slate-900">
          <img
            src={APP_IMAGES.heroWorkspace}
            alt="W.Code dasturlash muhiti va terminal ish stoli"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <div className="text-xs text-slate-300 mb-1">01. Interaktiv Muhit</div>
            <div className="font-display text-lg font-semibold">
              W.Code IDE & Kali Linux Terminal
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Jami video darslar</div>
          <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {totalLessons}+
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Bepul boshlang'ich</div>
          <div className="mt-1 font-display text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            40 dars
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">10 talik modul narxi</div>
          <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {user?.role === 'admin' && user.fcIdVerified
              ? 'Bepul'
              : `${settings.bundlePriceUzs.toLocaleString('uz-UZ')} so'm`}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Holat</div>
          <div className="mt-1 flex items-center gap-1.5 font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {user?.role === 'admin' && user.fcIdVerified ? 'Admin FC ID' : user ? 'Profil faol' : 'Mehmon'}
          </div>
        </div>
      </section>

      {/* Featured Sections Grid */}
      <section>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50">
              Asosiy yo'nalishlar
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Har bir bo'limda amaliy kod, video darslar va nazorat vositalari mavjud.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredTracks.map((track) => (
            <button
              key={track.id}
              onClick={() => onNavigate(track.id)}
              className="group text-left rounded-2xl overflow-hidden bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 transition-colors flex flex-col"
            >
              <div className="aspect-16/9 w-full overflow-hidden bg-slate-900 relative">
                <img
                  src={track.image}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  {track.chapter} · {track.meta}
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {track.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                  {track.desc}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400">
                  Bo'limga o'tish
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* New Interactive Modules */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => onNavigate('toolbox')}
          className="group text-left p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 transition-colors flex items-start gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">08. Yangi bo'lim</div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
              Amaliy Vositalar Laboratoriyasi
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Parol generator va entropiya auditi, SHA-256/512, Base64/JWT dekoder, treding risk kalkulyatori va Regex sinovchi.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 mt-1 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          onClick={() => onNavigate('quizzes')}
          className="group text-left p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 transition-colors flex items-start gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">09. Yangi bo'lim</div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
              Imtihon & Sertifikat Markazi
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              4 ta yo'nalish bo'yicha bilimingizni sinang va 70%+ natija bilan shaxsiy PNG sertifikatni yuklab oling.
            </p>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 mt-1 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>
      </section>

      {/* Interactive Practice Labs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('ctf')}
          className="group text-left p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 transition-colors flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <Flag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-xs font-mono text-slate-400">10</span>
          </div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            CTF Laboratoriya
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Kriptografiya, log tahlili va kod auditi topshiriqlarini yechib XP to'plang.
          </p>
        </button>

        <button
          onClick={() => onNavigate('simulator')}
          className="group text-left p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 transition-colors flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <CandlestickChart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-xs font-mono text-slate-400">11</span>
          </div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Treding Simulyatori
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Virtual depozit, jonli sham grafik, SL/TP va savdo jurnali bilan mashq qiling.
          </p>
        </button>

        <button
          onClick={() => onNavigate('apitester')}
          className="group text-left p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-amber-500/60 transition-colors flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <TerminalSquare className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-mono text-slate-400">12</span>
          </div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            REST API Sinovchi
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            GET, POST, PUT, DELETE so'rovlarini yuborib JSON javob va tezlikni tekshiring.
          </p>
        </button>

        <button
          onClick={() => onNavigate('seo')}
          className="group text-left p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 transition-colors flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <Globe className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <span className="text-xs font-mono text-slate-400">13</span>
          </div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Google & SEO Markazi
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Saytlarni Google qidiruviga chiqarish: tekshiruv, meta, sitemap va katalog.
          </p>
        </button>
      </section>

      {/* Announcements & Admin Files */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              Platforma axborotlari
            </h2>
            <button
              onClick={() => onNavigate('admin')}
              className="text-xs font-medium text-slate-500 hover:text-blue-600 dark:hover:text-blue-400"
            >
              Admin boshqaruvi
            </button>
          </div>
          {announcements.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Hozircha yangiliklar yo'q.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {announcements.slice(0, 4).map((ann) => (
                <div key={ann.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                    {ann.priority === 'important'
                      ? 'Muhim'
                      : ann.priority === 'new'
                        ? 'Yangi'
                        : 'Ma\'lumot'}{' '}
                    · {new Date(ann.createdAt).toLocaleDateString('uz-UZ')}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {ann.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {ann.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">
            Yuklangan fayllar
          </h2>
          {files.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Admin panel orqali yuklangan darsliklar, kod arxivlari va qo'llanmalar shu yerda
              ko'rinadi.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {files.slice(0, 5).map((f) => (
                <div key={f.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {f.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {f.category} · {(f.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  <a
                    href={`/api/files/${f.id}/download`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 shrink-0"
                    title="Yuklab olish"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
