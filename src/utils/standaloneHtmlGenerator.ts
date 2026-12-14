import { MOTION_SYSTEMS } from '../data/bundleData';
import type { MotionGraphicSpec } from '../types/production';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Generates a self-contained 1920x1080 (16:9) animated HTML5 motion graphic file
 * matching the exact IT'S GEKKO design system, fonts, palette, scrim, and timing.
 * Can be opened directly in Chromium/OBS/headless capture for clean 1080p/4K export.
 */
export function buildStandaloneMotionGraphicHtml(
  mg: MotionGraphicSpec,
  portraitDataUrl?: string | null
): string {
  const sys = MOTION_SYSTEMS.find((s) => s.id === mg.systemId) ?? MOTION_SYSTEMS[0];
  const p = mg.scenePayload;
  const framing = sys.portraitFraming;

  const portraitPosCss =
    framing === 'left'
      ? 'left: 0; width: 36%; justify-content: center;'
      : framing === 'right'
      ? 'right: 0; width: 36%; justify-content: center;'
      : 'left: 50%; transform: translateX(-50%); width: 42%; justify-content: center;';

  const contentAreaCss =
    framing === 'left'
      ? 'left: 36%; right: 64px; top: 72px; bottom: 72px;'
      : framing === 'right'
      ? 'left: 64px; right: 36%; top: 72px; bottom: 72px;'
      : 'left: 56px; right: 56px; top: 56px; bottom: 56px;';

  const blurStyle =
    sys.backgroundTreatment.blurPx > 0
      ? `filter: blur(${sys.backgroundTreatment.blurPx * 2.5}px) brightness(${sys.backgroundTreatment.brightness}) contrast(${sys.backgroundTreatment.contrast}) saturate(${sys.backgroundTreatment.saturate});`
      : `filter: brightness(${sys.backgroundTreatment.brightness}) contrast(${sys.backgroundTreatment.contrast}) saturate(${sys.backgroundTreatment.saturate});`;

  const metricsHtml = p.metrics
    .map(
      (m, i) => `
      <div class="metric-row" style="animation-delay: ${0.45 + i * 0.16}s;">
        <div class="metric-head">
          <span class="metric-label">${escapeHtml(m.label)}</span>
          <span class="metric-val" style="color: ${escapeHtml(m.colorHex ?? '#F8FAFC')};">${escapeHtml(m.value)}${
            m.delta ? ` <small>${escapeHtml(m.delta)}</small>` : ''
          }</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="--target-w: ${m.percent ?? 75}%; background: ${escapeHtml(m.colorHex ?? '#10B981')}; animation-delay: ${
            0.55 + i * 0.16
          }s;"></div>
        </div>
      </div>`
    )
    .join('\n');

  const quoteHtml = p.quoteExhibit
    ? `
    <div class="exhibit-card">
      <div class="exhibit-top">
        <span>${escapeHtml(p.quoteExhibit.documentTitle)}</span>
        <span class="stamp">${escapeHtml(p.quoteExhibit.stamp)}</span>
      </div>
      <div class="exhibit-cite">${escapeHtml(p.quoteExhibit.citation)}</div>
      <p class="exhibit-body">${escapeHtml(p.quoteExhibit.excerpt).replace(
        escapeHtml(p.quoteExhibit.highlightedPhrase),
        `<mark>${escapeHtml(p.quoteExhibit.highlightedPhrase)}</mark>`
      )}</p>
    </div>`
    : '';

  const timelineHtml = p.timelineEvents
    ? `
    <div class="timeline-grid">
      ${p.timelineEvents
        .map(
          (ev, idx) => `
        <div class="tl-card ${ev.highlight ? 'tl-highlight' : ''}" style="animation-delay: ${0.4 + idx * 0.18}s;">
          <div class="tl-year">${escapeHtml(ev.year)}</div>
          <div class="tl-title">${escapeHtml(ev.title)}</div>
          <div class="tl-detail">${escapeHtml(ev.detail)}</div>
        </div>`
        )
        .join('')}
    </div>`
    : '';

  const nodesHtml = p.nodes
    ? `
    <div class="nodes-grid">
      ${p.nodes
        .map(
          (n, idx) => `
        <div class="node-card" style="animation-delay: ${0.4 + idx * 0.14}s;">
          <div class="node-head">
            <span class="node-title">${escapeHtml(n.title)}</span>
            ${n.stat ? `<span class="node-stat tone-${n.tone}">${escapeHtml(n.stat)}</span>` : ''}
          </div>
          <div class="node-sub">${escapeHtml(n.subtitle)}</div>
        </div>`
        )
        .join('')}
    </div>`
    : '';

  const portraitVisual = portraitDataUrl
    ? `<img src="${portraitDataUrl}" alt="IT'S GEKKO Portrait" class="portrait-img" />`
    : `
      <svg viewBox="0 0 600 600" class="portrait-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="plat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E2E8F0" stop-opacity="0.35"/>
            <stop offset="50%" stop-color="#D4DCE4" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#7C8EA3" stop-opacity="0.28"/>
          </linearGradient>
        </defs>
        <text x="300" y="340" text-anchor="middle" font-family="Playfair Display, serif" font-weight="800" font-size="360" fill="url(#plat)">$</text>
        <circle cx="300" cy="215" r="74" fill="#14181F" stroke="#7C8EA3" stroke-opacity="0.35" stroke-width="2"/>
        <path d="M135 585 C145 415 215 350 300 350 C385 350 455 415 465 585 Z" fill="#14181F" stroke="#7C8EA3" stroke-opacity="0.3" stroke-width="2"/>
        <polygon points="288,365 312,365 305,495 295,495" fill="#4A1920"/>
      </svg>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(mg.graphicCode)} — ${escapeHtml(mg.scriptSection)} (${mg.durationSec}s)</title>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@600;800&family=Barlow+Condensed:wght@600;700;800&family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@500;700&family=Libre+Baskerville:wght@700&family=Oswald:wght@600;700&family=Playfair+Display:wght@700;800&family=Plus+Jakarta+Sans:wght@600;700&family=Space+Mono:wght@400;700&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; background: #050608; color: #F8FAFC; font-family: '${escapeHtml(sys.bodyFont)}', sans-serif; }
  .stage { position: relative; width: 1920px; height: 1080px; background: #050608; overflow: hidden; }
  .portrait-layer { position: absolute; top: 0; bottom: 0; display: flex; align-items: center; pointer-events: none; ${portraitPosCss} ${blurStyle} animation: slowPush ${mg.durationSec}s ease-out forwards; }
  .portrait-img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
  .portrait-svg { width: 100%; height: 100%; }
  .scrim-layer { position: absolute; inset: 0; background: ${sys.backgroundTreatment.scrimCss}; pointer-events: none; }
  .content { position: absolute; display: flex; flex-direction: column; justify-content: space-between; ${contentAreaCss} }
  .kicker { font-family: '${escapeHtml(sys.monoFont)}', monospace; font-size: 20px; letter-spacing: 0.14em; text-transform: uppercase; color: #EAB308; margin-bottom: 12px; opacity: 0; animation: fadeUp 0.55s cubic-bezier(0.16,1,0.3,1) 0.1s forwards; }
  h1 { font-family: '${escapeHtml(sys.displayFont)}', sans-serif; font-size: 74px; line-height: 1.02; color: #F8FAFC; max-width: 1120px; opacity: 0; animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.2s forwards; }
  .sub { font-size: 26px; line-height: 1.38; color: #CBD5E1; max-width: 960px; margin-top: 14px; opacity: 0; animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) 0.3s forwards; }
  .hero-block { margin-top: 28px; opacity: 0; animation: fadeUp 0.55s cubic-bezier(0.16,1,0.3,1) 0.35s forwards; }
  .hero-num { font-family: '${escapeHtml(sys.displayFont)}', sans-serif; font-size: 118px; line-height: 0.95; color: #10B981; font-variant-numeric: tabular-nums; }
  .hero-label { font-family: '${escapeHtml(sys.monoFont)}', monospace; font-size: 20px; color: #94A3B8; margin-top: 8px; }
  .panels { display: flex; flex-direction: column; gap: 18px; margin-top: 24px; }
  .metric-row { background: rgba(11,15,23,0.88); border: 1px solid rgba(255,255,255,0.12); padding: 18px 22px; border-radius: 6px; opacity: 0; animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
  .metric-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px; }
  .metric-label { font-size: 22px; font-weight: 600; color: #E2E8F0; }
  .metric-val { font-family: '${escapeHtml(sys.monoFont)}', monospace; font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .metric-val small { font-size: 16px; color: #94A3B8; font-weight: 500; margin-left: 8px; }
  .bar-track { height: 10px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden; }
  .bar-fill { height: 100%; width: 0; animation: growBar 0.8s cubic-bezier(0.16,1,0.3,1) forwards; }
  .exhibit-card { background: #F5F2EB; color: #111827; padding: 28px 32px; border-radius: 4px; border: 1px solid #D4CBB8; opacity: 0; animation: fadeUp 0.55s cubic-bezier(0.16,1,0.3,1) 0.4s forwards; }
  .exhibit-top { display: flex; justify-content: space-between; align-items: center; font-family: '${escapeHtml(sys.monoFont)}', monospace; font-size: 17px; font-weight: 700; border-bottom: 1px solid #D4CBB8; padding-bottom: 12px; margin-bottom: 12px; }
  .stamp { color: #DC2626; border: 2px solid #DC2626; padding: 4px 12px; letter-spacing: 0.08em; }
  .exhibit-cite { font-size: 16px; color: #475569; margin-bottom: 12px; }
  .exhibit-body { font-family: 'Libre Baskerville', serif; font-size: 24px; line-height: 1.5; }
  .exhibit-body mark { background: #FACC15; color: #111827; padding: 2px 6px; }
  .timeline-grid, .nodes-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  .tl-card, .node-card { background: rgba(11,15,23,0.9); border: 1px solid rgba(255,255,255,0.12); padding: 20px; border-radius: 6px; opacity: 0; animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
  .tl-highlight { border-color: #E11D48; }
  .tl-year { font-family: '${escapeHtml(sys.monoFont)}', monospace; font-size: 18px; color: #EAB308; font-weight: 700; }
  .tl-title, .node-title { font-size: 22px; font-weight: 700; margin-top: 6px; color: #F8FAFC; }
  .tl-detail, .node-sub { font-size: 18px; color: #94A3B8; margin-top: 6px; line-height: 1.35; }
  .node-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .node-stat { font-family: '${escapeHtml(sys.monoFont)}', monospace; font-size: 18px; font-weight: 700; }
  .tone-emerald { color: #10B981; } .tone-crimson { color: #E11D48; } .tone-gold { color: #EAB308; } .tone-cyan { color: #38BDF8; }
  .footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 16px; font-family: '${escapeHtml(sys.monoFont)}', monospace; font-size: 17px; color: #94A3B8; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes growBar { from { width: 0; } to { width: var(--target-w); } }
  @keyframes slowPush { from { transform: ${framing === 'center-flank' || framing === 'center-arch' ? 'translateX(-50%) scale(1)' : 'scale(1)'}; } to { transform: ${framing === 'center-flank' || framing === 'center-arch' ? 'translateX(-50%) scale(1.035)' : 'scale(1.035)'}; } }
</style>
</head>
<body>
  <div class="stage">
    <div class="portrait-layer">${portraitVisual}</div>
    <div class="scrim-layer"></div>
    <div class="content">
      <div>
        <div class="kicker">${escapeHtml(p.kicker)}</div>
        <h1>${escapeHtml(p.headline)}</h1>
        <p class="sub">${escapeHtml(p.subheadline)}</p>
        ${
          p.heroNumber
            ? `<div class="hero-block"><div class="hero-num">${escapeHtml(p.heroNumber)}</div><div class="hero-label">${escapeHtml(
                p.heroLabel ?? ''
              )}</div></div>`
            : ''
        }
      </div>
      <div class="panels">
        ${quoteHtml}
        ${timelineHtml}
        ${nodesHtml}
        ${metricsHtml}
      </div>
      <div class="footer">
        <span>${escapeHtml(p.footerSource)}</span>
        <span>IT'S GEKKO · ${escapeHtml(mg.graphicCode)} · SYS-${escapeHtml(mg.systemId)} · ${mg.durationSec}s · 1920×1080</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}
