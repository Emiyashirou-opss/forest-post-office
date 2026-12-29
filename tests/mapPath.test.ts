import { describe, expect, it } from 'vitest';
import {
  CLEARING_COORDS,
  buildRoadRoute,
  easeInOutQuad,
  polylineLength,
  samplePolyline,
} from '../src/skins/game/mapPath';

describe('mapPath', () => {
  it('builds continuous forward and reverse routes between any two stations', () => {
    const fwd = buildRoadRoute(0, 6);
    expect(fwd[0]).toEqual(CLEARING_COORDS[0]);
    expect(fwd[fwd.length - 1]).toEqual(CLEARING_COORDS[6]);
    expect(fwd.length).toBeGreaterThan(7);

    const rev = buildRoadRoute(5, 1);
    expect(rev[0]).toEqual(CLEARING_COORDS[5]);
    expect(rev[rev.length - 1]).toEqual(CLEARING_COORDS[1]);

    expect(buildRoadRoute(3, 3)).toEqual([CLEARING_COORDS[3]]);
  });

  it('samples arc-length positions and facing direction accurately', () => {
    const fwd = buildRoadRoute(0, 2);
    expect(polylineLength(fwd)).toBeGreaterThan(0);

    const start = samplePolyline(fwd, 0);
    expect(start.x).toBeCloseTo(CLEARING_COORDS[0].x, 4);
    expect(start.y).toBeCloseTo(CLEARING_COORDS[0].y, 4);

    const end = samplePolyline(fwd, 1);
    expect(end.x).toBeCloseTo(CLEARING_COORDS[2].x, 4);
    expect(end.y).toBeCloseTo(CLEARING_COORDS[2].y, 4);
    expect(end.facing).toBe(1);

    const rev = buildRoadRoute(5, 0);
    expect(samplePolyline(rev, 0.5).facing).toBe(-1);

    expect(easeInOutQuad(0)).toBe(0);
    expect(easeInOutQuad(0.5)).toBe(0.5);
    expect(easeInOutQuad(1)).toBe(1);
  });
});
