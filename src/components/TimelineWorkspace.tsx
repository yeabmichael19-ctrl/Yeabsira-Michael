import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { SCRIPT_BEATS } from '../data/bundleData';
import { MASTER_TIMELINE, formatTimecode } from '../data/masterTimeline';
import type { AssetCategory } from '../types/production';

interface TimelineWorkspaceProps {
  onSelectAsset: (category: AssetCategory, code: string) => void;
}

export const TimelineWorkspace: React.FC<TimelineWorkspaceProps> = ({ onSelectAsset }) => {
  const [beatFilter, setBeatFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | AssetCategory>('ALL');

  const filtered = useMemo(() => {
    return MASTER_TIMELINE.filter((entry) => {
      if (beatFilter !== 'ALL' && entry.beatNumber !== beatFilter) return false;
      if (categoryFilter !== 'ALL' && entry.category !== categoryFilter) return false;
      return true;
    });
  }, [beatFilter, categoryFilter]);

  const handleExportCsv = () => {
    const headers = [
      'Order',
      'Timecode',
      'Start (s)',
      'End (s)',
      'Duration (s)',
      'Beat',
      'Category',
      'Asset Code',
      'Narration Excerpt',
      'Short Description',
      'Asset Filename',
      'Source or System Location',
    ];
    const esc = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
    const rows = MASTER_TIMELINE.map((e) =>
      [
        e.index,
        e.timecodeRange,
        e.startSec,
        e.endSec,
        e.durationSec,
        e.beatNumber,
        e.category,
        e.assetCode,
        e.narrationExcerpt,
        e.shortDescription,
        e.assetFilename,
        e.folderLocation,
      ]
        .map(esc)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '04_MASTER_VISUAL_TIMELINE_780s.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="text-xs font-mono text-[#38BDF8] mb-1">
            04. Master Visual Timeline · 780 Seconds (13:00) · 50% Motion Graphics / 50% Footage / 0% Photos
          </div>
          <h2 className="text-2xl font-bold text-[#F8FAFC]">
            Combined Dual-Track Documentary Sequence
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Click any block on Track V1 (Real-World Footage) or Track V2 (Custom Motion Graphics) to inspect or preview that asset.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#14181F] text-[#F8FAFC] border border-white/15 rounded hover:border-[#38BDF8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#38BDF8]" />
          Export 780s Timeline CSV
        </button>
      </div>

      {/* Visual NLE Dual-Track Timeline Strip */}
      <div className="bg-[#0B0F17] border border-white/10 rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Dual-Track NLE Distribution Strip (00:00 → 13:00)</span>
          <span className="font-mono tabular-nums text-slate-300">
            V1 Footage: 390s (50.0%) · V2 Motion Graphics: 390s (50.0%)
          </span>
        </div>

        <div className="space-y-2">
          {/* Track V2: Motion Graphics */}
          <div className="flex items-center gap-2">
            <span className="w-24 text-[11px] font-mono text-[#EAB308] shrink-0">V2 · MG (390s)</span>
            <div className="flex-1 h-7 bg-[#050608] border border-white/10 rounded flex overflow-hidden">
              {MASTER_TIMELINE.map((entry) => (
                <button
                  key={`v2-${entry.index}`}
                  type="button"
                  title={`${entry.timecodeRange} · ${entry.assetCode} (${entry.durationSec}s)`}
                  onClick={() => onSelectAsset(entry.category, entry.assetCode)}
                  style={{ width: `${(entry.durationSec / 780) * 100}%` }}
                  className={`h-full border-r border-[#050608]/60 transition-opacity cursor-pointer ${
                    entry.category === 'MOTION GRAPHICS'
                      ? 'bg-[#EAB308]/85 hover:bg-[#FACC15]'
                      : 'bg-transparent pointer-events-none'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Track V1: Real-World Footage */}
          <div className="flex items-center gap-2">
            <span className="w-24 text-[11px] font-mono text-[#10B981] shrink-0">V1 · FOOT (390s)</span>
            <div className="flex-1 h-7 bg-[#050608] border border-white/10 rounded flex overflow-hidden">
              {MASTER_TIMELINE.map((entry) => (
                <button
                  key={`v1-${entry.index}`}
                  type="button"
                  title={`${entry.timecodeRange} · ${entry.assetCode} (${entry.durationSec}s)`}
                  onClick={() => onSelectAsset(entry.category, entry.assetCode)}
                  style={{ width: `${(entry.durationSec / 780) * 100}%` }}
                  className={`h-full border-r border-[#050608]/60 transition-opacity cursor-pointer ${
                    entry.category === 'REAL-WORLD FOOTAGE'
                      ? 'bg-[#10B981]/85 hover:bg-[#34D399]'
                      : 'bg-transparent pointer-events-none'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Beat Markers */}
          <div className="flex items-center gap-2">
            <span className="w-24 text-[11px] font-mono text-slate-500 shrink-0">BEATS 01–08</span>
            <div className="flex-1 flex text-[10px] font-mono text-slate-400 tabular-nums">
              {SCRIPT_BEATS.map((b) => (
                <div
                  key={b.beatNumber}
                  style={{ width: `${(b.durationSec / 780) * 100}%` }}
                  className="border-l border-white/15 pl-1.5 truncate"
                >
                  B{b.beatNumber} ({b.durationSec}s)
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#0B0F17] border border-white/10 rounded-lg">
          {(['ALL', 'MOTION GRAPHICS', 'REAL-WORLD FOOTAGE'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#14181F] text-[#F8FAFC]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'All 119 Entries' : cat === 'MOTION GRAPHICS' ? 'Motion Graphics (41)' : 'Real-World Footage (78)'}
            </button>
          ))}
        </div>

        <select
          value={beatFilter}
          onChange={(e) => setBeatFilter(e.target.value)}
          aria-label="Filter timeline by beat"
          className="bg-[#0B0F17] border border-white/12 rounded px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8]"
        >
          <option value="ALL">All Beats (00:00 – {formatTimecode(780)})</option>
          {SCRIPT_BEATS.map((b) => (
            <option key={b.beatNumber} value={b.beatNumber}>
              Beat {b.beatNumber} · {b.timeRange} · {b.title.slice(0, 34)}
            </option>
          ))}
        </select>
      </div>

      {/* Chronological Timeline Table */}
      <div className="bg-[#0B0F17] border border-white/10 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px]">
                <th className="py-3 px-3">#</th>
                <th className="py-3 px-3">Timecode</th>
                <th className="py-3 px-3">Asset</th>
                <th className="py-3 px-3">Track Category</th>
                <th className="py-3 px-3 text-right">Dur</th>
                <th className="py-3 px-3">Narration & Visual Brief</th>
                <th className="py-3 px-3">Planned Filename</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filtered.map((entry) => (
                <tr
                  key={entry.index}
                  onClick={() => onSelectAsset(entry.category, entry.assetCode)}
                  className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">
                    {String(entry.index).padStart(3, '0')}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-200 whitespace-nowrap">
                    {entry.timecodeRange}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#F8FAFC] whitespace-nowrap">
                    {entry.assetCode}
                  </td>
                  <td
                    className={`py-2.5 px-3 font-mono text-[11px] whitespace-nowrap ${
                      entry.category === 'MOTION GRAPHICS' ? 'text-[#EAB308]' : 'text-[#10B981]'
                    }`}
                  >
                    {entry.category}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-300">
                    {entry.durationSec}s
                  </td>
                  <td className="py-2.5 px-3 max-w-md">
                    <div className="text-slate-100 line-clamp-1">&ldquo;{entry.narrationExcerpt}&rdquo;</div>
                    <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                      {entry.shortDescription}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 max-w-xs truncate">
                    {entry.assetFilename}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
