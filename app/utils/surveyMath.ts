export interface Beacon {
  id: string;
  e: number;
  n: number;
}

export interface Leg {
  from: Beacon;
  to: Beacon;
  distance: number;
  /** Whole circle bearing in decimal degrees, clockwise from grid north. */
  bearing: number;
}

/** Bearing and distance of every side of a closed parcel. */
export function parcelLegs(beacons: Beacon[]): Leg[] {
  return beacons.map((from, i) => {
    const to = beacons[(i + 1) % beacons.length]!;
    const dE = to.e - from.e;
    const dN = to.n - from.n;
    const bearing = ((Math.atan2(dE, dN) * 180) / Math.PI + 360) % 360;
    return { from, to, distance: Math.hypot(dE, dN), bearing };
  });
}

/** Area by coordinates, in square metres. */
export function parcelArea(beacons: Beacon[]): number {
  // Work from the first beacon so the products stay small enough to be exact.
  const o = beacons[0];
  if (!o) return 0;
  let twice = 0;
  beacons.forEach((a, i) => {
    const b = beacons[(i + 1) % beacons.length]!;
    twice += (a.e - o.e) * (b.n - o.n) - (b.e - o.e) * (a.n - o.n);
  });
  return Math.abs(twice / 2);
}

/** 80.8147 becomes 080° 49'. */
export function formatBearing(deg: number): string {
  const total = Math.round(deg * 60) % (360 * 60);
  const d = String(Math.floor(total / 60)).padStart(3, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${d}° ${m}'`;
}
