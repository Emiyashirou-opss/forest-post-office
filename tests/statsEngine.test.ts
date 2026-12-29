import { describe, expect, it } from 'vitest';
import {
  computeStatsSummary,
  evaluateStars,
  recordKeystroke,
  updateLevelProgress,
} from '../src/core/statsEngine';

describe('statsEngine', () => {
  const stageCfg = { passAcc: 85, star2Wpm: 25, star2Acc: 92, star3Wpm: 35, star3Acc: 96 };

  it('evaluates 0/1/2/3 star boundaries accurately (lenient pass, strict high stars)', () => {
    expect(evaluateStars(50, 84.9, stageCfg).stars).toBe(0);
    expect(evaluateStars(3, 85, stageCfg).stars).toBe(1);
    expect(evaluateStars(30, 91.9, stageCfg).stars).toBe(1);
    expect(evaluateStars(24, 98, stageCfg).stars).toBe(1);
    expect(evaluateStars(25, 92, stageCfg).stars).toBe(2);
    expect(evaluateStars(36, 95.9, stageCfg).stars).toBe(2);
    expect(evaluateStars(35, 96, stageCfg).stars).toBe(3);

    const oneStar = evaluateStars(18, 90, stageCfg);
    expect(oneStar.nextStar).toBe(2);
    expect(oneStar.wpmGap).toBe(7);
    expect(oneStar.accGap).toBeCloseTo(2, 1);

    const threeStar = evaluateStars(40, 98, stageCfg);
    expect(threeStar.nextStar).toBeNull();
  });

  it('computes paired familiarity gap excluding single-attempt levels', () => {
    let p = {};
    const l1First = updateLevelProgress(undefined, 30, 93, 2, 100);
    const l1Second = updateLevelProgress(l1First, 40, 96, 3, 200);
    const l2Only = updateLevelProgress(undefined, 50, 98, 3, 300);
    p = { 's2-l1': l1Second, 's2-l2': l2Only };

    const summary = computeStatsSummary(p, [], {}, {});
    expect(summary.firstCount).toBe(2);
    expect(summary.firstAvgWpm).toBe(40);
    expect(summary.repeatCount).toBe(1);
    expect(summary.pairedBestGap).toBe(10); // 40 - 30, excludes s2-l2
    expect(summary.pairedLastGap).toBe(10);
  });

  it('records key errors, bigrams, and Shift miss rate for uppercase and shifted symbols', () => {
    let ks = {};
    let bs = {};
    ({ keyStats: ks, bigramStats: bs } = recordKeystroke(ks, bs, 'A', null, false));
    ({ keyStats: ks, bigramStats: bs } = recordKeystroke(ks, bs, '"', ' ', false));
    ({ keyStats: ks, bigramStats: bs } = recordKeystroke(ks, bs, 'B', 'A', true));
    ({ keyStats: ks, bigramStats: bs } = recordKeystroke(ks, bs, 'c', 'B', false));
    ({ keyStats: ks, bigramStats: bs } = recordKeystroke(ks, bs, 'c', 'B', false));
    ({ keyStats: ks, bigramStats: bs } = recordKeystroke(ks, bs, 'c', 'B', true));

    const summary = computeStatsSummary({}, [], ks, bs);
    expect(summary.shiftTotal).toBe(3); // A, ", B
    expect(summary.shiftErrRate).toBeCloseTo(2 / 3, 3);
    expect(summary.topKeys[0].token).toBe('c');
    expect(summary.topBigrams[0].token).toBe('bc');
  });
});
