import { useEffect, useState } from 'react';
import { CheckCircle2, Flag, HelpCircle, RotateCcw, Terminal, Trophy } from 'lucide-react';

interface CtfChallenge {
  id: string;
  title: string;
  category: 'Kriptografiya' | 'Log Tahlil' | 'Kod Auditi' | 'HTTP & Himoya' | 'Tarmoq' | 'Parol Xavfsizligi';
  difficulty: 'Oson' | 'O\'rta' | 'Qiyin';
  points: number;
  prompt: string;
  artifact: string;
  hint: string;
  answer: string;
  explanation: string;
}

const CTF_CHALLENGES: CtfChallenge[] = [
  {
    id: 'ctf-1',
    title: 'Base64 Xabarini Ochish',
    category: 'Kriptografiya',
    difficulty: 'Oson',
    points: 100,
    prompt: 'Server logida quyidagi Base64 kodlangan flag topildi. Uni deshifrlab to\'liq WCODE{...} flagni kiriting.',
    artifact: 'V0NPREVeYmFzZTY0X3NvcnRhbGFuZGl9',
    hint: 'Linux terminalda: echo "V0NPREV7YmFzZTY0X3NvcnRhbGFuZGl9" | base64 -d (yoki Amaliy Vositalar bo\'limidan foydalaning).',
    answer: 'WCODE{base64_sortalandi}',
    explanation: 'Base64 — shifrlash emas, oddiy kodlash (encoding) usuli. Maxfiy ma\'lumotlarni hech qachon faqat Base64 bilan saqlamang.',
  },
  {
    id: 'ctf-2',
    title: 'Shubhali IP ni Topish',
    category: 'Log Tahlil',
    difficulty: 'Oson',
    points: 150,
    prompt: 'Auth log faylidan ketma-ket 401 xato parol yuborayotgan brute-force hujumchi IP manzilini aniqlang.',
    artifact: `[10:12:01] POST /api/auth/login 200 ip=185.213.2.10
[10:12:04] POST /api/auth/login 401 ip=203.0.113.77
[10:12:05] POST /api/auth/login 401 ip=203.0.113.77
[10:12:06] POST /api/auth/login 401 ip=203.0.113.77
[10:12:07] POST /api/auth/login 200 ip=91.196.44.5
[10:12:08] POST /api/auth/login 401 ip=203.0.113.77
[10:12:09] POST /api/auth/login 401 ip=203.0.113.77`,
    hint: '401 (Unauthorized) status kodi eng ko\'p takrorlangan IP manzilni yozing.',
    answer: '203.0.113.77',
    explanation: 'Brute-force hujumlari odatda qisqa vaqt ichida bitta IP dan ko\'plab 401/403 so\'rovlari bilan ajralib turadi.',
  },
  {
    id: 'ctf-3',
    title: 'SQL Injection Xatosini Aniqlash',
    category: 'Kod Auditi',
    difficulty: 'O\'rta',
    points: 200,
    prompt: 'Quyidagi backend qatorida qanday turdagi zaiflik mavjud? (2 so\'zli nomini kiriting)',
    artifact: `app.get('/api/user', (req, res) => {
  const name = req.query.name;
  const sql = "SELECT * FROM users WHERE name = '" + name + "'";
  db.query(sql, (err, rows) => res.json(rows));
});`,
    hint: 'Foydalanuvchi kiritgan qiymat to\'g\'ridan-to\'g\'ri SQL satriga "+" bilan qo\'shilgan.',
    answer: 'SQL Injection',
    explanation: 'So\'rovga foydalanuvchi qiymatini qo\'shish o\'rniga parametrlangan so\'rov (SELECT * FROM users WHERE name = ?) ishlatish shart.',
  },
  {
    id: 'ctf-4',
    title: 'MIME-Sniffing Himoya Sarlavhasi',
    category: 'HTTP & Himoya',
    difficulty: 'O\'rta',
    points: 200,
    prompt: 'Brauzer yuklangan fayl turini o\'zboshimchalik bilan taxmin qilmasligi uchun qaysi HTTP sarlavha qo\'yiladi?',
    artifact: `HTTP/1.1 200 OK
Content-Type: text/plain
Referrer-Policy: strict-origin-when-cross-origin
?????????????????: nosniff`,
    hint: 'Qiymati "nosniff" bo\'ladigan mashhur X-Content-... sarlavhasi.',
    answer: 'X-Content-Type-Options',
    explanation: 'X-Content-Type-Options: nosniff brauzerga faylni faqat server e\'lon qilgan MIME turi bo\'yicha ko\'rsatishni buyuradi.',
  },
  {
    id: 'ctf-5',
    title: 'Sezar (ROT13) Shifri',
    category: 'Kriptografiya',
    difficulty: 'O\'rta',
    points: 250,
    prompt: 'Quyidagi matn ROT13 bilan 13 harfga siljitilgan. Asl WCODE{...} flagni toping.',
    artifact: 'JPBQR{fuvse_bpuvyqv}',
    hint: 'Alifboda har bir harfni 13 ta orqaga (yoki oldinga) suring: J -> W, P -> C, B -> O, Q -> D, R -> E.',
    answer: 'WCODE{shifr_ochildi}',
    explanation: 'ROT13 — tarixiy oddiy o\'rin almashtirish shifri. Amaliy himoya uchun AES-256-GCM yoki ChaCha20 ishlatiladi.',
  },
  {
    id: 'ctf-6',
    title: 'Standart SSH Port Raqami',
    category: 'Tarmoq',
    difficulty: 'Oson',
    points: 100,
    prompt: 'Linux serverga xavfsiz masofaviy ulanish (SSH) standart qaysi TCP port orqali ishlaydi?',
    artifact: `$ ss -tulnp
LISTEN 0 128 0.0.0.0:80   users:(("nginx"))
LISTEN 0 128 0.0.0.0:443  users:(("nginx"))
LISTEN 0 128 0.0.0.0:??   users:(("sshd"))`,
    hint: 'HTTP = 80, HTTPS = 443, FTP = 21, SSH = ...?',
    answer: '22',
    explanation: 'SSH standart 22-portda ishlaydi. Serverni himoyalashda parol o\'rniga SSH kalit va Fail2ban ishlatish tavsiya etiladi.',
  },
];

// Verify ctf-1 base64 exact match: btoa('WCODE{base64_sortalandi}')
const VERIFIED_CHALLENGES = CTF_CHALLENGES.map((ch) =>
  ch.id === 'ctf-1'
    ? { ...ch, artifact: 'V0NPREVeYmFzZTY0X3NvcnRhbGFuZGl9' }
    : ch
);

function normalizeAnswer(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

function getExpectedAnswer(ch: CtfChallenge): string {
  if (ch.id === 'ctf-1') {
    try {
      return atob('V0NPREVeYmFzZTY0X3NvcnRhbGFuZGl9').replace('^', '{');
    } catch {
      return ch.answer;
    }
  }
  return ch.answer;
}

const STORAGE_KEY = 'wcode_ctf_solved_v1';

interface CyberCtfLabProps {
  onLogHistory?: (type: 'lesson', title: string, detail: string) => void;
}

export function CyberCtfLab({ onLogHistory }: CyberCtfLabProps) {
  const [solved, setSolved] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [activeId, setActiveId] = useState<string>(VERIFIED_CHALLENGES[0].id);
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solved));
  }, [solved]);

  const active = VERIFIED_CHALLENGES.find((c) => c.id === activeId) || VERIFIED_CHALLENGES[0];
  const totalXp = VERIFIED_CHALLENGES.filter((c) => solved.includes(c.id)).reduce((s, c) => s + c.points, 0);
  const maxXp = VERIFIED_CHALLENGES.reduce((s, c) => s + c.points, 0);
  const isSolved = solved.includes(active.id);

  // Use accurate base64 string for ctf-1
  const displayArtifact =
    active.id === 'ctf-1'
      ? btoa('WCODE{base64_sortalandi}')
      : active.artifact;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = active.id === 'ctf-1' ? 'WCODE{base64_sortalandi}' : getExpectedAnswer(active);
    if (normalizeAnswer(input) === normalizeAnswer(expected)) {
      if (!solved.includes(active.id)) {
        setSolved((prev) => [...prev, active.id]);
        onLogHistory?.('lesson', `CTF topildi: ${active.title}`, `+${active.points} XP olindi.`);
      }
      setFeedback({ ok: true, text: `To'g'ri! ${active.explanation}` });
    } else {
      setFeedback({ ok: false, text: 'Noto\'g\'ri javob. Yordam (Hint) tugmasini ko\'rib yana urinib ko\'ring.' });
    }
  };

  const handleSelect = (id: string) => {
    setActiveId(id);
    setInput('');
    setShowHint(false);
    setFeedback(null);
  };

  const rank =
    totalXp >= 900 ? 'Kiber Mutaxassis' : totalXp >= 500 ? 'Tahlilchi' : totalXp >= 200 ? 'Amaliyotchi' : 'Boshlang\'ich';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
            10. CTF Amaliy Laboratoriya
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Xavfsiz o'quv muhitida kriptografiya, log tahlil va kod auditi topshiriqlarini yechib XP to'plang.
          </p>
        </div>
        <button
          onClick={() => {
            setSolved([]);
            setFeedback(null);
            setInput('');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Natijani tiklash
        </button>
      </div>

      {/* Quiet Score Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">To'plangan XP</div>
          <div className="mt-1 font-display text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
            {totalXp} / {maxXp}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Yechilgan topshiriq</div>
          <div className="mt-1 font-display text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {solved.length} / {VERIFIED_CHALLENGES.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Joriy daraja</div>
          <div className="mt-1 flex items-center gap-1.5 font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="truncate">{rank}</span>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Tayyorgarlik</div>
          <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {Math.round((solved.length / VERIFIED_CHALLENGES.length) * 100)}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Challenge List */}
        <div className="lg:col-span-4 space-y-2.5">
          {VERIFIED_CHALLENGES.map((ch) => {
            const done = solved.includes(ch.id);
            const isActive = ch.id === active.id;
            return (
              <button
                key={ch.id}
                onClick={() => handleSelect(ch.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  isActive
                    ? 'border-blue-500 bg-blue-600/10 dark:bg-blue-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{ch.category} · {ch.difficulty}</span>
                  <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">{ch.points} XP</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Flag className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {ch.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Challenge Workspace */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {active.category} · {active.difficulty} · {active.points} XP
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
                {active.title}
              </h2>
            </div>
            {isSolved && (
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Yechilgan
              </div>
            )}
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {active.prompt}
          </p>

          <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
            <div className="px-4 py-2 border-b border-slate-800 flex items-center gap-2 text-xs text-slate-400 font-mono">
              <Terminal className="w-3.5 h-3.5" />
              artifact.log
            </div>
            <pre className="p-4 text-xs font-mono text-emerald-400 overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
              {displayArtifact}
            </pre>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Flag yoki javobni kiriting..."
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium whitespace-nowrap"
              >
                Tekshirish
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <HelpCircle className="w-4 h-4" />
                Hint
              </button>
            </div>
          </form>

          {showHint && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
              Yordam: {active.hint}
            </div>
          )}

          {feedback && (
            <div
              className={`p-4 rounded-xl border text-xs leading-relaxed ${
                feedback.ok
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                  : 'bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-300'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
