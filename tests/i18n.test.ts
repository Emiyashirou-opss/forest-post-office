import { describe, expect, it } from 'vitest';
import { BGM_TRACK_ORDER, BGM_TRACKS } from '../src/audio/bgmEngine';
import { loadPersistedState, STORAGE_KEY } from '../src/app/state';
import { FINGER_LABELS_ZH } from '../src/core/keyboardMap';
import type { ArchivePassage, CharacterId, FingerId } from '../src/core/types';
import { LEVELS } from '../src/data/levels';
import { STAGES } from '../src/data/stages';
import { CHARACTERS } from '../src/data/storyScripts';
import {
  MESSAGES,
  fmt,
  getArchiveCatLabel,
  getBgmTrackText,
  getCharacterText,
  getDecoyAllocationRows,
  getDecoyRisks,
  getFingerLabel,
  getLevelTitle,
  getStageText,
} from '../src/i18n';
import type { PlatformBridge } from '../src/platform/bridge';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return [prefix];
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const next = prefix ? `${prefix}.${k}` : k;
    out.push(...collectKeys(v, next));
  }
  return out.sort();
}

function mockBridge(initial: Record<string, string>): PlatformBridge {
  const store = new Map(Object.entries(initial));
  return {
    isDesktop: false,
    loadRawState: (k) => store.get(k) ?? null,
    saveRawState: (k, v) => {
      store.set(k, v);
      return true;
    },
    setWindowMeta: () => {},
    subscribeBossKey: () => () => {},
    subscribeWindowBlur: () => () => {},
  };
}

describe('i18n bilingual layer', () => {
  it('keeps zh and en message schemas strictly in sync', () => {
    expect(collectKeys(MESSAGES.en)).toEqual(collectKeys(MESSAGES.zh));
    expect(MESSAGES.en.stealth.ribbonTabs).toHaveLength(MESSAGES.zh.stealth.ribbonTabs.length);
  });

  it('interpolates template placeholders cleanly', () => {
    expect(fmt('Auto · {scene} ({vol}%)', { scene: 'Map', vol: 40 })).toBe('Auto · Map (40%)');
    expect(fmt('Missing {unknown}', {})).toBe('Missing {unknown}');
  });

  it('provides English localizations for all stages, levels, characters, tracks, cats, fingers, and decoy rows', () => {
    for (const stage of STAGES) {
      const en = getStageText(stage, 'en');
      expect(en.gameName).not.toBe(stage.gameName);
      expect(en.stealthName).not.toBe(stage.stealthName);
      expect(en.focusSummary.length).toBeGreaterThan(5);
    }

    for (const lvl of LEVELS) {
      expect(getLevelTitle(lvl, 'game', 'en')).not.toBe(lvl.gameTitle);
      const stEn = getLevelTitle(lvl, 'stealth', 'en');
      expect(stEn.length).toBeGreaterThan(3);
      expect(/[\u4e00-\u9fff]/.test(stEn)).toBe(false);
    }

    for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
      const raw = CHARACTERS[id];
      const en = getCharacterText(id, raw.name, raw.role, 'en');
      expect(en.name).not.toBe(raw.name);
      expect(/[\u4e00-\u9fff]/.test(en.role)).toBe(false);
    }

    for (const id of BGM_TRACK_ORDER) {
      const raw = BGM_TRACKS[id];
      const en = getBgmTrackText(id, raw.name, raw.sceneLabel, 'en');
      expect(en.name).not.toBe(raw.name);
      expect(/[\u4e00-\u9fff]/.test(en.sceneLabel)).toBe(false);
    }

    const cats: ArchivePassage['cat'][] = ['finance', 'general', 'tech', 'data', 'long', 'weak', 'custom'];
    for (const cat of cats) {
      expect(/[\u4e00-\u9fff]/.test(getArchiveCatLabel(cat, 'en'))).toBe(false);
    }

    for (const finger of Object.keys(FINGER_LABELS_ZH) as FingerId[]) {
      expect(/[\u4e00-\u9fff]/.test(getFingerLabel(finger, 'en'))).toBe(false);
    }

    expect(getDecoyAllocationRows('en')).toHaveLength(getDecoyAllocationRows('zh').length);
    expect(getDecoyRisks('en')).toHaveLength(getDecoyRisks('zh').length);
  });

  it('defaults missing locale to zh and restores persisted en locale', () => {
    const legacy = loadPersistedState(
      mockBridge({ [STORAGE_KEY]: JSON.stringify({ version: 1, prefs: { stealthTheme: 'word' } }) })
    );
    expect(legacy.prefs.locale).toBe('zh');

    const english = loadPersistedState(
      mockBridge({ [STORAGE_KEY]: JSON.stringify({ version: 1, prefs: { locale: 'en' } }) })
    );
    expect(english.prefs.locale).toBe('en');
  });
});
