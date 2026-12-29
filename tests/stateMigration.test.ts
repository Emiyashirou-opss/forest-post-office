import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  createDefaultPersistedState,
  loadPersistedState,
  resolveInitialLanding,
  savePersistedState,
} from '../src/app/state';
import { FINANCE_ARCHIVE } from '../src/data/financeArchive';
import type { PlatformBridge } from '../src/platform/bridge';

function createMockBridge(initial: Record<string, string> = {}, failFirstWrite = false): PlatformBridge & {
  store: Map<string, string>;
  writes: string[];
} {
  const store = new Map(Object.entries(initial));
  const writes: string[] = [];
  let remainingFails = failFirstWrite ? 1 : 0;
  return {
    isDesktop: false,
    store,
    writes,
    loadRawState(key) {
      return store.get(key) ?? null;
    },
    saveRawState(key, value) {
      writes.push(key);
      if (remainingFails > 0) {
        remainingFails--;
        return false;
      }
      store.set(key, value);
      return true;
    },
    setWindowMeta() {},
    subscribeBossKey() {
      return () => {};
    },
    subscribeWindowBlur() {
      return () => {};
    },
  };
}

describe('state persistence and legacy migration', () => {
  it('migrates doc_review_state_v2 read-only without writing back to legacy key', () => {
    const firstFinTitle = FINANCE_ARCHIVE[0].title;
    const legacyV2 = JSON.stringify({
      skin: 'wps',
      blurGuard: false,
      showTrans: false,
      keyStats: { en: { a: { hit: 10, err: 2 }, __SHIFT__: { hit: 5, err: 1 } } },
      bigramStats: { en: { th: { hit: 8, err: 1 } } },
      streamHistory: [{ lang: 'en', ts: 100, wpm: 44, acc: 95, length: 55, useCase: true, useDigits: false, usePunct: true }],
      recentRuns: [{ lang: 'en', ts: 100, mode: 'article', title: firstFinTitle, speed: 50, acc: 97 }],
      donePassages: { en: [firstFinTitle] },
      passageStats: {
        [`en::${firstFinTitle}`]: {
          attempts: 2,
          firstWpm: 45,
          firstAcc: 95,
          lastWpm: 52,
          lastAcc: 97,
          bestWpm: 52,
          firstAt: 10,
          lastAt: 20,
        },
      },
    });
    const bridge = createMockBridge({ doc_review_state_v2: legacyV2 });
    const loaded = loadPersistedState(bridge);

    expect(loaded.prefs.stealthTheme).toBe('wps');
    expect(loaded.prefs.blurGuard).toBe(false);
    expect(loaded.keyStats.a).toEqual({ hit: 10, err: 2 });
    expect(loaded.bigramStats.th).toEqual({ hit: 8, err: 1 });
    expect(loaded.streamHistory).toHaveLength(1);
    expect(loaded.recentRuns).toHaveLength(1);
    expect(loaded.archiveDone[FINANCE_ARCHIVE[0].id]?.bestWpm).toBe(52);
    // Legacy key untouched and never written
    expect(bridge.writes).toHaveLength(0);
    expect(bridge.store.get('doc_review_state_v2')).toBe(legacyV2);
  });

  it('trims streamHistory and recentRuns on quota failure while preserving progress', () => {
    const state = createDefaultPersistedState();
    state.progress['s0-l1'] = {
      stars: 3,
      attempts: 1,
      firstWpm: 20,
      firstAcc: 98,
      lastWpm: 20,
      lastAcc: 98,
      bestWpm: 20,
      firstAt: 1,
      lastAt: 1,
    };
    state.streamHistory = Array.from({ length: 45 }, (_, i) => ({
      ts: i,
      wpm: 30,
      acc: 95,
      length: 30,
      useCase: false,
      useDigits: false,
      usePunct: false,
    }));
    state.recentRuns = Array.from({ length: 38 }, (_, i) => ({
      ts: i,
      source: 'main' as const,
      id: `s0-l1`,
      title: 'T',
      wpm: 30,
      acc: 95,
    }));

    const bridge = createMockBridge({}, true);
    const saved = savePersistedState(bridge, state);
    expect(saved).toBe(true);
    expect(bridge.writes).toEqual([STORAGE_KEY, STORAGE_KEY]);

    const reparsed = JSON.parse(bridge.store.get(STORAGE_KEY)!);
    expect(reparsed.streamHistory).toHaveLength(20);
    expect(reparsed.recentRuns).toHaveLength(24);
    expect(reparsed.progress['s0-l1'].stars).toBe(3);
  });

  it('resolves initial landing safely for desktop vs web demo visitors', () => {
    const fresh = createDefaultPersistedState();

    // Desktop always defaults to stealth + blurGuard on unless rememberSkin=true.
    expect(resolveInitialLanding(fresh, { isDesktop: true, hasSavedState: false })).toEqual({
      skin: 'stealth',
      activeView: 'decoy',
      locale: 'zh',
      blurGuard: true,
    });

    // Fresh web demo lands on Forest Post Office with blurGuard off and auto-locale.
    expect(
      resolveInitialLanding(fresh, {
        isDesktop: false,
        hasSavedState: false,
        browserLanguage: 'en-US',
      })
    ).toEqual({
      skin: 'game',
      activeView: 'title',
      locale: 'en',
      blurGuard: false,
    });

    expect(
      resolveInitialLanding(fresh, {
        isDesktop: false,
        hasSavedState: false,
        browserLanguage: 'zh-CN',
      })
    ).toEqual({
      skin: 'game',
      activeView: 'title',
      locale: 'zh',
      blurGuard: false,
    });

    // Query params override skin and language explicitly.
    expect(
      resolveInitialLanding(fresh, {
        isDesktop: false,
        hasSavedState: true,
        search: '?mode=office&lang=en',
      })
    ).toEqual({
      skin: 'stealth',
      activeView: 'decoy',
      locale: 'en',
      blurGuard: true,
    });

    // Returning web user who opted into remembering stealth keeps stealth.
    const optedStealth = createDefaultPersistedState();
    optedStealth.prefs.rememberSkin = true;
    optedStealth.prefs.lastSkin = 'stealth';
    expect(resolveInitialLanding(optedStealth, { isDesktop: false, hasSavedState: true })).toEqual({
      skin: 'stealth',
      activeView: 'decoy',
      locale: 'zh',
      blurGuard: true,
    });
  });
});
