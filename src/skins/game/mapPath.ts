export interface MapPoint {
  x: number;
  y: number;
}

// Coordinates aligned precisely onto the 7 open clearings of map-overworld.webp (1344x756)
export const CLEARING_COORDS: Record<number, MapPoint> = {
  0: { x: 14.0, y: 54.0 }, // Camp tent & campfire clearing
  1: { x: 24.0, y: 74.5 }, // Mossy pine clearing
  2: { x: 34.0, y: 31.0 }, // Sunny wildflower meadow hill
  3: { x: 49.5, y: 51.5 }, // Arched wooden bridge over blue brook
  4: { x: 64.2, y: 70.5 }, // Stone terrace beside red lighthouse
  5: { x: 70.5, y: 31.5 }, // Village market square
  6: { x: 85.4, y: 74.5 }, // Clockwork waterwheel workshop courtyard
};

// Intermediate road waypoints connecting adjacent stations along the visible paths
const SEGMENT_WAYPOINTS: Record<number, readonly MapPoint[]> = {
  0: [
    CLEARING_COORDS[0],
    { x: 19.0, y: 63.0 },
    CLEARING_COORDS[1],
  ],
  1: [
    CLEARING_COORDS[1],
    { x: 30.8, y: 59.0 },
    { x: 31.8, y: 44.5 },
    CLEARING_COORDS[2],
  ],
  2: [
    CLEARING_COORDS[2],
    { x: 39.8, y: 42.5 },
    { x: 43.8, y: 49.0 },
    CLEARING_COORDS[3],
  ],
  3: [
    CLEARING_COORDS[3],
    { x: 56.5, y: 55.5 },
    { x: 60.5, y: 62.5 },
    CLEARING_COORDS[4],
  ],
  4: [
    CLEARING_COORDS[4],
    { x: 60.5, y: 52.0 },
    { x: 62.2, y: 40.5 },
    CLEARING_COORDS[5],
  ],
  5: [
    CLEARING_COORDS[5],
    { x: 76.0, y: 44.0 },
    { x: 79.0, y: 58.0 },
    CLEARING_COORDS[6],
  ],
};

export function buildRoadRoute(fromStageId: number, toStageId: number): MapPoint[] {
  const from = Math.max(0, Math.min(6, Math.round(fromStageId)));
  const to = Math.max(0, Math.min(6, Math.round(toStageId)));
  if (from === to) return [CLEARING_COORDS[from]];

  const points: MapPoint[] = [];
  if (from < to) {
    for (let s = from; s < to; s++) {
      const seg = SEGMENT_WAYPOINTS[s];
      for (let i = s === from ? 0 : 1; i < seg.length; i++) {
        points.push(seg[i]);
      }
    }
  } else {
    for (let s = from - 1; s >= to; s--) {
      const seg = [...SEGMENT_WAYPOINTS[s]].reverse();
      for (let i = s === from - 1 ? 0 : 1; i < seg.length; i++) {
        points.push(seg[i]);
      }
    }
  }
  return points;
}

export function polylineLength(points: readonly MapPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  return total;
}

export function samplePolyline(
  points: readonly MapPoint[],
  t: number
): { x: number; y: number; facing: 1 | -1 } {
  if (points.length === 0) return { x: CLEARING_COORDS[0].x, y: CLEARING_COORDS[0].y, facing: 1 };
  if (points.length === 1) return { x: points[0].x, y: points[0].y, facing: 1 };

  const clamped = Math.max(0, Math.min(1, t));
  const total = polylineLength(points);
  if (total <= 0.0001) return { x: points[0].x, y: points[0].y, facing: 1 };

  const targetDist = clamped * total;
  let acc = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);
    if (acc + segLen >= targetDist || i === points.length - 1) {
      const localT = segLen <= 0.0001 ? 1 : (targetDist - acc) / segLen;
      const dx = b.x - a.x;
      return {
        x: a.x + dx * localT,
        y: a.y + (b.y - a.y) * localT,
        facing: dx < -0.2 ? -1 : 1,
      };
    }
    acc += segLen;
  }
  const last = points[points.length - 1];
  return { x: last.x, y: last.y, facing: 1 };
}

export function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}
