import { useRef, useState } from 'react';
import { Award, CheckCircle2, Download, RotateCcw, XCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  note: string;
}

interface QuizTrack {
  id: 'wcode' | 'cyber' | 'trading' | 'fullstack';
  title: string;
  description: string;
  questions: QuizQuestion[];
}

const QUIZ_TRACKS: QuizTrack[] = [
  {
    id: 'wcode',
    title: 'W.Code & Terminal',
    description: 'Linux buyruqlari, Git, HTML/CSS/JS va dasturlash asoslari bo\'yicha imtihon.',
    questions: [
      { q: 'Joriy papkadagi yashirin fayllarni ham ko\'rish uchun qaysi buyruq ishlatiladi?', options: ['ls -la', 'cd ~', 'pwd', 'cat .'], answer: 0, note: 'ls -la barcha fayllar va nuqta bilan boshlanadigan yashirin fayllarni ko\'rsatadi.' },
      { q: 'Joriy papkaning to\'liq manzilini chiqaruvchi buyruq qaysi?', options: ['ls', 'pwd', 'whoami', 'df -h'], answer: 1, note: 'pwd (Print Working Directory) to\'liq manzilni chiqaradi.' },
      { q: 'Skriptga bajarilish (execute) ruxsatini beruvchi buyruq?', options: ['chmod +x script.sh', 'rm script.sh', 'tar script.sh', 'grep +x'], answer: 0, note: 'chmod +x faylni dastur kabi ishga tushirishga ruxsat beradi.' },
      { q: 'Git da barcha o\'zgarishlarni indeksga qo\'shish buyrug\'i?', options: ['git push', 'git add .', 'git init', 'git log'], answer: 1, note: 'git add . barcha o\'zgargan fayllarni commit uchun tayyorlaydi.' },
      { q: 'JavaScript da API dan ma\'lumot olish uchun qaysi funksiya standart?', options: ['fetch()', 'print()', 'scan()', 'query()'], answer: 0, note: 'fetch() asinxron HTTP so\'rovlar yuborish uchun ishlatiladi.' },
      { q: 'Ochiq TCP/UDP portlarni tez ko\'rish uchun zamonaviy Linux buyrug\'i?', options: ['mkdir', 'ss -tulnp', 'date', 'echo'], answer: 1, note: 'ss -tulnp tinglayotgan portlar va jarayonlarni ko\'rsatadi.' },
    ],
  },
  {
    id: 'cyber',
    title: 'Kiberxavfsizlik',
    description: 'OWASP himoyasi, kriptografiya, parol siyosati va server hardening testi.',
    questions: [
      { q: 'SQL Injection hujumidan himoyalanishning eng ishonchli usuli?', options: ['Kodni yashirish', 'Parametrlangan so\'rovlar', 'Oq fonga o\'tish', 'Portni 8080 ga o\'zgartirish'], answer: 1, note: 'Prepared statements / parametrized queries foydalanuvchi qiymatini kod sifatida bajarmaydi.' },
      { q: 'Parollarni bazada qanday saqlash to\'g\'ri?', options: ['Ochiq matnda', 'Base64 da', 'Salt bilan scrypt / bcrypt hash', 'HTML kommentida'], answer: 2, note: 'scrypt/bcrypt va tasodifiy salt brute-force hujumlarini sekinlashtiradi.' },
      { q: 'XSS hujumidan himoya qiluvchi asosiy usul?', options: ['innerHTML ishlatish', 'Ma\'lumotni xavfsiz chiqarish (escaping) va CSP', 'Parolni qisqartirish', 'SSH ni o\'chirish'], answer: 1, note: 'Matnni xavfsiz bog\'lash va Content-Security-Policy skript kiritishni bloklaydi.' },
      { q: 'CIA Triad tarkibiga nimalar kiradi?', options: ['CPU, IP, API', 'Maxfiylik, Yaxlitlik, Mavjudlik', 'CSS, HTML, JS', 'GET, POST, PUT'], answer: 1, note: 'Confidentiality, Integrity va Availability — xavfsizlikning 3 ustuni.' },
      { q: 'MIME-sniffing xavfini kamaytiruvchi HTTP sarlavha qaysi?', options: ['X-Content-Type-Options: nosniff', 'Server: Apache', 'X-Powered-By', 'Allow: *'], answer: 0, note: 'nosniff brauzerga fayl turini taxmin qilishni taqiqlaydi.' },
      { q: 'Brute-force parol terish hujumini to\'xtatish uchun nima qo\'yiladi?', options: ['Rate limit va vaqtinchalik qulf', 'Katta shrift', 'Keshni tozalash', 'DNS o\'zgartirish'], answer: 0, note: 'Ketma-ket xato urinishlarni sanab qulflash hujumni keskin cheklaydi.' },
    ],
  },
  {
    id: 'trading',
    title: 'Treding Akademiya',
    description: 'Texnik tahlil, Smart Money va risk menejment bo\'yicha bilim tekshiruvi.',
    questions: [
      { q: 'Bitta bitimda depozitning qancha qismini risk qilish tavsiya etiladi?', options: ['50%', '30%', '1–2%', '100%'], answer: 2, note: 'Professional treyderlar kapitalni saqlash uchun 1–2% qoidasiga amal qiladi.' },
      { q: '1:3 Risk/Reward nimani anglatadi?', options: ['1$ foyda, 3$ zarar', '1$ risk evaziga 3$ maqsad foyda', '3 ta bitim ochish', 'Elka 1:3'], answer: 1, note: '1:3 nisbatda 40% win rate bilan ham barqaror foyda qilish mumkin.' },
      { q: 'SMC da "BOS" nimani bildiradi?', options: ['Break of Structure', 'Buy on Stop', 'Bank Order Sale', 'Base of Support'], answer: 0, note: 'Break of Structure — joriy trend davom etayotganini tasdiqlovchi tuzilma yorilishi.' },
      { q: 'FOMO qanday holat?', options: ['Reja bilan savdo', 'Fursatni boy berish qo\'rquvi bilan shoshilib kirish', 'Stop-Loss qo\'yish', 'Jurnal yuritish'], answer: 1, note: 'FOMO eng ko\'p hissiy xatolar va zararlarga olib keladi.' },
      { q: 'Stop-Loss ning asosiy vazifasi nima?', options: ['Foydani yashirish', 'Kutilmagan katta zararni cheklash', 'Broker to\'lovini oshirish', 'Grafikni yopish'], answer: 1, note: 'Stop-Loss depozitni bitta xato harakatdan himoya qiladi.' },
      { q: 'Backtest nima?', options: ['Strategiyani tarixiy grafiklarda sinash', 'Real pulni darhol kiritish', 'Yangilik o\'qish', 'Kripto saqlash'], answer: 0, note: 'Backtest strategiya statistik jihatdan ishlashini isbotlash uchun kerak.' },
    ],
  },
  {
    id: 'fullstack',
    title: 'Full-Stack & Deploy',
    description: 'Netlify, Render, Express backend va REST API arxitekturasi imtihoni.',
    questions: [
      { q: 'React SPA saytni Netlify da yangilaganda 404 bermasligi uchun nima qo\'shiladi?', options: ['netlify.toml [[redirects]] /* -> /index.html 200', 'README.md', 'favicon.ico', 'test.js'], answer: 0, note: 'Barcha marshrutlarni index.html ga 200 status bilan yo\'naltirish SPA uchun shart.' },
      { q: 'Render serverida ilova qaysi portda tinglashi kerak?', options: ['Faqat 80', 'process.env.PORT', 'Faqat 21', 'Faqat 3306'], answer: 1, note: 'Render o\'zi tayinlagan portni process.env.PORT orqali uzatadi.' },
      { q: 'Maxfiy API kalitlari qayerda saqlanishi shart?', options: ['React komponentida', 'GitHub ochiq faylda', 'Server-side process.env / Secrets', 'HTML meta tegda'], answer: 2, note: 'Kalitlar faqat server muhitida saqlanishi brauzerda ko\'rinib qolishini oldini oladi.' },
      { q: 'HTTP 201 status kodi nimani bildiradi?', options: ['Server xatosi', 'Topilmadi', 'Yangi resurs yaratildi', 'Ruxsat yo\'q'], answer: 2, note: '201 Created — POST so\'rovi bilan ma\'lumot muvaffaqiyatli yaratildi.' },
      { q: 'HTTP 429 status kodi qachon qaytadi?', options: ['Juda ko\'p so\'rov (Rate limit)', 'Muvaffaqiyatli kirish', 'Fayl yuklandi', 'Redirect'], answer: 0, note: '429 Too Many Requests so\'rovlar chegarasi oshib ketganini bildiradi.' },
      { q: 'Vite production build papkasi odatda qaysi?', options: ['dist/', 'node_modules/', 'tmp/', 'logs/'], answer: 0, note: 'vite build tayyor statik fayllarni dist/ katalogiga joylaydi.' },
    ],
  },
];

interface QuizCenterProps {
  user: UserProfile | null;
  onLogHistory: (type: 'lesson', title: string, detail: string) => void;
}

export function QuizCenter({ user, onLogHistory }: QuizCenterProps) {
  const [selectedId, setSelectedId] = useState<QuizTrack['id']>('wcode');
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [certName, setCertName] = useState(user?.fullName || '');
  const certCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const track = QUIZ_TRACKS.find((t) => t.id === selectedId) || QUIZ_TRACKS[0];
  const question = track.questions[qIdx];
  const pct = Math.round((score / track.questions.length) * 100);
  const passed = pct >= 70;

  const resetQuiz = (nextId?: QuizTrack['id']) => {
    if (nextId) setSelectedId(nextId);
    setQIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const handleAnswer = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (optIdx === question.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIdx + 1 >= track.questions.length) {
      setFinished(true);
      const finalPct = Math.round((score / track.questions.length) * 100);
      onLogHistory('lesson', `Imtihon: ${track.title}`, `Natija: ${finalPct}% (${score}/${track.questions.length})`);
    } else {
      setQIdx((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const handleDownloadCertificate = () => {
    const canvas = certCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const holder = (certName || user?.fullName || 'W.Code Bitiruvchisi').trim();
    const serial = `WCODE-${new Date().getFullYear()}-${track.id.toUpperCase()}-${String(pct)}`;

    // Background
    ctx.fillStyle = '#0B0F17';
    ctx.fillRect(0, 0, w, h);

    // Subtle double frame
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, w - 104, h - 104);

    // Header
    ctx.fillStyle = '#60A5FA';
    ctx.font = '600 22px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('W.CODE AKADEMIYA', w / 2, 130);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 54px Outfit, system-ui, sans-serif';
    ctx.fillText('SERTIFIKAT', w / 2, 205);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '400 22px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Ushbu sertifikat muvaffaqiyatli yakunlaganlik uchun topshiriladi:', w / 2, 275);

    // Holder Name
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 46px Outfit, system-ui, sans-serif';
    ctx.fillText(holder, w / 2, 355);

    // Accent line
    ctx.fillStyle = '#2563EB';
    ctx.fillRect(w / 2 - 140, 382, 280, 3);

    // Course details
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 26px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(`${track.title} — Natija: ${pct}%`, w / 2, 445);

    ctx.fillStyle = '#64748B';
    ctx.font = '400 18px JetBrains Mono, monospace';
    ctx.fillText(`${new Date().toLocaleDateString('uz-UZ')}   |   ID: ${serial}`, w / 2, 565);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 18px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText('Gofurjonov Diyorbek · W.Code Akademiya', w / 2, 610);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `wcode-sertifikat-${track.id}.png`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
          09. Imtihon & Sertifikat Markazi
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Har bir yo'nalish bo'yicha test topshiring. 70% va undan yuqori natija bilan ism-familiyangiz yozilgan PNG sertifikatni yuklab oling.
        </p>
      </div>

      {/* Track Tabs */}
      <div className="flex flex-wrap gap-2">
        {QUIZ_TRACKS.map((t) => (
          <button
            key={t.id}
            onClick={() => resetQuiz(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              selectedId === t.id
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>

      {/* Quiz Card */}
      <div className="max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
        {!finished ? (
          <>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{track.title}</span>
              <span className="font-mono tabular-nums">
                Savol {qIdx + 1} / {track.questions.length} · To'g'ri: {score}
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${((qIdx + 1) / track.questions.length) * 100}%` }}
              />
            </div>

            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              {question.q}
            </h2>

            <div className="space-y-2.5">
              {question.options.map((opt, i) => {
                const isPicked = selectedOption === i;
                const isCorrect = i === question.answer;
                let cls =
                  'border-slate-200 dark:border-slate-700 hover:border-blue-500 text-slate-800 dark:text-slate-200';
                if (selectedOption !== null) {
                  if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                  else if (isPicked) cls = 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-300';
                  else cls = 'border-slate-200 dark:border-slate-800 opacity-60';
                }
                return (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(i)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${cls}`}
                  >
                    <span>{opt}</span>
                    {selectedOption !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                    {selectedOption !== null && isPicked && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {question.note}
              </div>
            )}

            <div className="flex justify-end">
              <button
                disabled={selectedOption === null}
                onClick={handleNext}
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-medium"
              >
                {qIdx + 1 >= track.questions.length ? 'Natijani ko\'rish' : 'Keyingi savol'}
              </button>
            </div>
          </>
        ) : (
          <div className="text-center space-y-5 py-4">
            <div
              className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${
                passed ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'
              }`}
            >
              <Award className="w-7 h-7" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {passed ? 'Tabriklaymiz, siz o\'tdingiz!' : 'Yana bir bor urinib ko\'ring'}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                Natija: <strong>{pct}%</strong> ({score} / {track.questions.length})
              </p>
            </div>

            {passed && (
              <div className="max-w-sm mx-auto space-y-3">
                <input
                  type="text"
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  placeholder="Sertifikatdagi ism-familiya"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-center text-slate-900 dark:text-slate-100"
                />
                <button
                  onClick={handleDownloadCertificate}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium"
                >
                  <Download className="w-4 h-4" />
                  Sertifikatni yuklab olish (PNG)
                </button>
              </div>
            )}

            <button
              onClick={() => resetQuiz()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Qayta topshirish
            </button>
          </div>
        )}
      </div>

      {/* Offscreen certificate generator canvas */}
      <canvas ref={certCanvasRef} width={1120} height={700} className="hidden" />
    </div>
  );
}
