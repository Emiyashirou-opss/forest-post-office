import { describe, expect, it } from 'vitest';
import {
  BGM_TRACKS,
  BGM_TRACK_ORDER,
  canPlayBgm,
  midiToFreq,
  resolveBgmTrack,
} from '../src/audio/bgmEngine';

describe('bgmEngine', () => {
  it('converts MIDI pitches accurately to Hz', () => {
    expect(midiToFreq(69)).toBeCloseTo(440, 4);
    expect(midiToFreq(60)).toBeCloseTo(261.6256, 3);
    expect(midiToFreq(81)).toBeCloseTo(880, 4);
  });

  it('defines all 11 unique scene & station tracks with valid 8-bar sequences', () => {
    expect(BGM_TRACK_ORDER).toHaveLength(11);
    const names = new Set<string>();
    for (const id of BGM_TRACK_ORDER) {
      const spec = BGM_TRACKS[id];
      expect(spec).toBeDefined();
      expect(names.has(spec.name)).toBe(false);
      names.add(spec.name);
      expect(spec.chords).toHaveLength(8);
      expect(spec.bass).toHaveLength(8);
      expect(spec.totalSteps).toBe(64);
      expect(spec.bpm).toBeGreaterThanOrEqual(60);
      expect(spec.bpm).toBeLessThanOrEqual(130);
      expect(spec.melody.length).toBeGreaterThanOrEqual(10);
      for (const ev of spec.melody) {
        expect(ev.step).toBeGreaterThanOrEqual(0);
        expect(ev.step).toBeLessThan(spec.totalSteps);
        expect(ev.midi).toBeGreaterThan(36);
        expect(ev.midi).toBeLessThan(96);
      }
    }
  });

  it('routes every view, dialogue overlay, and all 7 stages to the intended track', () => {
    expect(resolveBgmTrack('map', null, false)).toBe('map');
    expect(resolveBgmTrack('stats', null, false)).toBe('stats');
    expect(resolveBgmTrack('archive', null, false)).toBe('desk');
    expect(resolveBgmTrack('typing', { source: 'archive' }, false)).toBe('desk');
    expect(resolveBgmTrack('typing', { source: 'main', stageId: 0 }, true)).toBe('dialogue');
    expect(resolveBgmTrack('map', null, true)).toBe('dialogue');
    for (let s = 0; s <= 6; s++) {
      expect(resolveBgmTrack('typing', { source: 'main', stageId: s }, false)).toBe(`stage${s}`);
    }
  });

  it('hard-mutes BGM whenever in stealth mode, disabled, or zero volume', () => {
    expect(canPlayBgm({ skin: 'stealth', bgmEnabled: true, bgmVolume: 0.5 })).toBe(false);
    expect(canPlayBgm({ skin: 'game', bgmEnabled: false, bgmVolume: 0.5 })).toBe(false);
    expect(canPlayBgm({ skin: 'game', bgmEnabled: true, bgmVolume: 0 })).toBe(false);
    expect(canPlayBgm({ skin: 'game', bgmEnabled: true, bgmVolume: 0.4 })).toBe(true);
  });
});
