import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { CHARACTERS, STORY_SCRIPTS, getLevelDialogue } from '../src/data/storyScripts';

const STAGE_EXPECTED_NPC: Record<number, string> = {
  0: 'owl',
  1: 'squirrel',
  2: 'sheep',
  3: 'otter',
  4: 'seagull',
  5: 'fox',
  6: 'badger',
};

describe('storyScripts integrity', () => {
  it('covers all 35 main-line levels with unique levelId entries', () => {
    expect(STORY_SCRIPTS).toHaveLength(35);
    const seen = new Set<string>();
    for (const lvl of LEVELS) {
      expect(seen.has(lvl.id)).toBe(false);
      seen.add(lvl.id);
      const script = getLevelDialogue(lvl.id);
      expect(script).toBeDefined();
      expect(script!.npc).toBe(STAGE_EXPECTED_NPC[lvl.stageId]);
      expect(script!.intro.length).toBeGreaterThanOrEqual(2);
      expect(script!.outro.length).toBeGreaterThanOrEqual(2);
      expect(script!.failLine.text.trim().length).toBeGreaterThan(0);

      for (const line of [...script!.intro, ...script!.outro, script!.failLine]) {
        expect(CHARACTERS[line.speaker]).toBeDefined();
        expect(line.text.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('gives Stage opening (order 1) and quiz finale (order 5) fuller scenes', () => {
    for (const lvl of LEVELS) {
      const script = getLevelDialogue(lvl.id)!;
      if (lvl.order === 1) {
        expect(script.intro.length).toBeGreaterThanOrEqual(4);
      }
      if (lvl.order === 5) {
        expect(script.outro.length).toBeGreaterThanOrEqual(4);
      }
    }
  });
});
