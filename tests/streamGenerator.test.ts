import { describe, expect, it } from 'vitest';
import { generateStreamText } from '../src/core/streamGenerator';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('streamGenerator', () => {
  it('generates Stage 0 home-row only lowercase text with no punctuation', () => {
    const text = generateStreamText(
      {
        length: 16,
        useCase: false,
        useDigits: false,
        usePunct: false,
        weakFocus: false,
        homeRowOnly: true,
        punctLevel: 'none',
      },
      {},
      {},
      makeSeededRng(42)
    );
    expect(text).toMatch(/^[asdfjkl ]+$/);
    const words = text.split(' ').filter(Boolean);
    expect(words.length).toBe(16);
  });

  it('supports all 8 orthogonal combinations of useCase x useDigits x usePunct', () => {
    for (const useCase of [false, true]) {
      for (const useDigits of [false, true]) {
        for (const usePunct of [false, true]) {
          const text = generateStreamText(
            {
              length: 80,
              useCase,
              useDigits,
              usePunct,
              weakFocus: false,
              punctLevel: useDigits && usePunct ? 'data' : usePunct ? 'dialogue' : 'none',
            },
            {},
            {},
            makeSeededRng(100 + (useCase ? 4 : 0) + (useDigits ? 2 : 0) + (usePunct ? 1 : 0))
          );
          expect(text.length).toBeGreaterThan(0);
          expect(/^[\x20-\x7E]+$/.test(text)).toBe(true);
          if (!useCase) expect(/[A-Z]/.test(text)).toBe(false);
          else expect(/[A-Z]/.test(text)).toBe(true);
          if (!useDigits) expect(/[0-9]/.test(text)).toBe(false);
          else expect(/[0-9]/.test(text)).toBe(true);
          if (!usePunct) expect(/[^A-Za-z0-9 ]/.test(text)).toBe(false);
          else expect(/[^A-Za-z0-9 ]/.test(text)).toBe(true);
        }
      }
    }
  });

  it('biases word selection toward recorded weak keys when weakFocus is enabled', () => {
    const keyStats = { z: { hit: 2, err: 10 }, q: { hit: 1, err: 9 } };
    let weakHits = 0;
    let baselineHits = 0;
    for (let i = 0; i < 6; i++) {
      const wText = generateStreamText(
        { length: 80, useCase: false, useDigits: false, usePunct: false, weakFocus: true },
        keyStats,
        {},
        makeSeededRng(1000 + i)
      );
      const bText = generateStreamText(
        { length: 80, useCase: false, useDigits: false, usePunct: false, weakFocus: false },
        keyStats,
        {},
        makeSeededRng(1000 + i)
      );
      weakHits += (wText.match(/[zq]/g) || []).length;
      baselineHits += (bText.match(/[zq]/g) || []).length;
    }
    expect(weakHits).toBeGreaterThan(baselineHits);
  });

  it('generates Stage 5 dialogue punctuation and Stage 6 data tokens', () => {
    const dialogue = generateStreamText(
      { length: 70, useCase: true, useDigits: false, usePunct: true, weakFocus: true, punctLevel: 'dialogue' },
      {},
      {},
      makeSeededRng(777)
    );
    expect(/["'?!)(\-:;]/.test(dialogue)).toBe(true);

    const data = generateStreamText(
      { length: 70, useCase: true, useDigits: true, usePunct: true, weakFocus: true, punctLevel: 'data' },
      {},
      {},
      makeSeededRng(888)
    );
    expect(/[0-9]/.test(data)).toBe(true);
    expect(/[%$#:./]/.test(data)).toBe(true);
  });
});
