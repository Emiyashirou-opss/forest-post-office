import { FINANCE_ARCHIVE } from '../data/financeArchive';
import type {
  ActiveView,
  ArchiveProgressRecord,
  KeyStatsMap,
  LevelProgress,
  PersistedState,
  Prefs,
  ResumeTarget,
  RunRecord,
  SkinId,
  StarRating,
  StreamRunRecord,
} from '../core/types';
import type { PlatformBridge } from '../platform/bridge';

export const STORAGE_KEY = 'typing_journey_state_v1';
const LEGACY_KEYS = ['doc_review_state_v2', 'doc_review_state_v1'] as const;

export const DEFAULT_PREFS: Prefs = {
  locale: 'zh',
  stealthTheme: 'word',
  rememberSkin: false,
  lastSkin: 'stealth',
  soundEnabled: true,
  bgmEnabled: true,
  bgmVolume: 0.4,
  blurGuard: true,
  showTranslation: true,
  showGlossary: true,
  navOpen: true,
};

export function createDefaultPersistedState(): PersistedState {
  return {
    version: 1,
    prefs: { ...DEFAULT_PREFS },
    progress: {},
    unlockedStageMax: 0,
    streamHistory: [],
    recentRuns: [],
    keyStats: {},
    bigramStats: {},
    archiveDone: {},
    seenDialogues: {},
  };
}

function sanitizeKeyStats(raw: unknown): KeyStatsMap {
  const out: KeyStatsMap = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v && typeof v === 'object') {
      const rec = v as Record<string, unknown>;
      const hit = typeof rec.hit === 'number' && Number.isFinite(rec.hit) ? Math.max(0, Math.floor(rec.hit)) : 0;
      const err = typeof rec.err === 'number' && Number.isFinite(rec.err) ? Math.max(0, Math.floor(rec.err)) : 0;
      if (hit > 0 || err > 0) out[k] = { hit, err };
    }
  }
  return out;
}

function migrateLegacyState(raw: string): PersistedState {
  const base = createDefaultPersistedState();
  try {
    const p = JSON.parse(raw) as Record<string, unknown>;
    if (!p || typeof p !== 'object') return base;

    // Migrate prefs safely without altering legacy key
    if (p.skin === 'wps' || p.skin === 'word') base.prefs.stealthTheme = p.skin;
    if (typeof p.blurGuard === 'boolean') base.prefs.blurGuard = p.blurGuard;
    if (typeof p.showTrans === 'boolean') base.prefs.showTranslation = p.showTrans;
    if (typeof p.showGlossary === 'boolean') base.prefs.showGlossary = p.showGlossary;
    if (typeof p.showNav === 'boolean') base.prefs.navOpen = p.showNav;

    // Key & bigram stats (v2 nests under .en, v1 may be flat)
    const rawKs = p.keyStats as Record<string, unknown> | undefined;
    if (rawKs) {
      base.keyStats = sanitizeKeyStats(rawKs.en && typeof rawKs.en === 'object' ? rawKs.en : rawKs);
    }
    const rawBs = p.bigramStats as Record<string, unknown> | undefined;
    if (rawBs) {
      base.bigramStats = sanitizeKeyStats(rawBs.en && typeof rawBs.en === 'object' ? rawBs.en : rawBs);
    }

    // Stream history
    if (Array.isArray(p.streamHistory)) {
      base.streamHistory = p.streamHistory
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && (x.lang === 'en' || !x.lang)))
        .slice(-50)
        .map((x) => ({
          ts: typeof x.ts === 'number' ? x.ts : Date.now(),
          wpm: typeof x.wpm === 'number' ? x.wpm : 0,
          acc: typeof x.acc === 'number' ? x.acc : 0,
          length: typeof x.length === 'number' ? x.length : 55,
          useCase: Boolean(x.useCase),
          useDigits: Boolean(x.useDigits),
          usePunct: Boolean(x.usePunct),
        }));
    }

    // Recent runs
    if (Array.isArray(p.recentRuns)) {
      base.recentRuns = p.recentRuns
        .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && (x.lang === 'en' || !x.lang)))
        .slice(-40)
        .map((x, idx) => ({
          ts: typeof x.ts === 'number' ? x.ts : Date.now(),
          source: x.mode === 'stream' ? 'stream' : 'archive',
          id: `legacy-${idx}`,
          title: typeof x.title === 'string' ? x.title : '历史记录',
          wpm: typeof x.speed === 'number' ? x.speed : typeof x.wpm === 'number' ? x.wpm : 0,
          acc: typeof x.acc === 'number' ? x.acc : 0,
        }));
    }

    // Finance archive donePassages / passageStats (read-only migration)
    const finByTitle = new Map(FINANCE_ARCHIVE.map((item) => [item.title, item.id]));
    const rawPassageStats = (p.passageStats && typeof p.passageStats === 'object' ? p.passageStats : {}) as Record<
      string,
      Record<string, unknown>
    >;
    for (const [k, st] of Object.entries(rawPassageStats)) {
      if (!k.startsWith('en::') || !st || typeof st !== 'object') continue;
      const title = k.slice(4);
      const id = finByTitle.get(title);
      if (!id) continue;
      const attempts = typeof st.attempts === 'number' ? st.attempts : 0;
      if (attempts <= 0) continue;
      base.archiveDone[id] = {
        attempts,
        firstWpm: typeof st.firstWpm === 'number' ? st.firstWpm : 0,
        firstAcc: typeof st.firstAcc === 'number' ? st.firstAcc : 0,
        lastWpm: typeof st.lastWpm === 'number' ? st.lastWpm : 0,
        lastAcc: typeof st.lastAcc === 'number' ? st.lastAcc : 0,
        bestWpm: typeof st.bestWpm === 'number' ? st.bestWpm : 0,
        firstAt: typeof st.firstAt === 'number' ? st.firstAt : Date.now(),
        lastAt: typeof st.lastAt === 'number' ? st.lastAt : Date.now(),
      };
    }

    const doneEn = (p.donePassages as Record<string, unknown> | undefined)?.en;
    if (Array.isArray(doneEn)) {
      for (const title of doneEn) {
        if (typeof title !== 'string') continue;
        const id = finByTitle.get(title);
        if (id && !base.archiveDone[id]) {
          base.archiveDone[id] = {
            attempts: 1,
            firstWpm: 0,
            firstAcc: 0,
            lastWpm: 0,
            lastAcc: 0,
            bestWpm: 0,
            firstAt: Date.now(),
            lastAt: Date.now(),
          };
        }
      }
    }
  } catch {
    return base;
  }
  return base;
}

export function loadPersistedState(bridge: PlatformBridge): PersistedState {
  const raw = bridge.loadRawState(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const base = createDefaultPersistedState();
      return {
        version: 1,
        prefs: {
          ...base.prefs,
          ...(parsed.prefs ?? {}),
          locale: parsed.prefs?.locale === 'en' ? 'en' : 'zh',
          stealthTheme: parsed.prefs?.stealthTheme === 'wps' ? 'wps' : 'word',
          lastSkin: parsed.prefs?.lastSkin === 'game' ? 'game' : 'stealth',
          bgmEnabled: typeof parsed.prefs?.bgmEnabled === 'boolean' ? parsed.prefs.bgmEnabled : true,
          bgmVolume:
            typeof parsed.prefs?.bgmVolume === 'number' && Number.isFinite(parsed.prefs.bgmVolume)
              ? Math.max(0, Math.min(1, parsed.prefs.bgmVolume))
              : 0.4,
        },
        progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
        unlockedStageMax:
          typeof parsed.unlockedStageMax === 'number' && Number.isFinite(parsed.unlockedStageMax)
            ? Math.max(0, Math.min(6, Math.floor(parsed.unlockedStageMax)))
            : 0,
        streamHistory: Array.isArray(parsed.streamHistory) ? parsed.streamHistory.slice(-50) : [],
        recentRuns: Array.isArray(parsed.recentRuns) ? parsed.recentRuns.slice(-40) : [],
        keyStats: sanitizeKeyStats(parsed.keyStats),
        bigramStats: sanitizeKeyStats(parsed.bigramStats),
        archiveDone: parsed.archiveDone && typeof parsed.archiveDone === 'object' ? parsed.archiveDone : {},
        seenDialogues:
          parsed.seenDialogues && typeof parsed.seenDialogues === 'object'
            ? (parsed.seenDialogues as Record<string, true>)
            : {},
      };
    } catch {
      return createDefaultPersistedState();
    }
  }

  for (const legacyKey of LEGACY_KEYS) {
    const legacyRaw = bridge.loadRawState(legacyKey);
    if (legacyRaw) {
      return migrateLegacyState(legacyRaw);
    }
  }
  return createDefaultPersistedState();
}

export function savePersistedState(bridge: PlatformBridge, state: PersistedState): boolean {
  const ok = bridge.saveRawState(STORAGE_KEY, JSON.stringify(state));
  if (ok) return true;
  // Quota protection: trim histories first so progress stars & key stats stay intact
  const trimmed: PersistedState = {
    ...state,
    streamHistory: state.streamHistory.slice(-20),
    recentRuns: state.recentRuns.slice(-24),
  };
  return bridge.saveRawState(STORAGE_KEY, JSON.stringify(trimmed));
}

export interface InitialLandingOptions {
  isDesktop: boolean;
  hasSavedState: boolean;
  search?: string;
  browserLanguage?: string;
}

export function resolveInitialLanding(
  persisted: PersistedState,
  opts: InitialLandingOptions
): {
  skin: SkinId;
  activeView: ActiveView;
  locale: Prefs['locale'];
  blurGuard: boolean;
} {
  const params = new URLSearchParams(opts.search ?? '');
  const modeParam = params.get('mode')?.toLowerCase();
  const langParam = params.get('lang')?.toLowerCase();

  let locale = persisted.prefs.locale;
  if (langParam === 'en' || langParam === 'zh') {
    locale = langParam;
  } else if (!opts.isDesktop && !opts.hasSavedState && opts.browserLanguage) {
    locale = opts.browserLanguage.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  let skin: SkinId;
  if (modeParam === 'game') {
    skin = 'game';
  } else if (modeParam === 'office' || modeParam === 'stealth') {
    skin = 'stealth';
  } else if (opts.isDesktop || persisted.prefs.rememberSkin) {
    skin = persisted.prefs.rememberSkin ? persisted.prefs.lastSkin : 'stealth';
  } else {
    // Web demo lands on Forest Post Office first unless user explicitly opted into stealth recall.
    skin = 'game';
  }

  const activeView: ActiveView = skin === 'game' ? 'title' : 'decoy';
  const blurGuard = !opts.isDesktop && !opts.hasSavedState ? false : persisted.prefs.blurGuard;
  return { skin, activeView, locale, blurGuard };
}

export interface UIState {
  persisted: PersistedState;
  skin: SkinId;
  activeView: ActiveView;
  lastResumeTarget: ResumeTarget | null;
}

export type PersistedAction =
  | { type: 'UPDATE_PREFS'; patch: Partial<Prefs> }
  | { type: 'SET_UNLOCKED_STAGE_MAX'; value: number }
  | {
      type: 'RECORD_KEYSTROKE';
      keyStats: KeyStatsMap;
      bigramStats: KeyStatsMap;
    }
  | {
      type: 'RECORD_MAIN_RUN';
      levelId: string;
      isStreamQuiz: boolean;
      progressEntry?: LevelProgress;
      streamRecord?: StreamRunRecord;
      runRecord: RunRecord;
    }
  | {
      type: 'RECORD_ARCHIVE_RUN';
      archiveId: string;
      archiveEntry: ArchiveProgressRecord;
      runRecord: RunRecord;
    }
  | {
      type: 'RECORD_CUSTOM_STREAM';
      streamRecord: StreamRunRecord;
      runRecord: RunRecord;
    }
  | { type: 'MARK_DIALOGUE_SEEN'; key: string }
  | { type: 'REMOVE_ARCHIVE_PROGRESS'; ids: string[] }
  | { type: 'RESET_STATS' };

export function persistedReducer(state: PersistedState, action: PersistedAction): PersistedState {
  switch (action.type) {
    case 'UPDATE_PREFS':
      return { ...state, prefs: { ...state.prefs, ...action.patch } };
    case 'SET_UNLOCKED_STAGE_MAX':
      return { ...state, unlockedStageMax: Math.max(state.unlockedStageMax, Math.min(6, action.value)) };
    case 'RECORD_KEYSTROKE':
      return { ...state, keyStats: action.keyStats, bigramStats: action.bigramStats };
    case 'RECORD_MAIN_RUN': {
      const nextProgress =
        !action.isStreamQuiz && action.progressEntry
          ? { ...state.progress, [action.levelId]: action.progressEntry }
          : action.isStreamQuiz && action.progressEntry
            ? { ...state.progress, [action.levelId]: action.progressEntry }
            : state.progress;
      const nextStreamHistory = action.streamRecord
        ? [...state.streamHistory, action.streamRecord].slice(-50)
        : state.streamHistory;
      return {
        ...state,
        progress: nextProgress,
        streamHistory: nextStreamHistory,
        recentRuns: [...state.recentRuns, action.runRecord].slice(-40),
      };
    }
    case 'RECORD_ARCHIVE_RUN':
      return {
        ...state,
        archiveDone: { ...state.archiveDone, [action.archiveId]: action.archiveEntry },
        recentRuns: [...state.recentRuns, action.runRecord].slice(-40),
      };
    case 'RECORD_CUSTOM_STREAM':
      return {
        ...state,
        streamHistory: [...state.streamHistory, action.streamRecord].slice(-50),
        recentRuns: [...state.recentRuns, action.runRecord].slice(-40),
      };
    case 'MARK_DIALOGUE_SEEN':
      if (state.seenDialogues[action.key]) return state;
      return {
        ...state,
        seenDialogues: { ...state.seenDialogues, [action.key]: true },
      };
    case 'REMOVE_ARCHIVE_PROGRESS': {
      if (action.ids.length === 0) return state;
      const removeSet = new Set(action.ids);
      let changed = false;
      const nextArchiveDone: Record<string, ArchiveProgressRecord> = {};
      for (const [id, rec] of Object.entries(state.archiveDone)) {
        if (removeSet.has(id)) {
          changed = true;
          continue;
        }
        nextArchiveDone[id] = rec;
      }
      if (!changed) return state;
      return { ...state, archiveDone: nextArchiveDone };
    }
    case 'RESET_STATS':
      return {
        ...createDefaultPersistedState(),
        prefs: state.prefs,
        seenDialogues: state.seenDialogues,
      };
  }
}

export interface SessionResult {
  source: 'main' | 'archive' | 'stream';
  id: string;
  stageId?: number;
  title: string;
  wpm: number;
  acc: number;
  elapsedMs: number;
  stars: StarRating;
  nextStar: StarRating | null;
  wpmGap: number;
  accGap: number;
  attempts: number;
  firstWpm: number;
  firstAcc: number;
  isRepeat: boolean;
  isStreamQuiz?: boolean;
  nextLevelId: string | null;
  nextArchiveId?: string | null;
  unlockedNext: boolean;
}
