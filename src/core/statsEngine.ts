import { isShiftedChar } from './keyboardMap';
import type {
  ArchiveProgressRecord,
  KeyStatsMap,
  LevelProgress,
  RankedErrorItem,
  StageConfig,
  StarBreakdown,
  StarRating,
  StatsSummary,
  StreamRunRecord,
} from './types';

export function evaluateStars(
  wpm: number,
  acc: number,
  stage: Pick<StageConfig, 'passAcc' | 'star2Wpm' | 'star2Acc' | 'star3Wpm' | 'star3Acc'>
): StarBreakdown {
  if (acc < stage.passAcc) {
    return {
      stars: 0,
      nextStar: 1,
      wpmGap: 0,
      accGap: Number((stage.passAcc - acc).toFixed(1)),
    };
  }
  if (wpm >= stage.star3Wpm && acc >= stage.star3Acc) {
    return { stars: 3, nextStar: null, wpmGap: 0, accGap: 0 };
  }
  if (wpm >= stage.star2Wpm && acc >= stage.star2Acc) {
    return {
      stars: 2,
      nextStar: 3,
      wpmGap: Math.max(0, Math.ceil(stage.star3Wpm - wpm)),
      accGap: Number(Math.max(0, stage.star3Acc - acc).toFixed(1)),
    };
  }
  return {
    stars: 1,
    nextStar: 2,
    wpmGap: Math.max(0, Math.ceil(stage.star2Wpm - wpm)),
    accGap: Number(Math.max(0, stage.star2Acc - acc).toFixed(1)),
  };
}

export function recordKeystroke(
  keyStats: KeyStatsMap,
  bigramStats: KeyStatsMap,
  expectedChar: string,
  prevChar: string | null,
  ok: boolean
): { keyStats: KeyStatsMap; bigramStats: KeyStatsMap } {
  if (!expectedChar) return { keyStats, bigramStats };

  const nextKeyStats: KeyStatsMap = { ...keyStats };
  const prevEntry = nextKeyStats[expectedChar] ?? { hit: 0, err: 0 };
  nextKeyStats[expectedChar] = {
    hit: prevEntry.hit + (ok ? 1 : 0),
    err: prevEntry.err + (ok ? 0 : 1),
  };

  if (isShiftedChar(expectedChar)) {
    const prevShift = nextKeyStats.__SHIFT__ ?? { hit: 0, err: 0 };
    nextKeyStats.__SHIFT__ = {
      hit: prevShift.hit + (ok ? 1 : 0),
      err: prevShift.err + (ok ? 0 : 1),
    };
  }

  let nextBigramStats = bigramStats;
  if (prevChar && /^[A-Za-z]$/.test(prevChar) && /^[A-Za-z]$/.test(expectedChar)) {
    const bi = (prevChar + expectedChar).toLowerCase();
    nextBigramStats = { ...bigramStats };
    const prevBi = nextBigramStats[bi] ?? { hit: 0, err: 0 };
    nextBigramStats[bi] = {
      hit: prevBi.hit + (ok ? 1 : 0),
      err: prevBi.err + (ok ? 0 : 1),
    };
  }

  return { keyStats: nextKeyStats, bigramStats: nextBigramStats };
}

export function updateLevelProgress(
  prev: LevelProgress | undefined,
  wpm: number,
  acc: number,
  stars: StarRating,
  now: number
): LevelProgress {
  if (!prev || prev.attempts <= 0) {
    return {
      stars,
      attempts: 1,
      firstWpm: wpm,
      firstAcc: acc,
      lastWpm: wpm,
      lastAcc: acc,
      bestWpm: wpm,
      firstAt: now,
      lastAt: now,
    };
  }
  return {
    stars: Math.max(prev.stars, stars) as StarRating,
    attempts: prev.attempts + 1,
    firstWpm: prev.firstWpm,
    firstAcc: prev.firstAcc,
    lastWpm: wpm,
    lastAcc: acc,
    bestWpm: Math.max(prev.bestWpm, wpm),
    firstAt: prev.firstAt,
    lastAt: now,
  };
}

export function updateArchiveProgress(
  prev: ArchiveProgressRecord | undefined,
  wpm: number,
  acc: number,
  now: number
): ArchiveProgressRecord {
  if (!prev || prev.attempts <= 0) {
    return {
      attempts: 1,
      firstWpm: wpm,
      firstAcc: acc,
      lastWpm: wpm,
      lastAcc: acc,
      bestWpm: wpm,
      firstAt: now,
      lastAt: now,
    };
  }
  return {
    attempts: prev.attempts + 1,
    firstWpm: prev.firstWpm,
    firstAcc: prev.firstAcc,
    lastWpm: wpm,
    lastAcc: acc,
    bestWpm: Math.max(prev.bestWpm, wpm),
    firstAt: prev.firstAt,
    lastAt: now,
  };
}

function avg(arr: number[]): number | null {
  if (arr.length === 0) return null;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export function computeStatsSummary(
  progress: Record<string, LevelProgress>,
  streamHistory: readonly StreamRunRecord[],
  keyStats: KeyStatsMap,
  bigramStats: KeyStatsMap,
  archiveDone: Record<string, ArchiveProgressRecord> = {}
): StatsSummary {
  const firstWpms: number[] = [];
  const firstAccs: number[] = [];
  const repeatBestWpms: number[] = [];
  const pairedBestDiffs: number[] = [];
  const pairedLastDiffs: number[] = [];

  const collect = (st: { attempts: number; firstWpm: number; firstAcc: number; bestWpm: number; lastWpm: number }) => {
    if (!st || st.attempts <= 0) return;
    firstWpms.push(st.firstWpm);
    firstAccs.push(st.firstAcc);
    if (st.attempts >= 2) {
      repeatBestWpms.push(st.bestWpm);
      pairedBestDiffs.push(st.bestWpm - st.firstWpm);
      pairedLastDiffs.push(st.lastWpm - st.firstWpm);
    }
  };

  for (const st of Object.values(progress)) collect(st);
  for (const st of Object.values(archiveDone)) collect(st);

  const recentStreams = streamHistory.slice(-10);

  const topKeys: RankedErrorItem[] = [];
  for (const [k, st] of Object.entries(keyStats)) {
    if (k === '__SHIFT__') continue;
    const total = (st.hit || 0) + (st.err || 0);
    if (total >= 3 && st.err > 0) {
      topKeys.push({ token: k, err: st.err, total, rate: st.err / total });
    }
  }
  topKeys.sort((a, b) => b.rate - a.rate || b.err - a.err);

  const topBigrams: RankedErrorItem[] = [];
  for (const [bi, st] of Object.entries(bigramStats)) {
    const total = (st.hit || 0) + (st.err || 0);
    if (total >= 3 && st.err > 0) {
      topBigrams.push({ token: bi, err: st.err, total, rate: st.err / total });
    }
  }
  topBigrams.sort((a, b) => b.rate - a.rate || b.err - a.err);

  const shiftObj = keyStats.__SHIFT__;
  const shiftTotal = shiftObj ? (shiftObj.hit || 0) + (shiftObj.err || 0) : 0;
  const shiftErrRate = shiftTotal >= 3 ? shiftObj.err / shiftTotal : null;

  return {
    firstCount: firstWpms.length,
    firstAvgWpm: avg(firstWpms),
    firstAvgAcc: avg(firstAccs),
    repeatCount: repeatBestWpms.length,
    repeatAvgBestWpm: avg(repeatBestWpms),
    pairedBestGap: avg(pairedBestDiffs),
    pairedLastGap: avg(pairedLastDiffs),
    streamCount: streamHistory.length,
    streamAvgWpm: avg(recentStreams.map((x) => x.wpm)),
    streamAvgAcc: avg(recentStreams.map((x) => x.acc)),
    topKeys: topKeys.slice(0, 10),
    topBigrams: topBigrams.slice(0, 8),
    shiftErrRate,
    shiftTotal,
  };
}
