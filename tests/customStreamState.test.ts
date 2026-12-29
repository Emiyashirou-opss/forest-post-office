import { describe, expect, it } from 'vitest';
import { createDefaultPersistedState, persistedReducer } from '../src/app/state';

describe('RECORD_CUSTOM_STREAM', () => {
  it('appends streamHistory and recentRuns without mutating main-line progress', () => {
    const base = createDefaultPersistedState();
    base.progress['s0-l1'] = {
      stars: 2,
      attempts: 1,
      firstWpm: 20,
      firstAcc: 95,
      lastWpm: 20,
      lastAcc: 95,
      bestWpm: 20,
      firstAt: 1,
      lastAt: 1,
    };

    const next = persistedReducer(base, {
      type: 'RECORD_CUSTOM_STREAM',
      streamRecord: {
        ts: 1234,
        wpm: 42,
        acc: 96.5,
        length: 40,
        useCase: true,
        useDigits: true,
        usePunct: true,
        punctLevel: 'data',
        homeRowOnly: false,
      },
      runRecord: {
        ts: 1234,
        source: 'stream',
        id: 'custom-stream',
        title: 'Custom Stream',
        wpm: 42,
        acc: 96.5,
      },
    });

    expect(next.progress).toEqual(base.progress);
    expect(next.streamHistory).toHaveLength(1);
    expect(next.streamHistory[0].punctLevel).toBe('data');
    expect(next.recentRuns).toHaveLength(1);
    expect(next.recentRuns[0].source).toBe('stream');
  });
});
