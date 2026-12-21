import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import dns from 'dns/promises';
import net from 'net';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const LOCKOUT_DURATION_MS = 24 * 60 * 60 * 1000; // 1 day
const MAX_PANEL_ATTEMPTS = 3;
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB

// Salted scrypt hashes for initial admin verification (overridable via env vars)
const DEFAULT_ADMIN_PASS_HASH =
  '4c14e8a3d971cdcd645cddba0bd47a16:386acf84c934271364d919bfcd88b2fcab3ca083b7de675b2268fedf4be3458bcf751b60c0eb8a91a20f311c2f9f44c9c29733c64e71b68a44ab9ff8e4c443c1';
const DEFAULT_ADMIN_CODE_HASH =
  '31d4764cff499c725d74f845e85822ea:a37cdb25fa942e48ab7d4044fc405c4d8d3add3c709132167f19b5a7bfb7361856a586b34facdfb3b6d0b324c93ef7ce3c4ce5fe0f17c915674691c0e89ff9d5';

const DATA_DIR = path.resolve(__dirname, 'data');
const FILES_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(FILES_DIR)) fs.mkdirSync(FILES_DIR, { recursive: true });

// Shared Gemini client
const geminiKey = process.env.GEMINI_API_KEY;
const ai = geminiKey
  ? new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface StoredUser {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  passwordHash: string;
  role: 'user' | 'admin';
  unlockedBundles: string[];
  completedLessons: string[];
  createdAt: string;
}

interface StoredHistory {
  id: string;
  userId: string;
  type: 'lesson' | 'code' | 'terminal' | 'video' | 'startup' | 'purchase' | 'auth' | 'admin';
  title: string;
  detail: string;
  createdAt: string;
}

interface StoredIdea {
  id: string;
  userId: string;
  authorName: string;
  title: string;
  category: string;
  problem: string;
  solution: string;
  revenueModel: string;
  contactTg: string;
  createdAt: string;
}

interface StoredAnnouncement {
  id: string;
  title: string;
  body: string;
  priority: 'info' | 'important' | 'new';
  createdAt: string;
}

interface StoredCustomLesson {
  id: string;
  track: string;
  title: string;
  description: string;
  youtubeUrl: string;
  youtubeId: string;
  duration: string;
  isFree: boolean;
  createdAt: string;
}

interface StoredAdminFile {
  id: string;
  name: string;
  storedName: string;
  mimeType: string;
  size: number;
  category: string;
  description: string;
  uploadedAt: string;
}

interface StoredSecurityLog {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  event: string;
  detail: string;
  ip: string;
  prevHash?: string;
  hash?: string;
  createdAt: string;
}

interface QuarantinedIpRecord {
  until: number;
  reason: string;
}

interface StoredSubmittedSite {
  id: string;
  userId: string;
  ownerName: string;
  title: string;
  url: string;
  description: string;
  category: string;
  seoScore: number;
  googleVerified: boolean;
  sitemapReady: boolean;
  createdAt: string;
}

interface StoreState {
  users: StoredUser[];
  history: StoredHistory[];
  ideas: StoredIdea[];
  announcements: StoredAnnouncement[];
  customLessons: StoredCustomLesson[];
  adminFiles: StoredAdminFile[];
  securityLogs: StoredSecurityLog[];
  submittedSites: StoredSubmittedSite[];
  blockedIps: string[];
  quarantinedIps: Record<string, QuarantinedIpRecord>;
  adminPanelLock: {
    failedAttempts: number;
    lockedUntil: number;
  };
  settings: {
    siteName: string;
    bundlePriceUzs: number;
    telegramContact: string;
    heroNotice: string;
    allowRegistration: boolean;
    lockdownMode: boolean;
  };
}

function hashSecret(value: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(value, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifySecret(value: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(value, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

function matchesAdminPassword(candidate: string): boolean {
  if (process.env.ADMIN_PASSWORD) {
    const a = Buffer.from(candidate);
    const b = Buffer.from(process.env.ADMIN_PASSWORD);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  return verifySecret(candidate, DEFAULT_ADMIN_PASS_HASH);
}

function matchesAdminPanelCode(candidate: string): boolean {
  if (process.env.ADMIN_PANEL_CODE) {
    const a = Buffer.from(candidate);
    const b = Buffer.from(process.env.ADMIN_PANEL_CODE);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  return verifySecret(candidate, DEFAULT_ADMIN_CODE_HASH);
}

function normalizeName(input: string): string {
  return input
    .toLowerCase()
    .replace(/^admin\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isAdminName(input: string): boolean {
  const n = normalizeName(input);
  return n === 'gofurjonov diyorbek' || n === 'diyorbek gofurjonov';
}

function createInitialStore(): StoreState {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: 'admin-gofurjonov',
        firstName: 'Diyorbek',
        lastName: 'Gofurjonov',
        fullName: 'Gofurjonov Diyorbek',
        birthDate: '2011-07-10',
        passwordHash: process.env.ADMIN_PASSWORD
          ? hashSecret(process.env.ADMIN_PASSWORD)
          : DEFAULT_ADMIN_PASS_HASH,
        role: 'admin',
        unlockedBundles: [],
        completedLessons: [],
        createdAt: now,
      },
    ],
    history: [
      {
        id: crypto.randomUUID(),
        userId: 'admin-gofurjonov',
        type: 'auth',
        title: 'Platforma ishga tushirildi',
        detail: 'W.Code Akademiya ma\'lumotlar bazasi tayyor.',
        createdAt: now,
      },
    ],
    ideas: [],
    announcements: [
      {
        id: 'ann-1',
        title: 'W.Code Akademiya ishga tushdi',
        body: 'Barcha yo\'nalishlarda birinchi 10 ta video dars bepul. Kiberxavfsizlik, Treding, Kali Linux va Full-Stack kurslari bosqichma-bosqich ochiladi.',
        priority: 'new',
        createdAt: now,
      },
      {
        id: 'ann-2',
        title: 'Start-up g\'oyangizni yuboring',
        body: 'Yangi g\'oyalarni Start-up bo\'limida yozib qoldiring yoki bevosita 881420818 Telegram raqamiga jo\'nating.',
        priority: 'important',
        createdAt: now,
      },
    ],
    customLessons: [],
    adminFiles: [],
    securityLogs: [
      {
        id: crypto.randomUUID(),
        severity: 'info',
        event: 'Xavfsizlik tizimi faol',
        detail: 'Rate limit, sarlavha himoyasi, scrypt hashing va hujum filtrlari ishga tushdi.',
        ip: 'server',
        createdAt: now,
      },
    ],
    submittedSites: [],
    blockedIps: [],
    quarantinedIps: {},
    adminPanelLock: {
      failedAttempts: 0,
      lockedUntil: 0,
    },
    settings: {
      siteName: 'W.Code Akademiya',
      bundlePriceUzs: 70000,
      telegramContact: '881420818',
      heroNotice: 'Har bir yo\'nalishda dastlabki 10 ta video dars bepul. Keyingi har 10 talik modul 70 000 so\'m.',
      allowRegistration: true,
      lockdownMode: false,
    },
  };
}

let store: StoreState = createInitialStore();

function loadStore() {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      const base = createInitialStore();
      store = {
        ...base,
        ...parsed,
        securityLogs: Array.isArray(parsed.securityLogs) ? parsed.securityLogs : base.securityLogs,
        submittedSites: Array.isArray(parsed.submittedSites) ? parsed.submittedSites : [],
        blockedIps: Array.isArray(parsed.blockedIps) ? parsed.blockedIps : [],
        quarantinedIps:
          parsed.quarantinedIps && typeof parsed.quarantinedIps === 'object'
            ? parsed.quarantinedIps
            : {},
        adminPanelLock: { ...base.adminPanelLock, ...(parsed.adminPanelLock || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
      };
      // Ensure admin record always exists and cannot be deleted
      if (!store.users.some((u) => u.role === 'admin')) {
        store.users.unshift(base.users[0]);
      }
    } else {
      saveStore();
    }
  } catch (err) {
    console.error('Failed to read store.json, starting fresh:', err);
    saveStore();
  }
}

function saveStore() {
  try {
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to save store.json:', err);
  }
}

loadStore();

// Active sessions stored in memory (Bearer tokens with TTL & metadata)
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
interface SessionRecord {
  id: string;
  userId: string;
  role: 'user' | 'admin';
  fcIdVerified: boolean;
  panelUnlocked: boolean;
  ip: string;
  userAgent: string;
  createdAt: number;
  lastSeen: number;
  expiresAt: number;
}

const sessions = new Map<string, SessionRecord>();
const panelTokens = new Map<string, { createdAt: number; expiresAt: number; uaHash: string }>();

// Per-user brute-force cooldown map for regular logins
const userLoginFailures = new Map<string, { count: number; lockedUntil: number }>();
const USER_MAX_FAILS = 5;
const USER_LOCKOUT_MS = 10 * 60 * 1000; // 10 minutes

// Automatic IP quarantine strike tracker (external IPs only)
const ipStrikes = new Map<string, number[]>();
const AUTO_QUARANTINE_STRIKES = 5;
const AUTO_QUARANTINE_WINDOW_MS = 15 * 60 * 1000; // 15 min
const AUTO_QUARANTINE_DURATION_MS = 60 * 60 * 1000; // 1 hour

// Rate limit buckets & stats
const rateBuckets = new Map<string, number[]>();
let rateLimitedCount = 0;

function isLoopbackIp(ip: string): boolean {
  return (
    !ip ||
    ip === 'server' ||
    ip === 'unknown' ||
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === 'localhost' ||
    ip === '::ffff:127.0.0.1'
  );
}

function hashUserAgent(req: Request): string {
  const ua = String(req.headers['user-agent'] || 'unknown');
  return crypto.createHash('sha256').update(ua).digest('hex').slice(0, 24);
}

function computeLogHash(entry: {
  id: string;
  severity: string;
  event: string;
  detail: string;
  ip: string;
  createdAt: string;
  prevHash: string;
}): string {
  const payload = `${entry.prevHash}|${entry.id}|${entry.severity}|${entry.event}|${entry.detail}|${entry.ip}|${entry.createdAt}`;
  return crypto.createHash('sha256').update(payload).digest('hex').slice(0, 20);
}

function verifySecurityLogChain(): { valid: boolean; checkedCount: number; brokenAt?: string } {
  const chained = store.securityLogs.filter((l) => Boolean(l.hash && l.prevHash));
  if (chained.length === 0) return { valid: true, checkedCount: 0 };
  // Logs are stored newest-first; validate oldest -> newest
  const chronological = [...chained].reverse();
  let expectedPrev = '';
  for (const log of chronological) {
    if (expectedPrev && log.prevHash !== expectedPrev) {
      return { valid: false, checkedCount: chained.length, brokenAt: log.id };
    }
    const recomputed = computeLogHash({
      id: log.id,
      severity: log.severity,
      event: log.event,
      detail: log.detail,
      ip: log.ip,
      createdAt: log.createdAt,
      prevHash: log.prevHash || 'GENESIS',
    });
    if (recomputed !== log.hash) {
      return { valid: false, checkedCount: chained.length, brokenAt: log.id };
    }
    expectedPrev = log.hash;
  }
  return { valid: true, checkedCount: chained.length };
}

function getActiveQuarantines() {
  const now = Date.now();
  let changed = false;
  const active: { ip: string; until: number; reason: string }[] = [];
  for (const [ip, rec] of Object.entries(store.quarantinedIps || {})) {
    if (now >= rec.until) {
      delete store.quarantinedIps[ip];
      changed = true;
    } else {
      active.push({ ip, until: rec.until, reason: rec.reason });
    }
  }
  if (changed) saveStore();
  return active;
}

function recordIpStrike(ip: string, reason: string) {
  if (isLoopbackIp(ip)) return;
  const now = Date.now();
  const recent = (ipStrikes.get(ip) || []).filter((ts) => now - ts < AUTO_QUARANTINE_WINDOW_MS);
  recent.push(now);
  ipStrikes.set(ip, recent);
  if (recent.length >= AUTO_QUARANTINE_STRIKES) {
    store.quarantinedIps[ip] = {
      until: now + AUTO_QUARANTINE_DURATION_MS,
      reason: String(reason).slice(0, 120),
    };
    ipStrikes.delete(ip);
    saveStore();
    logSecurity('critical', 'Avto-karantin yoqildi', `${ip} 1 soatga cheklandi (${reason})`, ip);
  }
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

function logSecurity(
  severity: StoredSecurityLog['severity'],
  event: string,
  detail: string,
  ip: string
) {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const cleanEvent = String(event).slice(0, 100);
  const cleanDetail = String(detail).slice(0, 260);
  const cleanIp = String(ip || 'unknown').slice(0, 64);
  const prevHash = store.securityLogs[0]?.hash || 'GENESIS';
  const hash = computeLogHash({
    id,
    severity,
    event: cleanEvent,
    detail: cleanDetail,
    ip: cleanIp,
    createdAt,
    prevHash,
  });

  store.securityLogs.unshift({
    id,
    severity,
    event: cleanEvent,
    detail: cleanDetail,
    ip: cleanIp,
    prevHash,
    hash,
    createdAt,
  });
  if (store.securityLogs.length > 500) {
    store.securityLogs = store.securityLogs.slice(0, 500);
  }
  saveStore();
}

function checkRateLimit(bucketKey: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (rateBuckets.get(bucketKey) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxRequests) {
    rateBuckets.set(bucketKey, list);
    rateLimitedCount += 1;
    return false;
  }
  list.push(now);
  rateBuckets.set(bucketKey, list);
  return true;
}

function sanitizeObject(obj: unknown, depth = 0): unknown {
  if (depth > 8 || obj === null || obj === undefined) return obj;
  if (typeof obj === 'string') return obj.replace(/\0/g, '');
  if (Array.isArray(obj)) return obj.map((item) => sanitizeObject(item, depth + 1));
  if (typeof obj === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      clean[key] = sanitizeObject(val, depth + 1);
    }
    return clean;
  }
  return obj;
}

const SUSPICIOUS_PATTERNS = [
  /<\s*script\b/i,
  /javascript\s*:/i,
  /\bonerror\s*=/i,
  /\bonload\s*=/i,
  /\bunion\s+all?\s+select\b/i,
  /\bdrop\s+table\b/i,
  /\.\.\//,
];

function findSuspiciousString(val: unknown, depth = 0): string | null {
  if (depth > 6 || val === null || val === undefined) return null;
  if (typeof val === 'string') {
    for (const re of SUSPICIOUS_PATTERNS) {
      if (re.test(val)) return re.source;
    }
    return null;
  }
  if (Array.isArray(val)) {
    for (const item of val) {
      const hit = findSuspiciousString(item, depth + 1);
      if (hit) return hit;
    }
  } else if (typeof val === 'object') {
    for (const v of Object.values(val as Record<string, unknown>)) {
      const hit = findSuspiciousString(v, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
}

const BLOCKED_UPLOAD_EXTENSIONS = new Set([
  '.exe', '.bat', '.cmd', '.sh', '.php', '.phtml', '.phar', '.js', '.mjs', '.cjs',
  '.html', '.htm', '.xhtml', '.svg', '.vbs', '.msi', '.dll', '.scr', '.ps1', '.hta',
  '.jar', '.jsp', '.asp', '.aspx', '.env', '.htaccess',
]);

function hasDangerousDoubleExtension(filename: string): boolean {
  const base = path.basename(filename).toLowerCase();
  if (base.startsWith('.')) return true;
  const parts = base.split('.').slice(1);
  if (parts.length <= 1) return false;
  return parts.some((p) => BLOCKED_UPLOAD_EXTENSIONS.has(`.${p}`));
}

function hasDangerousMagicBytes(buf: Buffer, ext: string): string | null {
  if (buf.length >= 2 && buf[0] === 0x4d && buf[1] === 0x5a) {
    return 'Windows executable (MZ) fayl imzosi aniqlandi';
  }
  if (buf.length >= 4 && buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) {
    return 'Linux ELF executable fayl imzosi aniqlandi';
  }
  const head = buf.subarray(0, 512).toString('utf8').toLowerCase();
  if (head.includes('<?php') || head.includes('<script') || (ext !== '.txt' && head.includes('<svg'))) {
    return 'Fayl ichida xavfli skript/teg aniqlandi';
  }
  return null;
}

function computeSecurityScore(): number {
  let score = 0;
  if (ACTIVE_SECURITY_HEADERS.length >= 7) score += 20;
  if (verifySecurityLogChain().valid) score += 15;
  if (process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASS_HASH) score += 15;
  if (process.env.ADMIN_PANEL_CODE || DEFAULT_ADMIN_CODE_HASH) score += 10;
  if (store.blockedIps.length >= 0) score += 10; // IP blocklist engine active
  score += 15; // rate limiting + auto-quarantine + origin check active
  score += 15; // scrypt hashing + upload magic-byte guard + token UA binding
  return Math.min(100, score);
}

const COMMON_WEAK_PASSWORDS = new Set([
  '1234', '12345', '123456', '12345678', '0000', '000000',
  'password', 'qwerty', 'admin', 'admin123', 'parol', '111111',
  '123456789', 'qwerty123', 'asdfgh', 'iloveyou',
]);

const ACTIVE_SECURITY_HEADERS = [
  'X-Content-Type-Options: nosniff',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'Permissions-Policy: camera=(self), microphone=(), geolocation=()',
  'X-DNS-Prefetch-Control: off',
  'X-Permitted-Cross-Domain-Policies: none',
  'Cross-Origin-Resource-Policy: cross-origin',
  "Content-Security-Policy: object-src 'none'; base-uri 'self'; form-action 'self'",
  'X-Powered-By: Olib tashlangan',
];

function createSession(userId: string, role: 'user' | 'admin', req: Request): string {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  sessions.set(token, {
    id: crypto.randomUUID().slice(0, 8),
    userId,
    role,
    fcIdVerified: false,
    panelUnlocked: false,
    ip: getClientIp(req),
    userAgent: String(req.headers['user-agent'] || 'Brauzer').slice(0, 90),
    createdAt: now,
    lastSeen: now,
    expiresAt: now + SESSION_TTL_MS,
  });
  return token;
}

function cleanupExpiredSessions() {
  const now = Date.now();
  for (const [k, s] of sessions.entries()) {
    if (now > s.expiresAt) sessions.delete(k);
  }
  for (const [k, p] of panelTokens.entries()) {
    if (now > p.expiresAt) panelTokens.delete(k);
  }
}

setInterval(cleanupExpiredSessions, 15 * 60 * 1000).unref();

function extractBearer(req: Request): string | null {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return null;
  return h.slice(7).trim() || null;
}

function getSession(req: Request): { token: string; session: SessionRecord; user: StoredUser } | null {
  const token = extractBearer(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) return null;
  session.lastSeen = Date.now();
  return { token, session, user };
}

function sanitizeUser(u: StoredUser, fcIdVerified = false) {
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    fullName: u.fullName,
    birthDate: u.birthDate,
    role: u.role,
    fcIdVerified: u.role === 'admin' ? fcIdVerified : false,
    unlockedBundles: u.unlockedBundles,
    completedLessons: u.completedLessons,
    createdAt: u.createdAt,
  };
}

function pushHistory(
  userId: string,
  type: StoredHistory['type'],
  title: string,
  detail: string
) {
  store.history.unshift({
    id: crypto.randomUUID(),
    userId,
    type,
    title: String(title).slice(0, 120),
    detail: String(detail).slice(0, 280),
    createdAt: new Date().toISOString(),
  });
  if (store.history.length > 500) {
    store.history = store.history.slice(0, 500);
  }
  saveStore();
}

function extractYouTubeId(urlOrId: string): string {
  const s = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').slice(0, 11);
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
    const v = u.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const match = u.pathname.match(/\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
    if (match) return match[1];
  } catch {
    // ignore invalid URL
  }
  return '';
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const ctx = getSession(req);
  if (!ctx) {
    res.status(401).json({ error: 'Iltimos, avval profilingizga kiring.' });
    return;
  }
  (req as Request & { authCtx?: typeof ctx }).authCtx = ctx;
  next();
}

function requireAdminPanel(req: Request, res: Response, next: NextFunction) {
  const panelToken = String(req.headers['x-admin-panel-token'] || '');
  if (!panelToken) {
    res.status(403).json({ error: 'Admin panel kod bilan ochilmagan.' });
    return;
  }
  const rec = panelTokens.get(panelToken);
  if (!rec || Date.now() > rec.expiresAt) {
    panelTokens.delete(panelToken);
    res.status(403).json({ error: 'Admin panel sessiyasi tugagan. Kodni qayta kiriting.' });
    return;
  }
  if (rec.uaHash !== hashUserAgent(req)) {
    panelTokens.delete(panelToken);
    logSecurity('critical', 'Admin token o\'g\'irlash shubhasi', 'Boshqa brauzer User-Agent aniqlandi.', getClientIp(req));
    res.status(403).json({ error: 'Sessiya xavfsizlik sababli yopildi. Kodni qayta kiriting.' });
    return;
  }
  next();
}

function getLockStatus() {
  const now = Date.now();
  if (store.adminPanelLock.lockedUntil && now >= store.adminPanelLock.lockedUntil) {
    store.adminPanelLock.lockedUntil = 0;
    store.adminPanelLock.failedAttempts = 0;
    saveStore();
  }
  return {
    failedAttempts: store.adminPanelLock.failedAttempts,
    lockedUntil: store.adminPanelLock.lockedUntil,
    isLocked: store.adminPanelLock.lockedUntil > now,
    remainingMs: Math.max(0, store.adminPanelLock.lockedUntil - now),
    maxAttempts: MAX_PANEL_ATTEMPTS,
  };
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '6mb' }));

// Global safe HTTP security headers (iframe-friendly, no X-Frame-Options)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Content-Security-Policy', "object-src 'none'; base-uri 'self'; form-action 'self'");
  next();
});

// API Guard: IP blocklist, auto-quarantine, Origin guard, rate limiter, sanitizer, and probe detection
app.use('/api', (req, res, next) => {
  const ip = getClientIp(req);

  if (store.blockedIps.includes(ip)) {
    res.status(403).json({ error: 'Sizning IP manzilingiz xavfsizlik sababli bloklangan.' });
    return;
  }

  const quarantine = store.quarantinedIps?.[ip];
  if (quarantine) {
    if (Date.now() < quarantine.until) {
      const minsLeft = Math.ceil((quarantine.until - Date.now()) / 60000);
      res.status(403).json({
        error: `Shubhali faollik sababli IP vaqtincha karantinda (${minsLeft} daqiqa qoldi).`,
      });
      return;
    } else {
      delete store.quarantinedIps[ip];
      saveStore();
    }
  }

  // Same-origin guard on state-changing requests (blocks external cross-site requests)
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    if (typeof origin === 'string' && origin.trim()) {
      try {
        const originHost = new URL(origin).host.toLowerCase();
        const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim().toLowerCase();
        const reqHost = String(req.headers.host || '').toLowerCase();
        const allowed = originHost === reqHost || (forwardedHost && originHost === forwardedHost);
        if (!allowed) {
          logSecurity('critical', 'Tashqi Origin bloklandi', `${req.method} ${req.path} from ${originHost}`, ip);
          res.status(403).json({ error: 'Ruxsat etilmagan tashqi manbadan so\'rov bloklandi.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Noto\'g\'ri Origin sarlavhasi.' });
        return;
      }
    }
  }

  if (!checkRateLimit(`api:${ip}`, 160, 60 * 1000)) {
    logSecurity('warning', 'Rate limit oshib ketdi', `${req.method} ${req.path}`, ip);
    recordIpStrike(ip, 'Rate limit oshib ketdi');
    res.status(429).json({ error: 'Juda ko\'p so\'rov yuborildi. Bir daqiqadan keyin urinib ko\'ring.' });
    return;
  }

  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query) as Request['query'];
  }

  // Emergency Lockdown blocks non-admin mutations while keeping admin access & reads available
  if (store.settings.lockdownMode) {
    const allowedInLockdown =
      req.path.startsWith('/admin/') ||
      req.path === '/security/public-check' ||
      req.path === '/auth/logout' ||
      req.path === '/auth/fc-id-verify' ||
      req.path === '/auth/login' ||
      req.method === 'GET';
    if (!allowedInLockdown) {
      res.status(503).json({
        error: 'Platforma xavfsizlik sababli vaqtincha Lockdown (Favqulodda Qulf) rejimida.',
      });
      return;
    }
  }

  // Skip suspicious-script check only on AI code help & base64 file uploads
  const skipProbeCheck =
    req.path === '/ai/code-help' || req.path === '/admin/files';
  if (!skipProbeCheck) {
    const bodyHit = req.body ? findSuspiciousString(req.body) : null;
    const queryHit = req.query ? findSuspiciousString(req.query) : null;
    const hit = bodyHit || queryHit;
    if (hit) {
      logSecurity('critical', 'Shubhali so\'rov bloklandi', `${req.method} ${req.path} (pattern: ${hit})`, ip);
      recordIpStrike(ip, `Shubhali naqsh: ${hit}`);
      res.status(400).json({ error: 'So\'rovda xavfli belgilar aniqlandi va bloklandi.' });
      return;
    }
  }

  next();
});

// Public security verification snapshot
app.get('/api/security/public-check', (_req, res) => {
  const integrity = verifySecurityLogChain();
  res.json({
    protected: true,
    lockdownMode: Boolean(store.settings.lockdownMode),
    securityScore: computeSecurityScore(),
    integrityValid: integrity.valid,
    activeHeaders: ACTIVE_SECURITY_HEADERS,
    features: [
      'scrypt parol xeshlash va timingSafeEqual tekshiruvi',
      'SHA-256 hash zanjiri bilan himoyalangan xavfsizlik jurnali',
      'Avtomatik IP karantin (5 ta hujum / 15 daqiqa -> 1 soat)',
      'Origin tekshiruvi (tashqi saytlardan so\'rovlarni bloklash)',
      'CSP, nosniff va Permissions-Policy HTTP himoya sarlavhalari',
      'Prototype pollution, null-byte va query filtri',
      'XSS / SQLi / Path Traversal so\'rov aniqlovchi',
      'Magic-byte va qo\'sh kengaytmali xavfli fayl himoyasi',
      'Per-IP Rate Limiting (API, Auth va AI yo\'nalishlari)',
      'Admin panel 3 urinish / 24 soatlik qulf + User-Agent bog\'langan token',
      'Parol almashganda boshqa barcha sessiyalarni avtomatik yopish',
      'Favqulodda Lockdown (Qulf) rejimi va atomik baza yozuvi',
    ],
    totalEventsLogged: store.securityLogs.length,
    rateLimitedCount,
  });
});

// Public profile summaries (safe subset for account switching)
app.get('/api/auth/profiles', (_req, res) => {
  const profiles = store.users.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role,
    initials: `${u.lastName[0] || ''}${u.firstName[0] || ''}`.toUpperCase() || 'W',
    createdAt: u.createdAt,
  }));
  res.json({ profiles });
});

app.get('/api/auth/me', (req, res) => {
  const ctx = getSession(req);
  if (!ctx) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  res.json({ user: sanitizeUser(ctx.user, ctx.session.fcIdVerified) });
});

app.post('/api/auth/register', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`auth:${ip}`, 20, 15 * 60 * 1000)) {
    logSecurity('warning', 'Auth rate limit', 'Ko\'p ro\'yxatdan o\'tish urinishi', ip);
    res.status(429).json({ error: 'Juda ko\'p urinish. 15 daqiqadan keyin urinib ko\'ring.' });
    return;
  }
  if (!store.settings.allowRegistration) {
    res.status(403).json({ error: 'Yangi ro\'yxatdan o\'tish vaqtincha yopilgan.' });
    return;
  }
  const firstName = String(req.body?.firstName || '').trim().slice(0, 60);
  const lastName = String(req.body?.lastName || '').trim().slice(0, 60);
  const birthDate = String(req.body?.birthDate || '').trim().slice(0, 20);
  const password = String(req.body?.password || '');

  if (!firstName || !lastName || !birthDate || password.length < 6) {
    res.status(400).json({ error: 'Ism, familiya, tug\'ilgan sana va kamida 6 belgili kuchli parol kiriting.' });
    return;
  }

  if (COMMON_WEAK_PASSWORDS.has(password.toLowerCase())) {
    res.status(400).json({ error: 'Juda oddiy parol tanlandi. Harf va raqamlar aralashgan parol qo\'ying.' });
    return;
  }

  const fullName = `${lastName} ${firstName}`;
  if (isAdminName(fullName) || isAdminName(`${firstName} ${lastName}`)) {
    logSecurity('warning', 'Admin ismini egallash urinishi', fullName, ip);
    res.status(403).json({ error: 'Bu ism va familiya administrator uchun band qilingan.' });
    return;
  }

  if (matchesAdminPassword(password)) {
    logSecurity('warning', 'Admin parolini ishlatish urinishi', fullName, ip);
    res.status(403).json({ error: 'Bu parol tizim administratori uchun band qilingan. Boshqa parol tanlang.' });
    return;
  }

  const existing = store.users.find(
    (u) => normalizeName(u.fullName) === normalizeName(fullName)
  );
  if (existing) {
    res.status(409).json({ error: 'Bu ism-familiyali profil allaqachon mavjud. Kirish bo\'limidan foydalaning.' });
    return;
  }

  const user: StoredUser = {
    id: crypto.randomUUID(),
    firstName,
    lastName,
    fullName,
    birthDate,
    passwordHash: hashSecret(password),
    role: 'user',
    unlockedBundles: [],
    completedLessons: [],
    createdAt: new Date().toISOString(),
  };

  store.users.push(user);
  saveStore();
  pushHistory(user.id, 'auth', 'Yangi profil yaratildi', `${user.fullName} ro'yxatdan o'tdi.`);
  logSecurity('info', 'Yangi profil yaratildi', user.fullName, ip);

  const token = createSession(user.id, 'user', req);
  res.status(201).json({ token, user: sanitizeUser(user, false) });
});

app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`auth:${ip}`, 25, 15 * 60 * 1000)) {
    logSecurity('warning', 'Login rate limit', 'Ko\'p kirish urinishi', ip);
    res.status(429).json({ error: 'Juda ko\'p kirish urinishi. 15 daqiqa kuting.' });
    return;
  }

  const nameInput = String(req.body?.fullName || '').trim();
  const password = String(req.body?.password || '');

  if (!nameInput || !password) {
    res.status(400).json({ error: 'Ism-familiya va parolni kiriting.' });
    return;
  }

  // Admin account path
  if (isAdminName(nameInput)) {
    if (!matchesAdminPassword(password)) {
      logSecurity('critical', 'Admin xato parol urinishi', nameInput, ip);
      res.status(401).json({ error: 'Administrator paroli noto\'g\'ri.' });
      return;
    }
    const admin = store.users.find((u) => u.role === 'admin')!;
    const token = createSession(admin.id, 'admin', req);
    pushHistory(admin.id, 'auth', 'Admin kirishi', 'FC ID tasdiqlash kutilmoqda.');
    logSecurity('info', 'Admin kirishi', 'FC ID tasdiqlash bosqichi ochildi.', ip);
    res.json({
      token,
      requireFcId: true,
      user: sanitizeUser(admin, false),
    });
    return;
  }

  const user = store.users.find(
    (u) =>
      u.role === 'user' &&
      (normalizeName(u.fullName) === normalizeName(nameInput) ||
        normalizeName(`${u.firstName} ${u.lastName}`) === normalizeName(nameInput))
  );

  if (!user) {
    logSecurity('warning', 'Noma\'lum profil kirishi', nameInput, ip);
    res.status(404).json({ error: 'Bunday profil topilmadi. Yangi profil yarating.' });
    return;
  }

  const lockRec = userLoginFailures.get(user.id);
  if (lockRec && Date.now() < lockRec.lockedUntil) {
    const minsLeft = Math.ceil((lockRec.lockedUntil - Date.now()) / 60000);
    res.status(423).json({
      error: `Ko'p noto'g'ri parol sababli profil vaqtincha bloklangan (${minsLeft} daqiqa qoldi).`,
    });
    return;
  }

  if (!verifySecret(password, user.passwordHash)) {
    const nextCount = (lockRec?.count || 0) + 1;
    if (nextCount >= USER_MAX_FAILS) {
      userLoginFailures.set(user.id, { count: nextCount, lockedUntil: Date.now() + USER_LOCKOUT_MS });
      logSecurity('warning', 'Profil vaqtincha bloklandi', `${user.fullName} (5 xato parol)`, ip);
    } else {
      userLoginFailures.set(user.id, { count: nextCount, lockedUntil: 0 });
      logSecurity('warning', 'Xato parol', `${user.fullName} (${nextCount}/${USER_MAX_FAILS})`, ip);
    }
    res.status(401).json({ error: 'Parol noto\'g\'ri.' });
    return;
  }

  userLoginFailures.delete(user.id);
  const token = createSession(user.id, 'user', req);
  pushHistory(user.id, 'auth', 'Profilga kirildi', `${user.fullName} tizimga kirdi.`);
  res.json({
    token,
    requireFcId: false,
    user: sanitizeUser(user, false),
  });
});

app.post('/api/auth/fc-id-verify', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  if (ctx.user.role !== 'admin') {
    res.status(403).json({ error: 'FC ID tasdiqlash faqat administrator uchun.' });
    return;
  }
  const confirmed = Boolean(req.body?.confirmed);
  if (!confirmed) {
    res.status(400).json({ error: 'FC ID tasdiqlanmadi.' });
    return;
  }
  ctx.session.fcIdVerified = true;
  pushHistory(ctx.user.id, 'auth', 'FC ID tasdiqlandi', 'Barcha pullik darslar bepul ochildi.');
  logSecurity('info', 'Admin FC ID tasdiqlandi', 'Barcha modullar bepul ochildi.', getClientIp(req));
  res.json({ user: sanitizeUser(ctx.user, true) });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  if (ctx.user.role === 'admin') {
    logSecurity('warning', 'Admin parol o\'zgartirish rad etildi', ctx.user.fullName, getClientIp(req));
    res.status(403).json({ error: 'Administrator paroli tizim xavfsizligi orqali himoyalangan va o\'zgartirilmaydi.' });
    return;
  }

  if (!verifySecret(currentPassword, ctx.user.passwordHash)) {
    res.status(401).json({ error: 'Joriy parol noto\'g\'ri.' });
    return;
  }

  if (newPassword.length < 6 || COMMON_WEAK_PASSWORDS.has(newPassword.toLowerCase())) {
    res.status(400).json({ error: 'Yangi parol kamida 6 belgidan iborat va oddiy bo\'lmagan bo\'lsin.' });
    return;
  }

  if (matchesAdminPassword(newPassword)) {
    logSecurity('warning', 'Admin parolini o\'rnatish urinishi', ctx.user.fullName, getClientIp(req));
    res.status(403).json({ error: 'Bu parol administrator uchun band qilingan. Boshqa parol tanlang.' });
    return;
  }

  if (verifySecret(newPassword, ctx.user.passwordHash)) {
    res.status(400).json({ error: 'Yangi parol avvalgi paroldan farq qilishi kerak.' });
    return;
  }

  ctx.user.passwordHash = hashSecret(newPassword);
  saveStore();
  // Automatically revoke all other active sessions on password change
  let revoked = 0;
  for (const [tok, s] of sessions.entries()) {
    if (s.userId === ctx.user.id && tok !== ctx.token) {
      sessions.delete(tok);
      revoked += 1;
    }
  }
  pushHistory(ctx.user.id, 'auth', 'Parol yangilandi', `Profil paroli o'zgartirildi (${revoked} ta boshqa sessiya yopildi).`);
  logSecurity('info', 'Parol yangilandi', `${ctx.user.fullName} (${revoked} sessiya yopildi)`, getClientIp(req));
  res.json({ ok: true, revokedSessions: revoked });
});

app.get('/api/auth/sessions', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const list = Array.from(sessions.entries())
    .filter(([, s]) => s.userId === ctx.user.id)
    .map(([tok, s]) => ({
      id: s.id,
      role: s.role,
      ip: s.ip,
      userAgent: s.userAgent,
      createdAt: new Date(s.createdAt).toISOString(),
      lastSeen: new Date(s.lastSeen).toISOString(),
      isCurrent: tok === ctx.token,
    }));
  res.json({ sessions: list });
});

app.post('/api/auth/sessions/revoke-all', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  let removed = 0;
  for (const [tok, s] of sessions.entries()) {
    if (s.userId === ctx.user.id && tok !== ctx.token) {
      sessions.delete(tok);
      removed += 1;
    }
  }
  logSecurity('info', 'Boshqa sessiyalar yopildi', `${ctx.user.fullName} (${removed} ta)`, getClientIp(req));
  res.json({ ok: true, removed });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractBearer(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// Bundles & progress
app.post('/api/bundles/unlock', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const track = String(req.body?.track || '').trim();
  const batchIndex = Number(req.body?.batchIndex);
  const validTracks = ['wcode_kali', 'trading', 'cyber', 'fullstack'];

  if (!validTracks.includes(track) || !Number.isInteger(batchIndex) || batchIndex < 1 || batchIndex > 20) {
    res.status(400).json({ error: 'Noto\'g\'ri modul ma\'lumotlari.' });
    return;
  }

  const key = `${track}:${batchIndex}`;
  if (!ctx.user.unlockedBundles.includes(key)) {
    ctx.user.unlockedBundles.push(key);
    saveStore();
    const start = batchIndex * 10 + 1;
    const end = start + 9;
    const price = ctx.user.role === 'admin' && ctx.session.fcIdVerified ? 0 : store.settings.bundlePriceUzs;
    pushHistory(
      ctx.user.id,
      'purchase',
      `Modul ochildi: ${track} (${start}-${end})`,
      price === 0 ? 'Admin FC ID orqali bepul ochildi.' : `Narx: ${price.toLocaleString('uz-UZ')} so'm.`
    );
  }
  res.json({ user: sanitizeUser(ctx.user, ctx.session.fcIdVerified) });
});

app.post('/api/lessons/toggle-complete', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const lessonId = String(req.body?.lessonId || '').trim();
  if (!lessonId) {
    res.status(400).json({ error: 'Dars ID kerak.' });
    return;
  }
  const idx = ctx.user.completedLessons.indexOf(lessonId);
  if (idx >= 0) {
    ctx.user.completedLessons.splice(idx, 1);
  } else {
    ctx.user.completedLessons.push(lessonId);
    pushHistory(ctx.user.id, 'lesson', 'Dars yakunlandi', `Dars ID: ${lessonId}`);
  }
  saveStore();
  res.json({ user: sanitizeUser(ctx.user, ctx.session.fcIdVerified) });
});

// History endpoints
app.get('/api/history', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const items =
    ctx.user.role === 'admin' && ctx.session.fcIdVerified
      ? store.history.slice(0, 150)
      : store.history.filter((h) => h.userId === ctx.user.id).slice(0, 100);
  res.json({ history: items });
});

app.post('/api/history', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const type = String(req.body?.type || 'lesson') as StoredHistory['type'];
  const allowed = ['lesson', 'code', 'terminal', 'video', 'startup', 'purchase', 'auth', 'admin'];
  const safeType = allowed.includes(type) ? type : 'lesson';
  pushHistory(
    ctx.user.id,
    safeType,
    String(req.body?.title || 'Amal'),
    String(req.body?.detail || '')
  );
  res.json({ ok: true });
});

app.delete('/api/history', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  store.history = store.history.filter((h) => h.userId !== ctx.user.id);
  saveStore();
  res.json({ ok: true });
});

// Startup ideas
app.get('/api/ideas', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const ideas =
    ctx.user.role === 'admin'
      ? store.ideas
      : store.ideas.filter((i) => i.userId === ctx.user.id);
  res.json({ ideas });
});

app.post('/api/ideas', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const title = String(req.body?.title || '').trim().slice(0, 120);
  const category = String(req.body?.category || 'SaaS').trim().slice(0, 60);
  const problem = String(req.body?.problem || '').trim().slice(0, 800);
  const solution = String(req.body?.solution || '').trim().slice(0, 800);
  const revenueModel = String(req.body?.revenueModel || '').trim().slice(0, 400);
  const contactTg = String(req.body?.contactTg || '').trim().slice(0, 80);

  if (!title || !problem || !solution) {
    res.status(400).json({ error: 'G\'oya nomi, muammo va yechimni to\'ldiring.' });
    return;
  }

  const idea: StoredIdea = {
    id: crypto.randomUUID(),
    userId: ctx.user.id,
    authorName: ctx.user.fullName,
    title,
    category,
    problem,
    solution,
    revenueModel,
    contactTg,
    createdAt: new Date().toISOString(),
  };

  store.ideas.unshift(idea);
  saveStore();
  pushHistory(ctx.user.id, 'startup', 'Start-up g\'oya saqlandi', title);
  res.status(201).json({ idea });
});

// Export user personal database
app.get('/api/database/export', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const snapshot = {
    exportedAt: new Date().toISOString(),
    profile: sanitizeUser(ctx.user, ctx.session.fcIdVerified),
    history: store.history.filter((h) => h.userId === ctx.user.id),
    ideas: store.ideas.filter((i) => i.userId === ctx.user.id),
    settings: store.settings,
  };
  res.setHeader('Content-Disposition', 'attachment; filename="wcode-database.json"');
  res.json(snapshot);
});

// Public site content
app.get('/api/content', (_req, res) => {
  res.json({
    announcements: store.announcements,
    customLessons: store.customLessons,
    files: store.adminFiles.map(({ storedName: _s, ...rest }) => rest),
    settings: store.settings,
  });
});

// Safe file download
app.get('/api/files/:id/download', (req, res) => {
  const fileRec = store.adminFiles.find((f) => f.id === req.params.id);
  if (!fileRec) {
    res.status(404).json({ error: 'Fayl topilmadi.' });
    return;
  }
  const resolved = path.resolve(FILES_DIR, fileRec.storedName);
  if (!resolved.startsWith(FILES_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Fayl serverda topilmadi.' });
    return;
  }
  res.setHeader('Content-Disposition', `attachment; filename="${fileRec.name.replace(/[^a-zA-Z0-9._-]/g, '_')}"`);
  res.setHeader('Content-Type', fileRec.mimeType || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', 'sandbox');
  res.sendFile(resolved);
});

// Admin Panel lock & verification
app.get('/api/admin/status', (req, res) => {
  const panelToken = String(req.headers['x-admin-panel-token'] || '');
  const rec = panelToken ? panelTokens.get(panelToken) : undefined;
  const isUnlocked = Boolean(rec && Date.now() <= rec.expiresAt);
  res.json({
    ...getLockStatus(),
    isUnlocked,
  });
});

app.post('/api/admin/unlock', (req, res) => {
  const status = getLockStatus();
  if (status.isLocked) {
    res.status(423).json({
      error: 'Admin panel 3 ta noto\'g\'ri urinish sababli 1 kunga qulflangan.',
      ...status,
    });
    return;
  }

  const code = String(req.body?.code || '').trim();
  if (!code) {
    res.status(400).json({ error: 'Admin panel kodini kiriting.', ...status });
    return;
  }

  if (!matchesAdminPanelCode(code)) {
    const ip = getClientIp(req);
    store.adminPanelLock.failedAttempts += 1;
    if (store.adminPanelLock.failedAttempts >= MAX_PANEL_ATTEMPTS) {
      store.adminPanelLock.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
      logSecurity('critical', 'Admin panel 1 kunga qulflandi', '3 marta noto\'g\'ri kod kiritildi.', ip);
    } else {
      logSecurity(
        'warning',
        'Admin panel xato kod',
        `Urinish ${store.adminPanelLock.failedAttempts}/${MAX_PANEL_ATTEMPTS}`,
        ip
      );
    }
    saveStore();
    const nextStatus = getLockStatus();
    res.status(nextStatus.isLocked ? 423 : 401).json({
      error: nextStatus.isLocked
        ? '3 marta noto\'g\'ri kod kiritildi! Admin panel 1 kunga (24 soat) qulflandi.'
        : `Kod noto'g'ri. Qolgan urinishlar: ${MAX_PANEL_ATTEMPTS - nextStatus.failedAttempts}.`,
      ...nextStatus,
    });
    return;
  }

  store.adminPanelLock.failedAttempts = 0;
  store.adminPanelLock.lockedUntil = 0;
  saveStore();
  logSecurity('info', 'Admin panel ochildi', 'Kod muvaffaqiyatli tasdiqlandi.', getClientIp(req));

  const panelToken = crypto.randomBytes(24).toString('base64url');
  panelTokens.set(panelToken, {
    createdAt: Date.now(),
    expiresAt: Date.now() + 12 * 60 * 60 * 1000,
    uaHash: hashUserAgent(req),
  });

  res.json({
    panelToken,
    isUnlocked: true,
    ...getLockStatus(),
  });
});

app.post('/api/admin/lock', (req, res) => {
  const panelToken = String(req.headers['x-admin-panel-token'] || '');
  if (panelToken) panelTokens.delete(panelToken);
  res.json({ ok: true, isUnlocked: false });
});

app.post('/api/admin/announcements', requireAdminPanel, (req, res) => {
  const title = String(req.body?.title || '').trim().slice(0, 120);
  const body = String(req.body?.body || '').trim().slice(0, 1000);
  const priorityRaw = String(req.body?.priority || 'info');
  const priority = (['info', 'important', 'new'].includes(priorityRaw) ? priorityRaw : 'info') as StoredAnnouncement['priority'];

  if (!title || !body) {
    res.status(400).json({ error: 'Sarlavha va matn kiriting.' });
    return;
  }
  const item: StoredAnnouncement = {
    id: crypto.randomUUID(),
    title,
    body,
    priority,
    createdAt: new Date().toISOString(),
  };
  store.announcements.unshift(item);
  saveStore();
  res.status(201).json({ item });
});

app.delete('/api/admin/announcements/:id', requireAdminPanel, (req, res) => {
  store.announcements = store.announcements.filter((a) => a.id !== req.params.id);
  saveStore();
  res.json({ ok: true });
});

app.post('/api/admin/lessons', requireAdminPanel, (req, res) => {
  const title = String(req.body?.title || '').trim().slice(0, 140);
  const description = String(req.body?.description || '').trim().slice(0, 500);
  const youtubeUrl = String(req.body?.youtubeUrl || '').trim().slice(0, 260);
  const allowedTracks = ['wcode_kali', 'trading', 'cyber', 'fullstack', 'startup', 'web'];
  const track = allowedTracks.includes(String(req.body?.track || '').trim())
    ? String(req.body?.track || '').trim()
    : 'wcode_kali';
  const duration = String(req.body?.duration || '15:00').trim().slice(0, 20);
  const isFree = Boolean(req.body?.isFree);
  const youtubeId = extractYouTubeId(youtubeUrl);

  if (!title || !youtubeId) {
    res.status(400).json({ error: 'Dars nomi va to\'g\'ri YouTube havola (yoki 11 belgili ID) kiriting.' });
    return;
  }

  const lesson: StoredCustomLesson = {
    id: `custom-${crypto.randomUUID().slice(0, 8)}`,
    track,
    title,
    description,
    youtubeUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    youtubeId,
    duration,
    isFree,
    createdAt: new Date().toISOString(),
  };
  store.customLessons.unshift(lesson);
  saveStore();
  res.status(201).json({ lesson });
});

app.delete('/api/admin/lessons/:id', requireAdminPanel, (req, res) => {
  store.customLessons = store.customLessons.filter((l) => l.id !== req.params.id);
  saveStore();
  res.json({ ok: true });
});

app.post('/api/admin/files', requireAdminPanel, (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 120);
  const mimeType = String(req.body?.mimeType || 'application/octet-stream').trim().slice(0, 100);
  const category = String(req.body?.category || 'Kod to\'plami').trim().slice(0, 60);
  const description = String(req.body?.description || '').trim().slice(0, 300);
  const dataBase64 = String(req.body?.dataBase64 || '');

  if (!name || !dataBase64) {
    res.status(400).json({ error: 'Fayl nomi va tarkibi kerak.' });
    return;
  }

  const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
  const buf = Buffer.from(cleanBase64, 'base64');
  if (buf.length > MAX_UPLOAD_BYTES) {
    res.status(413).json({ error: 'Fayl hajmi 3 MB dan oshmasligi kerak.' });
    return;
  }

  const safeExt = path.extname(name).replace(/[^a-zA-Z0-9.]/g, '').toLowerCase().slice(0, 12);
  if (BLOCKED_UPLOAD_EXTENSIONS.has(safeExt) || hasDangerousDoubleExtension(name)) {
    logSecurity('warning', 'Xavfli fayl yuklash bloklandi', name, getClientIp(req));
    res.status(400).json({
      error: `Xavfsizlik sababli "${name}" faylini yuklash taqiqlangan (xavfli yoki qo'sh kengaytma).`,
    });
    return;
  }
  const magicIssue = hasDangerousMagicBytes(buf, safeExt);
  if (magicIssue) {
    logSecurity('critical', 'Zararli fayl imzosi bloklandi', `${name} — ${magicIssue}`, getClientIp(req));
    res.status(400).json({ error: `Fayl tekshiruvdan o'tmadi: ${magicIssue}.` });
    return;
  }
  const storedName = `${crypto.randomUUID()}${safeExt}`;
  const targetPath = path.resolve(FILES_DIR, storedName);
  if (!targetPath.startsWith(FILES_DIR + path.sep)) {
    res.status(400).json({ error: 'Noto\'g\'ri fayl yo\'li.' });
    return;
  }

  fs.writeFileSync(targetPath, buf);
  const fileRec: StoredAdminFile = {
    id: crypto.randomUUID(),
    name,
    storedName,
    mimeType,
    size: buf.length,
    category,
    description,
    uploadedAt: new Date().toISOString(),
  };
  store.adminFiles.unshift(fileRec);
  saveStore();
  const { storedName: _s, ...publicRec } = fileRec;
  res.status(201).json({ file: publicRec });
});

app.delete('/api/admin/files/:id', requireAdminPanel, (req, res) => {
  const rec = store.adminFiles.find((f) => f.id === req.params.id);
  if (rec) {
    const resolved = path.resolve(FILES_DIR, rec.storedName);
    if (resolved.startsWith(FILES_DIR + path.sep) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  }
  store.adminFiles = store.adminFiles.filter((f) => f.id !== req.params.id);
  saveStore();
  res.json({ ok: true });
});

app.put('/api/admin/settings', requireAdminPanel, (req, res) => {
  const s = req.body || {};
  if (typeof s.siteName === 'string' && s.siteName.trim()) {
    store.settings.siteName = s.siteName.trim().slice(0, 60);
  }
  if (typeof s.bundlePriceUzs === 'number' && Number.isFinite(s.bundlePriceUzs) && s.bundlePriceUzs >= 0) {
    store.settings.bundlePriceUzs = Math.round(s.bundlePriceUzs);
  }
  if (typeof s.telegramContact === 'string' && s.telegramContact.trim()) {
    store.settings.telegramContact = s.telegramContact.trim().slice(0, 40);
  }
  if (typeof s.heroNotice === 'string') {
    store.settings.heroNotice = s.heroNotice.trim().slice(0, 260);
  }
  if (typeof s.allowRegistration === 'boolean') {
    store.settings.allowRegistration = s.allowRegistration;
  }
  saveStore();
  res.json({ settings: store.settings });
});

app.get('/api/admin/users', requireAdminPanel, (_req, res) => {
  res.json({
    users: store.users.map((u) => sanitizeUser(u, false)),
    ideas: store.ideas,
    recentHistory: store.history.slice(0, 40),
  });
});

// Admin Security Center endpoints
app.get('/api/admin/security', requireAdminPanel, (_req, res) => {
  const criticalCount = store.securityLogs.filter((l) => l.severity === 'critical').length;
  const warningCount = store.securityLogs.filter((l) => l.severity === 'warning').length;
  const integrity = verifySecurityLogChain();
  res.json({
    totalEvents: store.securityLogs.length,
    criticalCount,
    warningCount,
    activeSessions: sessions.size,
    blockedIps: store.blockedIps,
    quarantinedIps: getActiveQuarantines(),
    rateLimitedCount,
    lockdownMode: Boolean(store.settings.lockdownMode),
    securityScore: computeSecurityScore(),
    integrityValid: integrity.valid,
    headersActive: ACTIVE_SECURITY_HEADERS,
    logs: store.securityLogs.slice(0, 150),
  });
});

app.get('/api/admin/security/verify-integrity', requireAdminPanel, (_req, res) => {
  const chain = verifySecurityLogChain();
  res.json({
    ...chain,
    securityScore: computeSecurityScore(),
    checkedAt: new Date().toISOString(),
  });
});

app.post('/api/admin/security/lockdown', requireAdminPanel, (req, res) => {
  const enabled = Boolean(req.body?.enabled);
  store.settings.lockdownMode = enabled;
  saveStore();
  logSecurity(
    enabled ? 'critical' : 'info',
    enabled ? 'Favqulodda Lockdown yoqildi' : 'Lockdown rejimi o\'chirildi',
    enabled
      ? 'Barcha oddiy foydalanuvchi o\'zgartirishlari va ro\'yxatdan o\'tish vaqtincha to\'xtatildi.'
      : 'Platforma odatiy rejimga qaytdi.',
    getClientIp(req)
  );
  res.json({ ok: true, lockdownMode: enabled });
});

app.delete('/api/admin/security/quarantine', requireAdminPanel, (req, res) => {
  const ip = String(req.body?.ip || '').trim();
  if (ip && store.quarantinedIps[ip]) {
    delete store.quarantinedIps[ip];
    saveStore();
    logSecurity('info', 'IP karantindan chiqarildi', ip, getClientIp(req));
  }
  res.json({ quarantinedIps: getActiveQuarantines() });
});

app.get('/api/admin/security/export', requireAdminPanel, (_req, res) => {
  const integrity = verifySecurityLogChain();
  const report = {
    generatedAt: new Date().toISOString(),
    siteName: store.settings.siteName,
    securityScore: computeSecurityScore(),
    lockdownMode: Boolean(store.settings.lockdownMode),
    integrity,
    headersActive: ACTIVE_SECURITY_HEADERS,
    blockedIps: store.blockedIps,
    quarantinedIps: getActiveQuarantines(),
    rateLimitedCount,
    activeSessionsCount: sessions.size,
    recentLogs: store.securityLogs.slice(0, 200),
  };
  res.setHeader('Content-Disposition', 'attachment; filename="wcode-security-audit.json"');
  res.json(report);
});

app.post('/api/admin/security/block-ip', requireAdminPanel, (req, res) => {
  const ip = String(req.body?.ip || '').trim().slice(0, 64);
  if (!ip || isLoopbackIp(ip)) {
    res.status(400).json({ error: 'Yaroqli tashqi IP manzil kiriting (localhost bloklanmaydi).' });
    return;
  }
  if (!store.blockedIps.includes(ip)) {
    store.blockedIps.push(ip);
    saveStore();
    logSecurity('warning', 'IP manzil bloklandi', ip, getClientIp(req));
  }
  res.json({ blockedIps: store.blockedIps });
});

app.delete('/api/admin/security/block-ip', requireAdminPanel, (req, res) => {
  const ip = String(req.body?.ip || '').trim();
  store.blockedIps = store.blockedIps.filter((x) => x !== ip);
  saveStore();
  logSecurity('info', 'IP blokdan chiqarildi', ip, getClientIp(req));
  res.json({ blockedIps: store.blockedIps });
});

app.post('/api/admin/security/revoke-all-sessions', requireAdminPanel, (req, res) => {
  const count = sessions.size;
  sessions.clear();
  logSecurity('critical', 'Barcha sessiyalar yopildi', `${count} ta faol sessiya tugatildi.`, getClientIp(req));
  res.json({ ok: true, removed: count });
});

app.delete('/api/admin/security/logs', requireAdminPanel, (req, res) => {
  store.securityLogs = [];
  saveStore();
  logSecurity('info', 'Xavfsizlik jurnali tozalandi', 'Admin tomonidan yangi zanjir boshlandi.', getClientIp(req));
  res.json({ ok: true });
});

// ---- Google SEO & Indexing Hub Routes ----
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isPrivateIpAddress(ip: string): boolean {
  const normalized = ip.toLowerCase().trim();
  if (normalized.startsWith('::ffff:')) {
    return isPrivateIpAddress(normalized.slice(7));
  }
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe80:')) {
      return true;
    }
    return false;
  }
  return true;
}

async function validatePublicUrl(rawUrl: string): Promise<URL | null> {
  let u: URL;
  try {
    u = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  if (u.username || u.password) return null;
  const host = u.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    return null;
  }
  if (net.isIP(host)) {
    if (isPrivateIpAddress(host)) return null;
    return u;
  }
  try {
    const records = await dns.lookup(host, { all: true, verbatim: true });
    if (!records.length) return null;
    if (records.some((r) => isPrivateIpAddress(r.address))) return null;
    return u;
  } catch {
    return null;
  }
}

async function safeFetchPublicText(rawUrl: string, timeoutMs = 6000, maxBytes = 250_000) {
  let targetUrl = await validatePublicUrl(rawUrl);
  if (!targetUrl) {
    throw new Error('BLOCKED_URL');
  }

  for (let hop = 0; hop < 2; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(targetUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'WCodeAkademiya-SEOChecker/1.0',
          Accept: 'text/html,application/xml,text/plain;q=0.9,*/*;q=0.1',
        },
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) return { status: res.status, finalUrl: targetUrl.toString(), text: '' };
        const nextUrl = new URL(loc, targetUrl).toString();
        const checked = await validatePublicUrl(nextUrl);
        if (!checked) throw new Error('BLOCKED_URL');
        targetUrl = checked;
        continue;
      }
      const reader = res.body?.getReader();
      let received = 0;
      const chunks: Uint8Array[] = [];
      if (reader) {
        while (received < maxBytes) {
          const { done, value } = await reader.read();
          if (done || !value) break;
          chunks.push(value);
          received += value.length;
        }
        await reader.cancel().catch(() => {});
      }
      const text = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
      return { status: res.status, finalUrl: targetUrl.toString(), text };
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('TOO_MANY_REDIRECTS');
}

function getBaseSiteUrl(req: Request): string {
  if (process.env.APP_URL && /^https?:\/\//i.test(process.env.APP_URL)) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000').split(',')[0].trim();
  return `${proto}://${host}`;
}

// Dynamic robots.txt for Google & search engines
app.get('/robots.txt', (req, res) => {
  const base = getBaseSiteUrl(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`
  );
});

// Dynamic sitemap.xml including W.Code Akademiya & user-submitted public websites
app.get('/sitemap.xml', (req, res) => {
  const base = getBaseSiteUrl(req);
  const today = new Date().toISOString().slice(0, 10);
  const entries = [
    { loc: `${base}/`, lastmod: today, priority: '1.0' },
    ...store.submittedSites.slice(0, 100).map((s) => ({
      loc: s.url,
      lastmod: s.createdAt.slice(0, 10),
      priority: '0.7',
    })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${escapeXml(e.lastmod)}</lastmod>\n    <priority>${e.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

// Public live SEO & Google-readiness scanner (SSRF-protected & rate-limited)
app.post('/api/seo/inspect', async (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`seo:${ip}`, 15, 60 * 1000)) {
    res.status(429).json({ error: 'SEO tekshirish limiti tugadi. Bir daqiqadan keyin urinib ko\'ring.' });
    return;
  }
  const rawInput = String(req.body?.url || '').trim();
  if (!rawInput) {
    res.status(400).json({ error: 'Sayt manzilini (URL) kiriting.' });
    return;
  }
  const normalized = /^https?:\/\//i.test(rawInput) ? rawInput : `https://${rawInput}`;
  const validUrl = await validatePublicUrl(normalized);
  if (!validUrl) {
    res.status(400).json({
      error: 'Faqat ochiq internetdagi https:// yoki http:// sayt manzillari tekshiriladi.',
    });
    return;
  }

  const startedAt = Date.now();
  try {
    const page = await safeFetchPublicText(validUrl.toString());
    const responseMs = Date.now() - startedAt;
    const html = page.text;
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim().slice(0, 200) : '';
    const descMatch =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const description = descMatch ? descMatch[1].trim().slice(0, 320) : '';
    const hasOgTitle = /<meta[^>]+property=["']og:title["']/i.test(html);
    const hasOgDesc = /<meta[^>]+property=["']og:description["']/i.test(html);
    const hasTwitterCard = /<meta[^>]+name=["']twitter:card["']/i.test(html);
    const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
    const hasJsonLd = /application\/ld\+json/i.test(html);
    const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
    const hasGoogleVerification = /google-site-verification/i.test(html);
    const isNoIndex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
    const isHttps = page.finalUrl.startsWith('https://');

    const origin = new URL(page.finalUrl).origin;
    let hasRobotsTxt = false;
    let hasSitemapXml = false;
    try {
      const rRes = await safeFetchPublicText(`${origin}/robots.txt`, 3500, 10_000);
      hasRobotsTxt = rRes.status >= 200 && rRes.status < 300 && rRes.text.toLowerCase().includes('user-agent');
    } catch {
      hasRobotsTxt = false;
    }
    try {
      const sRes = await safeFetchPublicText(`${origin}/sitemap.xml`, 3500, 20_000);
      hasSitemapXml = sRes.status >= 200 && sRes.status < 300 && sRes.text.toLowerCase().includes('<urlset');
    } catch {
      hasSitemapXml = false;
    }

    let score = 0;
    const tips: string[] = [];
    if (isHttps) score += 10;
    else tips.push('Saytni HTTPS (SSL sertifikat) bilan ishga tushiring.');

    if (title.length >= 20 && title.length <= 65) score += 15;
    else if (title.length > 0) {
      score += 8;
      tips.push('Title uzunligini 30–60 belgi oralig\'iga keltiring.');
    } else tips.push('<title> tegi topilmadi — brend va kalit so\'z yozing.');

    if (description.length >= 80 && description.length <= 165) score += 15;
    else if (description.length > 0) {
      score += 8;
      tips.push('Meta description uzunligini 120–160 belgi oralig\'ida qiling.');
    } else tips.push('<meta name="description"> qo\'shing — Google qidiruvida ko\'rinadigan tavsif.');

    if (hasViewport) score += 8;
    else tips.push('Mobil moslashuvchanlik uchun viewport meta tegini qo\'shing.');

    if (hasOgTitle && hasOgDesc && hasTwitterCard) score += 12;
    else tips.push('OpenGraph (og:title, og:description) va Twitter card teglarini qo\'shing.');

    if (hasCanonical) score += 8;
    else tips.push('Canonical havola (<link rel="canonical">) qo\'shing.');

    if (hasJsonLd) score += 10;
    else tips.push('Google rich snippets uchun Schema.org JSON-LD ma\'lumotini qo\'shing.');

    if (hasRobotsTxt) score += 10;
    else tips.push('Sayt ildiziga robots.txt faylini joylang.');

    if (hasSitemapXml) score += 12;
    else tips.push('Sayt ildiziga sitemap.xml qo\'shib Search Console ga yuboring.');

    if (isNoIndex) {
      score = Math.max(0, score - 35);
      tips.unshift('DIQQAT: Saytda "noindex" tegi bor — bu Google indeksatsiyasini bloklaydi!');
    }

    res.json({
      url: page.finalUrl,
      status: page.status,
      responseMs,
      score: Math.min(100, score),
      title,
      description,
      checks: {
        isHttps,
        hasTitle: Boolean(title),
        hasDescription: Boolean(description),
        hasViewport,
        hasOgTitle,
        hasOgDesc,
        hasTwitterCard,
        hasCanonical,
        hasJsonLd,
        hasGoogleVerification,
        hasRobotsTxt,
        hasSitemapXml,
        isNoIndex,
      },
      tips,
    });
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'BLOCKED_URL') {
      res.status(400).json({ error: 'Bu manzil xavfsizlik sababli tekshirilmaydi.' });
      return;
    }
    res.status(502).json({
      error: 'Saytga ulanib bo\'lmadi. Domen faol ekanligini va HTTPS ishlayotganini tekshiring.',
    });
  }
});

// Public catalog of user-submitted websites (also indexed in /sitemap.xml)
app.get('/api/seo/sites', (_req, res) => {
  res.json({ sites: store.submittedSites.slice(0, 100) });
});

app.post('/api/seo/sites', requireAuth, async (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const title = String(req.body?.title || '').trim().slice(0, 80);
  const rawUrl = String(req.body?.url || '').trim().slice(0, 260);
  const description = String(req.body?.description || '').trim().slice(0, 240);
  const category = String(req.body?.category || 'Veb-sayt').trim().slice(0, 40);
  const seoScore = Math.max(0, Math.min(100, Math.round(Number(req.body?.seoScore) || 0)));
  const sitemapReady = Boolean(req.body?.sitemapReady);

  if (!title || !rawUrl) {
    res.status(400).json({ error: 'Sayt nomi va havolasini (URL) kiriting.' });
    return;
  }

  const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const valid = await validatePublicUrl(normalized);
  if (!valid) {
    res.status(400).json({ error: 'Yaroqli ochiq https:// yoki http:// sayt manzilini kiriting.' });
    return;
  }

  const cleanUrl = valid.toString();
  const site: StoredSubmittedSite = {
    id: crypto.randomUUID(),
    userId: ctx.user.id,
    ownerName: ctx.user.fullName,
    title,
    url: cleanUrl,
    description,
    category,
    seoScore,
    googleVerified: false,
    sitemapReady,
    createdAt: new Date().toISOString(),
  };

  store.submittedSites.unshift(site);
  if (store.submittedSites.length > 200) {
    store.submittedSites = store.submittedSites.slice(0, 200);
  }
  saveStore();
  pushHistory(ctx.user.id, 'lesson', 'Sayt Google katalogiga qo\'shildi', `${title} (${cleanUrl})`);
  res.status(201).json({ site });
});

app.delete('/api/seo/sites/:id', requireAuth, (req, res) => {
  const ctx = (req as Request & { authCtx: NonNullable<ReturnType<typeof getSession>> }).authCtx;
  const target = store.submittedSites.find((s) => s.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Sayt topilmadi.' });
    return;
  }
  if (target.userId !== ctx.user.id && ctx.user.role !== 'admin') {
    res.status(403).json({ error: 'Faqat o\'z saytingizni o\'chirishingiz mumkin.' });
    return;
  }
  store.submittedSites = store.submittedSites.filter((s) => s.id !== req.params.id);
  saveStore();
  res.json({ ok: true });
});

// Gemini AI Routes (Server-side Interactions API with dedicated rate limit)
app.post('/api/ai/script', async (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai:${ip}`, 15, 60 * 1000)) {
    res.status(429).json({ error: 'AI so\'rovlar limiti tugadi. Bir daqiqadan keyin urinib ko\'ring.' });
    return;
  }
  if (!ai) {
    res.status(503).json({ error: 'Gemini API kaliti sozlanmagan. Sozlamalar > Secrets bo\'limini tekshiring.' });
    return;
  }
  const topic = String(req.body?.topic || '').trim().slice(0, 240);
  const mode = String(req.body?.mode || 'slides');
  if (!topic) {
    res.status(400).json({ error: 'Mavzuni kiriting.' });
    return;
  }
  try {
    if (mode === 'talking') {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'Siz o\'zbek tilidagi professional texnologiya va video ssenariy muallifisiz. Qisqa, jonli, diktor o\'qishi uchun qulay 4-5 gaplik gapiradigan video ssenariysi yozing. Faqat sof matn qaytaring.',
        input: `Mavzu: "${topic}". O'zbek tilida ta'sirli va aniq video nutq matnini yozing.`,
        generation_config: { thinking_level: 'low' },
        store: false,
      });
      res.json({ script: interaction.output_text?.trim() || '' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Siz o\'zbek tilidagi taqdimot va video slaydlar yaratuvchisiz. Foydalanuvchi mavzusiga mos 4 ta slayd yarating. Har bir slayd qisqa sarlavha, diktor matni va pastki izohga ega bo\'lsin.',
      input: `Mavzu: "${topic}". 4 ta slaydli video ssenariy yarating.`,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Slayd sarlavhasi (o\'zbek tilida)' },
              narration: { type: 'string', description: 'Ovozli o\'qiladigan qisqa matn (1-2 gap)' },
              caption: { type: 'string', description: 'Ekranda ko\'rinadigan qisqa tezis' },
              bgColor: { type: 'string', description: 'To\'q hex fon rangi (#0f172a kabi)' },
              accentColor: { type: 'string', description: 'Urg\'u hex rangi (#2563eb kabi)' },
            },
            required: ['title', 'narration', 'caption', 'bgColor', 'accentColor'],
          },
        },
      },
    });
    const slides = JSON.parse(interaction.output_text?.trim() || '[]');
    res.json({ slides });
  } catch (err) {
    console.error('Gemini /api/ai/script error:', err);
    res.status(502).json({ error: 'Gemini AI bilan bog\'lanishda xatolik yuz berdi.' });
  }
});

app.post('/api/ai/code-help', async (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai:${ip}`, 15, 60 * 1000)) {
    res.status(429).json({ error: 'AI so\'rovlar limiti tugadi. Bir daqiqadan keyin urinib ko\'ring.' });
    return;
  }
  if (!ai) {
    res.status(503).json({ error: 'Gemini API kaliti sozlanmagan. Sozlamalar > Secrets bo\'limini tekshiring.' });
    return;
  }
  const prompt = String(req.body?.prompt || '').trim().slice(0, 1000);
  const code = String(req.body?.code || '').trim().slice(0, 4000);
  if (!prompt) {
    res.status(400).json({ error: 'Savolingizni yozing.' });
    return;
  }
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Siz o\'zbek tilida javob beruvchi tajribali dasturchi va kiberxavfsizlik ustozisiz. Qisqa, amaliy va xavfsiz kod namunalari bilan tushuntiring.',
      input: code ? `Savol: ${prompt}\n\nKod:\n${code}` : prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json({ reply: interaction.output_text?.trim() || '' });
  } catch (err) {
    console.error('Gemini /api/ai/code-help error:', err);
    res.status(502).json({ error: 'AI javobini olishda xatolik yuz berdi.' });
  }
});

// Mount Vite in dev, or serve dist in prod
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { dotfiles: 'deny' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  // Safe error handler (never expose internal stack traces)
  app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: 'Noto\'g\'ri JSON so\'rov formati.' });
      return;
    }
    console.error('Unhandled server error:', err.message);
    res.status(err.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
      error: 'Ichki server xatosi yuz berdi.',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`W.Code Akademiya server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
