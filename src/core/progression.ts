import type { LevelDef, LevelProgress } from './types';

function orderedLevels(levels: readonly LevelDef[]): LevelDef[] {
  return [...levels].sort((a, b) => a.stageId - b.stageId || a.order - b.order);
}

export function isLevelUnlocked(
  level: LevelDef,
  levels: readonly LevelDef[],
  progress: Record<string, LevelProgress>,
  unlockedStageMax: number
): boolean {
  if (level.stageId <= unlockedStageMax && level.order === 1) return true;
  if (level.stageId === 0 && level.order === 1) return true;

  const sorted = orderedLevels(levels);
  const idx = sorted.findIndex((l) => l.id === level.id);
  if (idx <= 0) return true;

  const prev = sorted[idx - 1];
  const prevProg = progress[prev.id];
  return Boolean(prevProg && prevProg.stars >= 1);
}

export function isStageUnlocked(
  stageId: number,
  levels: readonly LevelDef[],
  progress: Record<string, LevelProgress>,
  unlockedStageMax: number
): boolean {
  if (stageId <= unlockedStageMax) return true;
  const firstOfStage = orderedLevels(levels).find((l) => l.stageId === stageId);
  if (!firstOfStage) return false;
  return isLevelUnlocked(firstOfStage, levels, progress, unlockedStageMax);
}

export function jumpToStage(currentUnlockedStageMax: number, targetStageId: number): number {
  const clamped = Math.max(0, Math.min(6, Math.round(targetStageId)));
  return Math.max(currentUnlockedStageMax, clamped);
}

export function getStageSummary(
  stageId: number,
  levels: readonly LevelDef[],
  progress: Record<string, LevelProgress>
): { total: number; cleared: number; starsEarned: number; maxStars: number } {
  const stageLevels = levels.filter((l) => l.stageId === stageId);
  let cleared = 0;
  let starsEarned = 0;
  for (const lvl of stageLevels) {
    const p = progress[lvl.id];
    if (p && p.stars >= 1) {
      cleared++;
      starsEarned += p.stars;
    }
  }
  return {
    total: stageLevels.length,
    cleared,
    starsEarned,
    maxStars: stageLevels.length * 3,
  };
}

export function getRecommendedLevel(
  levels: readonly LevelDef[],
  progress: Record<string, LevelProgress>,
  unlockedStageMax: number
): LevelDef {
  const sorted = orderedLevels(levels);
  const nextUnclear = sorted.find(
    (l) => isLevelUnlocked(l, sorted, progress, unlockedStageMax) && !(progress[l.id] && progress[l.id].stars >= 1)
  );
  return nextUnclear ?? sorted[0];
}

export function getNextLevel(currentLevelId: string, levels: readonly LevelDef[]): LevelDef | null {
  const sorted = orderedLevels(levels);
  const idx = sorted.findIndex((l) => l.id === currentLevelId);
  if (idx === -1 || idx + 1 >= sorted.length) return null;
  return sorted[idx + 1];
}
