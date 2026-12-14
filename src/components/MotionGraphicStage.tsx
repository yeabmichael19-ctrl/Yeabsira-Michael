import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { MOTION_SYSTEMS } from '../data/bundleData';
import type { MotionGraphicSpec } from '../types/production';
import { buildStandaloneMotionGraphicHtml } from '../utils/standaloneHtmlGenerator';

interface MotionGraphicStageProps {
  graphic: MotionGraphicSpec;
  portraitDataUrl: string | null;
}

const MAP_HUBS: Array<{ name: string; x: number; y: number; color: string }> = [
  { name: 'Washington', x: 168, y: 122, color: '#E11D48' },
  { name: 'New York', x: 185, y: 112, color: '#38BDF8' },
  { name: 'São Paulo', x: 245, y: 266, color: '#10B981' },
  { name: 'London', x: 354, y: 88, color: '#EAB308' },
  { name: 'Frankfurt', x: 382, y: 94, color: '#38BDF8' },
  { name: 'Moscow', x: 446, y: 78, color: '#E11D48' },
  { name: 'Nairobi', x: 432, y: 204, color: '#10B981' },
  { name: 'Mumbai', x: 504, y: 162, color: '#10B981' },
  { name: 'Singapore', x: 572, y: 198, color: '#38BDF8' },
  { name: 'Beijing', x: 564, y: 112, color: '#EAB308' },
  { name: 'Sydney', x: 642, y: 274, color: '#38BDF8' },
];

export const MotionGraphicStage: React.FC<MotionGraphicStageProps> = ({
  graphic,
  portraitDataUrl,
}) => {
  const sys = useMemo(
    () => MOTION_SYSTEMS.find((s) => s.id === graphic.systemId) ?? MOTION_SYSTEMS[0],
    [graphic.systemId]
  );

  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    setElapsed(0);
    setIsPlaying(true);
    lastTsRef.current = null;
  }, [graphic.graphicCode]);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = now;
      }
      const delta = (now - lastTsRef.current) / 1000;
      lastTsRef.current = now;

      setElapsed((prev) => {
        const next = prev + delta;
        if (next >= graphic.durationSec) {
          setIsPlaying(false);
          return graphic.durationSec;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, graphic.durationSec]);

  const progress = Math.min(1, elapsed / graphic.durationSec);
  const payload = graphic.scenePayload;

  const handleRestart = () => {
    setElapsed(0);
    lastTsRef.current = null;
    setIsPlaying(true);
  };

  const handleDownloadHtml = () => {
    const html = buildStandaloneMotionGraphicHtml(graphic, portraitDataUrl);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = graphic.exportedFilename.split('/').pop() ?? `${graphic.graphicCode}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSpecJson = () => {
    const blob = new Blob([JSON.stringify({ system: sys, graphic }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${graphic.graphicCode}_spec.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const framing = sys.portraitFraming;
  const portraitContainerClass =
    framing === 'left'
      ? 'left-0 w-[35%]'
      : framing === 'right'
      ? 'right-0 w-[35%]'
      : 'left-1/2 -translate-x-1/2 w-[38%]';

  const scaleTransform = 1 + progress * 0.035;
  const blurFilter =
    sys.backgroundTreatment.blurPx > 0 ? `blur(${sys.backgroundTreatment.blurPx}px)` : 'none';

  const reveal = (threshold: number) => progress >= threshold;

  return (
    <div className="space-y-4">
      {/* 16:9 Motion Graphics Canvas */}
      <div className="relative w-full aspect-video bg-[#050608] border border-white/15 rounded-lg overflow-hidden select-none">
        {/* Channel Portrait Layer (0px blur default, preserved details) */}
        <div
          className={`absolute inset-y-0 flex items-center justify-center pointer-events-none transition-transform duration-150 ${portraitContainerClass}`}
          style={{
            filter: `${blurFilter} brightness(${sys.backgroundTreatment.brightness}) contrast(${sys.backgroundTreatment.contrast}) saturate(${sys.backgroundTreatment.saturate})`,
            transform:
              framing === 'center-flank' || framing === 'center-arch'
                ? `translateX(-50%) scale(${scaleTransform})`
                : `scale(${scaleTransform})`,
          }}
        >
          {portraitDataUrl ? (
            <img
              src={portraitDataUrl}
              alt="IT'S GEKKO Channel Portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <svg viewBox="0 0 500 540" className="w-full h-full">
              <defs>
                <linearGradient id="gekkoPlat" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.34" />
                  <stop offset="50%" stopColor="#D4DCE4" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#7C8EA3" stopOpacity="0.28" />
                </linearGradient>
                <radialGradient id="gekkoKey" cx="35%" cy="28%" r="60%">
                  <stop offset="0%" stopColor="#7C8EA3" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#050608" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="500" height="540" fill="url(#gekkoKey)" />
              <text
                x="250"
                y="325"
                textAnchor="middle"
                fontFamily="Playfair Display, serif"
                fontWeight="800"
                fontSize="310"
                fill="url(#gekkoPlat)"
              >
                $
              </text>
              {/* Executive silhouette matching profileAnalysis */}
              <circle
                cx="250"
                cy="192"
                r="58"
                fill="#14181F"
                stroke="#7C8EA3"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              <path
                d="M198 174 C205 135 232 126 254 128 C278 130 296 146 300 172 C282 158 230 156 198 174 Z"
                fill="#D4DCE4"
                fillOpacity="0.24"
              />
              <path
                d="M108 535 C118 370 176 306 250 306 C324 306 382 370 392 535 Z"
                fill="#14181F"
                stroke="#7C8EA3"
                strokeOpacity="0.35"
                strokeWidth="1.5"
              />
              {/* Pinstripe collar & Oxblood tie */}
              <polygon points="222,312 250,362 278,312 260,304 240,304" fill="#D4DCE4" fillOpacity="0.22" />
              <polygon points="241,334 259,334 254,462 246,462" fill="#4A1920" />
            </svg>
          )}
        </div>

        {/* Exact System Gradient Scrim */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: sys.backgroundTreatment.scrimCss }}
        />

        {/* Scene Composition Layer */}
        <div className="relative z-10 w-full h-full p-5 md:p-7 flex flex-col justify-between">
          {/* Header Block */}
          <div
            className={`${
              framing === 'left'
                ? 'ml-[36%]'
                : framing === 'right'
                ? 'mr-[36%]'
                : 'max-w-[54%]'
            } transition-all duration-500 ${
              reveal(0.03) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            <div
              className="text-[11px] uppercase tracking-[0.16em] text-[#EAB308] mb-1.5"
              style={{ fontFamily: sys.monoFont }}
            >
              {payload.kicker}
            </div>
            <h2
              className="text-xl sm:text-2xl lg:text-3xl font-bold leading-[1.06] text-[#F8FAFC]"
              style={{ fontFamily: sys.displayFont, textWrap: 'balance' }}
            >
              {payload.headline}
            </h2>
            <p
              className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-snug max-w-2xl"
              style={{ fontFamily: sys.bodyFont }}
            >
              {payload.subheadline}
            </p>
          </div>

          {/* Center / Specialized Data Stage */}
          <div className="flex-1 flex items-center my-2 min-h-0">
            {/* Layout 1: Mirror Comparison (System 13) */}
            {sys.id === '13' && payload.comparisonLeft && payload.comparisonRight ? (
              <div className="w-full grid grid-cols-12 gap-4 items-center">
                <div
                  className={`col-span-4 bg-[#0B0F17]/90 border border-white/12 rounded p-3.5 transition-all duration-500 ${
                    reveal(0.12) ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2.5">
                    <span className="font-bold text-sm text-[#F8FAFC]" style={{ fontFamily: sys.displayFont }}>
                      {payload.comparisonLeft.title}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{payload.comparisonLeft.badge}</span>
                  </div>
                  <div className="space-y-2">
                    {payload.comparisonLeft.rows.map((r, i) => (
                      <div key={r.label}>
                        <div className="flex justify-between text-[11px] mb-0.5">
                          <span className="text-slate-300">{r.label}</span>
                          <span className="font-mono tabular-nums font-semibold text-[#F8FAFC]">{r.value}</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-xs overflow-hidden">
                          <div
                            className="h-full transition-all duration-700"
                            style={{
                              width: reveal(0.2 + i * 0.08) ? `${r.pct}%` : '0%',
                              backgroundColor: payload.comparisonLeft?.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-span-4" />

                <div
                  className={`col-span-4 bg-[#0B0F17]/90 border border-white/12 rounded p-3.5 transition-all duration-500 ${
                    reveal(0.12) ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2.5">
                    <span className="font-bold text-sm text-[#F8FAFC]" style={{ fontFamily: sys.displayFont }}>
                      {payload.comparisonRight.title}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{payload.comparisonRight.badge}</span>
                  </div>
                  <div className="space-y-2">
                    {payload.comparisonRight.rows.map((r, i) => (
                      <div key={r.label}>
                        <div className="flex justify-between text-[11px] mb-0.5">
                          <span className="text-slate-300">{r.label}</span>
                          <span className="font-mono tabular-nums font-semibold text-[#F8FAFC]">{r.value}</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-xs overflow-hidden">
                          <div
                            className="h-full transition-all duration-700"
                            style={{
                              width: reveal(0.2 + i * 0.08) ? `${r.pct}%` : '0%',
                              backgroundColor: payload.comparisonRight?.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : sys.id === '02' || sys.id === '09' || sys.id === '12' ? (
              /* Layout 2: Geopolitical Map & Cross-Border Corridors */
              <div
                className={`w-full grid grid-cols-12 gap-4 items-center ${
                  framing === 'left' ? 'pl-[36%]' : framing === 'right' ? 'pr-[36%]' : ''
                }`}
              >
                <div className="col-span-12 bg-[#0B0F17]/88 border border-white/12 rounded p-3">
                  <svg viewBox="0 0 700 320" className="w-full h-44 sm:h-52">
                    {/* Stylized continental masses */}
                    <path d="M90 65 L220 55 L230 135 L160 155 L115 110 Z" fill="#14181F" stroke="#334155" strokeWidth="1" />
                    <path d="M205 185 L275 195 L290 285 L225 305 L195 235 Z" fill="#14181F" stroke="#334155" strokeWidth="1" />
                    <path d="M335 55 L425 50 L435 120 L345 122 Z" fill="#14181F" stroke="#334155" strokeWidth="1" />
                    <path d="M350 140 L455 145 L465 265 L390 275 L355 200 Z" fill="#14181F" stroke="#334155" strokeWidth="1" />
                    <path d="M435 45 L620 45 L635 180 L485 195 L445 125 Z" fill="#14181F" stroke="#334155" strokeWidth="1" />
                    <path d="M585 235 L665 235 L675 295 L595 295 Z" fill="#14181F" stroke="#334155" strokeWidth="1" />

                    {/* Active Route Arcs */}
                    {reveal(0.18) && (
                      <>
                        <path
                          d="M245 266 Q 170 190 168 122"
                          fill="none"
                          stroke={sys.id === '12' ? '#E11D48' : '#38BDF8'}
                          strokeWidth="2.5"
                          strokeDasharray="6 6"
                          className="animate-dash-flow"
                        />
                        <path
                          d="M504 162 Q 460 120 382 94"
                          fill="none"
                          stroke="#10B981"
                          strokeWidth="2"
                          strokeDasharray="6 6"
                          className="animate-dash-flow"
                        />
                        <path
                          d="M504 162 Q 540 195 572 198"
                          fill="none"
                          stroke="#10B981"
                          strokeWidth="2"
                          strokeDasharray="6 6"
                          className="animate-dash-flow"
                        />
                        <path
                          d="M432 204 Q 400 140 354 88"
                          fill="none"
                          stroke="#EAB308"
                          strokeWidth="1.8"
                          strokeDasharray="4 5"
                          className="animate-dash-flow"
                        />
                      </>
                    )}

                    {MAP_HUBS.map((hub) => (
                      <g key={hub.name}>
                        <circle cx={hub.x} cy={hub.y} r="7" fill={hub.color} fillOpacity="0.25" className="animate-pulse-ring" />
                        <circle cx={hub.x} cy={hub.y} r="3.5" fill={hub.color} />
                        <text
                          x={hub.x + 6}
                          y={hub.y + 3}
                          fill="#CBD5E1"
                          fontSize="9"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {hub.name}
                        </text>
                      </g>
                    ))}
                  </svg>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {(payload.mapRoutes ?? []).map((route) => (
                      <div key={route.from + route.to} className="bg-[#050608]/80 border border-white/10 rounded px-2.5 py-1.5">
                        <div className="text-[10px] font-mono text-slate-400">
                          {route.from} → {route.to}
                        </div>
                        <div className="text-xs font-semibold" style={{ color: route.color }}>
                          {route.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : sys.id === '14' && payload.quoteExhibit ? (
              /* Layout 3: Document & Evidence Exhibit with Highlighter Wipe */
              <div className="w-full pr-[36%]">
                <div
                  className={`bg-[#F5F2EB] text-slate-900 border border-[#D4CBB8] rounded p-4 sm:p-5 transition-all duration-500 ${
                    reveal(0.12) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[#D4CBB8] pb-2 mb-2">
                    <span className="text-[11px] font-mono font-bold tracking-wider text-slate-800">
                      {payload.quoteExhibit.documentTitle}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 border-2 border-[#DC2626] text-[#DC2626] transition-transform duration-300 ${
                        reveal(0.55) ? 'scale-100 opacity-100' : 'scale-125 opacity-0'
                      }`}
                    >
                      {payload.quoteExhibit.stamp}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 mb-2">{payload.quoteExhibit.citation}</div>
                  <p className="text-sm sm:text-base leading-relaxed" style={{ fontFamily: 'Libre Baskerville, serif' }}>
                    {payload.quoteExhibit.excerpt.split(payload.quoteExhibit.highlightedPhrase).map((part, idx, arr) => (
                      <React.Fragment key={idx}>
                        {part}
                        {idx < arr.length - 1 && (
                          <span
                            className="px-1 transition-colors duration-500"
                            style={{
                              backgroundColor: reveal(0.32) ? '#FACC15' : 'transparent',
                            }}
                          >
                            {payload.quoteExhibit?.highlightedPhrase}
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </p>
                </div>
              </div>
            ) : sys.id === '10' || sys.id === '18' ? (
              /* Layout 4: Sankey Money Flow & Dual-Rail Process */
              <div className="w-full pl-[36%]">
                <div className="bg-[#0B0F17]/90 border border-white/12 rounded p-3.5 space-y-2.5">
                  <svg viewBox="0 0 560 115" className="w-full h-24">
                    <rect x="8" y="16" width="84" height="82" rx="4" fill="#14181F" stroke="#334155" />
                    <text x="50" y="54" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="JetBrains Mono, monospace">
                      {payload.heroNumber ?? '100%'}
                    </text>
                    <text x="50" y="70" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="DM Sans, sans-serif">
                      Checkout Pool
                    </text>
                    {payload.metrics.slice(0, 3).map((m, idx) => {
                      const targetY = 22 + idx * 34;
                      const strokeColor = m.colorHex ?? '#10B981';
                      return (
                        <g key={m.label}>
                          <path
                            d={`M 92 ${40 + idx * 18} C 220 ${40 + idx * 18}, 270 ${targetY}, 370 ${targetY}`}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth={idx === 0 ? 7 : 4}
                            strokeOpacity="0.85"
                            strokeDasharray="8 6"
                            className={reveal(0.2) ? 'animate-dash-flow' : ''}
                          />
                          <rect x="374" y={targetY - 12} width="178" height="24" rx="3" fill="#14181F" stroke={strokeColor} strokeOpacity="0.5" />
                          <text x="382" y={targetY + 3} fill="#F8FAFC" fontSize="9.5" fontFamily="DM Sans, sans-serif">
                            {m.label}
                          </text>
                          <text x="544" y={targetY + 3} textAnchor="end" fill={strokeColor} fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                            {m.value}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            ) : sys.id === '06' && payload.timelineEvents ? (
              /* Layout 5: Historical Brass Timeline Flanking Portrait */
              <div className="w-full flex flex-col justify-end h-full pb-2">
                <div className="grid grid-cols-4 gap-2.5">
                  {payload.timelineEvents.map((ev, i) => (
                    <div
                      key={ev.year}
                      className={`bg-[#0B0F17]/92 border rounded p-2.5 transition-all duration-500 ${
                        ev.highlight ? 'border-[#E11D48]' : 'border-[#D4A373]/40'
                      } ${reveal(0.15 + i * 0.14) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
                    >
                      <div className="text-[10px] font-mono font-bold text-[#D4A373]">{ev.year}</div>
                      <div className="text-xs font-bold text-[#F8FAFC] mt-0.5">{ev.title}</div>
                      <div className="text-[11px] text-slate-300 mt-1 leading-tight">{ev.detail}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 h-0.5 bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#D4A373] transition-all duration-700"
                    style={{ width: `${Math.min(100, progress * 130)}%` }}
                  />
                </div>
              </div>
            ) : (
              /* Layout 6: Flanking Terminal / Statistical Bars / Dossiers / Nodes / Editorial */
              <div
                className={`w-full grid grid-cols-12 gap-3 items-center ${
                  framing === 'left' ? 'pl-[36%]' : framing === 'right' ? 'pr-[36%]' : ''
                }`}
              >
                {/* Left Wing or Full Data */}
                <div
                  className={`${
                    framing === 'center-flank' || framing === 'center-arch' ? 'col-span-4' : 'col-span-12'
                  } space-y-2`}
                >
                  {payload.heroNumber && (
                    <div
                      className={`bg-[#0B0F17]/88 border border-white/12 rounded p-3 transition-all duration-500 ${
                        reveal(0.1) ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                      }`}
                    >
                      <div
                        className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#10B981]"
                        style={{ fontFamily: sys.displayFont }}
                      >
                        {payload.heroNumber}
                      </div>
                      <div className="text-[11px] font-mono text-slate-300 mt-0.5">{payload.heroLabel}</div>
                    </div>
                  )}

                  {payload.nodes && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {payload.nodes.slice(0, framing === 'center-flank' || framing === 'center-arch' ? 3 : 6).map((n, i) => (
                        <div
                          key={n.id}
                          className={`bg-[#0B0F17]/90 border border-white/12 rounded p-2.5 transition-all duration-400 ${
                            reveal(0.15 + i * 0.1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#F8FAFC] truncate">{n.title}</span>
                            {n.stat && (
                              <span
                                className={`text-[10px] font-mono font-bold shrink-0 ${
                                  n.tone === 'emerald'
                                    ? 'text-[#10B981]'
                                    : n.tone === 'crimson'
                                    ? 'text-[#E11D48]'
                                    : n.tone === 'gold'
                                    ? 'text-[#EAB308]'
                                    : 'text-[#38BDF8]'
                                }`}
                              >
                                {n.stat}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-300 mt-1 leading-tight">{n.subtitle}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {(framing === 'center-flank' || framing === 'center-arch') && <div className="col-span-4" />}

                {/* Right Wing Metrics (for center framing) or Stacked Metrics */}
                {(framing === 'center-flank' || framing === 'center-arch' || !payload.nodes) && (
                  <div
                    className={`${
                      framing === 'center-flank' || framing === 'center-arch' ? 'col-span-4' : 'col-span-12'
                    } space-y-2`}
                  >
                    {payload.metrics.map((m, i) => (
                      <div
                        key={m.label}
                        className={`bg-[#0B0F17]/90 border border-white/12 rounded px-3 py-2 transition-all duration-400 ${
                          reveal(0.16 + i * 0.1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <span className="text-[11px] text-slate-200 font-medium truncate">{m.label}</span>
                          <span
                            className="text-xs font-mono font-bold tabular-nums shrink-0"
                            style={{ color: m.colorHex ?? '#F8FAFC' }}
                          >
                            {m.value}
                            {m.delta ? <span className="text-[10px] text-slate-400 ml-1.5">{m.delta}</span> : null}
                          </span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-xs overflow-hidden">
                          <div
                            className="h-full transition-all duration-700"
                            style={{
                              width: reveal(0.22 + i * 0.1) ? `${m.percent ?? 75}%` : '0%',
                              backgroundColor: m.colorHex ?? '#10B981',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lower Third Attribution Bar */}
          <div className="flex items-center justify-between border-t border-white/12 pt-2 text-[10px] font-mono text-slate-400">
            <span className="truncate">{payload.footerSource}</span>
            <span className="tabular-nums shrink-0 ml-4">
              IT&apos;S GEKKO · {graphic.graphicCode} · SYS-{graphic.systemId} · {graphic.durationSec}s
            </span>
          </div>
        </div>
      </div>

      {/* Transport Controls & Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B0F17] border border-white/10 rounded-lg px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#10B981] text-[#050608] rounded hover:bg-[#34D399] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#14181F] text-slate-200 border border-white/10 rounded hover:border-white/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
        </div>

        <div className="flex-1 min-w-[180px] flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={graphic.durationSec}
            step={0.05}
            value={elapsed}
            onChange={(e) => {
              setIsPlaying(false);
              setElapsed(parseFloat(e.target.value));
            }}
            aria-label="Motion graphic playback scrubber"
            className="w-full accent-[#10B981] cursor-pointer"
          />
          <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
            {elapsed.toFixed(1)}s / {graphic.durationSec.toFixed(1)}s
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#14181F] text-[#F8FAFC] border border-white/15 rounded hover:border-[#10B981] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#10B981]" />
            Export 1080p HTML
          </button>
          <button
            type="button"
            onClick={handleDownloadSpecJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#14181F] text-slate-300 border border-white/10 rounded hover:border-white/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#EAB308]" />
            Spec JSON
          </button>
        </div>
      </div>

      {/* Part 4.G 14-Field Deliverable Specification Card */}
      <div className="bg-[#0B0F17] border border-white/10 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <div className="text-slate-400 mb-1">Exact Narration Supported</div>
          <p className="text-slate-100 leading-relaxed">&ldquo;{graphic.exactNarration}&rdquo;</p>
        </div>
        <div>
          <div className="text-slate-400 mb-1">Visual Concept & Information Communicated</div>
          <p className="text-slate-200 leading-relaxed">{graphic.visualConcept}</p>
          <p className="text-[#10B981] mt-1">{graphic.informationCommunicated}</p>
        </div>
        <div>
          <div className="text-slate-400 mb-1">Animation & Entry/Exit</div>
          <p className="text-slate-200">{graphic.animationDescription}</p>
          <p className="text-slate-400 mt-1">{graphic.entryAndExitAnimation}</p>
        </div>
        <div className="space-y-1">
          <div className="text-slate-400">System, Typography & Verification</div>
          <div className="text-slate-200 font-mono text-[11px]">{graphic.colorAndTypographyRef}</div>
          <div className="text-slate-300">Resolution: {graphic.resolutionAndAspect}</div>
          <div className="text-slate-400">File: {graphic.exportedFilename}</div>
          <div className="text-[#EAB308]">Check: {graphic.factualVerificationNotes}</div>
        </div>
      </div>
    </div>
  );
};
