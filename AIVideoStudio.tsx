import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Film,
  ImagePlus,
  Mic,
  Play,
  Plus,
  Square,
  Trash2,
  Wand2,
} from 'lucide-react';
import { APP_IMAGES, WEB_BUILDER_STEPS } from '../data/curriculum';
import { StudioSlide } from '../types';

interface AIVideoStudioProps {
  onLogHistory: (type: 'video', title: string, detail: string) => void;
  onOpenCodeInIde: (name: string, content: string, language: string) => void;
}

const INITIAL_SLIDES: StudioSlide[] = [
  {
    id: 'sl-1',
    title: 'W.Code Akademiya',
    narration: 'Assalomu alaykum! Bugun zamonaviy veb sayt yaratishni o\'rganamiz.',
    caption: '0 dan professional dasturchigacha',
    bgColor: '#0f172a',
    accentColor: '#2563eb',
    durationSec: 4,
  },
  {
    id: 'sl-2',
    title: 'Frontend va Backend',
    narration: 'React bilan interfeys quramiz, Express bilan server yaratamiz.',
    caption: 'Netlify & Render orqali jonli deploy',
    bgColor: '#111827',
    accentColor: '#10b981',
    durationSec: 4,
  },
  {
    id: 'sl-3',
    title: 'Kiberxavfsizlik',
    narration: 'Saytingiz va ma\'lumotlar bazangizni har doim xavfsiz saqlang.',
    caption: 'OWASP · HTTPS · Parol himoyasi',
    bgColor: '#0b1120',
    accentColor: '#d97706',
    durationSec: 4,
  },
];

export function AIVideoStudio({ onLogHistory, onOpenCodeInIde }: AIVideoStudioProps) {
  const [studioTab, setStudioTab] = useState<'slides' | 'talking' | 'animate'>('slides');
  const [topic, setTopic] = useState('Zamonaviy veb sayt yaratish va daromad qilish');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Slides state
  const [slides, setSlides] = useState<StudioSlide[]>(INITIAL_SLIDES);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // Talking video state
  const [talkingScript, setTalkingScript] = useState(
    'Salom do\'stlar! Bugun biz sun\'iy intellekt yordamida qanday qilib bir necha daqiqada sifatli veb sayt va taqdimot videosi yaratishni ko\'rib chiqamiz.'
  );
  const [presenterName, setPresenterName] = useState('Diyorbek Studio');

  // Animate image state
  const [animImageUrl, setAnimImageUrl] = useState<string>(APP_IMAGES.aiVideoStudio);
  const [motionPreset, setMotionPreset] = useState<'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right'>('zoom-in');
  const [animCaption, setAnimCaption] = useState('W.Code AI Video Studio');
  const [animDurationSec, setAnimDurationSec] = useState(5);

  // Playback / Recording
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const stopPlayback = () => {
    setIsPlaying(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  useEffect(() => {
    return () => {
      stopPlayback();
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadImage = (src: string): Promise<HTMLImageElement | null> => {
    const cached = loadedImagesRef.current.get(src);
    if (cached && cached.complete) return Promise.resolve(cached);
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImagesRef.current.set(src, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  };

  const drawSlideFrame = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    slide: StudioSlide,
    progress: number,
    img: HTMLImageElement | null
  ) => {
    ctx.fillStyle = slide.bgColor || '#0f172a';
    ctx.fillRect(0, 0, w, h);

    if (img) {
      const scale = 1.04 + progress * 0.06;
      const dw = w * scale;
      const dh = h * scale;
      ctx.globalAlpha = 0.38;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle accent bar top
    ctx.fillStyle = slide.accentColor || '#2563eb';
    ctx.fillRect(60, 88, 72, 6);

    // Title fade-in
    const alpha = Math.min(1, progress * 3);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 54px Outfit, system-ui, sans-serif';
    wrapCanvasText(ctx, slide.title, 60, 175, w - 120, 64);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 26px Plus Jakarta Sans, system-ui, sans-serif';
    wrapCanvasText(ctx, slide.caption, 60, 310, w - 120, 36);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '400 22px Plus Jakarta Sans, system-ui, sans-serif';
    wrapCanvasText(ctx, slide.narration, 60, h - 130, w - 120, 32);
    ctx.globalAlpha = 1;

    // Progress bar
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(60, h - 42, w - 120, 4);
    ctx.fillStyle = slide.accentColor || '#2563eb';
    ctx.fillRect(60, h - 42, (w - 120) * progress, 4);
  };

  const drawTalkingFrame = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    timeSec: number,
    speaking: boolean
  ) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0b1120');
    grad.addColorStop(1, '#172033');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle circular studio backdrop
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 20, 170, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(37,99,235,0.12)';
    ctx.fill();

    // Stylized geometric presenter portrait
    const cx = w / 2;
    const cy = h / 2 - 30;
    const bob = speaking ? Math.sin(timeSec * 8) * 3 : 0;

    // Shoulders
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 145 + bob * 0.4, 105, 65, 0, Math.PI, 0, false);
    ctx.fill();

    // Head
    ctx.fillStyle = '#e2c2a8';
    ctx.beginPath();
    ctx.ellipse(cx, cy + bob, 58, 72, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 38 + bob, 60, 36, 0, Math.PI, 0, false);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx - 20, cy - 8 + bob, 5, 0, Math.PI * 2);
    ctx.arc(cx + 20, cy - 8 + bob, 5, 0, Math.PI * 2);
    ctx.fill();

    // Animated Mouth
    const mouthOpen = speaking ? 4 + Math.abs(Math.sin(timeSec * 14)) * 12 : 3;
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 28 + bob, 16, mouthOpen, 0, 0, Math.PI * 2);
    ctx.fill();

    // Audio waveform bars
    const barCount = 24;
    for (let i = 0; i < barCount; i++) {
      const amp = speaking
        ? 10 + Math.abs(Math.sin(timeSec * 10 + i * 0.6)) * 34
        : 6;
      const bx = cx - (barCount * 12) / 2 + i * 12;
      ctx.fillStyle = speaking ? '#3b82f6' : '#475569';
      ctx.fillRect(bx, h - 145 - amp / 2, 6, amp);
    }

    // Presenter name & subtitle
    ctx.fillStyle = '#60a5fa';
    ctx.font = '600 18px Plus Jakarta Sans, system-ui, sans-serif';
    ctx.fillText(presenterName, 56, 62);

    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(50, h - 108, w - 100, 74);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '500 20px Plus Jakarta Sans, system-ui, sans-serif';
    wrapCanvasText(ctx, talkingScript.slice(0, 180), 70, h - 72, w - 140, 28);
  };

  const drawAnimatedImageFrame = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    progress: number,
    img: HTMLImageElement | null
  ) => {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, w, h);

    if (img) {
      let scale = 1.1;
      let ox = 0;
      if (motionPreset === 'zoom-in') scale = 1.0 + progress * 0.18;
      if (motionPreset === 'zoom-out') scale = 1.18 - progress * 0.18;
      if (motionPreset === 'pan-left') {
        scale = 1.16;
        ox = (progress - 0.5) * -90;
      }
      if (motionPreset === 'pan-right') {
        scale = 1.16;
        ox = (progress - 0.5) * 90;
      }

      const imgRatio = img.width / img.height;
      const canvasRatio = w / h;
      let baseW = w;
      let baseH = h;
      if (imgRatio > canvasRatio) {
        baseW = h * imgRatio;
      } else {
        baseH = w / imgRatio;
      }
      const dw = baseW * scale;
      const dh = baseH * scale;
      ctx.drawImage(img, (w - dw) / 2 + ox, (h - dh) / 2, dw, dh);
    }

    // Measured bottom scrim
    const scrim = ctx.createLinearGradient(0, h * 0.55, 0, h);
    scrim.addColorStop(0, 'rgba(0,0,0,0)');
    scrim.addColorStop(1, 'rgba(0,0,0,0.82)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px Outfit, system-ui, sans-serif';
    wrapCanvasText(ctx, animCaption, 56, h - 76, w - 112, 48);
  };

  // Render static preview when idle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isPlaying) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    (async () => {
      if (studioTab === 'slides') {
        const s = slides[activeSlideIdx] || slides[0];
        const img = s?.imageDataUrl ? await loadImage(s.imageDataUrl) : null;
        if (!cancelled && s) drawSlideFrame(ctx, canvas.width, canvas.height, s, 0.45, img);
      } else if (studioTab === 'talking') {
        drawTalkingFrame(ctx, canvas.width, canvas.height, 0, false);
      } else {
        const img = animImageUrl ? await loadImage(animImageUrl) : null;
        if (!cancelled) drawAnimatedImageFrame(ctx, canvas.width, canvas.height, 0.2, img);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studioTab, slides, activeSlideIdx, talkingScript, presenterName, animImageUrl, motionPreset, animCaption, isPlaying]);

  const speakText = (text: string) => {
    try {
      window.speechSynthesis?.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'uz-UZ';
      u.rate = 0.98;
      window.speechSynthesis?.speak(u);
    } catch {
      // Speech API optional fallback
    }
  };

  const runVideo = async (record: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    stopPlayback();
    setDownloadUrl(null);
    setIsPlaying(true);

    let chunks: Blob[] = [];
    if (record && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = canvas.captureStream(30);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm';
        const recorder = new MediaRecorder(stream, { mimeType: mime });
        recorderRef.current = recorder;
        setIsRecording(true);
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          setDownloadUrl(url);
          setIsRecording(false);
          onLogHistory('video', `Video yaratildi (${studioTab})`, 'WebM formatda tayyorlandi.');
        };
        recorder.start();
      } catch {
        setIsRecording(false);
      }
    }

    const startTime = performance.now();

    if (studioTab === 'slides') {
      const imgs = await Promise.all(
        slides.map((s) => (s.imageDataUrl ? loadImage(s.imageDataUrl) : Promise.resolve(null)))
      );
      const totalMs = slides.reduce((acc, s) => acc + s.durationSec * 1000, 0);
      let spokenSlide = -1;

      const loop = (now: number) => {
        const elapsed = now - startTime;
        if (elapsed >= totalMs) {
          stopPlayback();
          return;
        }
        let cursor = 0;
        let idx = 0;
        let localProgress = 0;
        for (let i = 0; i < slides.length; i++) {
          const dur = slides[i].durationSec * 1000;
          if (elapsed < cursor + dur) {
            idx = i;
            localProgress = (elapsed - cursor) / dur;
            break;
          }
          cursor += dur;
        }
        if (idx !== spokenSlide) {
          spokenSlide = idx;
          setActiveSlideIdx(idx);
          if (!record) speakText(slides[idx].narration);
        }
        drawSlideFrame(ctx, canvas.width, canvas.height, slides[idx], localProgress, imgs[idx]);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } else if (studioTab === 'talking') {
      const words = talkingScript.split(/\s+/).length;
      const durMs = Math.max(4000, Math.min(20000, words * 420));
      if (!record) speakText(talkingScript);
      const loop = (now: number) => {
        const elapsed = now - startTime;
        if (elapsed >= durMs) {
          stopPlayback();
          return;
        }
        drawTalkingFrame(ctx, canvas.width, canvas.height, elapsed / 1000, true);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } else {
      const img = animImageUrl ? await loadImage(animImageUrl) : null;
      const durMs = animDurationSec * 1000;
      const loop = (now: number) => {
        const elapsed = now - startTime;
        if (elapsed >= durMs) {
          stopPlayback();
          return;
        }
        drawAnimatedImageFrame(ctx, canvas.width, canvas.height, elapsed / durMs, img);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    }
  };

  const handleGenerateWithAi = async () => {
    if (!topic.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          mode: studioTab === 'talking' ? 'talking' : 'slides',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'AI ssenariy yaratib bo\'lmadi.');
        return;
      }
      if (studioTab === 'talking' && data.script) {
        setTalkingScript(data.script);
      } else if (Array.isArray(data.slides) && data.slides.length > 0) {
        setSlides(
          data.slides.map((s: Partial<StudioSlide>, i: number) => ({
            id: `ai-${Date.now()}-${i}`,
            title: s.title || `Slayd ${i + 1}`,
            narration: s.narration || '',
            caption: s.caption || '',
            bgColor: s.bgColor || '#0f172a',
            accentColor: s.accentColor || '#2563eb',
            durationSec: 4,
          }))
        );
        setActiveSlideIdx(0);
      }
    } catch {
      setAiError('Server bilan aloqa o\'rnatilmadi.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>, target: 'anim' | 'slide') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (target === 'anim') {
        setAnimImageUrl(result);
      } else {
        setSlides((prev) =>
          prev.map((s, i) => (i === activeSlideIdx ? { ...s, imageDataUrl: result } : s))
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const activeSlide = slides[activeSlideIdx] || slides[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
          03. AI Video Studio & Web Sayt Yasash
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Slaytli video, gapiradigan diktor videosi yarating yoki o'z rasmlaringizni jonlantirib WebM video sifatida yuklab oling.
        </p>
      </div>

      {/* Studio Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => {
              stopPlayback();
              setStudioTab('slides');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap ${
              studioTab === 'slides'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Slaytli video
          </button>
          <button
            onClick={() => {
              stopPlayback();
              setStudioTab('talking');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap ${
              studioTab === 'talking'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            Gapiradigan video
          </button>
          <button
            onClick={() => {
              stopPlayback();
              setStudioTab('animate');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium whitespace-nowrap ${
              studioTab === 'animate'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Rasmni jonlantirish
          </button>
        </div>

        {/* AI generator trigger for slides / talking */}
        {studioTab !== 'animate' && (
          <div className="flex items-center gap-2 flex-1 max-w-lg">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Video mavzusini yozing..."
              className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
            />
            <button
              onClick={handleGenerateWithAi}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-medium whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5" />
              {aiLoading ? 'Yaratilmoqda...' : 'AI ssenariy'}
            </button>
          </div>
        )}
      </div>

      {aiError && (
        <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
          {aiError}
        </div>
      )}

      {/* Main Studio Two-Zone Canvas */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              className="w-full aspect-16/9 block"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!isPlaying ? (
                <>
                  <button
                    onClick={() => runVideo(false)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Ijro etish (Ovoz bilan)
                  </button>
                  <button
                    onClick={() => runVideo(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium whitespace-nowrap"
                  >
                    <Film className="w-3.5 h-3.5" />
                    Video qilib yozish (.webm)
                  </button>
                </>
              ) : (
                <button
                  onClick={stopPlayback}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap"
                >
                  <Square className="w-3.5 h-3.5" />
                  {isRecording ? 'Yozishni to\'xtatish' : 'To\'xtatish'}
                </button>
              )}
            </div>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={`wcode-${studioTab}-video.webm`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Videoni yuklab olish
              </a>
            )}
          </div>
        </div>

        {/* Controls Panel */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          {studioTab === 'slides' && activeSlide && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Slaydlar ({slides.length})
                </h2>
                <button
                  onClick={() => {
                    const next: StudioSlide = {
                      id: `sl-${Date.now()}`,
                      title: `Yangi slayd ${slides.length + 1}`,
                      narration: 'Bu slayd uchun diktor matnini yozing.',
                      caption: 'Qisqa izoh',
                      bgColor: '#0f172a',
                      accentColor: '#2563eb',
                      durationSec: 4,
                    };
                    setSlides((prev) => [...prev, next]);
                    setActiveSlideIdx(slides.length);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Slayd qo'shish
                </button>
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveSlideIdx(i)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                      i === activeSlideIdx
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    #{i + 1}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Sarlavha
                  </label>
                  <input
                    type="text"
                    value={activeSlide.title}
                    onChange={(e) =>
                      setSlides((prev) =>
                        prev.map((s, i) => (i === activeSlideIdx ? { ...s, title: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Tezis / Izoh
                  </label>
                  <input
                    type="text"
                    value={activeSlide.caption}
                    onChange={(e) =>
                      setSlides((prev) =>
                        prev.map((s, i) => (i === activeSlideIdx ? { ...s, caption: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Ovozli o'qiladigan matn (Narration)
                  </label>
                  <textarea
                    rows={3}
                    value={activeSlide.narration}
                    onChange={(e) =>
                      setSlides((prev) =>
                        prev.map((s, i) => (i === activeSlideIdx ? { ...s, narration: e.target.value } : s))
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="flex-1 text-xs text-slate-600 dark:text-slate-400">
                    Davomiylik: <span className="tabular-nums font-medium">{activeSlide.durationSec} s</span>
                    <input
                      type="range"
                      min={2}
                      max={10}
                      value={activeSlide.durationSec}
                      onChange={(e) =>
                        setSlides((prev) =>
                          prev.map((s, i) =>
                            i === activeSlideIdx ? { ...s, durationSec: Number(e.target.value) } : s
                          )
                        )
                      }
                      className="w-full mt-1"
                    />
                  </label>
                  <label className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap">
                    Rasm tanlash
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadImage(e, 'slide')}
                    />
                  </label>
                  {slides.length > 1 && (
                    <button
                      onClick={() => {
                        setSlides((prev) => prev.filter((_, i) => i !== activeSlideIdx));
                        setActiveSlideIdx(0);
                      }}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                      aria-label="Slaydni o'chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {studioTab === 'talking' && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Gapiradigan presenter sozlamalari
              </h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Boshlovchi nomi
                </label>
                <input
                  type="text"
                  value={presenterName}
                  onChange={(e) => setPresenterName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  O'qiladigan ssenariy matni
                </label>
                <textarea
                  rows={6}
                  value={talkingScript}
                  onChange={(e) => setTalkingScript(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 leading-relaxed"
                />
              </div>
            </div>
          )}

          {studioTab === 'animate' && (
            <div className="space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Rasmni jonlantirish (Image to Video)
              </h2>
              <label className="block w-full py-3 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-600 dark:text-slate-400 hover:border-blue-500 cursor-pointer">
                Kompyuterdan rasm yuklash (JPG / PNG / WebP)
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadImage(e, 'anim')}
                />
              </label>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Harakat effekti
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'zoom-in', label: 'Yaqinlashish (Zoom In)' },
                    { id: 'zoom-out', label: 'Uzoqlashish (Zoom Out)' },
                    { id: 'pan-left', label: 'Chapga siljish' },
                    { id: 'pan-right', label: 'O\'ngga siljish' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMotionPreset(m.id as typeof motionPreset)}
                      className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                        motionPreset === m.id
                          ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Subtitr yozuvi
                </label>
                <input
                  type="text"
                  value={animCaption}
                  onChange={(e) => setAnimCaption(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <label className="block text-xs text-slate-600 dark:text-slate-400">
                Video uzunligi: <span className="tabular-nums font-medium">{animDurationSec} soniya</span>
                <input
                  type="range"
                  min={3}
                  max={12}
                  value={animDurationSec}
                  onChange={(e) => setAnimDurationSec(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Web Sayt Yasash Guide */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50 mb-5">
          Veb sayt yasash: 4 ta asosiy qadam
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {WEB_BUILDER_STEPS.map((st) => (
            <div key={st.step} className="space-y-2">
              <div className="font-mono text-xs text-blue-600 dark:text-blue-400">{st.step}</div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {st.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {st.detail}
              </p>
              <button
                onClick={() => onOpenCodeInIde(`step-${st.step}.txt`, st.code, 'text')}
                className="block w-full text-left font-mono text-[11px] p-2.5 rounded-lg bg-slate-950 text-emerald-400 overflow-x-auto hover:ring-1 hover:ring-blue-500"
              >
                {st.code}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, cy);
      line = words[i] + ' ';
      cy += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, cy);
}
