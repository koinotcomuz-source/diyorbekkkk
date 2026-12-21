import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Send } from 'lucide-react';
import { APP_IMAGES, STARTUP_LESSONS } from '../data/curriculum';
import { SiteSettings, StartupIdea, UserProfile } from '../types';

interface StartupHubProps {
  settings: SiteSettings;
  user: UserProfile | null;
  token: string | null;
  ideas: StartupIdea[];
  onIdeaCreated: (idea: StartupIdea) => void;
  onOpenAuth: () => void;
}

export function StartupHub({
  settings,
  user,
  token,
  ideas,
  onIdeaCreated,
  onOpenAuth,
}: StartupHubProps) {
  const [activeLessonId, setActiveLessonId] = useState(STARTUP_LESSONS[0].id);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('SaaS / Dastur');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [revenueModel, setRevenueModel] = useState('');
  const [contactTg, setContactTg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedTg, setCopiedTg] = useState(false);

  // Simple profit calculator
  const [customers, setCustomers] = useState(100);
  const [pricePerUser, setPricePerUser] = useState(70000);
  const [costMonthly, setCostMonthly] = useState(1500000);
  const grossRevenue = customers * pricePerUser;
  const netProfit = grossRevenue - costMonthly;

  const activeLesson = STARTUP_LESSONS.find((l) => l.id === activeLessonId) || STARTUP_LESSONS[0];
  const tgNumber = settings.telegramContact.replace(/\D/g, '') || '881420818';
  const tgLink = tgNumber.startsWith('998') ? `https://t.me/+${tgNumber}` : `https://t.me/+998${tgNumber}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !token) {
      onOpenAuth();
      return;
    }
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/ideas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, category, problem, solution, revenueModel, contactTg }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || 'Xatolik yuz berdi.');
        return;
      }
      onIdeaCreated(data.idea);
      setTitle('');
      setProblem('');
      setSolution('');
      setRevenueModel('');
      setStatusMsg('G\'oyangiz bazaga saqlandi! Endi Telegram orqali ham yuborishingiz mumkin.');
    } catch {
      setStatusMsg('Server bilan aloqa o\'rnatilmadi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src={APP_IMAGES.startupLaunch}
          alt="Start-up loyiha tayyorlash muhiti"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              07. Start-Up Akademiya & G'oya Markazi
            </h1>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
              Start-up qanday quriladi va qanday foyda keltiradi — amaliy video darslar, daromad
              kalkulyatori va g'oyangizni {settings.telegramContact} Telegram raqamiga yuborish.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                navigator.clipboard.writeText(settings.telegramContact).catch(() => {});
                setCopiedTg(true);
                window.setTimeout(() => setCopiedTg(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/15 border border-white/25 text-white text-xs font-medium backdrop-blur-xs whitespace-nowrap"
            >
              {copiedTg ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              TG: {settings.telegramContact}
            </button>
            <a
              href={tgLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap"
            >
              Telegramda yozish
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Video lessons */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="aspect-16/9 bg-slate-950">
            <iframe
              title={activeLesson.title}
              src={`https://www.youtube.com/embed/${activeLesson.youtubeId}?rel=0`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
          <div className="p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              Start-Up darsi · {activeLesson.duration}
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
              {activeLesson.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeLesson.summary}
            </p>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
          {STARTUP_LESSONS.map((lesson) => (
            <button
              key={lesson.id}
              onClick={() => setActiveLessonId(lesson.id)}
              className={`w-full text-left p-4 transition-colors ${
                activeLessonId === lesson.id
                  ? 'bg-blue-600/10 dark:bg-blue-500/10'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {lesson.title}
                </span>
                <span className="text-[11px] font-mono text-slate-500 tabular-nums shrink-0">
                  {lesson.duration}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {lesson.summary}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Profit Calculator + Idea Submission */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Daromad va foyda kalkulyatori
          </h2>

          <label className="block text-xs text-slate-600 dark:text-slate-400">
            Oylik mijozlar soni: <strong className="tabular-nums text-slate-900 dark:text-slate-100">{customers} ta</strong>
            <input
              type="range"
              min={10}
              max={1000}
              step={10}
              value={customers}
              onChange={(e) => setCustomers(Number(e.target.value))}
              className="w-full mt-2"
            />
          </label>

          <label className="block text-xs text-slate-600 dark:text-slate-400">
            Bitta mijozdan narx (so'm): <strong className="tabular-nums text-slate-900 dark:text-slate-100">{pricePerUser.toLocaleString('uz-UZ')}</strong>
            <input
              type="range"
              min={20000}
              max={500000}
              step={10000}
              value={pricePerUser}
              onChange={(e) => setPricePerUser(Number(e.target.value))}
              className="w-full mt-2"
            />
          </label>

          <label className="block text-xs text-slate-600 dark:text-slate-400">
            Oylik xarajatlar (server, reklama): <strong className="tabular-nums text-slate-900 dark:text-slate-100">{costMonthly.toLocaleString('uz-UZ')} so'm</strong>
            <input
              type="range"
              min={0}
              max={20000000}
              step={500000}
              value={costMonthly}
              onChange={(e) => setCostMonthly(Number(e.target.value))}
              className="w-full mt-2"
            />
          </label>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Yalpi tushum</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {grossRevenue.toLocaleString('uz-UZ')} so'm
              </span>
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-700 dark:text-slate-200">Oylik sof foyda</span>
              <span
                className={`font-mono tabular-nums ${
                  netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                }`}
              >
                {netProfit.toLocaleString('uz-UZ')} so'm
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            O'z g'oyangizni yuboring (TG: {settings.telegramContact})
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 mb-5">
            G'oyangiz shaxsiy bazangizda saqlanadi va to'g'ridan-to'g'ri Telegram orqali yuborish havolasi yaratiladi.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Start-up nomi"
                className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              >
                <option>SaaS / Dastur</option>
                <option>Ta'lim (EdTech)</option>
                <option>Fintech / Treding</option>
                <option>Kiberxavfsizlik</option>
                <option>E-Commerce</option>
                <option>AI Mahsulot</option>
              </select>
            </div>

            <textarea
              rows={2}
              required
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Qaysi muammoni hal qiladi?"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />
            <textarea
              rows={2}
              required
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder="Sizning yechimingiz qanday ishlaydi?"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={revenueModel}
                onChange={(e) => setRevenueModel(e.target.value)}
                placeholder="Daromad modeli (masalan: oylik obuna)"
                className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={contactTg}
                onChange={(e) => setContactTg(e.target.value)}
                placeholder="Sizning Telegram (@username)"
                className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>

            {statusMsg && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-lg">
                {statusMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Saqlanmoqda...' : user ? 'G\'oyani saqlash' : 'Kirish va saqlash'}
              </button>
              <a
                href={tgLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Telegram {settings.telegramContact} ga o'tish
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </form>

          {ideas.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Saqlangan g'oyalar ({ideas.length})
              </div>
              {ideas.slice(0, 4).map((idea) => (
                <div
                  key={idea.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {idea.title} · {idea.category}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {idea.solution}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
