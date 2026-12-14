export type AssetCategory = 'REAL-WORLD FOOTAGE' | 'MOTION GRAPHICS';

export type LicensingStatus =
  | 'Public Domain (U.S. Gov / 17 USC §105)'
  | 'Creative Commons / Wikimedia Commons'
  | 'Royalty-Free Stock (Pexels License)'
  | 'Official Press Kit (Editorial Attribution)'
  | 'Research Reference (Clearance Required)';

export type VerificationStatus = 'Source URL Verified · Pending Editor Frame Preview';

export interface ScriptBeat {
  id: string;
  beatNumber: string;
  act: string;
  timeRange: string;
  durationSec: number;
  title: string;
  locationTag: string;
  originBridge: string;
  narration: string[];
  visualAndMapCues: string[];
  keyStats: string[];
  leadersAndOrgs: string[];
  countries: string[];
}

export interface CorporateMetric {
  metric: string;
  visaValue: string;
  mastercardValue: string;
  notes: string;
}

export interface RegionIntel {
  id: string;
  name: string;
  countryOrBloc: string;
  coordinates: { x: number; y: number };
  beatId: string;
  beatLabel: string;
  headlineMetric: string;
  rivalSystem: string;
  interchangeRule: string;
  economicIssue: string;
  leadersAndOrgs: string[];
  verifiedStats: Array<{ label: string; value: string; source: string }>;
}

export interface LeaderOrg {
  name: string;
  role: string;
  countryOrHQ: string;
  beatRef: string;
  significance: string;
}

export interface MotionSystemSpec {
  id: string;
  number: string;
  title: string;
  category: string;
  tagline: string;
  portraitFraming: 'center-flank' | 'left' | 'right' | 'center-arch';
  blurAt4K: string;
  cameraMotion: string;
  storyArc: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  palette: Array<{ name: string; hex: string }>;
  contrastStrategy: string;
  backgroundTreatment: {
    blurPx: number;
    brightness: number;
    contrast: number;
    saturate: number;
    scrimDescription: string;
    scrimCss: string;
    tintLabel: string;
  };
  layoutArchitecture: string;
  animationApproach: string;
  informationHierarchy: string[];
  storytellingUseCase: string;
}

export interface FootageClip {
  clipNumber: number; // 1..78
  clipCode: string; // CLIP-001
  beatNumber: string;
  scriptSection: string;
  narrationSentence: string;
  footageDescription: string;
  relevanceReason: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceTimestamp: string;
  selectedSegmentDuration: 5;
  resolutionAndQuality: string;
  sourceOrganization: string;
  licensingStatus: LicensingStatus;
  verificationStatus: VerificationStatus;
  assetFilename: string;
  lowerThirdIdentification?: string;
}

export interface MotionGraphicMetric {
  label: string;
  value: string;
  delta?: string;
  colorHex?: string;
  percent?: number; // 0..100 for bar visualization
}

export interface MotionGraphicNode {
  id: string;
  title: string;
  subtitle: string;
  stat?: string;
  tone: 'emerald' | 'crimson' | 'gold' | 'cyan' | 'neutral';
}

export interface MotionGraphicSpec {
  graphicNumber: number; // 1..41
  graphicCode: string; // MG-001
  beatNumber: string;
  scriptSection: string;
  exactNarration: string;
  visualConcept: string;
  informationCommunicated: string;
  designCategory: string;
  systemId: string; // '01'..'20'
  visualElementsRequired: string[];
  animationDescription: string;
  entryAndExitAnimation: string;
  durationSec: number;
  colorAndTypographyRef: string;
  assetDependencies: string[];
  exportedFilename: string;
  resolutionAndAspect: '1920x1080 (16:9 · 4K Master Capable 3840x2160)';
  factualVerificationNotes: string;
  scenePayload: {
    kicker: string;
    headline: string;
    subheadline: string;
    heroNumber?: string;
    heroLabel?: string;
    metrics: MotionGraphicMetric[];
    nodes?: MotionGraphicNode[];
    mapRoutes?: Array<{ from: string; to: string; label: string; color: string; dashed?: boolean }>;
    quoteExhibit?: {
      documentTitle: string;
      citation: string;
      excerpt: string;
      highlightedPhrase: string;
      stamp: string;
    };
    timelineEvents?: Array<{ year: string; title: string; detail: string; highlight?: boolean }>;
    comparisonLeft?: { title: string; badge: string; color: string; rows: Array<{ label: string; value: string; pct: number }> };
    comparisonRight?: { title: string; badge: string; color: string; rows: Array<{ label: string; value: string; pct: number }> };
    footerSource: string;
  };
}

export interface MasterTimelineEntry {
  index: number;
  startSec: number;
  endSec: number;
  timecodeRange: string;
  beatNumber: string;
  beatTitle: string;
  category: AssetCategory;
  assetCode: string;
  durationSec: number;
  narrationExcerpt: string;
  shortDescription: string;
  assetFilename: string;
  folderLocation: string;
}
