export type NavSectionId =
  | 'overview'
  | 'wcode'
  | 'academy'
  | 'studio'
  | 'cyber'
  | 'fullstack'
  | 'library'
  | 'startup'
  | 'toolbox'
  | 'quizzes'
  | 'ctf'
  | 'simulator'
  | 'apitester'
  | 'seo'
  | 'settings'
  | 'admin'
  | 'profile';

export type TrackId = 'wcode_kali' | 'trading' | 'cyber' | 'fullstack';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  role: 'user' | 'admin';
  fcIdVerified: boolean;
  unlockedBundles: string[]; // format: `${trackId}:${batchIndex}` (0-based; 0 = lessons 1-10 free)
  completedLessons: string[];
  createdAt: string;
}

export interface PublicProfileSummary {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'admin';
  initials: string;
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  userId: string;
  type: 'lesson' | 'code' | 'terminal' | 'video' | 'startup' | 'purchase' | 'auth' | 'admin';
  title: string;
  detail: string;
  createdAt: string;
}

export interface StartupIdea {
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

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  priority: 'info' | 'important' | 'new';
  createdAt: string;
}

export interface CustomLessonItem {
  id: string;
  track: TrackId | 'startup' | 'web';
  title: string;
  description: string;
  youtubeUrl: string;
  youtubeId: string;
  duration: string;
  isFree: boolean;
  createdAt: string;
}

export interface AdminFileItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  category: string;
  description: string;
  uploadedAt: string;
}

export interface SiteSettings {
  siteName: string;
  bundlePriceUzs: number;
  telegramContact: string;
  heroNotice: string;
  allowRegistration: boolean;
  lockdownMode?: boolean;
}

export interface LessonRecord {
  id: string;
  track: TrackId;
  number: number;
  batchIndex: number; // 0 = 1..10 (free), 1 = 11..20 (paid), ...
  title: string;
  moduleName: string;
  duration: string;
  youtubeId: string;
  description: string;
  level: 'Boshlang\'ich' | 'O\'rta' | 'Professional';
  isFree: boolean;
}

export interface CodeSnippetItem {
  id: string;
  category:
    | 'Terminal'
    | 'Kali Linux'
    | 'W.Code'
    | 'Frontend'
    | 'Backend'
    | 'Python'
    | 'SQL'
    | 'Git'
    | 'Kiberxavfsizlik'
    | 'Docker & DevOps'
    | 'Tarmoq & HTTP'
    | 'JavaScript / TS';
  title: string;
  code: string;
  explanation: string;
  exampleOutput?: string;
}

export interface SecurityLogEntry {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  event: string;
  detail: string;
  ip: string;
  prevHash?: string;
  hash?: string;
  createdAt: string;
}

export interface QuarantinedIpEntry {
  ip: string;
  until: number;
  reason: string;
}

export interface SecurityStatusSummary {
  totalEvents: number;
  criticalCount: number;
  warningCount: number;
  activeSessions: number;
  blockedIps: string[];
  quarantinedIps?: QuarantinedIpEntry[];
  rateLimitedCount: number;
  lockdownMode?: boolean;
  securityScore?: number;
  integrityValid?: boolean;
  headersActive: string[];
  logs: SecurityLogEntry[];
}

export interface ActiveSessionInfo {
  id: string;
  role: 'user' | 'admin';
  ip: string;
  userAgent: string;
  createdAt: string;
  lastSeen: string;
  isCurrent: boolean;
}

export interface SubmittedSiteItem {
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

export interface StudioSlide {
  id: string;
  title: string;
  narration: string;
  caption: string;
  bgColor: string;
  accentColor: string;
  imageDataUrl?: string;
  durationSec: number;
}
