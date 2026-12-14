import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, Film, Search } from 'lucide-react';
import { SCRIPT_BEATS } from '../data/bundleData';
import { FOOTAGE_CATALOG } from '../data/footageCatalog';
import type { FootageClip, LicensingStatus } from '../types/production';

interface FootageWorkspaceProps {
  selectedClipCode?: string | null;
}

const LICENSE_OPTIONS: Array<'ALL' | LicensingStatus> = [
  'ALL',
  'Royalty-Free Stock (Pexels License)',
  'Creative Commons / Wikimedia Commons',
  'Public Domain (U.S. Gov / 17 USC §105)',
  'Official Press Kit (Editorial Attribution)',
  'Research Reference (Clearance Required)',
];

function csvEscape(val: string | number | undefined): string {
  const s = String(val ?? '');
  return `"${s.replaceAll('"', '""')}"`;
}

export const FootageWorkspace: React.FC<FootageWorkspaceProps> = ({ selectedClipCode }) => {
  const [beatFilter, setBeatFilter] = useState<string>('ALL');
  const [licenseFilter, setLicenseFilter] = useState<'ALL' | LicensingStatus>('ALL');
  const [query, setQuery] = useState('');
  const [activeClip, setActiveClip] = useState<FootageClip>(
    () =>
      FOOTAGE_CATALOG.find((c) => c.clipCode === selectedClipCode) ?? FOOTAGE_CATALOG[0]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOOTAGE_CATALOG.filter((clip) => {
      if (beatFilter !== 'ALL' && clip.beatNumber !== beatFilter) return false;
      if (licenseFilter !== 'ALL' && clip.licensingStatus !== licenseFilter) return false;
      if (!q) return true;
      return (
        clip.clipCode.toLowerCase().includes(q) ||
        clip.scriptSection.toLowerCase().includes(q) ||
        clip.narrationSentence.toLowerCase().includes(q) ||
        clip.footageDescription.toLowerCase().includes(q) ||
        clip.sourceOrganization.toLowerCase().includes(q)
      );
    });
  }, [beatFilter, licenseFilter, query]);

  const handleExportCsv = () => {
    const headers = [
      'Clip Number',
      'Clip Code',
      'Beat',
      'Script Section',
      'Narration Sentence',
      'Footage Description',
      'Relevance',
      'Source Title',
      'Source URL',
      'Source Timestamp',
      'Duration (s)',
      'Resolution & Quality',
      'Source Organization',
      'Licensing Status',
      'Verification Status',
      'Lower Third ID',
      'Asset Filename',
    ];
    const rows = FOOTAGE_CATALOG.map((c) =>
      [
        c.clipNumber,
        c.clipCode,
        c.beatNumber,
        c.scriptSection,
        c.narrationSentence,
        c.footageDescription,
        c.relevanceReason,
        c.sourceTitle,
        c.sourceUrl,
        c.sourceTimestamp,
        c.selectedSegmentDuration,
        c.resolutionAndQuality,
        c.sourceOrganization,
        c.licensingStatus,
        c.verificationStatus,
        c.lowerThirdIdentification ?? 'None (Pure Clean Footage)',
        c.assetFilename,
      ]
        .map(csvEscape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '02_REAL_WORLD_FOOTAGE_78_clips.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="text-xs font-mono text-[#10B981] mb-1">
            02. Real-World Video Footage · 78 Unique 5-Second Clips · 390s Total (50%)
          </div>
          <h2 className="text-2xl font-bold text-[#F8FAFC]">
            Clean Authentic Footage Research Catalog
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Every clip is strictly 5.0 seconds in the planned documentary timeline, free of motion graphic overlays, and mapped to verified institutional or stock repositories.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#14181F] text-[#F8FAFC] border border-white/15 rounded hover:border-[#10B981] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#10B981]" />
          Export 78-Clip CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clips, narration, source organization..."
            className="w-full bg-[#0B0F17] border border-white/12 rounded pl-9 pr-3 py-2 text-xs text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none focus:border-[#10B981]"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={beatFilter}
            onChange={(e) => setBeatFilter(e.target.value)}
            aria-label="Filter by script beat"
            className="w-full bg-[#0B0F17] border border-white/12 rounded px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#10B981]"
          >
            <option value="ALL">All 8 Script Beats (78 Clips)</option>
            {SCRIPT_BEATS.map((b) => (
              <option key={b.beatNumber} value={b.beatNumber}>
                Beat {b.beatNumber} · {b.title.slice(0, 32)}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-4">
          <select
            value={licenseFilter}
            onChange={(e) => setLicenseFilter(e.target.value as 'ALL' | LicensingStatus)}
            aria-label="Filter by licensing status"
            className="w-full bg-[#0B0F17] border border-white/12 rounded px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#10B981]"
          >
            {LICENSE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'ALL' ? 'All Licensing Classifications' : opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Split Master-Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-7 bg-[#0B0F17] border border-white/10 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span className="tabular-nums">
              Showing {filtered.length} of {FOOTAGE_CATALOG.length} clips
            </span>
            <span className="font-mono tabular-nums text-[#10B981]">
              {(filtered.length * 5).toLocaleString()}s selected
            </span>
          </div>
          <div className="max-h-[600px] overflow-y-auto divide-y divide-white/8">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No footage clips match the current filter. Reset filters to view all 78 clips.
              </div>
            ) : (
              filtered.map((clip) => {
                const isSelected = activeClip.clipCode === clip.clipCode;
                return (
                  <button
                    key={clip.clipCode}
                    type="button"
                    onClick={() => setActiveClip(clip)}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#14181F]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">
                        {clip.clipCode} · Beat {clip.beatNumber}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {clip.selectedSegmentDuration}.0s · {clip.resolutionAndQuality.split('·')[0].trim()}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-200 mt-1">
                      {clip.scriptSection}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                      {clip.sourceOrganization} · {clip.licensingStatus}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right 12-Field Deliverable Detail */}
        <div className="lg:col-span-5 bg-[#0B0F17] border border-white/10 rounded-lg p-5 space-y-4 self-start">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <div className="text-xs font-mono text-[#EAB308] tabular-nums">
                {activeClip.clipCode} · Beat {activeClip.beatNumber} · {activeClip.selectedSegmentDuration}.0s
              </div>
              <h3 className="text-base font-bold text-[#F8FAFC] mt-1">
                {activeClip.scriptSection}
              </h3>
            </div>
            <Film className="w-5 h-5 text-slate-400 shrink-0" />
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="text-slate-400 mb-0.5">Narration Sentence</div>
              <p className="text-slate-100 leading-relaxed">&ldquo;{activeClip.narrationSentence}&rdquo;</p>
            </div>
            <div>
              <div className="text-slate-400 mb-0.5">Actual Footage Visual Brief</div>
              <p className="text-slate-200 leading-relaxed">{activeClip.footageDescription}</p>
            </div>
            <div>
              <div className="text-slate-400 mb-0.5">Editorial Relevance</div>
              <p className="text-slate-300 leading-relaxed">{activeClip.relevanceReason}</p>
            </div>

            <div className="border-t border-white/10 pt-3 space-y-2">
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Source Title</span>
                <span className="text-slate-200 text-right">{activeClip.sourceTitle}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Publisher</span>
                <span className="text-slate-200 text-right">{activeClip.sourceOrganization}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Usage Rights</span>
                <span className="text-[#10B981] text-right font-medium">{activeClip.licensingStatus}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Timestamp Verification</span>
                <span className="text-[#EAB308] text-right">{activeClip.sourceTimestamp}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-400">Overlay Rule</span>
                <span className="text-slate-200 text-right">
                  {activeClip.lowerThirdIdentification
                    ? `Minimal ID Lower-Third Only: "${activeClip.lowerThirdIdentification}"`
                    : 'Zero Overlays · Clean Authentic Footage'}
                </span>
              </div>
              <div>
                <div className="text-slate-400 mb-0.5">Planned Asset Filename</div>
                <div className="font-mono text-[11px] text-slate-300 break-all">
                  {activeClip.assetFilename}
                </div>
              </div>
            </div>

            <a
              href={activeClip.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-[#14181F] text-[#F8FAFC] border border-white/15 rounded hover:border-[#38BDF8] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#38BDF8]" />
              Open Verified Source Repository
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
