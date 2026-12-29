import { describe, expect, it } from 'vitest';
import type { LevelProgress } from '../src/core/types';
import { getKeepsakeStatuses, getKeepsakeText, KEEPSAKES } from '../src/data/keepsakes';
import { STORY_SCRIPTS, getLocalizedLevelDialogue } from '../src/data/storyScripts';
import { STORY_SCRIPTS_EN } from '../src/data/storyScriptsEn';

function makeProg(stars: 0 | 1 | 2 | 3): LevelProgress {
  return {
    stars,
    attempts: 1,
    firstWpm: 30,
    firstAcc: 95,
    lastWpm: 30,
    lastAcc: 95,
    bestWpm: 30,
    firstAt: 1,
    lastAt: 1,
  };
}

describe('English story scripts', () => {
  it('mirrors all 35 levels line-for-line with zero stray Chinese characters', () => {
    expect(Object.keys(STORY_SCRIPTS_EN).sort()).toEqual(
      STORY_SCRIPTS.map((s) => s.levelId).sort()
    );

    for (const base of STORY_SCRIPTS) {
      const en = STORY_SCRIPTS_EN[base.levelId];
      expect(en).toBeDefined();
      expect(en.intro).toHaveLength(base.intro.length);
      expect(en.outro).toHaveLength(base.outro.length);
      expect(en.failLine.trim().length).toBeGreaterThan(5);
      expect(/[\u4e00-\u9fff]/.test(en.failLine)).toBe(false);

      for (const line of [...en.intro, ...en.outro]) {
        expect(line.trim().length).toBeGreaterThan(3);
        expect(/[\u4e00-\u9fff]/.test(line)).toBe(false);
      }

      const merged = getLocalizedLevelDialogue(base.levelId, 'en');
      expect(merged).toBeDefined();
      expect(getLocalizedLevelDialogue(base.levelId, 'en')).toBe(merged);
      expect(merged!.npc).toBe(base.npc);
      expect(merged!.intro.map((l) => l.speaker)).toEqual(base.intro.map((l) => l.speaker));
      expect(merged!.intro.map((l) => l.emotion)).toEqual(base.intro.map((l) => l.emotion));
      expect(merged!.outro.map((l) => l.speaker)).toEqual(base.outro.map((l) => l.speaker));
      expect(merged!.intro.map((l) => l.text)).toEqual(en.intro);
      expect(merged!.outro.map((l) => l.text)).toEqual(en.outro);
      expect(merged!.failLine.text).toBe(en.failLine);
    }
  });
});

describe('postbag keepsakes', () => {
  it('defines 7 unique station keepsakes with complete bilingual metadata', () => {
    expect(KEEPSAKES).toHaveLength(7);
    const ids = new Set<string>();
    for (let i = 0; i < 7; i++) {
      const k = KEEPSAKES[i];
      expect(k.stageId).toBe(i);
      expect(k.unlockLevelId).toBe(`s${i}-l5`);
      expect(ids.has(k.id)).toBe(false);
      ids.add(k.id);
      expect(getKeepsakeText(k, 'zh').name.length).toBeGreaterThan(0);
      expect(/[\u4e00-\u9fff]/.test(getKeepsakeText(k, 'en').name)).toBe(false);
      expect(/[\u4e00-\u9fff]/.test(getKeepsakeText(k, 'en').quote)).toBe(false);
      expect(/[\u4e00-\u9fff]/.test(getKeepsakeText(k, 'en').unlockHint)).toBe(false);
    }
  });

  it('unlocks each keepsake when its stage 5th letter has >=1 star and marks 15/15 full gold', () => {
    const progress: Record<string, LevelProgress> = {
      's0-l1': makeProg(3),
      's0-l2': makeProg(3),
      's0-l3': makeProg(3),
      's0-l4': makeProg(3),
      's0-l5': makeProg(3),
      's1-l5': makeProg(1),
      's2-l1': makeProg(2),
    };
    const statuses = getKeepsakeStatuses(progress);
    expect(statuses[0].unlocked).toBe(true);
    expect(statuses[0].isFullGold).toBe(true);
    expect(statuses[0].stageStars).toBe(15);

    expect(statuses[1].unlocked).toBe(true);
    expect(statuses[1].isFullGold).toBe(false);
    expect(statuses[1].stageCleared).toBe(1);

    expect(statuses[2].unlocked).toBe(false);
    expect(statuses[2].stageCleared).toBe(1);
    expect(statuses[2].stageStars).toBe(2);
  });
});
