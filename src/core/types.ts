export type SkinId = 'stealth' | 'game';
export type Locale = 'zh' | 'en';
export type StealthTheme = 'word' | 'wps';
export type StealthView = 'decoy' | 'checklist' | 'typing' | 'stats' | 'archive';
export type GameView = 'title' | 'map' | 'typing' | 'stats' | 'archive';
export type ActiveView = 'decoy' | 'checklist' | 'title' | 'map' | 'typing' | 'stats' | 'archive';

export type StarRating = 0 | 1 | 2 | 3;

export type PunctLevel = 'none' | 'basic' | 'dialogue' | 'data';

export type FingerId =
  | 'L-pinky'
  | 'L-ring'
  | 'L-middle'
  | 'L-index'
  | 'thumb'
  | 'R-index'
  | 'R-middle'
  | 'R-ring'
  | 'R-pinky';

export type ShiftSide = 'left' | 'right' | null;

export interface KeyGuidance {
  code: string;
  finger: FingerId;
  shiftSide: ShiftSide;
  label: string;
  isUnknown?: boolean;
}

export interface StreamOptions {
  length: number;
  useCase: boolean;
  useDigits: boolean;
  usePunct: boolean;
  weakFocus: boolean;
  homeRowOnly?: boolean;
  punctLevel?: PunctLevel;
  diff?: 'easy' | 'medium' | 'hard';
}

export interface StageConfig {
  id: number;
  gameName: string;
  gameBadge: string;
  gameSubtitle: string;
  stealthName: string;
  stealthSubtitle: string;
  focusSummary: string;
  targetWordsRange: string;
  homeRowOnly: boolean;
  punctLevel: PunctLevel;
  useCase: boolean;
  useDigits: boolean;
  usePunct: boolean;
  weakFocus: boolean;
  passAcc: number;
  star2Wpm: number;
  star2Acc: number;
  star3Wpm: number;
  star3Acc: number;
  accentColor: string;
  stampShape: 'circle' | 'hex' | 'oval' | 'diamond';
}

export type LevelKind = 'fixed' | 'stream';

export interface LevelDef {
  id: string;
  stageId: number;
  order: number;
  kind: LevelKind;
  gameTitle: string;
  stealthTitle: string;
  text?: string;
  zh?: string;
  sourceTag?: 'original' | 'weak' | 'long' | 'general' | 'data';
  streamOpts?: StreamOptions;
}

export type SplitPreset = 'short' | 'medium' | 'long';
export type ArchivePackKind = 'builtin' | 'custom';

export interface ArchivePassage {
  id: string;
  title: string;
  text: string;
  zh: string;
  cat: 'finance' | 'general' | 'tech' | 'data' | 'long' | 'weak' | 'custom';
}

export interface CustomPassage {
  id: string;
  title: string;
  text: string;
  zh: string;
}

export interface CustomPack {
  id: string;
  title: string;
  createdAt: number;
  splitPreset: SplitPreset;
  nextSeq: number;
  items: CustomPassage[];
}

export interface ArchivePack {
  id: string;
  kind: ArchivePackKind;
  title: string;
  createdAt?: number;
  splitPreset?: SplitPreset;
  items: readonly ArchivePassage[];
}

export interface PackBackupFile {
  schema: 'typing-journey-pack-v1';
  exportedAt: number;
  packs: CustomPack[];
}

export interface TypingState {
  text: string;
  index: number;
  results: boolean[];
  corrected: boolean[];
  totalKeystrokes: number;
  correctKeystrokes: number;
  errors: number;
  combo: number;
  maxCombo: number;
  started: boolean;
  paused: boolean;
  finished: boolean;
  elapsedMs: number;
}

export interface TypingMetrics {
  wpm: number;
  acc: number;
  correctCount: number;
  progress: number;
}

export interface KeyStatRecord {
  hit: number;
  err: number;
}

export type KeyStatsMap = Record<string, KeyStatRecord>;

export interface LevelProgress {
  stars: StarRating;
  attempts: number;
  firstWpm: number;
  firstAcc: number;
  lastWpm: number;
  lastAcc: number;
  bestWpm: number;
  firstAt: number;
  lastAt: number;
}

export interface StreamRunRecord {
  ts: number;
  stageId?: number;
  levelId?: string;
  wpm: number;
  acc: number;
  length: number;
  useCase: boolean;
  useDigits: boolean;
  usePunct: boolean;
  punctLevel?: PunctLevel;
  homeRowOnly?: boolean;
}

export interface RunRecord {
  ts: number;
  source: 'main' | 'stream' | 'archive';
  id: string;
  title: string;
  stageId?: number;
  wpm: number;
  acc: number;
  stars?: StarRating;
}

export interface ArchiveProgressRecord {
  attempts: number;
  firstWpm: number;
  firstAcc: number;
  lastWpm: number;
  lastAcc: number;
  bestWpm: number;
  firstAt: number;
  lastAt: number;
}

export interface Prefs {
  locale: Locale;
  stealthTheme: StealthTheme;
  rememberSkin: boolean;
  lastSkin: SkinId;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  bgmVolume: number;
  blurGuard: boolean;
  showTranslation: boolean;
  showGlossary: boolean;
  navOpen: boolean;
}

export type CharacterId =
  | 'tuantuan'
  | 'owl'
  | 'squirrel'
  | 'sheep'
  | 'otter'
  | 'seagull'
  | 'fox'
  | 'badger';

export type EmotionTag = 'none' | 'happy' | 'alert' | 'think' | 'heart' | 'sigh' | 'sparkle';

export interface DialogueLine {
  speaker: CharacterId;
  text: string;
  emotion?: EmotionTag;
}

export interface LevelDialogueScript {
  levelId: string;
  npc: Exclude<CharacterId, 'tuantuan'>;
  intro: readonly DialogueLine[];
  outro: readonly DialogueLine[];
  failLine: DialogueLine;
}

export interface PersistedState {
  version: 1;
  prefs: Prefs;
  progress: Record<string, LevelProgress>;
  unlockedStageMax: number;
  streamHistory: StreamRunRecord[];
  recentRuns: RunRecord[];
  keyStats: KeyStatsMap;
  bigramStats: KeyStatsMap;
  archiveDone: Record<string, ArchiveProgressRecord>;
  seenDialogues: Record<string, true>;
}

export interface RankedErrorItem {
  token: string;
  err: number;
  total: number;
  rate: number;
}

export interface StatsSummary {
  firstCount: number;
  firstAvgWpm: number | null;
  firstAvgAcc: number | null;
  repeatCount: number;
  repeatAvgBestWpm: number | null;
  pairedBestGap: number | null;
  pairedLastGap: number | null;
  streamCount: number;
  streamAvgWpm: number | null;
  streamAvgAcc: number | null;
  topKeys: RankedErrorItem[];
  topBigrams: RankedErrorItem[];
  shiftErrRate: number | null;
  shiftTotal: number;
}

export interface StarBreakdown {
  stars: StarRating;
  nextStar: StarRating | null;
  wpmGap: number;
  accGap: number;
}

export interface ResumeTarget {
  skin: SkinId;
  view: ActiveView;
  levelId?: string;
  archiveId?: string;
}

export interface ActiveSessionMeta {
  source: 'main' | 'archive' | 'stream';
  id: string;
  stageId?: number;
  levelKind?: LevelKind;
  title: string;
  subtitle: string;
  zh?: string;
  isStreamQuiz?: boolean;
  streamOpts?: StreamOptions;
}
