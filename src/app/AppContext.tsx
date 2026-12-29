import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { bgmEngine, resolveBgmTrack, type BgmTrackId } from '../audio/bgmEngine';
import { getNextLevel, getRecommendedLevel, jumpToStage } from '../core/progression';
import {
  computeStatsSummary,
  evaluateStars,
  recordKeystroke,
  updateArchiveProgress,
  updateLevelProgress,
} from '../core/statsEngine';
import { generateStreamText } from '../core/streamGenerator';
import {
  backspaceChar,
  computeTypingMetrics,
  containsNonAscii,
  createTypingState,
  isAsciiPrintable,
  tickElapsed,
  togglePause,
  typeChar,
} from '../core/typingEngine';
import type {
  ActiveSessionMeta,
  ActiveView,
  ArchivePack,
  CustomPack,
  LevelDef,
  PersistedState,
  Prefs,
  ResumeTarget,
  SkinId,
  SplitPreset,
  StatsSummary,
  StreamOptions,
  TypingMetrics,
  TypingState,
} from '../core/types';
import { LEVELS, getLevelById } from '../data/levels';
import { getStageById } from '../data/stages';
import { MESSAGES, fmt, getLevelTitle, getStageText } from '../i18n';
import { FAVICON_GAME, FAVICON_WORD, FAVICON_WPS, platformBridge } from '../platform';
import {
  MAX_TITLE_LEN,
  buildArchivePacks,
  createCustomPack,
  findNextPassageId,
  findPassageInPacks,
  loadCustomPacks,
  parseAndMergePacksBackup,
  saveCustomPacks,
  serializePacksBackup,
} from './packsStorage';
import {
  STORAGE_KEY,
  loadPersistedState,
  persistedReducer,
  resolveInitialLanding,
  savePersistedState,
  type SessionResult,
} from './state';

export interface ActiveDialogueState {
  levelId: string;
  phase: 'intro' | 'outro' | 'fail';
  replay: boolean;
}

export interface AppContextValue {
  persisted: PersistedState;
  skin: SkinId;
  activeView: ActiveView;
  activeSession: ActiveSessionMeta | null;
  typing: TypingState | null;
  metrics: TypingMetrics;
  lastResult: SessionResult | null;
  activeDialogue: ActiveDialogueState | null;
  activeBgmTrack: BgmTrackId;
  auditionBgmTrack: BgmTrackId | null;
  setAuditionBgmTrack: (track: BgmTrackId | null) => void;
  imeWarning: boolean;
  statsSummary: StatsSummary;
  recommendedLevel: LevelDef;
  canResumeFromDecoy: boolean;
  customPacks: CustomPack[];
  archivePacks: ArchivePack[];
  importCustomPack: (
    title: string,
    preset: SplitPreset,
    items: Array<{ title: string; text: string }>
  ) => { ok: true; pack: CustomPack } | { ok: false; reason: 'quota' | 'invalid' };
  renameCustomPack: (
    packId: string,
    nextTitle: string
  ) => { ok: true } | { ok: false; reason: 'quota' | 'invalid' };
  deleteCustomPack: (packId: string) => { ok: true } | { ok: false; reason: 'quota' };
  deleteCustomPassage: (
    packId: string,
    passageId: string
  ) => { ok: true; deletedPack: boolean } | { ok: false; reason: 'quota' };
  exportPacksBackup: (packId?: string) => { ok: true; count: number } | { ok: false; reason: 'empty' };
  importPacksBackup: (
    rawJson: string
  ) =>
    | { ok: true; count: number; firstPackId: string }
    | { ok: false; reason: 'invalid_json' | 'invalid_schema' | 'empty' | 'non_ascii' | 'quota' };
  typingSinkRef: React.RefObject<HTMLInputElement | null>;
  focusTypingSink: () => void;
  setSkin: (next: SkinId, preferredView?: ActiveView) => void;
  setView: (view: ActiveView) => void;
  updatePrefs: (patch: Partial<Prefs>) => void;
  startLevel: (levelId: string) => void;
  startArchivePassage: (archiveId: string) => void;
  startCustomStream: (opts: StreamOptions) => void;
  restartSession: () => void;
  toggleSessionPause: () => void;
  shortcutHelpOpen: boolean;
  setShortcutHelpOpen: React.Dispatch<React.SetStateAction<boolean>>;
  dismissResult: () => void;
  openDialogueReplay: (levelId: string, phase?: 'intro' | 'outro') => void;
  closeDialogue: () => void;
  jumpStage: (stageId: number) => void;
  triggerBossKey: () => void;
  resetAllStats: () => void;
  handleTextInput: (rawText: string) => void;
  handleBackspace: () => void;
  handleImeComposition: (active: boolean, data?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialBoot] = useState(() => {
    const hasSavedState = platformBridge.loadRawState(STORAGE_KEY) !== null;
    const loaded = loadPersistedState(platformBridge);
    const landing = resolveInitialLanding(loaded, {
      isDesktop: platformBridge.isDesktop,
      hasSavedState,
      search: typeof window !== 'undefined' ? window.location.search : '',
      browserLanguage: typeof navigator !== 'undefined' ? navigator.language : undefined,
    });
    return {
      persisted: {
        ...loaded,
        prefs: {
          ...loaded.prefs,
          locale: landing.locale,
          blurGuard: landing.blurGuard,
        },
      },
      skin: landing.skin,
      activeView: landing.activeView,
    };
  });

  const [persisted, setPersisted] = useState<PersistedState>(initialBoot.persisted);
  const persistedRef = useRef(persisted);
  persistedRef.current = persisted;

  const [customPacks, setCustomPacks] = useState<CustomPack[]>(() => loadCustomPacks(platformBridge));
  const customPacksRef = useRef(customPacks);
  customPacksRef.current = customPacks;

  const archivePacks = useMemo(
    () => buildArchivePacks(MESSAGES[persisted.prefs.locale].archivePack.builtinTitle, customPacks),
    [persisted.prefs.locale, customPacks]
  );
  const archivePacksRef = useRef(archivePacks);
  archivePacksRef.current = archivePacks;

  const [skin, setSkinState] = useState<SkinId>(initialBoot.skin);
  const [activeView, setActiveView] = useState<ActiveView>(initialBoot.activeView);
  const activeViewRef = useRef<ActiveView>(activeView);
  activeViewRef.current = activeView;
  const [lastResumeTarget, setLastResumeTarget] = useState<ResumeTarget | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveSessionMeta | null>(null);
  const [typing, setTyping] = useState<TypingState | null>(null);
  const typingRef = useRef<TypingState | null>(null);
  typingRef.current = typing;
  const activeSessionRef = useRef<ActiveSessionMeta | null>(null);
  activeSessionRef.current = activeSession;

  const [lastResult, setLastResult] = useState<SessionResult | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogueState | null>(null);
  const [auditionBgmTrack, setAuditionBgmTrack] = useState<BgmTrackId | null>(null);
  const [shortcutHelpOpen, setShortcutHelpOpen] = useState(false);
  const pendingResultRef = useRef<SessionResult | null>(null);
  const activeDialogueRef = useRef<ActiveDialogueState | null>(null);
  activeDialogueRef.current = activeDialogue;
  const [imeWarning, setImeWarning] = useState(false);
  const imeTimerRef = useRef<number | null>(null);
  const isComposingRef = useRef(false);
  const typingSinkRef = useRef<HTMLInputElement | null>(null);
  const keyStatsDirtyRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  const schedulePersist = useCallback((next: PersistedState, immediate = false) => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (immediate) {
      savePersistedState(platformBridge, next);
      keyStatsDirtyRef.current = false;
      return;
    }
    saveTimerRef.current = window.setTimeout(() => {
      savePersistedState(platformBridge, persistedRef.current);
      keyStatsDirtyRef.current = false;
      saveTimerRef.current = null;
    }, 350);
  }, []);

  const commitPersisted = useCallback(
    (updater: (prev: PersistedState) => PersistedState, immediate = false) => {
      setPersisted((prev) => {
        const next = updater(prev);
        persistedRef.current = next;
        schedulePersist(next, immediate);
        return next;
      });
    },
    [schedulePersist]
  );

  const commitCustomPacks = useCallback((nextPacks: CustomPack[]) => {
    const saved = saveCustomPacks(platformBridge, nextPacks);
    if (!saved.ok) return saved;
    customPacksRef.current = nextPacks;
    archivePacksRef.current = buildArchivePacks(
      MESSAGES[persistedRef.current.prefs.locale].archivePack.builtinTitle,
      nextPacks
    );
    setCustomPacks(nextPacks);
    return { ok: true as const };
  }, []);

  const activeBgmTrack = useMemo(
    () =>
      auditionBgmTrack ??
      resolveBgmTrack(activeView, activeSession, activeDialogue !== null),
    [auditionBgmTrack, activeView, activeSession, activeDialogue]
  );

  // Sync audio hard mute policy & scene BGM
  useEffect(() => {
    soundEngine.setPolicy({ skin, soundEnabled: persisted.prefs.soundEnabled });
    bgmEngine.setPolicy({
      skin,
      bgmEnabled: persisted.prefs.bgmEnabled,
      bgmVolume: persisted.prefs.bgmVolume,
      track: activeBgmTrack,
    });
  }, [skin, activeBgmTrack, persisted.prefs.soundEnabled, persisted.prefs.bgmEnabled, persisted.prefs.bgmVolume]);

  // Sync browser title, favicon & html lang
  useEffect(() => {
    const msgs = MESSAGES[persisted.prefs.locale];
    if (typeof document !== 'undefined') {
      document.documentElement.lang = msgs.htmlLang;
    }
    if (skin === 'stealth') {
      const isWps = persisted.prefs.stealthTheme === 'wps';
      platformBridge.setWindowMeta(
        isWps ? msgs.windowTitle.wps : msgs.windowTitle.word,
        isWps ? FAVICON_WPS : FAVICON_WORD,
        isWps ? 'wps' : 'word'
      );
    } else {
      platformBridge.setWindowMeta(msgs.windowTitle.game, FAVICON_GAME, 'game');
    }
  }, [skin, persisted.prefs.stealthTheme, persisted.prefs.locale]);

  // Tick timer (50ms precision for smooth WPM readout without lagging)
  useEffect(() => {
    const id = window.setInterval(() => {
      setTyping((prev) => {
        if (!prev || !prev.started || prev.paused || prev.finished) return prev;
        return tickElapsed(prev, 100);
      });
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const focusTypingSink = useCallback(() => {
    if (activeViewRef.current !== 'typing' || activeDialogueRef.current) return;
    const el = typingSinkRef.current;
    if (!el) return;
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'SELECT' ||
        active.tagName === 'TEXTAREA' ||
        (active.tagName === 'INPUT' && active !== el))
    ) {
      return;
    }
    el.focus({ preventScroll: true });
  }, []);

  const showImeNotice = useCallback(() => {
    setImeWarning(true);
    if (imeTimerRef.current !== null) window.clearTimeout(imeTimerRef.current);
    imeTimerRef.current = window.setTimeout(() => {
      setImeWarning(false);
      imeTimerRef.current = null;
    }, 2800);
  }, []);

  const setSkin = useCallback(
    (next: SkinId, preferredView?: ActiveView) => {
      let nextView: ActiveView;
      if (preferredView) {
        nextView = preferredView;
      } else if (next === 'game') {
        if (activeView === 'typing' && activeSession) nextView = 'typing';
        else if (activeView === 'stats') nextView = 'stats';
        else if (activeView === 'archive') nextView = 'archive';
        else nextView = 'title';
      } else {
        if (activeView === 'typing' && activeSession) nextView = 'typing';
        else if (activeView === 'stats') nextView = 'stats';
        else if (activeView === 'archive') nextView = 'archive';
        else if (activeView === 'map') nextView = 'checklist';
        else nextView = 'decoy';
      }

      if (next === 'stealth' && nextView === 'decoy' && activeView !== 'decoy') {
        soundEngine.muteNow();
        bgmEngine.muteNow();
        setShortcutHelpOpen(false);
        setLastResumeTarget({
          skin,
          view: activeView,
          levelId: activeSessionRef.current?.source === 'main' ? activeSessionRef.current.id : undefined,
          archiveId: activeSessionRef.current?.source === 'archive' ? activeSessionRef.current.id : undefined,
        });
        setTyping((prev) => (prev && prev.started && !prev.finished ? { ...prev, paused: true } : prev));
      }

      setSkinState(next);
      setLastResult(null);
      if (next === 'stealth') {
        setActiveDialogue(null);
        setAuditionBgmTrack(null);
        pendingResultRef.current = null;
      }
      if (nextView !== 'typing') {
        typingSinkRef.current?.blur();
      }
      commitPersisted((prev) => persistedReducer(prev, { type: 'UPDATE_PREFS', patch: { lastSkin: next } }), true);
      setActiveView(nextView);
    },
    [skin, activeView, activeSession, commitPersisted]
  );

  const setView = useCallback((view: ActiveView) => {
    setLastResult(null);
    setActiveDialogue(null);
    pendingResultRef.current = null;
    if (view !== 'typing') {
      typingSinkRef.current?.blur();
    }
    setActiveView(view);
  }, []);

  const updatePrefs = useCallback(
    (patch: Partial<Prefs>) => {
      commitPersisted((prev) => persistedReducer(prev, { type: 'UPDATE_PREFS', patch }), true);
    },
    [commitPersisted]
  );

  const startLevel = useCallback(
    (levelId: string) => {
      const lvl = getLevelById(levelId);
      if (!lvl) return;
      const stage = getStageById(lvl.stageId);
      const isStream = lvl.kind === 'stream';
      const text = isStream
        ? generateStreamText(
            lvl.streamOpts ?? {
              length: 40,
              useCase: stage.useCase,
              useDigits: stage.useDigits,
              usePunct: stage.usePunct,
              weakFocus: stage.weakFocus,
              homeRowOnly: stage.homeRowOnly,
              punctLevel: stage.punctLevel,
            },
            persistedRef.current.keyStats,
            persistedRef.current.bigramStats
          )
        : (lvl.text ?? '');

      const locale = persistedRef.current.prefs.locale;
      const msgs = MESSAGES[locale];
      const stageText = getStageText(stage, locale);
      const meta: ActiveSessionMeta = {
        source: 'main',
        id: lvl.id,
        stageId: lvl.stageId,
        levelKind: lvl.kind,
        title: getLevelTitle(lvl, skin, locale),
        subtitle:
          skin === 'game'
            ? fmt(msgs.session.mainGameSubtitle, { stage: stageText.gameName, order: lvl.order })
            : fmt(msgs.session.mainStealthSubtitle, { stage: stageText.stealthName, order: lvl.order }),
        zh: isStream ? msgs.session.streamNote : lvl.zh,
        isStreamQuiz: isStream,
        streamOpts: lvl.streamOpts,
      };
      setActiveSession(meta);
      setTyping(createTypingState(text));
      setLastResult(null);
      pendingResultRef.current = null;
      setActiveView('typing');
      const shouldShowIntro = skin === 'game' && !persistedRef.current.seenDialogues[`${lvl.id}:intro`];
      if (shouldShowIntro) {
        setActiveDialogue({ levelId: lvl.id, phase: 'intro', replay: false });
      } else {
        setActiveDialogue(null);
        setTimeout(focusTypingSink, 30);
      }
    },
    [skin, focusTypingSink]
  );

  const startArchivePassage = useCallback(
    (archiveId: string) => {
      const found = findPassageInPacks(archivePacksRef.current, archiveId);
      if (!found) return;
      const { passage } = found;
      const msgs = MESSAGES[persistedRef.current.prefs.locale];
      const meta: ActiveSessionMeta = {
        source: 'archive',
        id: passage.id,
        title: passage.title,
        subtitle:
          skin === 'game' ? msgs.session.archiveGameSubtitle : msgs.session.archiveStealthSubtitle,
        zh: passage.zh || undefined,
      };
      setActiveSession(meta);
      setTyping(createTypingState(passage.text));
      setLastResult(null);
      setActiveView('typing');
      setTimeout(focusTypingSink, 30);
    },
    [skin, focusTypingSink]
  );

  const formatStreamSubtitle = useCallback((opts: StreamOptions): string => {
    const locale = persistedRef.current.prefs.locale;
    const cs = MESSAGES[locale].customStream;
    if (opts.homeRowOnly) {
      return `${fmt(cs.lengthUnit, { n: opts.length })} · ${cs.flagHomeRow}`;
    }
    const parts = [fmt(cs.lengthUnit, { n: opts.length })];
    if (opts.useCase) parts.push(cs.flagCase);
    if (opts.useDigits) parts.push(cs.flagDigits);
    if (opts.usePunct && opts.punctLevel && opts.punctLevel !== 'none') {
      parts.push(
        opts.punctLevel === 'basic'
          ? cs.punctBasic
          : opts.punctLevel === 'data'
            ? cs.punctData
            : cs.punctDialogue
      );
    }
    if (opts.weakFocus) parts.push(cs.flagWeak);
    return parts.join(' · ');
  }, []);

  const startCustomStream = useCallback(
    (opts: StreamOptions) => {
      const normalized: StreamOptions = opts.homeRowOnly
        ? {
            length: opts.length,
            homeRowOnly: true,
            useCase: false,
            useDigits: false,
            usePunct: false,
            punctLevel: 'none',
            weakFocus: false,
          }
        : {
            length: opts.length,
            homeRowOnly: false,
            useCase: Boolean(opts.useCase),
            useDigits: Boolean(opts.useDigits),
            usePunct: Boolean(opts.usePunct && opts.punctLevel !== 'none'),
            punctLevel: opts.usePunct ? (opts.punctLevel ?? 'basic') : 'none',
            weakFocus: Boolean(opts.weakFocus),
          };
      const text = generateStreamText(
        normalized,
        persistedRef.current.keyStats,
        persistedRef.current.bigramStats
      );
      const msgs = MESSAGES[persistedRef.current.prefs.locale];
      const meta: ActiveSessionMeta = {
        source: 'stream',
        id: 'custom-stream',
        levelKind: 'stream',
        title: msgs.session.customStreamTitle,
        subtitle: formatStreamSubtitle(normalized),
        zh: msgs.session.customStreamNote,
        isStreamQuiz: true,
        streamOpts: normalized,
      };
      setActiveSession(meta);
      setTyping(createTypingState(text));
      setLastResult(null);
      setActiveDialogue(null);
      setShortcutHelpOpen(false);
      pendingResultRef.current = null;
      setActiveView('typing');
      setTimeout(focusTypingSink, 30);
    },
    [focusTypingSink, formatStreamSubtitle]
  );

  const restartSession = useCallback(() => {
    const sess = activeSessionRef.current;
    if (!sess) return;
    if (sess.source === 'main') startLevel(sess.id);
    else if (sess.source === 'stream' && sess.streamOpts) startCustomStream(sess.streamOpts);
    else startArchivePassage(sess.id);
  }, [startLevel, startArchivePassage, startCustomStream]);

  const toggleSessionPause = useCallback(() => {
    setTyping((prev) => (prev ? togglePause(prev) : prev));
  }, []);

  const dismissResult = useCallback(() => {
    setLastResult(null);
    pendingResultRef.current = null;
  }, []);

  const openDialogueReplay = useCallback((levelId: string, phase: 'intro' | 'outro' = 'intro') => {
    if (skin !== 'game') return;
    setActiveDialogue({ levelId, phase, replay: true });
  }, [skin]);

  const closeDialogue = useCallback(() => {
    const dlg = activeDialogueRef.current;
    if (!dlg) return;
    setActiveDialogue(null);
    if (!dlg.replay && (dlg.phase === 'intro' || dlg.phase === 'outro')) {
      commitPersisted(
        (prev) =>
          persistedReducer(prev, {
            type: 'MARK_DIALOGUE_SEEN',
            key: `${dlg.levelId}:${dlg.phase}`,
          }),
        true
      );
    }
    if (dlg.phase === 'outro' || dlg.phase === 'fail') {
      if (pendingResultRef.current) {
        const res = pendingResultRef.current;
        pendingResultRef.current = null;
        setLastResult(res);
      }
    } else if (!dlg.replay || activeView === 'typing') {
      setTimeout(focusTypingSink, 30);
    }
  }, [activeView, commitPersisted, focusTypingSink]);

  const jumpStage = useCallback(
    (stageId: number) => {
      commitPersisted(
        (prev) =>
          persistedReducer(prev, {
            type: 'SET_UNLOCKED_STAGE_MAX',
            value: jumpToStage(prev.unlockedStageMax, stageId),
          }),
        true
      );
    },
    [commitPersisted]
  );

  const triggerBossKey = useCallback(() => {
    if (skin === 'stealth' && activeView === 'decoy') {
      if (lastResumeTarget) {
        setSkinState(lastResumeTarget.skin);
        setActiveView(lastResumeTarget.view);
        if (lastResumeTarget.view === 'typing') setTimeout(focusTypingSink, 30);
      }
      return;
    }
    soundEngine.muteNow();
    bgmEngine.muteNow();
    setActiveDialogue(null);
    setShortcutHelpOpen(false);
    pendingResultRef.current = null;
    setLastResumeTarget({
      skin,
      view: activeView,
      levelId: activeSessionRef.current?.source === 'main' ? activeSessionRef.current.id : undefined,
      archiveId: activeSessionRef.current?.source === 'archive' ? activeSessionRef.current.id : undefined,
    });
    setTyping((prev) => (prev && prev.started && !prev.finished ? { ...prev, paused: true } : prev));
    typingSinkRef.current?.blur();
    setSkinState('stealth');
    setActiveView('decoy');
    setLastResult(null);
  }, [skin, activeView, lastResumeTarget, focusTypingSink]);

  // Wire Boss Key (Esc), Desktop Force Decoy (Global Shortcut / Tray), & Window Blur
  useEffect(() => {
    const forceDecoy = () => {
      soundEngine.muteNow();
      bgmEngine.muteNow();
      setActiveDialogue(null);
      setShortcutHelpOpen(false);
      pendingResultRef.current = null;
      if (!(skin === 'stealth' && activeView === 'decoy')) {
        setLastResumeTarget({
          skin,
          view: activeView,
          levelId: activeSessionRef.current?.source === 'main' ? activeSessionRef.current.id : undefined,
          archiveId: activeSessionRef.current?.source === 'archive' ? activeSessionRef.current.id : undefined,
        });
      }
      setTyping((prev) => (prev && prev.started && !prev.finished ? { ...prev, paused: true } : prev));
      typingSinkRef.current?.blur();
      setSkinState('stealth');
      setActiveView('decoy');
      setLastResult(null);
    };

    const unsubEsc = platformBridge.subscribeBossKey(() => {
      triggerBossKey();
    });
    const unsubForce = platformBridge.subscribeForceDecoy
      ? platformBridge.subscribeForceDecoy(forceDecoy)
      : () => {};
    const unsubBlur = platformBridge.subscribeWindowBlur(() => {
      if (persistedRef.current.prefs.blurGuard && !(skin === 'stealth' && activeView === 'decoy')) {
        forceDecoy();
      }
    });
    return () => {
      unsubEsc();
      unsubForce();
      unsubBlur();
    };
  }, [triggerBossKey, skin, activeView]);

  const finishSession = useCallback(
    (finalState: TypingState, sess: ActiveSessionMeta) => {
      const m = computeTypingMetrics(finalState);
      const now = Date.now();
      const accRounded = Number(m.acc.toFixed(1));

      if (sess.source === 'main') {
        const lvl = getLevelById(sess.id);
        const stage = getStageById(lvl?.stageId ?? 0);
        const starInfo = evaluateStars(m.wpm, accRounded, stage);
        const prevEntry = persistedRef.current.progress[sess.id];
        const isStream = Boolean(sess.isStreamQuiz);
        const isRepeat = Boolean(!isStream && prevEntry && prevEntry.attempts >= 1);

        const nextEntry = isStream
          ? updateLevelProgress(prevEntry, m.wpm, accRounded, starInfo.stars, now)
          : updateLevelProgress(prevEntry, m.wpm, accRounded, starInfo.stars, now);

        const streamRecord = isStream
          ? {
              ts: now,
              stageId: stage.id,
              levelId: sess.id,
              wpm: m.wpm,
              acc: accRounded,
              length: sess.streamOpts?.length ?? 40,
              useCase: Boolean(sess.streamOpts?.useCase),
              useDigits: Boolean(sess.streamOpts?.useDigits),
              usePunct: Boolean(sess.streamOpts?.usePunct),
              punctLevel: sess.streamOpts?.punctLevel,
              homeRowOnly: sess.streamOpts?.homeRowOnly,
            }
          : undefined;

        commitPersisted(
          (prev) =>
            persistedReducer(prev, {
              type: 'RECORD_MAIN_RUN',
              levelId: sess.id,
              isStreamQuiz: isStream,
              progressEntry: nextEntry,
              streamRecord,
              runRecord: {
                ts: now,
                source: isStream ? 'stream' : 'main',
                id: sess.id,
                title: lvl ? lvl.gameTitle : sess.title,
                stageId: stage.id,
                wpm: m.wpm,
                acc: accRounded,
                stars: starInfo.stars,
              },
            }),
          true
        );

        const nextLvl = getNextLevel(sess.id, LEVELS);
        if (starInfo.stars >= 3) {
          bgmEngine.duckBriefly(1400);
          soundEngine.playThreeStars();
        } else if (starInfo.stars >= 1) {
          bgmEngine.duckBriefly(1000);
          soundEngine.playStampClear();
        }

        const locale = persistedRef.current.prefs.locale;
        const resultObj: SessionResult = {
          source: 'main',
          id: sess.id,
          stageId: stage.id,
          title: lvl ? getLevelTitle(lvl, skin, locale) : sess.title,
          wpm: m.wpm,
          acc: accRounded,
          elapsedMs: finalState.elapsedMs,
          stars: starInfo.stars,
          nextStar: starInfo.nextStar,
          wpmGap: starInfo.wpmGap,
          accGap: starInfo.accGap,
          attempts: nextEntry.attempts,
          firstWpm: isStream ? m.wpm : nextEntry.firstWpm,
          firstAcc: isStream ? accRounded : nextEntry.firstAcc,
          isRepeat,
          isStreamQuiz: isStream,
          nextLevelId: nextLvl ? nextLvl.id : null,
          unlockedNext: starInfo.stars >= 1 && Boolean(nextLvl),
        };

        if (skin === 'game' && starInfo.stars >= 1 && !persistedRef.current.seenDialogues[`${sess.id}:outro`]) {
          pendingResultRef.current = resultObj;
          setActiveDialogue({ levelId: sess.id, phase: 'outro', replay: false });
        } else if (skin === 'game' && starInfo.stars === 0) {
          pendingResultRef.current = resultObj;
          setActiveDialogue({ levelId: sess.id, phase: 'fail', replay: false });
        } else {
          setLastResult(resultObj);
        }
      } else if (sess.source === 'stream') {
        const opts = sess.streamOpts ?? {
          length: 40,
          useCase: true,
          useDigits: false,
          usePunct: false,
          weakFocus: false,
        };
        commitPersisted(
          (prev) =>
            persistedReducer(prev, {
              type: 'RECORD_CUSTOM_STREAM',
              streamRecord: {
                ts: now,
                wpm: m.wpm,
                acc: accRounded,
                length: opts.length,
                useCase: opts.useCase,
                useDigits: opts.useDigits,
                usePunct: opts.usePunct,
                punctLevel: opts.punctLevel,
                homeRowOnly: opts.homeRowOnly,
              },
              runRecord: {
                ts: now,
                source: 'stream',
                id: 'custom-stream',
                title: sess.title,
                wpm: m.wpm,
                acc: accRounded,
              },
            }),
          true
        );
        bgmEngine.duckBriefly(900);
        soundEngine.playStampClear();
        setLastResult({
          source: 'stream',
          id: 'custom-stream',
          title: sess.title,
          wpm: m.wpm,
          acc: accRounded,
          elapsedMs: finalState.elapsedMs,
          stars: accRounded >= 96 ? 3 : accRounded >= 92 ? 2 : accRounded >= 85 ? 1 : 0,
          nextStar: null,
          wpmGap: 0,
          accGap: 0,
          attempts: 1,
          firstWpm: m.wpm,
          firstAcc: accRounded,
          isRepeat: false,
          isStreamQuiz: true,
          nextLevelId: null,
          unlockedNext: false,
        });
      } else {
        const prevEntry = persistedRef.current.archiveDone[sess.id];
        const nextEntry = updateArchiveProgress(prevEntry, m.wpm, accRounded, now);
        commitPersisted(
          (prev) =>
            persistedReducer(prev, {
              type: 'RECORD_ARCHIVE_RUN',
              archiveId: sess.id,
              archiveEntry: nextEntry,
              runRecord: {
                ts: now,
                source: 'archive',
                id: sess.id,
                title: sess.title,
                wpm: m.wpm,
                acc: accRounded,
              },
            }),
          true
        );
        bgmEngine.duckBriefly(900);
        soundEngine.playStampClear();
        setLastResult({
          source: 'archive',
          id: sess.id,
          title: sess.title,
          wpm: m.wpm,
          acc: accRounded,
          elapsedMs: finalState.elapsedMs,
          stars: accRounded >= 96 ? 3 : accRounded >= 92 ? 2 : accRounded >= 85 ? 1 : 0,
          nextStar: null,
          wpmGap: 0,
          accGap: 0,
          attempts: nextEntry.attempts,
          firstWpm: nextEntry.firstWpm,
          firstAcc: nextEntry.firstAcc,
          isRepeat: Boolean(prevEntry && prevEntry.attempts >= 1),
          nextLevelId: null,
          nextArchiveId: findNextPassageId(archivePacksRef.current, sess.id),
          unlockedNext: false,
        });
      }
    },
    [commitPersisted, skin]
  );

  const handleTextInput = useCallback(
    (rawText: string) => {
      if (activeViewRef.current !== 'typing' || isComposingRef.current || activeDialogueRef.current) return;
      const sess = activeSessionRef.current;
      let cur = typingRef.current;
      if (!sess || !cur || cur.finished) return;

      if (containsNonAscii(rawText)) {
        showImeNotice();
        return;
      }

      let nextKs = persistedRef.current.keyStats;
      let nextBs = persistedRef.current.bigramStats;
      let changedStats = false;

      for (const ch of rawText) {
        if (!isAsciiPrintable(ch)) {
          showImeNotice();
          continue;
        }
        const res = typeChar(cur, ch);
        cur = res.state;
        const recorded = recordKeystroke(nextKs, nextBs, res.expected, res.prevChar, res.ok);
        nextKs = recorded.keyStats;
        nextBs = recorded.bigramStats;
        changedStats = true;
        if (res.ok) soundEngine.playKeyOk();
        else soundEngine.playKeyErr();
        if (cur.finished) break;
      }

      typingRef.current = cur;
      setTyping(cur);

      if (changedStats) {
        keyStatsDirtyRef.current = true;
        commitPersisted((prev) =>
          persistedReducer(prev, { type: 'RECORD_KEYSTROKE', keyStats: nextKs, bigramStats: nextBs })
        );
      }
      if (cur.finished) {
        finishSession(cur, sess);
      }
    },
    [commitPersisted, finishSession, showImeNotice]
  );

  const handleBackspace = useCallback(() => {
    if (activeViewRef.current !== 'typing' || activeDialogueRef.current) return;
    const cur = typingRef.current;
    if (!cur || cur.finished) return;
    const next = backspaceChar(cur);
    typingRef.current = next;
    setTyping(next);
  }, []);

  const handleImeComposition = useCallback(
    (active: boolean, data?: string) => {
      isComposingRef.current = active;
      if (!active && data) {
        if (containsNonAscii(data)) showImeNotice();
        else handleTextInput(data);
      }
    },
    [handleTextInput, showImeNotice]
  );

  const clearRemovedArchiveSession = useCallback((removedIds: readonly string[]) => {
    const active = activeSessionRef.current;
    if (active?.source === 'archive' && removedIds.includes(active.id)) {
      activeSessionRef.current = null;
      typingRef.current = null;
      pendingResultRef.current = null;
      setActiveSession(null);
      setTyping(null);
      setLastResult(null);
      if (activeViewRef.current === 'typing') {
        typingSinkRef.current?.blur();
        activeViewRef.current = 'archive';
        setActiveView('archive');
      }
    }
    setLastResumeTarget((prev) =>
      prev?.archiveId && removedIds.includes(prev.archiveId) ? null : prev
    );
  }, []);

  const importCustomPack = useCallback(
    (
      title: string,
      preset: SplitPreset,
      items: Array<{ title: string; text: string }>
    ): { ok: true; pack: CustomPack } | { ok: false; reason: 'quota' | 'invalid' } => {
      let pack: CustomPack;
      try {
        pack = createCustomPack(title, preset, items);
      } catch {
        return { ok: false, reason: 'invalid' };
      }
      const saved = commitCustomPacks([...customPacksRef.current, pack]);
      if (!saved.ok) return { ok: false, reason: 'quota' };
      return { ok: true, pack };
    },
    [commitCustomPacks]
  );

  const renameCustomPack = useCallback(
    (packId: string, nextTitle: string): { ok: true } | { ok: false; reason: 'quota' | 'invalid' } => {
      const trimmed = nextTitle.trim();
      if (!trimmed || trimmed.length > MAX_TITLE_LEN) {
        return { ok: false, reason: 'invalid' };
      }
      if (!customPacksRef.current.some((p) => p.id === packId)) {
        return { ok: false, reason: 'invalid' };
      }
      const nextPacks = customPacksRef.current.map((p) =>
        p.id === packId ? { ...p, title: trimmed } : p
      );
      return commitCustomPacks(nextPacks);
    },
    [commitCustomPacks]
  );

  const deleteCustomPack = useCallback(
    (packId: string): { ok: true } | { ok: false; reason: 'quota' } => {
      const pack = customPacksRef.current.find((p) => p.id === packId);
      if (!pack) return { ok: true };
      const removedIds = pack.items.map((i) => i.id);
      const saved = commitCustomPacks(customPacksRef.current.filter((p) => p.id !== packId));
      if (!saved.ok) return saved;
      commitPersisted(
        (prev) => persistedReducer(prev, { type: 'REMOVE_ARCHIVE_PROGRESS', ids: removedIds }),
        true
      );
      clearRemovedArchiveSession(removedIds);
      return { ok: true };
    },
    [commitCustomPacks, commitPersisted, clearRemovedArchiveSession]
  );

  const deleteCustomPassage = useCallback(
    (
      packId: string,
      passageId: string
    ): { ok: true; deletedPack: boolean } | { ok: false; reason: 'quota' } => {
      const pack = customPacksRef.current.find((p) => p.id === packId);
      if (!pack || !pack.items.some((i) => i.id === passageId)) {
        return { ok: true, deletedPack: false };
      }
      if (pack.items.length <= 1) {
        const res = deleteCustomPack(packId);
        if (!res.ok) return res;
        return { ok: true, deletedPack: true };
      }
      const nextPacks = customPacksRef.current.map((p) =>
        p.id === packId ? { ...p, items: p.items.filter((i) => i.id !== passageId) } : p
      );
      const saved = commitCustomPacks(nextPacks);
      if (!saved.ok) return saved;
      commitPersisted(
        (prev) => persistedReducer(prev, { type: 'REMOVE_ARCHIVE_PROGRESS', ids: [passageId] }),
        true
      );
      clearRemovedArchiveSession([passageId]);
      return { ok: true, deletedPack: false };
    },
    [commitCustomPacks, commitPersisted, deleteCustomPack, clearRemovedArchiveSession]
  );

  const exportPacksBackup = useCallback(
    (packId?: string): { ok: true; count: number } | { ok: false; reason: 'empty' } => {
      const target = packId
        ? customPacksRef.current.filter((p) => p.id === packId)
        : customPacksRef.current;
      if (target.length === 0) {
        return { ok: false, reason: 'empty' };
      }
      const json = serializePacksBackup(target);
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `typing-journey-packs-${dateStr}.json`;
      if (
        typeof document !== 'undefined' &&
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function'
      ) {
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        try {
          document.body.appendChild(link);
          link.click();
        } finally {
          link.remove();
          if (typeof URL.revokeObjectURL === 'function') {
            window.setTimeout(() => URL.revokeObjectURL(url), 100);
          }
        }
      }
      return { ok: true, count: target.length };
    },
    []
  );

  const importPacksBackup = useCallback(
    (
      rawJson: string
    ):
      | { ok: true; count: number; firstPackId: string }
      | { ok: false; reason: 'invalid_json' | 'invalid_schema' | 'empty' | 'non_ascii' | 'quota' } => {
      const res = parseAndMergePacksBackup(rawJson, customPacksRef.current);
      if (!res.ok) return res;
      const saved = commitCustomPacks(res.nextPacks);
      if (!saved.ok) return { ok: false, reason: 'quota' };
      return { ok: true, count: res.imported.length, firstPackId: res.imported[0].id };
    },
    [commitCustomPacks]
  );

  const resetAllStats = useCallback(() => {
    commitPersisted((prev) => persistedReducer(prev, { type: 'RESET_STATS' }), true);
    setLastResult(null);
  }, [commitPersisted]);

  const metrics = useMemo(
    () => (typing ? computeTypingMetrics(typing) : { wpm: 0, acc: 100, correctCount: 0, progress: 0 }),
    [typing]
  );

  const statsSummary = useMemo(
    () =>
      computeStatsSummary(
        persisted.progress,
        persisted.streamHistory,
        persisted.keyStats,
        persisted.bigramStats,
        persisted.archiveDone
      ),
    [persisted.progress, persisted.streamHistory, persisted.keyStats, persisted.bigramStats, persisted.archiveDone]
  );

  const recommendedLevel = useMemo(
    () => getRecommendedLevel(LEVELS, persisted.progress, persisted.unlockedStageMax),
    [persisted.progress, persisted.unlockedStageMax]
  );

  // Flush pending saves on unload
  useEffect(() => {
    const onUnload = () => {
      if (keyStatsDirtyRef.current) {
        savePersistedState(platformBridge, persistedRef.current);
      }
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, []);

  const localizedSession = useMemo<ActiveSessionMeta | null>(() => {
    if (!activeSession) return null;
    const locale = persisted.prefs.locale;
    const msgs = MESSAGES[locale];
    if (activeSession.source === 'main') {
      const lvl = getLevelById(activeSession.id);
      if (!lvl) return activeSession;
      const stage = getStageById(lvl.stageId);
      const stageText = getStageText(stage, locale);
      return {
        ...activeSession,
        title: getLevelTitle(lvl, skin, locale),
        subtitle:
          skin === 'game'
            ? fmt(msgs.session.mainGameSubtitle, { stage: stageText.gameName, order: lvl.order })
            : fmt(msgs.session.mainStealthSubtitle, { stage: stageText.stealthName, order: lvl.order }),
        zh: activeSession.isStreamQuiz ? msgs.session.streamNote : lvl.zh,
      };
    }
    if (activeSession.source === 'stream') {
      return {
        ...activeSession,
        title: msgs.session.customStreamTitle,
        subtitle: activeSession.streamOpts
          ? formatStreamSubtitle(activeSession.streamOpts)
          : activeSession.subtitle,
        zh: msgs.session.customStreamNote,
      };
    }
    return {
      ...activeSession,
      subtitle:
        skin === 'game' ? msgs.session.archiveGameSubtitle : msgs.session.archiveStealthSubtitle,
    };
  }, [activeSession, skin, persisted.prefs.locale, formatStreamSubtitle]);

  const localizedResult = useMemo<SessionResult | null>(() => {
    if (!lastResult) return null;
    if (lastResult.source === 'stream') {
      return {
        ...lastResult,
        title: MESSAGES[persisted.prefs.locale].session.customStreamTitle,
      };
    }
    if (lastResult.source !== 'main') return lastResult;
    const lvl = getLevelById(lastResult.id);
    if (!lvl) return lastResult;
    return {
      ...lastResult,
      title: getLevelTitle(lvl, skin, persisted.prefs.locale),
    };
  }, [lastResult, skin, persisted.prefs.locale]);

  const value: AppContextValue = {
    persisted,
    skin,
    activeView,
    activeSession: localizedSession,
    typing,
    metrics,
    lastResult: localizedResult,
    activeDialogue,
    activeBgmTrack,
    auditionBgmTrack,
    setAuditionBgmTrack,
    imeWarning,
    statsSummary,
    recommendedLevel,
    canResumeFromDecoy: lastResumeTarget !== null,
    customPacks,
    archivePacks,
    importCustomPack,
    renameCustomPack,
    deleteCustomPack,
    deleteCustomPassage,
    exportPacksBackup,
    importPacksBackup,
    typingSinkRef,
    focusTypingSink,
    setSkin,
    setView,
    updatePrefs,
    startLevel,
    startArchivePassage,
    startCustomStream,
    restartSession,
    toggleSessionPause,
    shortcutHelpOpen,
    setShortcutHelpOpen,
    dismissResult,
    openDialogueReplay,
    closeDialogue,
    jumpStage,
    triggerBossKey,
    resetAllStats,
    handleTextInput,
    handleBackspace,
    handleImeComposition,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
