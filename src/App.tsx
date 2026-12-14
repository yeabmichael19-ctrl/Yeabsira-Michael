import React, { useMemo, useState } from 'react';
import { Download, ImagePlus, Layers, Trash2 } from 'lucide-react';
import { FootageWorkspace } from './components/FootageWorkspace';
import { MotionGraphicStage } from './components/MotionGraphicStage';
import { RightsAndQCWorkspace } from './components/RightsAndQCWorkspace';
import { TimelineWorkspace } from './components/TimelineWorkspace';
import {
  CORPORATE_METRICS,
  DOCUMENTARY_TITLE,
  MOTION_SYSTEMS,
  ORIGIN_FLASHPOINT,
  PROFILE_IDENTITY,
  REGION_INTEL,
  SCRIPT_BEATS,
  TIGHT_CUT_METADATA,
} from './data/bundleData';
import { MOTION_GRAPHICS_CATALOG } from './data/motionGraphicsCatalog';
import { computeQualityControl } from './data/masterTimeline';
import type { AssetCategory } from './types/production';
import { exportCompletePackageZip } from './utils/zipExporter';

type WorkspaceTab = 'overview' | 'timeline' | 'footage' | 'motion' | 'qc';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('motion');
  const [selectedGraphicCode, setSelectedGraphicCode] = useState<string>('MG-001');
  const [selectedClipCode, setSelectedClipCode] = useState<string | null>(null);
  const [mgBeatFilter, setMgBeatFilter] = useState<string>('ALL');
  const [selectedBeatNum, setSelectedBeatNum] = useState<string>('01');
  const [portraitDataUrl, setPortraitDataUrl] = useState<string | null>(null);

  const qc = useMemo(() => computeQualityControl(), []);

  const filteredGraphics = useMemo(() => {
    if (mgBeatFilter === 'ALL') return MOTION_GRAPHICS_CATALOG;
    return MOTION_GRAPHICS_CATALOG.filter((g) => g.beatNumber === mgBeatFilter);
  }, [mgBeatFilter]);

  const activeGraphic = useMemo(
    () =>
      MOTION_GRAPHICS_CATALOG.find((g) => g.graphicCode === selectedGraphicCode) ??
      MOTION_GRAPHICS_CATALOG[0],
    [selectedGraphicCode]
  );

  const activeBeat = useMemo(
    () => SCRIPT_BEATS.find((b) => b.beatNumber === selectedBeatNum) ?? SCRIPT_BEATS[0],
    [selectedBeatNum]
  );

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPortraitDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTimelineJump = (category: AssetCategory, code: string) => {
    if (category === 'MOTION GRAPHICS') {
      setSelectedGraphicCode(code);
      setActiveTab('motion');
    } else {
      setSelectedClipCode(code);
      setActiveTab('footage');
    }
  };

  return (
    <div className="min-h-screen bg-[#050608] text-[#F8FAFC] flex flex-col">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#050608]/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="text-lg font-extrabold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            IT&apos;S GEKKO
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="flex items-center gap-6 overflow-x-auto text-xs font-medium">
            {(
              [
                ['overview', 'Script & Identity'],
                ['timeline', 'Timeline (780s)'],
                ['footage', 'Footage (78)'],
                ['motion', 'Motion Graphics (41)'],
                ['qc', 'Rights & QC'],
              ] as Array<[WorkspaceTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === id
                    ? 'border-[#10B981] text-[#F8FAFC]'
                    : 'border-transparent text-slate-400 hover:text-[#F8FAFC]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => exportCompletePackageZip(portraitDataUrl)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#10B981] text-[#050608] rounded hover:bg-[#34D399] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Asset Package
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Hero Summary & Exact 50/50 Allocation */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8 bg-[#0B0F17] border border-white/10 rounded-lg p-6 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono text-[#EAB308] mb-2">
                    01. Script Analysis · 13:00 Tight Cut · 8 Beats
                  </div>
                  <h1
                    className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] leading-tight"
                    style={{ fontFamily: 'Playfair Display, serif', textWrap: 'balance' }}
                  >
                    {DOCUMENTARY_TITLE}
                  </h1>
                  <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                    {ORIGIN_FLASHPOINT}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/10 pt-5 mt-6">
                  <div>
                    <div className="text-xs text-slate-400">Total Timeline</div>
                    <div className="text-xl font-mono font-bold tabular-nums text-[#F8FAFC] mt-0.5">
                      {qc.totalDurationSec}s (13:00)
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Motion Graphics (50%)</div>
                    <div className="text-xl font-mono font-bold tabular-nums text-[#EAB308] mt-0.5">
                      {qc.motionGraphicsDurationSec}s · {qc.motionGraphicsCount} scenes
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Real Footage (50%)</div>
                    <div className="text-xl font-mono font-bold tabular-nums text-[#10B981] mt-0.5">
                      {qc.footageDurationSec}s · {qc.footageClipCount} clips
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Photographs (0%)</div>
                    <div className="text-xl font-mono font-bold tabular-nums text-slate-400 mt-0.5">
                      0s · Excluded
                    </div>
                  </div>
                </div>
              </div>

              {/* Channel Portrait Upload Slot (Preserves exact original identity) */}
              <div className="lg:col-span-4 bg-[#0B0F17] border border-white/10 rounded-lg p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs font-mono text-[#38BDF8] mb-1">
                    Channel Identity Reference
                  </div>
                  <h2 className="text-base font-bold text-[#F8FAFC]">
                    IT&apos;S GEKKO Portrait Backdrop
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {PROFILE_IDENTITY.mainSubjectFeatures} Default blur: {PROFILE_IDENTITY.defaultBlur}.
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded bg-[#050608] border border-white/15 overflow-hidden shrink-0 flex items-center justify-center">
                    {portraitDataUrl ? (
                      <img
                        src={portraitDataUrl}
                        alt="Uploaded channel portrait"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span
                        className="text-3xl font-bold text-[#D4DCE4]/60"
                        style={{ fontFamily: 'Playfair Display, serif' }}
                      >
                        $
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-[#14181F] text-[#F8FAFC] border border-white/15 rounded hover:border-[#10B981] transition-colors cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5 text-[#10B981]" />
                      {portraitDataUrl ? 'Replace Portrait' : 'Load Channel Portrait'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePortraitUpload}
                        className="hidden"
                      />
                    </label>
                    {portraitDataUrl && (
                      <button
                        type="button"
                        onClick={() => setPortraitDataUrl(null)}
                        className="block inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#E11D48] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Reset to studio silhouette
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-400 border-t border-white/10 pt-3">
                  Canvas: {PROFILE_IDENTITY.resolution} · {TIGHT_CUT_METADATA.pacingWpm}
                </div>
              </div>
            </section>

            {/* 8-Beat Script Breakdown */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  02. Complete 8-Beat Script Breakdown (00:00 – 13:00)
                </h2>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {SCRIPT_BEATS.length} beats · {TIGHT_CUT_METADATA.estimatedWordCount} words
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-[#0B0F17] border border-white/10 rounded-lg divide-y divide-white/8">
                  {SCRIPT_BEATS.map((beat) => (
                    <button
                      key={beat.id}
                      type="button"
                      onClick={() => setSelectedBeatNum(beat.beatNumber)}
                      className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                        selectedBeatNum === beat.beatNumber ? 'bg-[#14181F]' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                        <span className="text-[#EAB308]">
                          Beat {beat.beatNumber} · {beat.act}
                        </span>
                        <span className="text-slate-400">
                          {beat.timeRange} ({beat.durationSec}s)
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-[#F8FAFC] mt-1">{beat.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{beat.locationTag}</div>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-7 bg-[#0B0F17] border border-white/10 rounded-lg p-6 space-y-5">
                  <div className="border-b border-white/10 pb-4">
                    <div className="text-xs font-mono text-[#10B981] tabular-nums">
                      Beat {activeBeat.beatNumber} · {activeBeat.timeRange} · {activeBeat.durationSec}s
                    </div>
                    <h3 className="text-xl font-bold text-[#F8FAFC] mt-1">{activeBeat.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{activeBeat.originBridge}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="text-xs font-mono text-slate-400">Narration Sequence</div>
                    {activeBeat.narration.map((para, idx) => (
                      <p key={idx} className="text-sm text-slate-200 leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/10 pt-4 text-xs">
                    <div>
                      <div className="font-mono text-slate-400 mb-1.5">Verified Statistics</div>
                      <ul className="space-y-1 text-slate-200">
                        {activeBeat.keyStats.map((s) => (
                          <li key={s}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-mono text-slate-400 mb-1.5">Entities &amp; Regions</div>
                      <div className="text-slate-200 leading-relaxed">
                        {activeBeat.leadersAndOrgs.join(' · ')}
                      </div>
                      <div className="text-slate-400 mt-2">
                        Regions: {activeBeat.countries.join(' · ')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Research Verification Tables */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0B0F17] border border-white/10 rounded-lg p-5">
                <h3 className="text-sm font-bold text-[#F8FAFC] border-b border-white/10 pb-3 mb-3">
                  03. Verified Corporate Benchmarks (Visa vs. Mastercard)
                </h3>
                <div className="divide-y divide-white/8 text-xs">
                  {CORPORATE_METRICS.map((row) => (
                    <div key={row.metric} className="py-2.5 grid grid-cols-12 gap-2">
                      <div className="col-span-4 text-slate-300 font-medium">{row.metric}</div>
                      <div className="col-span-4 font-mono tabular-nums text-[#38BDF8]">{row.visaValue}</div>
                      <div className="col-span-4 font-mono tabular-nums text-[#F59E0B]">{row.mastercardValue}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#0B0F17] border border-white/10 rounded-lg p-5">
                <h3 className="text-sm font-bold text-[#F8FAFC] border-b border-white/10 pb-3 mb-3">
                  04. Global Regional Payment Intelligence ({REGION_INTEL.length} Regions)
                </h3>
                <div className="divide-y divide-white/8 text-xs">
                  {REGION_INTEL.map((r) => (
                    <div key={r.id} className="py-2.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="font-semibold text-[#F8FAFC]">
                          {r.name} · <span className="text-slate-400 font-normal">{r.rivalSystem}</span>
                        </div>
                        <div className="text-slate-400 mt-0.5 line-clamp-1">{r.economicIssue}</div>
                      </div>
                      <div className="font-mono tabular-nums text-[#10B981] shrink-0">
                        {r.headlineMetric}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'timeline' && (
          <TimelineWorkspace onSelectAsset={handleTimelineJump} />
        )}

        {activeTab === 'footage' && (
          <FootageWorkspace selectedClipCode={selectedClipCode} />
        )}

        {activeTab === 'motion' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="text-xs font-mono text-[#EAB308] mb-1">
                  03. Custom Motion Graphics · 41 Unique Sequences · 390s Total (50%)
                </div>
                <h2 className="text-2xl font-bold text-[#F8FAFC]">
                  Live 16:9 Motion Graphics Studio ({MOTION_SYSTEMS.length} Channel Visual Systems)
                </h2>
                <p className="text-sm text-slate-400 mt-1 max-w-3xl">
                  Every graphic is independently built from your channel&apos;s design system, keeps background blur at 0px by default, and exports as a self-contained 1920×1080 animated HTML composition.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium bg-[#14181F] text-[#F8FAFC] border border-white/15 rounded hover:border-[#10B981] transition-colors cursor-pointer whitespace-nowrap shrink-0">
                  <ImagePlus className="w-3.5 h-3.5 text-[#10B981]" />
                  {portraitDataUrl ? 'Portrait Loaded' : 'Load Gekko Portrait'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePortraitUpload}
                    className="hidden"
                  />
                </label>

                <select
                  value={mgBeatFilter}
                  onChange={(e) => setMgBeatFilter(e.target.value)}
                  aria-label="Filter motion graphics by beat"
                  className="bg-[#0B0F17] border border-white/12 rounded px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#EAB308]"
                >
                  <option value="ALL">All 41 Graphics (390s)</option>
                  {SCRIPT_BEATS.map((b) => (
                    <option key={b.beatNumber} value={b.beatNumber}>
                      Beat {b.beatNumber} · {b.title.slice(0, 30)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Scene Selector */}
              <div className="lg:col-span-4 bg-[#0B0F17] border border-white/10 rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#EAB308]" />
                    {filteredGraphics.length} Sequences
                  </span>
                  <span className="font-mono tabular-nums text-[#EAB308]">
                    {filteredGraphics.reduce((a, g) => a + g.durationSec, 0)}s
                  </span>
                </div>
                <div className="max-h-[700px] overflow-y-auto divide-y divide-white/8">
                  {filteredGraphics.map((mg) => {
                    const isSelected = activeGraphic.graphicCode === mg.graphicCode;
                    return (
                      <button
                        key={mg.graphicCode}
                        type="button"
                        onClick={() => setSelectedGraphicCode(mg.graphicCode)}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#14181F]' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                          <span className="text-[#EAB308] font-semibold">
                            {mg.graphicCode} · Beat {mg.beatNumber}
                          </span>
                          <span className="text-slate-400">
                            SYS-{mg.systemId} · {mg.durationSec}s
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#F8FAFC] mt-1">
                          {mg.scriptSection}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {mg.designCategory}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Live 16:9 Animated Player & 14-Field Spec */}
              <div className="lg:col-span-8">
                <MotionGraphicStage graphic={activeGraphic} portraitDataUrl={portraitDataUrl} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'qc' && <RightsAndQCWorkspace />}
      </main>
    </div>
  );
}
