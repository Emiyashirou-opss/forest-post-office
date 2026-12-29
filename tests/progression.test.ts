import { describe, expect, it } from 'vitest';
import {
  getRecommendedLevel,
  getStageSummary,
  isLevelUnlocked,
  jumpToStage,
} from '../src/core/progression';
import type { LevelDef, LevelProgress } from '../src/core/types';

const mockLevels: LevelDef[] = [
  { id: 's0-l1', stageId: 0, order: 1, kind: 'fixed', gameTitle: 'A', stealthTitle: 'A', text: 'a' },
  { id: 's0-l2', stageId: 0, order: 2, kind: 'fixed', gameTitle: 'B', stealthTitle: 'B', text: 'b' },
  { id: 's1-l1', stageId: 1, order: 1, kind: 'fixed', gameTitle: 'C', stealthTitle: 'C', text: 'c' },
];

const cleared: LevelProgress = {
  stars: 1,
  attempts: 1,
  firstWpm: 10,
  firstAcc: 90,
  lastWpm: 10,
  lastAcc: 90,
  bestWpm: 10,
  firstAt: 1,
  lastAt: 1,
};

describe('progression', () => {
  it('unlocks only s0-l1 initially and unlocks next level once 1 star is earned', () => {
    expect(isLevelUnlocked(mockLevels[0], mockLevels, {}, 0)).toBe(true);
    expect(isLevelUnlocked(mockLevels[1], mockLevels, {}, 0)).toBe(false);
    expect(isLevelUnlocked(mockLevels[1], mockLevels, { 's0-l1': { ...cleared, stars: 0 } }, 0)).toBe(false);
    expect(isLevelUnlocked(mockLevels[1], mockLevels, { 's0-l1': cleared }, 0)).toBe(true);
  });

  it('allows free jumping to a later stage without forging stars', () => {
    const progress: Record<string, LevelProgress> = {};
    const unlockedMax = jumpToStage(0, 1);
    expect(unlockedMax).toBe(1);
    expect(isLevelUnlocked(mockLevels[2], mockLevels, progress, unlockedMax)).toBe(true);
    expect(getStageSummary(0, mockLevels, progress).starsEarned).toBe(0);
    expect(getStageSummary(0, mockLevels, progress).cleared).toBe(0);
  });

  it('recommends the first unlocked un-cleared level', () => {
    expect(getRecommendedLevel(mockLevels, {}, 0).id).toBe('s0-l1');
    expect(getRecommendedLevel(mockLevels, { 's0-l1': cleared }, 0).id).toBe('s0-l2');
    expect(getRecommendedLevel(mockLevels, {}, 1).id).toBe('s0-l1');
  });
});
