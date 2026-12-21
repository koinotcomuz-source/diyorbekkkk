import React, { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  FilePlus2,
  Play,
  RotateCcw,
  Send,
  Terminal as TerminalIcon,
  Trash2,
} from 'lucide-react';
import { IdeTemplateFile, WCODE_FILES } from '../data/curriculum';

interface WCodeStudioProps {
  editorFontSize: number;
  pendingCommand: string | null;
  pendingSnippet: { name: string; content: string; language: string } | null;
  onConsumePending: () => void;
  onLogHistory: (type: 'code' | 'terminal', title: string, detail: string) => void;
}

interface TermLine {
  id: number;
  kind: 'cmd' | 'out' | 'err';
  text: string;
}

const STORAGE_FILES_KEY = 'wcode_user_files_v1';

const DEFAULT_VFS: Record<string, string> = {
  '/home/kali/readme.txt': 'W.Code Akademiya Kali Linux muhiti. Buyruqlarni ko\'rish uchun "help" yozing.',
  '/home/kali/notes.txt': '1) ls -la\n2) nmap -sV 127.0.0.1\n3) ss -tulnp\n4) cat readme.txt',
  '/home/kali/projects/app.js': 'console.log("W.Code Express server tayyor!");',
  '/home/kali/projects/server.ts': 'import express from "express";\nconst app = express();',
  '/home/kali/scripts/audit.sh': '#!/usr/bin/env bash\nuname -a\nip -c a\nss -tulnp',
};

export function WCodeStudio({
  editorFontSize,
  pendingCommand,
  pendingSnippet,
  onConsumePending,
  onLogHistory,
}: WCodeStudioProps) {
  const [files, setFiles] = useState<IdeTemplateFile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FILES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as IdeTemplateFile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return WCODE_FILES;
  });

  const [activeFileId, setActiveFileId] = useState<string>(files[0]?.id || 'index-html');
  const [previewSrcDoc, setPreviewSrcDoc] = useState<string>(
    files.find((f) => f.language === 'html')?.content || ''
  );
  const [rightTab, setRightTab] = useState<'preview' | 'ai'>('preview');
  const [copied, setCopied] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);
  const [runLog, setRunLog] = useState<string[]>([]);

  // AI Code Mentor
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Terminal state
  const [cwd, setCwd] = useState('/home/kali');
  const [vfs, setVfs] = useState<Record<string, string>>(DEFAULT_VFS);
  const [dirs, setDirs] = useState<string[]>([
    '/home/kali',
    '/home/kali/projects',
    '/home/kali/scripts',
  ]);
  const [termLines, setTermLines] = useState<TermLine[]>([
    { id: 1, kind: 'out', text: 'Kali GNU/Linux Rolling — W.Code interaktiv terminali' },
    { id: 2, kind: 'out', text: 'Mavjud buyruqlar ro\'yxati uchun "help" yozing.' },
  ]);
  const [termInput, setTermInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histCursor, setHistCursor] = useState<number>(-1);
  const termEndRef = useRef<HTMLDivElement | null>(null);

  const activeFile = files.find((f) => f.id === activeFileId) || files[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FILES_KEY, JSON.stringify(files));
    } catch {
      // ignore storage quota errors
    }
  }, [files]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termLines]);

  const executeTerminalCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistCursor(-1);

    const nextLines: TermLine[] = [
      { id: Date.now() + Math.random(), kind: 'cmd', text: `kali@wcode:${cwd.replace('/home/kali', '~')}$ ${trimmed}` },
    ];

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    const pushOut = (text: string, kind: 'out' | 'err' = 'out') => {
      nextLines.push({ id: Date.now() + Math.random(), kind, text });
    };

    const resolvePath = (target: string) => {
      if (!target || target === '~') return '/home/kali';
      if (target.startsWith('~/')) return `/home/kali/${target.slice(2)}`.replace(/\/+$/, '');
      if (target.startsWith('/')) return target.replace(/\/+$/, '') || '/';
      if (target === '..') {
        const segs = cwd.split('/').filter(Boolean);
        segs.pop();
        return '/' + segs.join('/');
      }
      return `${cwd}/${target}`.replace(/\/+/g, '/');
    };

    switch (cmd) {
      case 'help':
        pushOut(
          [
            'Buyruqlar: help, ls, ls -la, cd, pwd, cat, mkdir, touch, rm, echo, clear,',
            'whoami, id, hostname, uname -a, date, history, neofetch, grep, chmod,',
            'ip a, ifconfig, ss -tulnp, nmap -sV 127.0.0.1, ping, dig, whois, curl,',
            'python3, node, git status, git log, ufw status, sha256sum',
          ].join('\n')
        );
        break;
      case 'clear':
        setTermLines([]);
        return;
      case 'pwd':
        pushOut(cwd);
        break;
      case 'whoami':
        pushOut('kali');
        break;
      case 'id':
        pushOut('uid=1000(kali) gid=1000(kali) groups=1000(kali),27(sudo)');
        break;
      case 'hostname':
        pushOut('wcode-kali');
        break;
      case 'uname':
        pushOut('Linux wcode-kali 6.6.15-amd64 #1 SMP PREEMPT_DYNAMIC Kali x86_64 GNU/Linux');
        break;
      case 'date':
        pushOut(new Date().toString());
        break;
      case 'history':
        pushOut(cmdHistory.slice(0, 15).reverse().map((c, i) => `  ${i + 1}  ${c}`).join('\n') || '(bo\'sh)');
        break;
      case 'ls': {
        const showHidden = args.some((a) => a.includes('a'));
        const longFmt = args.some((a) => a.includes('l'));
        const childDirs = dirs
          .filter((d) => d !== cwd && d.startsWith(cwd + '/') && !d.slice(cwd.length + 1).includes('/'))
          .map((d) => d.slice(cwd.length + 1) + '/');
        const childFiles = Object.keys(vfs)
          .filter((f) => f.startsWith(cwd + '/') && !f.slice(cwd.length + 1).includes('/'))
          .map((f) => f.slice(cwd.length + 1));
        const hidden = showHidden ? ['.', '..', '.bashrc', '.env'] : [];
        const all = [...hidden, ...childDirs, ...childFiles];
        if (longFmt) {
          pushOut(
            all
              .map((n) =>
                n.endsWith('/') || n === '.' || n === '..'
                  ? `drwxr-xr-x 2 kali kali 4096 Dec 21 ${n}`
                  : `-rw-r--r-- 1 kali kali  256 Dec 21 ${n}`
              )
              .join('\n')
          );
        } else {
          pushOut(all.join('   ') || '(bo\'sh papka)');
        }
        break;
      }
      case 'cd': {
        const target = resolvePath(args[0] || '~');
        if (dirs.includes(target) || target === '/home/kali') {
          setCwd(target);
        } else {
          pushOut(`bash: cd: ${args[0]}: Bunday papka topilmadi`, 'err');
        }
        break;
      }
      case 'mkdir': {
        const name = args.find((a) => !a.startsWith('-'));
        if (!name) {
          pushOut('mkdir: papka nomini kiriting', 'err');
        } else {
          const target = resolvePath(name);
          if (!dirs.includes(target)) setDirs((prev) => [...prev, target]);
          pushOut(`Papka yaratildi: ${target}`);
        }
        break;
      }
      case 'touch': {
        const name = args[0];
        if (!name) {
          pushOut('touch: fayl nomini kiriting', 'err');
        } else {
          const target = resolvePath(name);
          setVfs((prev) => ({ ...prev, [target]: prev[target] ?? '' }));
          pushOut(`Fayl yaratildi: ${target}`);
        }
        break;
      }
      case 'cat': {
        const name = args[0];
        if (!name) {
          pushOut('cat: fayl nomini kiriting', 'err');
        } else {
          const target = resolvePath(name);
          if (target in vfs) pushOut(vfs[target] || '(bo\'sh fayl)');
          else pushOut(`cat: ${name}: Fayl topilmadi`, 'err');
        }
        break;
      }
      case 'rm': {
        const name = args.find((a) => !a.startsWith('-'));
        if (!name) {
          pushOut('rm: fayl nomini kiriting', 'err');
        } else {
          const target = resolvePath(name);
          if (target in vfs) {
            setVfs((prev) => {
              const copy = { ...prev };
              delete copy[target];
              return copy;
            });
            pushOut(`O'chirildi: ${target}`);
          } else {
            pushOut(`rm: ${name}: Topilmadi`, 'err');
          }
        }
        break;
      }
      case 'echo':
        pushOut(args.join(' ').replace(/^["']|["']$/g, ''));
        break;
      case 'chmod':
        pushOut(`Ruxsatlar yangilandi: ${args.join(' ')}`);
        break;
      case 'grep': {
        const query = args[0]?.replace(/["']/g, '') || '';
        const matches = Object.entries(vfs)
          .filter(([, content]) => content.toLowerCase().includes(query.toLowerCase()))
          .map(([path, content]) => `${path}: ${content.split('\n')[0]}`);
        pushOut(matches.join('\n') || 'Hech narsa topilmadi.');
        break;
      }
      case 'ip':
      case 'ifconfig':
        pushOut(
          `lo: 127.0.0.1/8\neth0: 192.168.1.42/24  ether 08:00:27:4b:91:c2  state UP`
        );
        break;
      case 'ss':
      case 'netstat':
        pushOut(
          [
            'Netid State   Local Address:Port  Process',
            'tcp   LISTEN  0.0.0.0:3000        node (W.Code Server)',
            'tcp   LISTEN  127.0.0.1:5432      postgres',
            'tcp   LISTEN  0.0.0.0:22          sshd',
          ].join('\n')
        );
        break;
      case 'nmap':
        pushOut(
          [
            `Nmap simulyatsiya hisoboti: ${args[args.length - 1] || '127.0.0.1'}`,
            'PORT     STATE  SERVICE   VERSION',
            '22/tcp   open   ssh       OpenSSH 9.6p1',
            '3000/tcp open   http      Node.js Express',
            '443/tcp  open   https     TLS 1.3',
            '(Eslatma: Real skanerlashni faqat o\'zingizning ruxsat berilgan tarmog\'ingizda bajaring.)',
          ].join('\n')
        );
        break;
      case 'ping':
        pushOut(
          [
            `PING ${args[0] || '127.0.0.1'} (127.0.0.1) 56(84) bytes of data.`,
            '64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.04 ms',
            '64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=0.05 ms',
            '2 packets transmitted, 2 received, 0% packet loss',
          ].join('\n')
        );
        break;
      case 'dig':
        pushOut(`;; ANSWER SECTION:\n${args[0] || 'example.com'}.  300  IN  A  93.184.216.34`);
        break;
      case 'whois':
        pushOut(`Domain: ${args[0] || 'example.com'}\nStatus: clientTransferProhibited\nDNSSEC: signedDelegation`);
        break;
      case 'curl':
        pushOut('HTTP/2 200 OK\ncontent-type: application/json\nstrict-transport-security: max-age=31536000\n{"ok":true}');
        break;
      case 'python3':
      case 'python':
        pushOut('Python 3.12.6 (W.Code sandbox) — skript bajarishga tayyor.');
        break;
      case 'node':
        pushOut('Node.js v22.14.0 — Express & TypeScript qo\'llab-quvvatlanadi.');
        break;
      case 'git':
        if (args[0] === 'status') {
          pushOut('On branch main\nnothing to commit, working tree clean');
        } else if (args[0] === 'log') {
          pushOut('commit a91e4f2 (HEAD -> main)\nAuthor: Gofurjonov Diyorbek\n    W.Code Akademiya relizi');
        } else {
          pushOut(`git version 2.45.2`);
        }
        break;
      case 'ufw':
      case 'sudo':
        pushOut(
          trimmed.includes('ufw')
            ? 'Status: active\n22/tcp   ALLOW   Anywhere\n443/tcp  ALLOW   Anywhere'
            : `Buyruq simulyatsiya rejimida bajarildi: ${trimmed}`
        );
        break;
      case 'sha256sum':
        pushOut(`9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08  ${args[0] || 'fayl'}`);
        break;
      case 'neofetch':
        pushOut(
          [
            '  kali@wcode-akademiya',
            '  ----------------------',
            '  OS: Kali GNU/Linux Rolling x86_64',
            '  Shell: bash 5.2',
            '  Editor: W.Code IDE',
            '  Languages: HTML, CSS, JS, TS, Python, PHP, SQL, Bash',
          ].join('\n')
        );
        break;
      default:
        pushOut(`bash: ${cmd}: buyruq topilmadi. "help" yozing.`, 'err');
    }

    setTermLines((prev) => [...prev.slice(-120), ...nextLines]);
    onLogHistory('terminal', `Terminal: ${cmd}`, trimmed);
  };

  useEffect(() => {
    if (pendingCommand) {
      executeTerminalCommand(pendingCommand);
      onConsumePending();
    }
    if (pendingSnippet) {
      const id = `snip-${Date.now()}`;
      setFiles((prev) => [
        {
          id,
          name: pendingSnippet.name,
          language: pendingSnippet.language,
          category: 'Frontend',
          content: pendingSnippet.content,
        },
        ...prev,
      ]);
      setActiveFileId(id);
      onConsumePending();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingCommand, pendingSnippet]);

  const handleUpdateCode = (val: string) => {
    setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, content: val } : f)));
  };

  const handleRun = () => {
    setRightTab('preview');
    if (activeFile.language === 'html') {
      setPreviewSrcDoc(activeFile.content);
      setRunLog([`[${new Date().toLocaleTimeString()}] ${activeFile.name} jonli oynada yangilandi.`]);
    } else if (activeFile.language === 'javascript' || activeFile.language === 'typescript') {
      const logs: string[] = [];
      const htmlRunner = `<!doctype html><html><body style="background:#0b1120;color:#e2e8f0;font-family:monospace;padding:16px;font-size:13px;"><div style="color:#94a3b8;margin-bottom:8px;">// ${activeFile.name}</div><pre id="o"></pre><script>const o=document.getElementById('o');console.log=(...a)=>{o.textContent+=a.map(x=>typeof x==='object'?JSON.stringify(x,null,2):String(x)).join(' ')+'\\n';};try{${
        activeFile.language === 'javascript' ? activeFile.content : `console.log("TypeScript fayl tayyor (${activeFile.content.split('\\n').length} qator). Express serverni Render yoki Node.js da ishga tushiring.");`
      }}catch(e){o.style.color='#f87171';o.textContent=e.message;}</script></body></html>`;
      setPreviewSrcDoc(htmlRunner);
      logs.push(`[${new Date().toLocaleTimeString()}] ${activeFile.name} ishga tushirildi.`);
      setRunLog(logs);
    } else {
      const lineCount = activeFile.content.split('\n').length;
      setPreviewSrcDoc(
        `<!doctype html><html><body style="background:#0b1120;color:#e2e8f0;font-family:monospace;padding:20px;line-height:1.6;"><h3 style="color:#60a5fa;margin:0 0 8px 0;">${activeFile.name} (${activeFile.language.toUpperCase()})</h3><p style="color:#94a3b8;">Fayl tekshirildi: ${lineCount} qator kod.</p><pre style="background:#111827;padding:14px;border-radius:8px;border:1px solid #1f2937;overflow:auto;">${activeFile.content
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')}</pre></body></html>`
      );
      setRunLog([`[${new Date().toLocaleTimeString()}] ${activeFile.name} tahlil qilindi (${lineCount} qator).`]);
    }
    onLogHistory('code', `Kod ishga tushirildi: ${activeFile.name}`, `${activeFile.language} muharririda bajarildi.`);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(activeFile.content).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFileName.trim();
    if (!clean) return;
    const ext = clean.split('.').pop()?.toLowerCase() || '';
    const langMap: Record<string, string> = {
      html: 'html',
      css: 'css',
      js: 'javascript',
      ts: 'typescript',
      py: 'python',
      php: 'php',
      sql: 'sql',
      sh: 'bash',
    };
    const file: IdeTemplateFile = {
      id: `user-${Date.now()}`,
      name: clean,
      language: langMap[ext] || 'text',
      category: ext === 'py' ? 'Python' : ext === 'sh' ? 'Kali & Bash' : ext === 'sql' ? 'SQL' : 'Frontend',
      content: ext === 'html' ? '<!doctype html>\n<html><body><h1>Yangi sahifa</h1></body></html>' : `// ${clean}\n`,
    };
    setFiles((prev) => [file, ...prev]);
    setActiveFileId(file.id);
    setNewFileName('');
    setShowNewFile(false);
  };

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/code-help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, code: activeFile.content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'AI javob bermadi.');
      } else {
        setAiReply(data.reply || '');
      }
    } catch {
      setAiError('Server bilan aloqa xatosi.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleDeleteFile = (id: string) => {
    if (files.length <= 1) return;
    const next = files.filter((f) => f.id !== id);
    setFiles(next);
    if (activeFileId === id) setActiveFileId(next[0].id);
  };

  const linesCount = activeFile.content.split('\n').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
            01. W.Code IDE & Kali Linux Terminal
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Frontend, Backend, Python, PHP, SQL va Bash kodlarini yozing, sinang va terminalda buyruqlarni mashq qiling.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Nusxalandi' : 'Nusxalash'}
          </button>
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Yuklab olish
          </button>
          <button
            onClick={() => {
              setFiles(WCODE_FILES);
              setActiveFileId(WCODE_FILES[0].id);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
            title="Shablonlarni tiklash"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Tiklash
          </button>
          <button
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            Ishga tushirish
          </button>
        </div>
      </div>

      {/* Main IDE Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1320]">
        {/* File Explorer */}
        <div className="xl:col-span-2 border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-slate-800 p-3 flex flex-col">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Fayllar ({files.length})
            </span>
            <button
              onClick={() => setShowNewFile((v) => !v)}
              title="Yangi fayl"
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600"
            >
              <FilePlus2 className="w-4 h-4" />
            </button>
          </div>

          {showNewFile && (
            <form onSubmit={handleCreateFile} className="mb-2 px-1 flex gap-1">
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="main.py"
                className="flex-1 min-w-0 px-2 py-1 text-xs rounded bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <button type="submit" className="px-2 py-1 rounded bg-blue-600 text-white text-xs">
                +
              </button>
            </form>
          )}

          <div className="flex xl:flex-col gap-1 overflow-x-auto xl:overflow-y-auto">
            {files.map((f) => (
              <div
                key={f.id}
                className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  f.id === activeFile.id
                    ? 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
                onClick={() => setActiveFileId(f.id)}
              >
                <span className="truncate font-mono">{f.name}</span>
                {files.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(f.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500"
                    aria-label="Faylni o'chirish"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Code Editor */}
        <div className="xl:col-span-6 flex flex-col border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-slate-800 min-h-[380px]">
          <div className="h-10 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A0F1A]">
            <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
              {activeFile.name}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {activeFile.category} · {activeFile.language} · {linesCount} qator
            </span>
          </div>

          <div className="flex flex-1 overflow-auto bg-[#0B1120] text-slate-100 font-mono">
            <div
              className="select-none py-4 px-3 text-right text-slate-600 border-r border-slate-800/80 tabular-nums shrink-0"
              style={{ fontSize: `${editorFontSize}px`, lineHeight: 1.6 }}
              aria-hidden="true"
            >
              {Array.from({ length: Math.max(linesCount, 12) }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={activeFile.content}
              onChange={(e) => handleUpdateCode(e.target.value)}
              spellCheck={false}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const el = e.currentTarget;
                  const start = el.selectionStart;
                  const end = el.selectionEnd;
                  const next =
                    activeFile.content.slice(0, start) + '  ' + activeFile.content.slice(end);
                  handleUpdateCode(next);
                  window.requestAnimationFrame(() => {
                    el.selectionStart = el.selectionEnd = start + 2;
                  });
                }
              }}
              className="flex-1 w-full min-h-[340px] p-4 bg-transparent text-slate-100 focus:outline-none resize-none whitespace-pre overflow-x-auto"
              style={{ fontSize: `${editorFontSize}px`, lineHeight: 1.6 }}
            />
          </div>
        </div>

        {/* Preview & AI Mentor */}
        <div className="xl:col-span-4 flex flex-col min-h-[380px]">
          <div className="h-10 px-2 flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A0F1A]">
            <button
              onClick={() => setRightTab('preview')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                rightTab === 'preview'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Jonli natija
            </button>
            <button
              onClick={() => setRightTab('ai')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                rightTab === 'ai'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              AI Kod yordamchi
            </button>
          </div>

          {rightTab === 'preview' ? (
            <div className="flex-1 flex flex-col">
              <iframe
                title="W.Code Jonli Natija"
                sandbox="allow-scripts"
                srcDoc={previewSrcDoc}
                className="flex-1 w-full min-h-[300px] bg-[#0B1120] border-0"
              />
              {runLog.length > 0 && (
                <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                  {runLog[runLog.length - 1]}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col p-4 gap-3">
              <form onSubmit={handleAskAi} className="flex gap-2">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Bu kod haqida savol bering..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white"
                  aria-label="Yuborish"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
              {aiError && (
                <div className="text-xs text-red-500 bg-red-500/10 rounded-lg p-2.5">
                  {aiError}
                </div>
              )}
              <div className="flex-1 overflow-y-auto rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {aiLoading
                  ? 'AI tahlil qilmoqda...'
                  : aiReply || 'Faol fayl kodingizni tushuntirish, xatolarini topish yoki xavfsizroq qilish uchun savol yozing.'}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Kali Linux Terminal Simulator */}
      <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0A0F1A]">
        <div className="h-10 px-4 flex items-center justify-between border-b border-slate-800 bg-[#0D1320]">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
            <TerminalIcon className="w-4 h-4 text-emerald-400" />
            <span>Kali Linux Terminal ({cwd.replace('/home/kali', '~')})</span>
          </div>
          <div className="flex items-center gap-2">
            {['help', 'ls -la', 'nmap -sV 127.0.0.1', 'ss -tulnp', 'neofetch'].map((quick) => (
              <button
                key={quick}
                onClick={() => executeTerminalCommand(quick)}
                className="hidden sm:inline-block px-2 py-0.5 rounded text-[11px] font-mono text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                {quick}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 h-60 overflow-y-auto font-mono text-xs space-y-1.5">
          {termLines.map((line) => (
            <pre
              key={line.id}
              className={`whitespace-pre-wrap break-words leading-relaxed ${
                line.kind === 'cmd'
                  ? 'text-blue-400'
                  : line.kind === 'err'
                    ? 'text-red-400'
                    : 'text-slate-300'
              }`}
            >
              {line.text}
            </pre>
          ))}
          <div ref={termEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeTerminalCommand(termInput);
            setTermInput('');
          }}
          className="flex items-center gap-2 px-4 py-2.5 border-t border-slate-800 bg-[#080C15]"
        >
          <span className="font-mono text-xs text-emerald-400 whitespace-nowrap shrink-0">
            kali@wcode:{cwd.replace('/home/kali', '~')}$
          </span>
          <input
            type="text"
            value={termInput}
            onChange={(e) => setTermInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
                e.preventDefault();
                const nextIdx = Math.min(histCursor + 1, cmdHistory.length - 1);
                setHistCursor(nextIdx);
                setTermInput(cmdHistory[nextIdx] || '');
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                const nextIdx = Math.max(histCursor - 1, -1);
                setHistCursor(nextIdx);
                setTermInput(nextIdx === -1 ? '' : cmdHistory[nextIdx] || '');
              }
            }}
            placeholder="Buyruq kiriting (masalan: help, ls -la, nmap -sV 127.0.0.1)"
            className="flex-1 min-w-0 bg-transparent font-mono text-xs text-slate-100 focus:outline-none placeholder:text-slate-600"
          />
        </form>
      </div>
    </div>
  );
}
