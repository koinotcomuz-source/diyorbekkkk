import { CodeSnippetItem, LessonRecord, TrackId } from '../types';

export const APP_IMAGES = {
  heroWorkspace: '/src/assets/images/hero_wcode_workspace_1797876399511.jpg',
  tradingCharts: '/src/assets/images/track_trading_charts_1797876399358.jpg',
  cyberShield: '/src/assets/images/track_cybersecurity_shield_1797876400402.jpg',
  aiVideoStudio: '/src/assets/images/track_ai_video_studio_1797876400229.jpg',
  startupLaunch: '/src/assets/images/track_startup_launch_1797876400301.jpg',
} as const;

// Curated educational YouTube IDs (freeCodeCamp, Traversy, NetworkChuck, Fireship, Mosh, etc.)
const YT_CODING = [
  'PkZNo7MFNFg', // JavaScript Full Course - freeCodeCamp
  'mU6anWqZJcc', // HTML & CSS Full Course
  'rfscVS0vtbw', // Python Full Course
  'Oe421EPjeBE', // Node.js & Express
  'SqcY0GlETPk', // React Tutorial
  'BwuLxPH8IDs', // TypeScript Course
  'sWbUDq4S6Y8', // Linux for Beginners
  'ZtqBQ68cfJc', // Terminal / Bash Commands
  'RGOj5yH7evk', // Git & GitHub
  'HXV3zeQKqGY', // SQL Full Course
  'fBNz5xF-Kx4', // Node.js Crash Course
  'W6NZfCO5SIk', // JS Basics
  'hdI2bqOjy3c', // JS Crash Course
  'yfoY53QXEnI', // CSS Crash Course
  'UB1O30fR-EE', // HTML Crash Course
];

const YT_KALI_CYBER = [
  '3Kq1MIfTWCE', // Ethical Hacking Full Course
  'fNzpcB7ODxQ', // Ethical Hacking in 12 Hours
  'qiQR5rTSshw', // Computer Networking
  'v3iUx2SNspY', // Kali Linux Tutorial
  'lZAoFs75_cs', // Linux for Hackers
  'U_P23SqJaDc', // Cybersecurity Full Course
  'bPVaOlJ6ln0', // Cybersecurity Fundamentals
  'hXSFdwIOfnE', // Cybersecurity Career & Skills
  'inWWhr5tnEA', // What is Cybersecurity
  '2_lswM1S264', // Wireshark / Network Analysis
];

const YT_TRADING = [
  'eynxyoKgpng', // Technical Analysis Full Course
  'p7HKvqRI_Bo', // How the Stock Market Works
  'gc4qG-2x2eM', // Candlestick Patterns
  'x2b3x9K7x7k', // Fallback replaced below with verified IDs
  'Gc2en3nHxA4', // Bitcoin & Crypto Basics
  '1YyAzVmP9xQ', // Cryptocurrency Explained
  'M7I2xK3h3Q0', // Market basics
  'dFAiChOkygk', // Day Trading Strategies
  'PHe0bXAIuk0', // How Economic Machine Works
  't5U_3N9F7fM', // Risk Management
];

// Clean verified YouTube IDs for reliable embeds across tracks
const SAFE_YT_TRADING = [
  'eynxyoKgpng',
  'p7HKvqRI_Bo',
  'PHe0bXAIuk0',
  'Gc2en3nHxA4',
  '1YyAzVmP9xQ',
  'dFAiChOkygk',
  'Xn7KWR9EOGQ',
  'bBC-nXj3Ng4',
  'r43LhSUUGTQ',
  'S_8c5i_H4jE',
];

const SAFE_YT_DEPLOY = [
  'Oe421EPjeBE',
  'RGOj5yH7evk',
  'fqMOX6JJhGo', // Docker Tutorial
  '8aGhZQkoFbQ', // Event Loop
  'ENrzD9HAZK4', // Node.js in 100s
  'TlB_eWDSMt4', // Node.js Tutorial
  '3qBXWUpoPHo', // Full Stack Tutorial
  'nu_pCVPKzTk', // Full Stack Web Dev
  'l134cBAJCuc', // Express REST API
  'fgTGADljAeg', // Build REST API
];

void YT_TRADING;

const WCODE_MODULES: { name: string; topics: string[] }[] = [
  {
    name: 'W.Code asoslari (Bepul)',
    topics: [
      'W.Code muhitini o\'rnatish va sozlash',
      'Terminal interfeysi va asosiy buyruqlar',
      'Fayl tizimi bilan ishlash (ls, cd, mkdir)',
      'Kali Linux arxitekturasi va ish stoli',
      'Birinchi HTML va CSS sahifangiz',
      'JavaScript asoslari: o\'zgaruvchilar va funksiyalar',
      'Git va GitHub bilan loyiha boshqaruvi',
      'Python dasturlash tiliga kirish',
      'Bash skript yozish va avtomatlashtirish',
      'Amaliy loyiha: shaxsiy terminal panel',
    ],
  },
  {
    name: 'Linux Terminal Chuqurlashtirilgan',
    topics: [
      'Fayl ruxsatlari (chmod, chown, umask)',
      'Jarayonlarni boshqarish (ps, top, htop, kill)',
      'Matn filtrlari (grep, awk, sed, cut)',
      'Oqimlar va quvurlar (|, >, >>, 2>&1)',
      'SSH ulanish va kalitlar bilan autentifikatsiya',
      'Cron vazifalar va avtomatik zaxira nusxa',
      'Paket menejerlari (apt, dpkg, snap)',
      'Tarmoq konfiguratsiyasi (ip, ss, netstat)',
      'Disk va xotira tahlili (df, du, lsblk)',
      'Amaliy laboratoriya: server boshqaruvi',
    ],
  },
  {
    name: 'Kali Linux Asboblari',
    topics: [
      'Kali Linux tizimini xavfsiz yangilash',
      'DNS va domen tahlili (dig, nslookup, whois)',
      'Lokal tarmoq diagnostikasi (ping, traceroute)',
      'Port va xizmatlarni tekshirish nazariyasi',
      'Wireshark paket oqimini o\'rganish',
      'HTTP sarlavhalari va curl bilan test',
      'SSL/TLS sertifikatlarini tekshirish',
      'Log fayllarni monitoring qilish (journalctl)',
      'Virtual mashina va izolyatsiya qoidalari',
      'Amaliy mashg\'ulot: tarmoq auditi hisoboti',
    ],
  },
  {
    name: 'HTML5 va CSS3 Professional',
    topics: [
      'Semantik HTML va SEO tuzilmasi',
      'Flexbox bilan zamonaviy maketlar',
      'CSS Grid va adaptiv tizimlar',
      'O\'zgaruvchilar va mavzular (Dark/Light)',
      'Animatsiya va silliq o\'tishlar',
      'Formalar va validatsiya usullari',
      'Mobil-birinchi (Mobile-first) dizayn',
      'Tailwind CSS bilan tez ishlab chiqish',
      'Tipografiya va rang kontrasti qoidalari',
      'Amaliy loyiha: zamonaviy landing sahifa',
    ],
  },
  {
    name: 'JavaScript ES6+ va DOM',
    topics: [
      'Massiv metodlari (map, filter, reduce)',
      'DOM daraxti va hodisalarni boshqarish',
      'Asinxron dasturlash: Promise va async/await',
      'Fetch API va JSON bilan ishlash',
      'LocalStorage va brauzer xotirasi',
      'Modullar va kodni tartibga solish',
      'Xatolarni ushlash (try / catch)',
      'FormData va fayllarni yuklash',
      'Canvas 2D grafik asoslari',
      'Amaliy loyiha: interaktiv vazifalar paneli',
    ],
  },
  {
    name: 'TypeScript va React',
    topics: [
      'TypeScript tiplari va interfeyslari',
      'Generics va xavfsiz kod yozish',
      'React komponentlari va props',
      'useState va useEffect hooklari',
      'Custom hook yaratish texnikasi',
      'Forma holatini boshqarish',
      'API dan ma\'lumot olish va yuklash holati',
      'Performance: memo, useMemo, useCallback',
      'Router va sahifalar orasida navigatsiya',
      'Amaliy loyiha: admin boshqaruv paneli',
    ],
  },
  {
    name: 'Python Dasturlash & Avtomatika',
    topics: [
      'Ro\'yxatlar, lug\'atlar va to\'plamlar',
      'Funksiyalar va dekoratorlar',
      'Fayllar va CSV/JSON bilan ishlash',
      'Obyektga yo\'naltirilgan dasturlash (OOP)',
      'Virtual muhitlar (venv, pip)',
      'Requests bilan API integratsiya',
      'Telegram bot asoslari',
      'Ma\'lumotlar tahlili: Pandas kirish',
      'SQLite bilan lokal baza',
      'Amaliy loyiha: avtomatik hisobot skripti',
    ],
  },
  {
    name: 'PHP, Laravel & SQL',
    topics: [
      'PHP sintaksisi va serverda ishlash',
      'PDO orqali xavfsiz baza ulanishi',
      'SQL so\'rovlar: SELECT, JOIN, GROUP BY',
      'Indekslar va tezlikni oshirish',
      'Tranzaksiyalar va yaxlitlik',
      'MVC arxitektura tushunchasi',
      'Session va autentifikatsiya asoslari',
      'REST API endpointlar yaratish',
      'Migratsiyalar va seed ma\'lumotlar',
      'Amaliy loyiha: kichik CRM tizimi',
    ],
  },
  {
    name: 'Node.js & Express Backend',
    topics: [
      'Node.js Event Loop ishlash prinsipi',
      'Express server va middleware zanjiri',
      'RESTful marshrutlash va status kodlar',
      'Ma\'lumotlarni tekshirish (Validation)',
      'Parollarni xeshlash (scrypt / bcrypt)',
      'JWT va Bearer token sessiyalar',
      'Fayl yuklash va xavfsiz saqlash',
      'CORS va sarlavhalarni sozlash',
      'Loglash va xatolarni qayta ishlash',
      'Amaliy loyiha: API server arxitekturasi',
    ],
  },
  {
    name: 'DevOps, Docker & Git',
    topics: [
      'Git branch, merge va rebase',
      'GitHub Actions bilan CI/CD',
      'Dockerfile yozish qoidalari',
      'Docker Compose bilan ko\'p konteyner',
      'Nginx reverse proxy sozlash',
      'Muhit o\'zgaruvchilari (.env)',
      'Server monitoring va sog\'liq tekshiruvi',
      'SSL sertifikat (Let\'s Encrypt)',
      'Ma\'lumotlar bazasini zaxiralash',
      'Amaliy loyiha: konteynerli veb ilova',
    ],
  },
  {
    name: 'AI Dasturlash & Katta Loyihalar',
    topics: [
      'Sun\'iy intellekt API lariga ulanish',
      'Prompt muhandisligi asoslari',
      'Strukturaviy JSON javoblar olish',
      'Streaming matn chiqarish (SSE)',
      'Audio va tasvir tahlili ilovalari',
      'Kod yozishda AI yordamchidan foydalanish',
      'Test yozish va sifat nazorati',
      'Xavfsizlik auditi nazorat ro\'yxati',
      'Portfolio va GitHub profil tayyorlash',
      'Yakuniy imtihon loyihasi: To\'liq platforma',
    ],
  },
];

const TRADING_MODULES: { name: string; topics: string[] }[] = [
  {
    name: 'Treding asoslari (Bepul)',
    topics: [
      'Treding nima va moliyaviy bozor turlari',
      'Forex, Kripto va Fond bozori farqlari',
      'Broker va birja tanlash mezonlari',
      'Shamdon (Candlestick) grafiklarini o\'qish',
      'Timeframe tanlash: M15, H1, H4, D1',
      'Support va Resistance darajalari',
      'Trend chiziqlari va bozor tuzilmasi',
      'Order turlari: Market, Limit, Stop',
      'Risk menejment: 1-2% qoidasi',
      'Amaliy dars: birinchi demo bitim tahlili',
    ],
  },
  {
    name: 'Texnik Tahlil Chuqur',
    topics: [
      'Price Action va bozor psixologiyasi',
      'Eng kuchli shamdon kombinatsiyalari',
      'Chart patternlar: bosh va yelkalar',
      'Uchburchaklar va bayroq figuralari',
      'Fibonacci retracement va extension',
      'Harakatlanuvchi o\'rtacha (EMA 20/50/200)',
      'RSI indikator va divergensiya',
      'MACD momentum signallari',
      'Bollinger Bands va volatillik',
      'Ko\'p timeframe tahlili (MTF)',
    ],
  },
  {
    name: 'Smart Money Concept (SMC)',
    topics: [
      'BOS va CHoCH tuzilma o\'zgarishi',
      'Likvidlik zonalari (BSL / SSL)',
      'Order Block aniqlash qoidalari',
      'Fair Value Gap (FVG) kirish nuqtalari',
      'Premium va Discount zonalari',
      'Killzone sessiyalari (London / NY)',
      'Inducement va yolg\'on yorib o\'tishlar',
      'Breaker Block va Mitigation',
      'Institusional kirish tasdiqlari',
      'Amaliy chart tahlili (SMC)',
    ],
  },
  {
    name: 'Risk va Kapital Boshqaruvi',
    topics: [
      'Risk/Reward nisbati (1:2, 1:3)',
      'Lot va pozitsiya hajmini hisoblash',
      'Kundalik va haftalik zarar limiti',
      'Stop-Loss joylashtirish texnikasi',
      'Take-Profit bosqichma-bosqich yopish',
      'Drawdown dan chiqish strategiyasi',
      'Treyding jurnali yuritish',
      'Statistik kutilma (Expectancy)',
      'Elka (Leverage) xavflari',
      'Portfelni diversifikatsiya qilish',
    ],
  },
  {
    name: 'Forex Bozori Strategiyalari',
    topics: [
      'Asosiy valyuta juftliklari (EURUSD, GBPUSD)',
      'Sessiyalar bo\'yicha volatillik',
      'Iqtisodiy kalendar va yangiliklar (NFP, CPI)',
      'Markaziy banklar foiz stavkalari',
      'Oltin (XAUUSD) savdo xususiyatlari',
      'Korrelyatsiya tahlili (DXY va juftliklar)',
      'Spreading va komissiya hisoblash',
      'Scalping strategiyasi asoslari',
      'Swing treding yondashuvi',
      'Forex amaliy backtest darsi',
    ],
  },
  {
    name: 'Kripto Bozori va Blockchain',
    topics: [
      'Bitcoin va altkoinlar sikllari',
      'Spot va Futures savdo farqlari',
      'Hamyon turlari va xavfsiz saqlash',
      'On-chain tahlil asoslari',
      'Funding rate va Open Interest',
      'Bitcoin Dominance ta\'siri',
      'Stablecoin oqimlari tahlili',
      'DCA uzoq muddatli strategiya',
      'Scam va rug-pull loyihalarni aniqlash',
      'Kripto bozor amaliy tahlili',
    ],
  },
  {
    name: 'Treding Psixologiyasi',
    topics: [
      'Qo\'rquv va ochko\'zlikni nazorat qilish',
      'FOMO sindromidan qutulish',
      'Qasos savdosi (Revenge trading) xavfi',
      'Rejaga sodiq qolish intizomi',
      'Yo\'qotishlarni qabul qilish san\'ati',
      'Yutuqlar seriyasida ehtiyotkorlik',
      'Savdo oldi nazorat ro\'yxati',
      'Charchoq va ekrandan tanaffus',
      'Sabr va sifatli setup kutish',
      'Professional treyder kundalik tartibi',
    ],
  },
  {
    name: 'Fundamental Tahlil',
    topics: [
      'Inflyatsiya va YaIM ko\'rsatkichlari',
      'Kompaniya moliyaviy hisobotlari',
      'P/E va baholash koeffitsiyentlari',
      'Sector rotation mexanizmi',
      'Geosiyosiy voqealar ta\'siri',
      'Obligatsiya daromadliligi va aksiyalar',
      'Dividend investitsiya strategiyasi',
      'ETF fondlar bilan uzoq muddat',
      'Makroiqtisodiy sikllar',
      'Fundamental + texnik sintez',
    ],
  },
  {
    name: 'TradingView & Backtest',
    topics: [
      'TradingView interfeysini sozlash',
      'Bar Replay bilan tarixiy test',
      'Shaxsiy indikatorlar va alertlar',
      'Pine Script asoslariga kirish',
      '100 ta bitim statistikasini yig\'ish',
      'Win rate vs Risk/Reward balans',
      'Strategiyani optimallashtirish',
      'Haftalik tahlil shabloni',
      'Ekran yozuvi bilan xatolarni ko\'rish',
      'Amaliy strategiya himoyasi',
    ],
  },
  {
    name: 'Prop Firm va Katta Kapital',
    topics: [
      'Prop firm nima va qanday ishlaydi',
      'Challenge qoidalarini tushunish',
      'Max drawdown ni saqlab qolish',
      'Sekin va barqaror o\'sish usuli',
      'Foyda chiqarish va soliq tushunchalari',
      'Bir nechta hisobni boshqarish',
      'Risk bo\'yicha o\'zaro himoya',
      'Algoritmik savdo tushunchalari',
      'Shaxsiy savdo rejasini yozish',
      'Treyder karyera yo\'l xaritasi',
    ],
  },
  {
    name: 'Professional Portfel Amaliyoti',
    topics: [
      'Haftalik bozor xaritasini tuzish',
      'Oltin va indekslar integratsiyasi',
      'Kripto va aksiya balansi',
      'Volatil bozorlarda himoya (Hedging)',
      'Soliq va huquqiy asoslar',
      'Avtomatik jurnal va Excel formulas',
      'Uzoq muddatli boylik qurish',
      'Moliya yangiliklarini saralash',
      'Real va demo o\'rtasidagi farq',
      'Yakuniy imtihon: shaxsiy savdo tizimi',
    ],
  },
];

const CYBER_MODULES: { name: string; topics: string[] }[] = [
  {
    name: 'Kiberxavfsizlik asoslari (Bepul)',
    topics: [
      'Kiberxavfsizlik va axloqiy xaking qonuniyatlari',
      'CIA Triad: maxfiylik, yaxlitlik, mavjudlik',
      'Tarmoq asoslari: TCP/IP, DNS, HTTP/HTTPS',
      'IP manzillar, portlar va protokollar',
      'Linux tizim xavfsizligi asoslari',
      'Shifrlash va hashing tushunchasi (SHA, AES)',
      'Parol siyosati va 2FA himoyasi',
      'Ijtimoiy muhandislik va phishingdan himoya',
      'OWASP Top 10 umumiy ko\'rinish',
      'Kiberxavfsizlik laboratoriyasini xavfsiz qurish',
    ],
  },
  {
    name: 'Tarmoq Xavfsizligi & Monitoring',
    topics: [
      'OSI modeli va hujum yuzalari',
      'Firewall qoidalari (ufw, iptables)',
      'VPN va WireGuard shifrlangan kanal',
      'IDS/IPS tizimlari (Snort, Suricata)',
      'Wireshark yordamida trafikni tahlil qilish',
      'ARP/DNS spoofingga qarshi himoya',
      'Wi-Fi WPA3 xavfsizlik standartlari',
      'Segmentatsiya va VLAN izolyatsiyasi',
      'Zero Trust arxitektura tamoyillari',
      'Tarmoq xavfsizligi nazorat ro\'yxati',
    ],
  },
  {
    name: 'Veb Ilovalar Xavfsizligi (OWASP)',
    topics: [
      'SQL Injection va prepared statements himoyasi',
      'XSS (Cross-Site Scripting) va CSP sarlavhalari',
      'CSRF hujumlari va SameSite/token himoyasi',
      'SSRF va xavfsiz URL validatsiyasi',
      'IDOR va server tomoni ruxsat tekshiruvi',
      'Fayl yuklash xavfsizligi va MIME tekshiruv',
      'Path Traversal dan himoyalanish',
      'Rate Limiting va Brute Force bloklash',
      'Xavfsiz HTTP sarlavhalari (HSTS, X-Frame)',
      'Veb ilova xavfsizlik auditi amaliyoti',
    ],
  },
  {
    name: 'Linux & Server Hardening',
    topics: [
      'SSH ni qattiqlash (kalitlar, port, root blok)',
      'Fail2ban sozlash va avtomatik blok',
      'Sudo huquqlari va eng kam vakolat prinsipi',
      'Kernel parametrlari (sysctl)',
      'Xavfsiz fayl tizimi va auditd',
      'Keraksiz servislarni yopish',
      'Avtomatik xavfsizlik yangilanishlari',
      'Systemd sandboxing imkoniyatlari',
      'Zaxira nusxa (Backup) 3-2-1 strategiyasi',
      'Server hardening amaliy sinov',
    ],
  },
  {
    name: 'Kriptografiya & Autentifikatsiya',
    topics: [
      'Simmetrik va asimmetrik shifrlash',
      'RSA, ECC va kalit almashinuvi',
      'TLS 1.3 qo\'l siqish jarayoni',
      'Parol hashing: Argon2, scrypt, bcrypt',
      'Salt va pepper tushunchalari',
      'OAuth 2.0 va OIDC xavfsiz oqimlari',
      'JWT xavfsiz imzolash va muddatlar',
      'WebAuthn / Passkey va biometrika',
      'Sertifikatlar va PKI infratuzilmasi',
      'Kriptografik xatolardan qochish',
    ],
  },
  {
    name: 'OSINT & Razvedka (Qonuniy)',
    topics: [
      'Ochiq manbalar tahlili (OSINT) qoidalari',
      'Domen va WHOIS tarixi tahlili',
      'DNS yozuvlari (MX, TXT, SPF, DMARC)',
      'Sertifikat shaffofligi (CT logs)',
      'Metama\'lumotlarni tozalash va maxfiylik',
      'Ochiq kod repozitoriylarida sir qidirish auditi',
      'Brand monitoring va soxta saytlarni topish',
      'Shaxsiy ma\'lumotlar sizishini tekshirish',
      'Hisobot tayyorlash metodologiyasi',
      'Amaliy OSINT himoya mashg\'uloti',
    ],
  },
  {
    name: 'SOC, SIEM & Log Tahlili',
    topics: [
      'Blue Team va SOC ishlash jarayoni',
      'Log yig\'ish va markazlashtirish',
      'Anomaliyalarni aniqlash qoidalari',
      'MITRE ATT&CK matritsasini o\'qish',
      'Xavf darajasini baholash (CVSS)',
      'Incident Response bosqichlari (NIST)',
      'Alert charchog\'ini kamaytirish',
      'Dashboard va ko\'rsatkichlar qurish',
      'Zararli IP va domenlarni bloklash',
      'Amaliy hodisaga javob mashqi',
    ],
  },
  {
    name: 'Cloud & Konteyner Xavfsizligi',
    topics: [
      'Bulut mas\'uliyat taqsimoti modeli',
      'IAM rollar va minimal ruxsatlar',
      'S3 / Storage bucket xavfsizligi',
      'Secrets Manager va .env boshqaruvi',
      'Docker image zaifliklarini tekshirish',
      'Non-root konteyner ishlatish',
      'Kubernetes tarmoq siyosatlari',
      'CI/CD pipeline xavfsizligi',
      'API kalitlarini aylantirish (rotation)',
      'Bulut arxitekturasini audit qilish',
    ],
  },
  {
    name: 'Digital Forensics & Recovery',
    topics: [
      'Dalillarni saqlash zanjiri qoidalari',
      'Disk va xotira tasvirlarini tahlil qilish',
      'Hash tekshiruvi bilan yaxlitlik',
      'Timeline rekonstruksiyasi',
      'Ransomware dan tiklanish rejasi',
      'Elektron pochta sarlavhalarini tekshirish',
      'Brauzer artefaktlarini o\'rganish',
      'Tizim tiklanishidan keyingi audit',
      'Huquqiy va korporativ hisobot',
      'Forensics amaliy keys',
    ],
  },
  {
    name: 'API & Mobil Ilova Xavfsizligi',
    topics: [
      'OWASP API Security Top 10',
      'GraphQL so\'rov chegaralari',
      'Webhook imzolarini tekshirish (HMAC)',
      'Android/iOS lokal xotira xavfsizligi',
      'Certificate Pinning asoslari',
      'Ilova ruxsatlarini qisqartirish',
      'Reverse engineering dan himoya',
      'Maxfiy kalitlarni mijoz kodida saqlamaslik',
      'Bug Bounty dasturlari qoidalari',
      'API xavfsizlik test rejasi',
    ],
  },
  {
    name: 'Professional Karyera & Sertifikat',
    topics: [
      'Axloqiy xaking hisoboti yozish',
      'Vulnerability Disclosure jarayoni',
      'Kiberxavfsizlik portfoliosini qurish',
      'CTF musobaqalarida qatnashish',
      'Security+ / CEH imtihon yo\'riqnomasi',
      'Suhbat savollariga tayyorgarlik',
      'DevSecOps madaniyatini joriy etish',
      'Jamoaviy tabletop mashg\'ulot',
      'Doimiy o\'qish manbalari',
      'Yakuniy imtihon: to\'liq himoya arxitekturasi',
    ],
  },
];

const FULLSTACK_MODULES: { name: string; topics: string[] }[] = [
  {
    name: 'Full-Stack asoslari (Bepul)',
    topics: [
      'Frontend va Backend arxitekturasi qanday bog\'lanadi',
      'W.Code da loyiha strukturasini to\'g\'ri tashkil qilish',
      'Vite + React + TypeScript loyiha yaratish',
      'Tailwind CSS bilan professional UI qurish',
      'API so\'rovlar (fetch) va CORS tushunchasi',
      'Node.js va Express bilan birinchi server',
      'GitHub ga loyihani yuklash (git push)',
      'Netlify ga frontend sayt joylash asoslari',
      'Render ga backend server joylash asoslari',
      'Amaliy loyiha: jonli Full-Stack veb ilova',
    ],
  },
  {
    name: 'Netlify Deploy Chuqur',
    topics: [
      'Netlify akkaunt va GitHub integratsiyasi',
      'Build komandasi va Publish katalog (dist)',
      'netlify.toml konfiguratsiya fayli',
      'SPA routing uchun _redirects sozlash',
      'Muhit o\'zgaruvchilarini kiritish',
      'Maxsus domen ulash va DNS yozuvlari',
      'Avtomatik HTTPS va SSL sertifikat',
      'Deploy Preview va rollback qilish',
      'Netlify Forms va serverless funksiyalar',
      'Netlify tezlik va kesh sozlamalari',
    ],
  },
  {
    name: 'Render Server Deploy Chuqur',
    topics: [
      'Render da Web Service yaratish',
      'package.json start va build skriptlari',
      'process.env.PORT ni to\'g\'ri tinglash',
      'render.yaml Infrastructure as Code',
      'Environment variables va maxfiy kalitlar',
      'Loglarni kuzatish va xatolarni topish',
      'Health check endpoint (/api/health)',
      'Ma\'lumotlar bazasi (PostgreSQL) ulash',
      'Cold start va uptime optimizatsiyasi',
      'Custom domain va avtomatik deploy',
    ],
  },
  {
    name: 'O\'z Serveringizni Yaratish',
    topics: [
      'Express ilovani production darajasiga tayyorlash',
      'Router va controller qatlamlari',
      'Rate limiter va xavfsizlik middleware',
      'Validatsiya va toza xato xabarlari',
      'Fayl saqlash va stream yuklab olish',
      'WebSocket bilan jonli yangilanishlar',
      'Cron va fon vazifalarini ishga tushirish',
      'API versiyalash (/api/v1)',
      'Swagger / OpenAPI hujjatlar',
      'Server stress-test asoslari',
    ],
  },
  {
    name: 'Ma\'lumotlar Bazalari & ORM',
    topics: [
      'PostgreSQL jadval dizayni',
      'Relatsion bog\'lanishlar (1:N, N:M)',
      'Drizzle / Prisma ORM bilan ishlash',
      'Migratsiyalarni boshqarish',
      'Indekslar va so\'rov optimizatsiyasi',
      'JSONB ustunlar bilan moslashuvchan sxema',
      'Zaxira nusxa va tiklash',
      'Redis keshlash asoslari',
      'Qidiruv va sahifalash (Pagination)',
      'Baza xavfsizligi qoidalari',
    ],
  },
  {
    name: 'Autentifikatsiya & Rollar',
    topics: [
      'Ro\'yxatdan o\'tish va kirish oqimlari',
      'scrypt / bcrypt bilan xavfsiz hashing',
      'Bearer token va Cookie sessiyalar farqi',
      'RBAC: Foydalanuvchi va Admin rollari',
      'Parolni tiklash jarayoni',
      'Brute-force ga qarshi qulflash tizimi',
      'Session tugashi va yangilash',
      'Frontend da himoyalangan sahifalar',
      'Audit log yozib borish',
      'Amaliy loyiha: to\'liq auth tizimi',
    ],
  },
  {
    name: 'To\'liq Frontend Tizimlar',
    topics: [
      'Komponent kutubxonasi va dizayn tokenlar',
      'Murakkab jadvallar, filtr va qidiruv',
      'Modal, drawer va toast bildirishnomalar',
      'Kengaytirilgan holat boshqaruvi',
      'Offline-ready holatlar va Skeleton UI',
      'Dark/Light mavzu arxitekturasi',
      'Foydalanuvchi qulayligi (Accessibility)',
      'Lazy loading va bundle hajmini kamaytirish',
      'Ko\'p tillilik (UZ/RU/EN) asoslari',
      'Amaliy loyiha: SaaS dashboard UI',
    ],
  },
  {
    name: 'To\'lov va Tashqi API Integratsiya',
    topics: [
      'Webhook arxitekturasi',
      'Telegram Bot API bilan bildirishnoma',
      'Email jo\'natish xizmatlari',
      'Fayl CDN va rasm optimallashtirish',
      'Qidiruv tizimlari bilan bog\'lash',
      'API kalitlarni serverda yashirish',
      'Retry va timeout strategiyalari',
      'To\'lov holatlarini tekshirish',
      'Foydalanuvchi hisob-kitob jurnali',
      'Amaliy integratsiya loyihasi',
    ],
  },
  {
    name: 'Testing & Debug',
    topics: [
      'Brauzer DevTools bilan tahlil',
      'Network tab va API xatolarini ko\'rish',
      'Unit testlar yozish asoslari',
      'API endpoint testlari',
      'TypeScript xatolarini tez hal qilish',
      'ESLint va kod standarti',
      'Performance profilini o\'lchash',
      'Lighthouse SEO va tezlik tekshiruvi',
      'Staging va Production muhitlari',
      'Reliz oldi nazorat ro\'yxati',
    ],
  },
  {
    name: 'VPS & Linux Production',
    topics: [
      'Ubuntu VPS server sotib olish va kirish',
      'PM2 bilan Node.js ni doimiy yurgizish',
      'Nginx reverse proxy konfiguratsiyasi',
      'Certbot bilan bepul SSL',
      'UFW firewall sozlash',
      'Git pull orqali yangilash skripti',
      'Swap xotira sozlash',
      'CPU va RAM monitoring',
      'Avtomatik log aylanishi',
      'Production server parvarishi',
    ],
  },
  {
    name: 'Yakuniy SaaS Mahsulot',
    topics: [
      'Mahsulot talablarini yozish',
      'UI/UX prototip tayyorlash',
      'Frontend + Backend integratsiyasi',
      'Admin boshqaruv panelini ulash',
      'Netlify + Render birgalikda deploy',
      'SEO va OpenGraph kartalar',
      'Analitika va foydalanuvchi oqimi',
      'Xavfsizlik ko\'rikdan o\'tkazish',
      'Loyiha taqdimoti va dokumentatsiya',
      'Bitiruv loyihasini ishga tushirish',
    ],
  },
];

function buildTrackLessons(
  track: TrackId,
  modules: { name: string; topics: string[] }[],
  ytPool: string[],
  levelMap?: (batch: number) => LessonRecord['level']
): LessonRecord[] {
  const result: LessonRecord[] = [];
  let num = 1;
  modules.forEach((mod, batchIndex) => {
    mod.topics.forEach((topic, idx) => {
      const ytId = ytPool[(batchIndex * 3 + idx) % ytPool.length];
      const durMin = 11 + ((num * 7) % 24);
      const durSec = String((num * 13) % 60).padStart(2, '0');
      const level = levelMap
        ? levelMap(batchIndex)
        : batchIndex < 2
          ? "Boshlang'ich"
          : batchIndex < 7
            ? "O'rta"
            : 'Professional';
      result.push({
        id: `${track}-${num}`,
        track,
        number: num,
        batchIndex,
        title: `${num}. ${topic}`,
        moduleName: mod.name,
        duration: `${durMin}:${durSec}`,
        youtubeId: ytId,
        description: `${mod.name} doirasida "${topic}" mavzusi bo'yicha amaliy video dars, kod misollari va topshiriqlar.`,
        level,
        isFree: batchIndex === 0, // First 10 lessons FREE
      });
      num += 1;
    });
  });
  return result;
}

export const TRACK_LESSONS: Record<TrackId, LessonRecord[]> = {
  wcode_kali: buildTrackLessons('wcode_kali', WCODE_MODULES, [...YT_CODING, ...YT_KALI_CYBER]),
  trading: buildTrackLessons('trading', TRADING_MODULES, SAFE_YT_TRADING),
  cyber: buildTrackLessons('cyber', CYBER_MODULES, YT_KALI_CYBER),
  fullstack: buildTrackLessons('fullstack', FULLSTACK_MODULES, SAFE_YT_DEPLOY),
};

export interface IdeTemplateFile {
  id: string;
  name: string;
  language: string;
  category: 'Frontend' | 'Backend' | 'Python' | 'SQL' | 'Kali & Bash' | 'PHP' | 'TypeScript';
  content: string;
}

export const WCODE_FILES: IdeTemplateFile[] = [
  {
    id: 'index-html',
    name: 'index.html',
    language: 'html',
    category: 'Frontend',
    content: `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>W.Code Jonli Loyiha</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, sans-serif;
      background: #0b1120;
      color: #f8fafc;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
    }
    .card {
      max-width: 520px;
      width: 100%;
      background: #111827;
      border: 1px solid #1f2937;
      border-radius: 16px;
      padding: 32px;
    }
    h1 { font-size: 26px; margin-bottom: 10px; }
    p { color: #94a3b8; line-height: 1.6; margin-bottom: 20px; }
    button {
      background: #2563eb;
      color: white;
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #1d4ed8; }
    #out { margin-top: 16px; color: #34d399; font-family: monospace; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Salom, W.Code!</h1>
    <p>Bu jonli HTML/CSS/JavaScript muharriri. Kodni o'zgartiring va "Ishga tushirish" tugmasini bosing.</p>
    <button onclick="testRun()">Sinash</button>
    <div id="out"></div>
  </div>
  <script>
    let count = 0;
    function testRun() {
      count++;
      document.getElementById('out').textContent = 'Natija #' + count + ' — kod muvaffaqiyatli ishladi!';
    }
  </script>
</body>
</html>`,
  },
  {
    id: 'server-ts',
    name: 'server.ts',
    language: 'typescript',
    category: 'Backend',
    content: `import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'W.Code Express Server',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/courses', (_req, res) => {
  res.json([
    { id: 1, name: 'W.Code & Kali Linux', freeLessons: 10 },
    { id: 2, name: 'Kiberxavfsizlik', freeLessons: 10 },
    { id: 3, name: 'Treding Akademiya', freeLessons: 10 },
  ]);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(\`Server \${PORT} portda ishga tushdi\`);
});`,
  },
  {
    id: 'app-py',
    name: 'security_check.py',
    language: 'python',
    category: 'Python',
    content: `import hashlib
import secrets

def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
    ).hex()
    return f"{salt}:{digest}"

def check_password_strength(pw: str) -> dict:
    checks = {
        "length_8_plus": len(pw) >= 8,
        "has_upper": any(c.isupper() for c in pw),
        "has_digit": any(c.isdigit() for c in pw),
        "has_symbol": any(not c.isalnum() for c in pw),
    }
    return {"passed": all(checks.values()), "checks": checks}

if __name__ == "__main__":
    print(check_password_strength("Wcode#2026"))`,
  },
  {
    id: 'audit-sh',
    name: 'system_audit.sh',
    language: 'bash',
    category: 'Kali & Bash',
    content: `#!/usr/bin/env bash
# Tizim holati va xavfsizlik tekshiruvi (Faqat o'z tizimingiz uchun)

echo "=== TIZIM MA'LUMOTI ==="
uname -a
whoami

echo "=== FAOL PORTLAR ==="
ss -tulnp 2>/dev/null || netstat -tuln

echo "=== DISK HOLATI ==="
df -h /

echo "=== FIREWALL HOLATI ==="
sudo ufw status 2>/dev/null || echo "ufw o'rnatilmagan"`,
  },
  {
    id: 'schema-sql',
    name: 'database.sql',
    language: 'sql',
    category: 'SQL',
    content: `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  birth_date DATE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  track VARCHAR(40) NOT NULL,
  title VARCHAR(160) NOT NULL,
  youtube_id VARCHAR(20) NOT NULL,
  is_free BOOLEAN DEFAULT FALSE
);

-- Xavfsiz parametrlangan qidiruv misoli
SELECT id, full_name, role
FROM users
WHERE role = $1
ORDER BY created_at DESC;`,
  },
  {
    id: 'api-php',
    name: 'api.php',
    language: 'php',
    category: 'PHP',
    content: `<?php
header('Content-Type: application/json; charset=utf-8');

$dsn = 'mysql:host=localhost;dbname=wcode;charset=utf8mb4';
// Xavfsiz PDO so'rov (SQL Injection ga qarshi)
function findUserByName(PDO $pdo, string $fullName): ?array {
    $stmt = $pdo->prepare('SELECT id, full_name, role FROM users WHERE full_name = :name LIMIT 1');
    $stmt->execute([':name' => $fullName]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    return $user ?: null;
}

echo json_encode(['status' => 'tayyor', 'message' => 'W.Code PHP API ishlamoqda']);`,
  },
  {
    id: 'types-ts',
    name: 'models.ts',
    language: 'typescript',
    category: 'TypeScript',
    content: `export interface CourseBundle {
  track: 'wcode_kali' | 'trading' | 'cyber' | 'fullstack';
  batchIndex: number;
  priceUzs: number;
  lessonCount: number;
}

export function calculateTotal(bundles: CourseBundle[], isAdminVerified: boolean): number {
  if (isAdminVerified) return 0;
  return bundles.reduce((sum, item) => sum + item.priceUzs, 0);
}`,
  },
];

export const CODE_LIBRARY: CodeSnippetItem[] = [
  // Terminal
  {
    id: 'term-ls',
    category: 'Terminal',
    title: 'Fayl va papkalarni batafsil ko\'rish',
    code: 'ls -la',
    explanation: 'Joriy papkadagi barcha fayllar, yashirin fayllar (.env, .git), ruxsatlar va hajmlarni ro\'yxat qilib chiqaradi.',
    exampleOutput: 'drwxr-xr-x  5 user user 4096 Dec 21 .  /  -rw-r--r-- 1 user user 1240 index.html',
  },
  {
    id: 'term-cd',
    category: 'Terminal',
    title: 'Papkalar orasida harakatlanish',
    code: 'cd ~/projects/wcode',
    explanation: 'Belgilangan papkaga o\'tadi. "cd .." bir daraja yuqoriga, "cd ~" bosh papkaga qaytaradi.',
  },
  {
    id: 'term-pwd',
    category: 'Terminal',
    title: 'Joriy to\'liq yo\'lni ko\'rsatish',
    code: 'pwd',
    explanation: 'Ayni damda terminal qaysi papkada turganini to\'liq manzil ko\'rinishida chiqaradi.',
    exampleOutput: '/home/kali/projects/wcode',
  },
  {
    id: 'term-mkdir',
    category: 'Terminal',
    title: 'Yangi ichma-ich papka yaratish',
    code: 'mkdir -p app/src/components',
    explanation: 'Bir buyruq bilan ichma-ich joylashgan bir nechta papkani yaratadi.',
  },
  {
    id: 'term-grep',
    category: 'Terminal',
    title: 'Fayllar ichidan matn qidirish',
    code: 'grep -rn "express" src/',
    explanation: 'src/ papkasi ichidagi barcha fayllardan "express" so\'zini qator raqami bilan topadi.',
  },
  {
    id: 'term-chmod',
    category: 'Terminal',
    title: 'Skriptga bajarilish ruxsatini berish',
    code: 'chmod +x deploy.sh && ./deploy.sh',
    explanation: 'deploy.sh fayliga ishga tushirish (execute) ruxsatini berib, darhol ishga tushiradi.',
  },
  {
    id: 'term-top',
    category: 'Terminal',
    title: 'Jarayonlar va CPU/RAM kuzatuvi',
    code: 'ps aux | grep node',
    explanation: 'Tizimda ishlayotgan barcha Node.js jarayonlarini va ularning PID raqamlarini ko\'rsatadi.',
  },
  {
    id: 'term-tar',
    category: 'Terminal',
    title: 'Loyihani arxivlash (Backup)',
    code: 'tar -czvf backup.tar.gz ./project',
    explanation: 'project papkasini siqilgan .tar.gz arxivga joylaydi — zaxira nusxa olish uchun qulay.',
  },
  {
    id: 'term-curl',
    category: 'Terminal',
    title: 'API endpointni terminaldan tekshirish',
    code: 'curl -i https://example.com/api/health',
    explanation: 'Server javob sarlavhalari (headers), status kodi (200/404/500) va JSON javobini ko\'rsatadi.',
  },
  {
    id: 'term-find',
    category: 'Terminal',
    title: 'Katta fayllarni topish',
    code: 'find . -type f -size +50M',
    explanation: '50 MB dan katta bo\'lgan barcha fayllarni joriy papka ichidan qidirib topadi.',
  },

  // Kali Linux
  {
    id: 'kali-update',
    category: 'Kali Linux',
    title: 'Kali tizimini to\'liq yangilash',
    code: 'sudo apt update && sudo apt full-upgrade -y',
    explanation: 'Paketlar ro\'yxatini yangilaydi va barcha tizim hamda xavfsizlik paketlarini oxirgi versiyaga o\'tkazadi.',
  },
  {
    id: 'kali-ip',
    category: 'Kali Linux',
    title: 'Tarmoq interfeyslari va IP manzil',
    code: 'ip -c a',
    explanation: 'Kompyuterdagi Wi-Fi, Ethernet va lokal tarmoq interfeyslarining IPv4/IPv6 manzillarini ko\'rsatadi.',
  },
  {
    id: 'kali-ss',
    category: 'Kali Linux',
    title: 'Ochiq portlarni tekshirish',
    code: 'ss -tulnp',
    explanation: 'Kompyuterda tinglayotgan (LISTEN) barcha TCP/UDP portlar va qaysi dastur ularni ochganini chiqaradi.',
  },
  {
    id: 'kali-nmap',
    category: 'Kali Linux',
    title: 'Lokal tarmoq xizmatlarini tekshirish (o\'z tarmog\'ingizda)',
    code: 'nmap -sV 127.0.0.1',
    explanation: 'Faqat ruxsat berilgan yoki o\'zingizning localhost/lab serveringizdagi ochiq port va xizmat versiyalarini aniqlaydi.',
  },
  {
    id: 'kali-dig',
    category: 'Kali Linux',
    title: 'DNS yozuvlarini tekshirish',
    code: 'dig example.com ANY +noall +answer',
    explanation: 'Domenning A, MX, NS va TXT DNS yozuvlarini ko\'rish uchun ishlatiladi.',
  },
  {
    id: 'kali-whois',
    category: 'Kali Linux',
    title: 'Domen egasi ma\'lumoti (OSINT)',
    code: 'whois example.com',
    explanation: 'Domen qachon ro\'yxatdan o\'tgani, registrator va server ma\'lumotlarini chiqaradi.',
  },
  {
    id: 'kali-ufw',
    category: 'Kali Linux',
    title: 'Firewall ni yoqish va himoyalash',
    code: 'sudo ufw default deny incoming && sudo ufw allow ssh && sudo ufw enable',
    explanation: 'Barcha kiruvchi ulanishlarni yopib, faqat ruxsat berilgan SSH/HTTPS portlarni ochiq qoldiradi.',
  },
  {
    id: 'kali-ssh',
    category: 'Kali Linux',
    title: 'SSH kalit yaratish (Parolsiz xavfsiz kirish)',
    code: 'ssh-keygen -t ed25519 -C "wcode-key"',
    explanation: 'Zamonaviy Ed25519 kriptografik kalit juftligini yaratadi — serverga xavfsiz kirish uchun standart.',
  },

  // W.Code Shortcuts
  {
    id: 'wcode-palette',
    category: 'W.Code',
    title: 'Buyruqlar palitrasi (Command Palette)',
    code: 'Ctrl + Shift + P',
    explanation: 'W.Code / VS Code dagi barcha buyruq, kengaytma va sozlamalarni tezkor qidirib ishga tushiradi.',
  },
  {
    id: 'wcode-quick-open',
    category: 'W.Code',
    title: 'Faylni tezkor ochish',
    code: 'Ctrl + P',
    explanation: 'Loyihadagi istalgan faylni nomi bo\'yicha bir necha harf yozib ochadi.',
  },
  {
    id: 'wcode-term',
    category: 'W.Code',
    title: 'Ichki terminalni ochish/yopish',
    code: 'Ctrl + `',
    explanation: 'Kod muharriridan chiqmasdan pastki terminal panelini ochadi yoki yopadi.',
  },
  {
    id: 'wcode-format',
    category: 'W.Code',
    title: 'Kodni avtomatik chiroyli formatlash',
    code: 'Shift + Alt + F',
    explanation: 'Barcha bo\'sh joylar, qavs va qatorlarni tartibli qilib tekislaydi.',
  },
  {
    id: 'wcode-multi',
    category: 'W.Code',
    title: 'Bir nechta joyga bir vaqtda yozish',
    code: 'Ctrl + D',
    explanation: 'Belgilangan so\'zning keyingi nusxasini ham tanlab, hammasini birga tahrirlaydi.',
  },

  // Frontend
  {
    id: 'fe-fetch',
    category: 'Frontend',
    title: 'Xavfsiz API so\'rov (async/await)',
    code: `const res = await fetch('/api/content');
if (!res.ok) throw new Error('Server xatosi');
const data = await res.json();`,
    explanation: 'Serverdan JSON ma\'lumot oladi va HTTP xatolik holatini albatta tekshiradi.',
  },
  {
    id: 'fe-grid',
    category: 'Frontend',
    title: 'Adaptiv CSS Grid maketi',
    code: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;',
    explanation: 'Ekran o\'lchamiga qarab kartochkalarni avtomatik 1, 2, 3 yoki 4 ustunga joylaydi.',
  },
  {
    id: 'fe-netlify',
    category: 'Frontend',
    title: 'Netlify SPA routing konfiguratsiyasi (netlify.toml)',
    code: `[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`,
    explanation: 'React/Vite saytingiz Netlify ga joylanganda sahifa yangilanganda 404 bermasligi uchun kerak.',
  },

  // Backend
  {
    id: 'be-express',
    category: 'Backend',
    title: 'Express REST endpoint yaratish',
    code: `app.get('/api/users', (req, res) => {
  res.status(200).json({ ok: true, users: [] });
});`,
    explanation: 'GET so\'rovini qabul qilib JSON javob qaytaruvchi sodda Express marshruti.',
  },
  {
    id: 'be-render',
    category: 'Backend',
    title: 'Render deploy konfiguratsiyasi (render.yaml)',
    code: `services:
  - type: web
    name: wcode-server
    env: node
    buildCommand: npm install && npm run build
    startCommand: npm start`,
    explanation: 'Loyihani Render.com serveriga avtomatik qurish va ishga tushirish sozlamasi.',
  },
  {
    id: 'be-scrypt',
    category: 'Backend',
    title: 'Parolni xavfsiz hashing (Node crypto.scrypt)',
    code: `const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(password, salt, 64).toString('hex');`,
    explanation: 'Parollarni ochiq matnda emas, balki tasodifiy tuz (salt) bilan scrypt orqali xeshlab saqlaydi.',
  },

  // Python
  {
    id: 'py-venv',
    category: 'Python',
    title: 'Virtual muhit yaratish va faollashtirish',
    code: 'python3 -m venv .venv && source .venv/bin/activate',
    explanation: 'Har bir Python loyiha paketlarini bir-biridan izolyatsiya qiladi.',
  },
  {
    id: 'py-server',
    category: 'Python',
    title: 'Tezkor lokal HTTP server',
    code: 'python3 -m http.server 8000',
    explanation: 'Joriy papkadagi HTML/CSS/JS fayllarni 8000 portda veb sayt sifatida darhol ochadi.',
  },
  {
    id: 'py-req',
    category: 'Python',
    title: 'Python da JSON API o\'qish',
    code: `import requests
data = requests.get("https://api.github.com/zen", timeout=10).text
print(data)`,
    explanation: 'Tashqi API dan timeout bilan xavfsiz ma\'lumot yuklab oladi.',
  },

  // SQL
  {
    id: 'sql-param',
    category: 'SQL',
    title: 'SQL Injection ga qarshi parametrlangan so\'rov',
    code: 'SELECT id, full_name FROM users WHERE id = $1;',
    explanation: 'Foydalanuvchi kiritgan qiymatni SQL satriga qo\'shmay, $1 parametri orqali xavfsiz uzatadi.',
  },
  {
    id: 'sql-join',
    category: 'SQL',
    title: 'Ikki jadvalni birlashtirish (INNER JOIN)',
    code: `SELECT u.full_name, i.title
FROM users u
INNER JOIN ideas i ON i.user_id = u.id;`,
    explanation: 'Foydalanuvchilar va ularning yuborgan start-up g\'oyalarini bitta jadvalda ko\'rsatadi.',
  },

  // Git
  {
    id: 'git-init',
    category: 'Git',
    title: 'Loyihani GitHub ga birinchi yuklash',
    code: 'git init && git add . && git commit -m "Birinchi versiya" && git branch -M main',
    explanation: 'Yangi repozitoriy yaratib, barcha fayllarni birinchi commit ga saqlaydi.',
  },
  {
    id: 'git-status',
    category: 'Git',
    title: 'O\'zgargan fayllarni ko\'rish',
    code: 'git status && git diff --stat',
    explanation: 'Qaysi fayllar qo\'shilgan, o\'zgargan yoki hali saqlanmaganini ko\'rsatadi.',
  },
  {
    id: 'git-undo',
    category: 'Git',
    title: 'Oxirgi commit ni xavfsiz bekor qilish (fayllarni saqlab)',
    code: 'git reset --soft HEAD~1',
    explanation: 'Kodlarni o\'chirmasdan faqat oxirgi commit ni qayta tahrirlash uchun orqaga qaytaradi.',
  },

  // Kiberxavfsizlik
  {
    id: 'sec-headers',
    category: 'Kiberxavfsizlik',
    title: 'Sayt xavfsizlik sarlavhalarini tekshirish',
    code: 'curl -sI https://example.com | grep -iE "strict-transport|content-security|x-content"',
    explanation: 'HSTS, CSP va X-Content-Type-Options himoya sarlavhalari yoqilganini tekshiradi.',
  },
  {
    id: 'sec-hash',
    category: 'Kiberxavfsizlik',
    title: 'Fayl butunligini SHA-256 bilan tekshirish',
    code: 'sha256sum fayl.zip',
    explanation: 'Yuklab olingan fayl o\'zgartirilmaganligini rasmiy nazorat summasi bilan solishtirish uchun.',
  },
  {
    id: 'sec-fail2ban',
    category: 'Kiberxavfsizlik',
    title: 'Brute-force hujumlarni bloklash holati',
    code: 'sudo fail2ban-client status sshd',
    explanation: 'SSH ga ketma-ket noto\'g\'ri parol tergan IP manzillar bloklanganini ko\'rsatadi.',
  },
  {
    id: 'sec-cert',
    category: 'Kiberxavfsizlik',
    title: 'SSL sertifikat amal qilish muddatini ko\'rish',
    code: 'openssl s_client -connect example.com:443 </dev/null 2>/dev/null | openssl x509 -noout -dates',
    explanation: 'Sayt HTTPS sertifikati qachon tugashini terminaldan aniq tekshiradi.',
  },
];

export const STARTUP_LESSONS = [
  {
    id: 'su-1',
    title: '1. Start-up g\'oya qanday topiladi?',
    duration: '14:20',
    youtubeId: 'Th8JoIan4dg',
    summary: 'Odamlarning real muammosini topish, bozorni tekshirish va birinchi mijozlar bilan suhbatlashish.',
  },
  {
    id: 'su-2',
    title: '2. MVP (Minimal mahsulot) ni 7 kunda qurish',
    duration: '18:05',
    youtubeId: 'CBYhVcO4WgI',
    summary: 'Katta byudjetsiz birinchi ishlaydigan mahsulot chiqarish va tez fikr-mulohaza yig\'ish.',
  },
  {
    id: 'su-3',
    title: '3. Start-up qanday foyda (daromad) qiladi?',
    duration: '16:40',
    youtubeId: 'bNpx7gpSqbY',
    summary: 'Obuna (SaaS), freemium, komissiya, B2B litsenziya va kurslar orqali monetizatsiya modellari.',
  },
  {
    id: 'su-4',
    title: '4. Birinchi 100 ta foydalanuvchini topish',
    duration: '21:10',
    youtubeId: 'z9bZufPHFLU',
    summary: 'Telegram kanallar, organik kontent, tavsiya dasturlari va shaxsiy sotuv strategiyasi.',
  },
  {
    id: 'su-5',
    title: '5. Unit iqtisodiyot: foyda va xarajat hisobi',
    duration: '15:30',
    youtubeId: 'PHe0bXAIuk0',
    summary: 'CAC (mijoz narxi), LTV (mijozdan daromad) va sof foyda marjasini to\'g\'ri hisoblash.',
  },
  {
    id: 'su-6',
    title: '6. Investor va hamkorlarga taqdimot (Pitch)',
    duration: '12:45',
    youtubeId: 'SB16xgtFmco',
    summary: '10 slaydli kuchli pitch deck tuzish va g\'oyani 2 daqiqada aniq tushuntirish.',
  },
];

export const WEB_BUILDER_STEPS = [
  {
    step: '01',
    title: 'Struktura va Maqsad',
    detail: 'Sayt kimga kerak, asosiy tugma (CTA) qayerda bo\'ladi va nechta sahifa kerakligini aniqlang.',
    code: 'pages: Home -> Courses -> Studio -> Profile',
  },
  {
    step: '02',
    title: 'Frontend (React + Tailwind)',
    detail: 'W.Code ichida HTML/CSS/React yordamida mobil va kompyuterga mos toza dizayn yarating.',
    code: 'npm create vite@latest my-site -- --template react-ts',
  },
  {
    step: '03',
    title: 'Backend va Ma\'lumotlar Bazasi',
    detail: 'Express API, foydalanuvchi login tizimi va xavfsiz ma\'lumotlar saqlashni qo\'shing.',
    code: 'app.post("/api/auth/login", verifyUser)',
  },
  {
    step: '04',
    title: 'Netlify va Render ga joylash',
    detail: 'Frontendni Netlify ga, backend serverni Render ga ulab, butun dunyoga ochiq havola oling.',
    code: 'git push origin main  ->  auto-deploy live',
  },
];
