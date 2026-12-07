/**
 * Centripetal Catmull-Rom spline interpolation for smooth cartographic curves.
 * Eliminates sharp angular polylines on maritime corridors, subsea cables,
 * overland routes, and maritime patrol boundaries while passing exactly
 * through every geographic waypoint.
 */

type Coord = [number, number];

function dist(a: Coord, b: Coord): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return Math.hypot(dx, dy);
}

function catmullRomSegment(
  p0: Coord,
  p1: Coord,
  p2: Coord,
  p3: Coord,
  steps: number,
  alpha = 0.5
): Coord[] {
  const d01 = Math.max(dist(p0, p1), 1e-6);
  const d12 = Math.max(dist(p1, p2), 1e-6);
  const d23 = Math.max(dist(p2, p3), 1e-6);

  const t0 = 0;
  const t1 = t0 + Math.pow(d01, alpha);
  const t2 = t1 + Math.pow(d12, alpha);
  const t3 = t2 + Math.pow(d23, alpha);

  const out: Coord[] = [];
  for (let i = 0; i < steps; i++) {
    const t = t1 + ((t2 - t1) * i) / steps;

    const a1x = ((t1 - t) / (t1 - t0)) * p0[0] + ((t - t0) / (t1 - t0)) * p1[0];
    const a1y = ((t1 - t) / (t1 - t0)) * p0[1] + ((t - t0) / (t1 - t0)) * p1[1];

    const a2x = ((t2 - t) / (t2 - t1)) * p1[0] + ((t - t1) / (t2 - t1)) * p2[0];
    const a2y = ((t2 - t) / (t2 - t1)) * p1[1] + ((t - t1) / (t2 - t1)) * p2[1];

    const a3x = ((t3 - t) / (t3 - t2)) * p2[0] + ((t - t2) / (t3 - t2)) * p3[0];
    const a3y = ((t3 - t) / (t3 - t2)) * p2[1] + ((t - t2) / (t3 - t2)) * p3[1];

    const b1x = ((t2 - t) / (t2 - t0)) * a1x + ((t - t0) / (t2 - t0)) * a2x;
    const b1y = ((t2 - t) / (t2 - t0)) * a1y + ((t - t0) / (t2 - t0)) * a2y;

    const b2x = ((t3 - t) / (t3 - t1)) * a2x + ((t - t1) / (t3 - t1)) * a3x;
    const b2y = ((t3 - t) / (t3 - t1)) * a2y + ((t - t1) / (t3 - t1)) * a3y;

    const cx = ((t2 - t) / (t2 - t1)) * b1x + ((t - t1) / (t2 - t1)) * b2x;
    const cy = ((t2 - t) / (t2 - t1)) * b1y + ((t - t1) / (t2 - t1)) * b2y;

    out.push([cx, cy]);
  }
  return out;
}

/**
 * Smooth an open polyline (LineString) while preserving exact start/end coordinates.
 */
export function smoothLine(coords: Coord[], stepsPerSegment = 10): Coord[] {
  if (coords.length <= 2) {
    if (coords.length < 2) return coords;
    // Slight midpoint subdivision for 2-point sea crossings so lines feel crisp
    const [a, b] = coords;
    const mid: Coord = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return [a, mid, b];
  }

  // Extrapolate phantom endpoints for smooth entry/exit tangents
  const first: Coord = [
    2 * coords[0][0] - coords[1][0],
    2 * coords[0][1] - coords[1][1],
  ];
  const lastIdx = coords.length - 1;
  const last: Coord = [
    2 * coords[lastIdx][0] - coords[lastIdx - 1][0],
    2 * coords[lastIdx][1] - coords[lastIdx - 1][1],
  ];

  const ext = [first, ...coords, last];
  const result: Coord[] = [];

  for (let i = 1; i < ext.length - 2; i++) {
    const seg = catmullRomSegment(
      ext[i - 1],
      ext[i],
      ext[i + 1],
      ext[i + 2],
      stepsPerSegment
    );
    result.push(...seg);
  }
  result.push(coords[lastIdx]);
  return result;
}

/**
 * Smooth a closed polygon ring (e.g., maritime patrol zones) into an organic contour.
 */
export function smoothClosedRing(ring: Coord[], stepsPerSegment = 8): Coord[] {
  if (ring.length < 4) return ring;
  // Drop closing duplicate vertex if present
  const pts =
    ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
      ? ring.slice(0, -1)
      : ring;
  const n = pts.length;
  if (n < 3) return ring;

  const result: Coord[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    result.push(...catmullRomSegment(p0, p1, p2, p3, stepsPerSegment));
  }
  if (result.length > 0) {
    result.push(result[0]);
  }
  return result;
}
