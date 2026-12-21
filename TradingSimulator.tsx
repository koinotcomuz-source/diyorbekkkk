import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, TrendingDown, TrendingUp } from 'lucide-react';

interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
}

interface PaperPosition {
  id: string;
  pair: string;
  side: 'LONG' | 'SHORT';
  entry: number;
  sizeUsd: number;
  sl: number;
  tp: number;
}

interface ClosedTrade {
  id: string;
  pair: string;
  side: 'LONG' | 'SHORT';
  entry: number;
  exit: number;
  sizeUsd: number;
  pnl: number;
  reason: string;
  closedAt: string;
}

const PAIRS: { symbol: string; basePrice: number; step: number; decimals: number }[] = [
  { symbol: 'BTC/USDT', basePrice: 94200, step: 380, decimals: 1 },
  { symbol: 'ETH/USDT', basePrice: 3420, step: 22, decimals: 2 },
  { symbol: 'EUR/USD', basePrice: 1.0845, step: 0.0014, decimals: 4 },
  { symbol: 'XAU/USD', basePrice: 2685, step: 9.5, decimals: 2 },
];

const STORAGE_KEY = 'wcode_paper_trading_v1';

function generateInitialCandles(basePrice: number, step: number, count = 48): Candle[] {
  const out: Candle[] = [];
  let last = basePrice;
  for (let i = 0; i < count; i++) {
    const delta = (Math.random() - 0.49) * step;
    const open = last;
    const close = Math.max(basePrice * 0.6, open + delta);
    const wickUp = Math.random() * step * 0.55;
    const wickDown = Math.random() * step * 0.55;
    out.push({
      open,
      close,
      high: Math.max(open, close) + wickUp,
      low: Math.min(open, close) - wickDown,
    });
    last = close;
  }
  return out;
}

export function TradingSimulator() {
  const [pairSymbol, setPairSymbol] = useState(PAIRS[0].symbol);
  const pair = useMemo(() => PAIRS.find((p) => p.symbol === pairSymbol) || PAIRS[0], [pairSymbol]);

  const [candles, setCandles] = useState<Candle[]>(() =>
    generateInitialCandles(PAIRS[0].basePrice, PAIRS[0].step)
  );
  const [running, setRunning] = useState(true);
  const [balance, setBalance] = useState<number>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return typeof saved.balance === 'number' ? saved.balance : 10000;
    } catch {
      return 10000;
    }
  });
  const [journal, setJournal] = useState<ClosedTrade[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.journal) ? saved.journal : [];
    } catch {
      return [];
    }
  });
  const [position, setPosition] = useState<PaperPosition | null>(null);
  const [sizeUsd, setSizeUsd] = useState(1000);
  const [slPct, setSlPct] = useState(1.2);
  const [tpPct, setTpPct] = useState(2.5);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const currentPrice = candles[candles.length - 1]?.close ?? pair.basePrice;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ balance, journal }));
  }, [balance, journal]);

  const closePosition = (exitPrice: number, reason: string, posOverride?: PaperPosition) => {
    const activePos = posOverride || position;
    if (!activePos) return;
    const rawReturn =
      activePos.side === 'LONG'
        ? (exitPrice - activePos.entry) / activePos.entry
        : (activePos.entry - exitPrice) / activePos.entry;
    const pnl = rawReturn * activePos.sizeUsd;
    setBalance((b) => Math.max(0, Number((b + pnl).toFixed(2))));
    setJournal((prev) =>
      [
        {
          id: `${Date.now()}`,
          pair: activePos.pair,
          side: activePos.side,
          entry: activePos.entry,
          exit: exitPrice,
          sizeUsd: activePos.sizeUsd,
          pnl: Number(pnl.toFixed(2)),
          reason,
          closedAt: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 40)
    );
    setPosition(null);
  };

  // Candle tick simulation
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setCandles((prev) => {
        const last = prev[prev.length - 1];
        const delta = (Math.random() - 0.495) * pair.step * 0.7;
        const open = last.close;
        const close = Math.max(pair.basePrice * 0.6, open + delta);
        const nextCandle: Candle = {
          open,
          close,
          high: Math.max(open, close) + Math.random() * pair.step * 0.35,
          low: Math.min(open, close) - Math.random() * pair.step * 0.35,
        };
        return [...prev.slice(1), nextCandle];
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [running, pair]);

  // Auto SL/TP trigger
  useEffect(() => {
    if (!position) return;
    if (position.side === 'LONG') {
      if (currentPrice <= position.sl) closePosition(position.sl, 'Stop-Loss');
      else if (currentPrice >= position.tp) closePosition(position.tp, 'Take-Profit');
    } else {
      if (currentPrice >= position.sl) closePosition(position.sl, 'Stop-Loss');
      else if (currentPrice <= position.tp) closePosition(position.tp, 'Take-Profit');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPrice]);

  // Draw crisp candlestick chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const padRight = 76;
    const padTop = 20;
    const padBottom = 20;
    const plotW = width - padRight - 12;
    const plotH = height - padTop - padBottom;

    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, width, height);

    const minVal = Math.min(
      ...candles.map((c) => c.low),
      position ? Math.min(position.sl, position.tp, position.entry) : Infinity
    );
    const maxVal = Math.max(
      ...candles.map((c) => c.high),
      position ? Math.max(position.sl, position.tp, position.entry) : -Infinity
    );
    const range = Math.max(maxVal - minVal, pair.step * 0.1);
    const toY = (val: number) => padTop + plotH - ((val - minVal) / range) * plotH;

    // Grid lines & right price axis
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const val = minVal + (range * i) / 4;
      const y = toY(val);
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.fillText(val.toFixed(pair.decimals), width - padRight + 8, y + 4);
    }

    // Candles
    const slotW = plotW / candles.length;
    const bodyW = Math.max(4, slotW * 0.58);
    candles.forEach((c, i) => {
      const cx = 12 + i * slotW + slotW / 2;
      const bull = c.close >= c.open;
      const color = bull ? '#10b981' : '#ef4444';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, toY(c.high));
      ctx.lineTo(cx, toY(c.low));
      ctx.stroke();
      const top = Math.min(toY(c.open), toY(c.close));
      const bh = Math.max(2, Math.abs(toY(c.open) - toY(c.close)));
      ctx.fillRect(cx - bodyW / 2, top, bodyW, bh);
    });

    // Current price dashed line
    const currY = toY(currentPrice);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#3b82f6';
    ctx.beginPath();
    ctx.moveTo(12, currY);
    ctx.lineTo(width - padRight, currY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active Position lines
    if (position) {
      const drawLine = (val: number, color: string, label: string) => {
        const y = toY(val);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(12, y);
        ctx.lineTo(width - padRight, y);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillText(`${label} ${val.toFixed(pair.decimals)}`, 16, Math.max(14, y - 5));
      };
      drawLine(position.entry, '#60a5fa', 'KIRISH');
      drawLine(position.sl, '#ef4444', 'SL');
      drawLine(position.tp, '#10b981', 'TP');
    }
  }, [candles, position, currentPrice, pair]);

  const openOrder = (side: 'LONG' | 'SHORT') => {
    if (position || sizeUsd <= 0 || sizeUsd > balance) return;
    const sl =
      side === 'LONG' ? currentPrice * (1 - slPct / 100) : currentPrice * (1 + slPct / 100);
    const tp =
      side === 'LONG' ? currentPrice * (1 + tpPct / 100) : currentPrice * (1 - tpPct / 100);
    setPosition({
      id: `${Date.now()}`,
      pair: pair.symbol,
      side,
      entry: currentPrice,
      sizeUsd,
      sl,
      tp,
    });
  };

  const unrealizedPnl = position
    ? Number(
        (
          ((position.side === 'LONG'
            ? currentPrice - position.entry
            : position.entry - currentPrice) /
            position.entry) *
          position.sizeUsd
        ).toFixed(2)
      )
    : 0;

  const wins = journal.filter((t) => t.pnl > 0).length;
  const winRate = journal.length > 0 ? Math.round((wins / journal.length) * 100) : 0;

  const handlePairChange = (symbol: string) => {
    if (position) closePosition(currentPrice, 'Juftlik almashdi');
    const next = PAIRS.find((p) => p.symbol === symbol) || PAIRS[0];
    setPairSymbol(next.symbol);
    setCandles(generateInitialCandles(next.basePrice, next.step));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
            11. Treding Simulyatori & Jurnal
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Virtual depozit bilan xavfsiz demo savdo qiling, Stop-Loss va Take-Profit mashqlarini bajaring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'To\'xtatish' : 'Davom ettirish'}
          </button>
          <button
            onClick={() => {
              setPosition(null);
              setBalance(10000);
              setJournal([]);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Balansni tiklash
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Demo balans</div>
          <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Joriy narx ({pair.symbol})</div>
          <div className="mt-1 font-display text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
            {currentPrice.toFixed(pair.decimals)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Ochiq foyda/zarar</div>
          <div
            className={`mt-1 font-display text-2xl font-semibold tabular-nums ${
              unrealizedPnl > 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : unrealizedPnl < 0
                  ? 'text-red-500'
                  : 'text-slate-500'
            }`}
          >
            {unrealizedPnl >= 0 ? '+' : ''}${unrealizedPnl.toFixed(2)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500">Win Rate ({journal.length} bitim)</div>
          <div className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {winRate}%
          </div>
        </div>
      </div>

      {/* Chart & Order Ticket */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
            {PAIRS.map((p) => (
              <button
                key={p.symbol}
                onClick={() => handlePairChange(p.symbol)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                  p.symbol === pairSymbol
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {p.symbol}
              </button>
            ))}
          </div>
          <div className="p-2 bg-[#090D16]">
            <canvas ref={canvasRef} width={860} height={360} className="w-full h-auto block rounded-lg" />
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Buyurtma paneli
          </h2>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-slate-500">Bitim hajmi (USD)</span>
              <input
                type="number"
                min={50}
                max={balance}
                step={50}
                value={sizeUsd}
                onChange={(e) => setSizeUsd(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-slate-500">Stop-Loss (%)</span>
                <input
                  type="number"
                  min={0.2}
                  max={20}
                  step={0.1}
                  value={slPct}
                  onChange={(e) => setSlPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-slate-500">Take-Profit (%)</span>
                <input
                  type="number"
                  min={0.2}
                  max={50}
                  step={0.1}
                  value={tpPct}
                  onChange={(e) => setTpPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>
          </div>

          {!position ? (
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                onClick={() => openOrder('LONG')}
                disabled={sizeUsd <= 0 || sizeUsd > balance}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-medium"
              >
                <TrendingUp className="w-4 h-4" />
                BUY (Long)
              </button>
              <button
                onClick={() => openOrder('SHORT')}
                disabled={sizeUsd <= 0 || sizeUsd > balance}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-medium"
              >
                <TrendingDown className="w-4 h-4" />
                SELL (Short)
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Ochiq pozitsiya</span>
                <span className={position.side === 'LONG' ? 'text-emerald-500 font-semibold' : 'text-red-500 font-semibold'}>
                  {position.side} · ${position.sizeUsd}
                </span>
              </div>
              <div className="flex justify-between font-mono tabular-nums">
                <span className="text-slate-500">Kirish</span>
                <span>{position.entry.toFixed(pair.decimals)}</span>
              </div>
              <div className="flex justify-between font-mono tabular-nums">
                <span className="text-slate-500">SL / TP</span>
                <span>
                  {position.sl.toFixed(pair.decimals)} / {position.tp.toFixed(pair.decimals)}
                </span>
              </div>
              <button
                onClick={() => closePosition(currentPrice, 'Qo\'lda yopildi')}
                className="w-full py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium"
              >
                Pozitsiyani yopish ({unrealizedPnl >= 0 ? '+' : ''}${unrealizedPnl.toFixed(2)})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Trade Journal */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Savdo jurnali
          </h2>
        </div>
        {journal.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Hali yopilgan demo bitimlar yo'q. Grafikda BUY yoki SELL tugmasini bosib mashqni boshlang.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Juftlik</th>
                  <th className="py-3 px-4">Yo'nalish</th>
                  <th className="py-3 px-4">Kirish</th>
                  <th className="py-3 px-4">Chiqish</th>
                  <th className="py-3 px-4">Sabab</th>
                  <th className="py-3 px-4 text-right">PnL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
                {journal.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 px-4 font-sans font-medium text-slate-900 dark:text-slate-100">{t.pair}</td>
                    <td className={`py-2.5 px-4 font-sans font-medium ${t.side === 'LONG' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {t.side}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">{t.entry}</td>
                    <td className="py-2.5 px-4 text-slate-500">{t.exit}</td>
                    <td className="py-2.5 px-4 font-sans text-slate-500">{t.reason}</td>
                    <td className={`py-2.5 px-4 text-right font-semibold ${t.pnl >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                      {t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
