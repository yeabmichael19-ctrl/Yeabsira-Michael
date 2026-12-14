import React from 'react';
import { AlertTriangle, CheckCircle2, FolderTree, ShieldCheck } from 'lucide-react';
import { FOOTAGE_CATALOG } from '../data/footageCatalog';
import { MOTION_GRAPHICS_CATALOG } from '../data/motionGraphicsCatalog';
import { computeQualityControl } from '../data/masterTimeline';
import type { LicensingStatus } from '../types/production';

export const RightsAndQCWorkspace: React.FC = () => {
  const qc = computeQualityControl();

  const licenseBreakdown = (Object.entries(
    FOOTAGE_CATALOG.reduce<Record<string, number>>((acc, c) => {
      acc[c.licensingStatus] = (acc[c.licensingStatus] ?? 0) + 1;
      return acc;
    }, {})
  ) as Array<[LicensingStatus, number]>).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-5">
        <div className="text-xs font-mono text-[#10B981] mb-1">
          05 &amp; 06. Source, Rights &amp; Automated Quality Control
        </div>
        <h2 className="text-2xl font-bold text-[#F8FAFC]">
          Licensing Verification, Folder Package &amp; Final QC Report
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Transparent verification audit across all 78 footage briefs, 41 custom motion graphics, and the 780-second master timeline.
        </p>
      </div>

      {/* Live Automated QC Audit */}
      <div className="bg-[#0B0F17] border border-white/10 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">Part 7 Quality Control Checks</h3>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {qc.checks.filter((c) => c.status === 'PASS').length}/{qc.checks.length} Structural Checks Passed
          </span>
        </div>

        <div className="divide-y divide-white/8">
          {qc.checks.map((check) => (
            <div key={check.label} className="py-3 flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-slate-400">{check.group}</div>
                <div className="text-sm font-semibold text-[#F8FAFC] mt-0.5">{check.label}</div>
                <div className="text-xs text-slate-300 mt-0.5">{check.detail}</div>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold shrink-0 ${
                  check.status === 'PASS' ? 'text-[#10B981]' : 'text-[#EAB308]'
                }`}
              >
                {check.status === 'PASS' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertTriangle className="w-4 h-4" />
                )}
                {check.status}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Licensing Breakdown + 6-Folder Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0B0F17] border border-white/10 rounded-lg p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#F8FAFC] border-b border-white/10 pb-3">
            05. Footage Licensing &amp; Clearance Breakdown (78 Clips)
          </h3>
          <div className="space-y-3">
            {licenseBreakdown.map(([status, count]) => (
              <div key={status} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{status}</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {count} clips ({count * 5}s)
                  </span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-xs overflow-hidden">
                  <div
                    className="h-full bg-[#38BDF8]"
                    style={{ width: `${(count / 78) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-slate-400 border-t border-white/10 pt-3 leading-relaxed">
            Transparency notice: Clips marked &ldquo;Research Reference (Clearance Required)&rdquo; or &ldquo;Official Press Kit&rdquo; point to real institutional portals and broadcast archives; the final video editor must verify exact broadcast/fair-use clearance and lock frame timestamps during media ingest.
          </div>
        </div>

        <div className="bg-[#0B0F17] border border-white/10 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <FolderTree className="w-4 h-4 text-[#EAB308]" />
            <h3 className="text-sm font-bold text-[#F8FAFC]">
              06. Deliverable Folder Architecture (Included in ZIP Export)
            </h3>
          </div>
          <pre className="text-[11px] font-mono text-slate-300 leading-relaxed overflow-x-auto">
{`IT'S GEKKO — DOCUMENTARY VISUAL ASSETS/
├── 01 — SCRIPT ANALYSIS/
│   ├── 01_script_breakdown_13m_8_beats.md
│   └── 02_research_metrics_and_regions.json
├── 02 — REAL WORLD FOOTAGE/
│   ├── 01_footage_catalog_78_clips.csv
│   ├── 02_footage_catalog_78_clips.json
│   └── 03_timestamp_and_ingest_guide.md
├── 03 — CUSTOM MOTION GRAPHICS/
│   ├── 01_motion_graphics_41_specs.json
│   └── MG-001 ... MG-041 (41 standalone 1920x1080 animated HTML files)
├── 04 — MASTER VISUAL TIMELINE/
│   ├── 01_master_timeline_780s_119_entries.csv
│   └── 02_duration_allocation_report.md
├── 05 — SOURCE AND RIGHTS RECORDS/
│   ├── 01_source_urls_and_licensing.csv
│   └── 02_unverified_usage_and_preview_warnings.md
└── 06 — QUALITY CONTROL/
    └── 01_final_qc_and_missing_assets_report.md`}
          </pre>
          <div className="text-xs text-slate-400 border-t border-white/10 pt-3">
            Contains all {MOTION_GRAPHICS_CATALOG.length} custom animated HTML motion graphic scenes + complete CSV/JSON/Markdown production documentation.
          </div>
        </div>
      </div>
    </div>
  );
};
