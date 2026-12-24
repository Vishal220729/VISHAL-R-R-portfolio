/**
 * Analytical height & normal solver for the City Stunt Park ramps and Overpass Bridge.
 * Matches visual geometry in StuntPark.jsx to the millimeter so the Fortuner climbs
 * smoothly, pitches realistically, and launches with crisp airtime off every crest!
 */
const STUNT_RAMPS = [
  // NW Ramp 1 (MEGA 12m LAUNCH): climbs heading North (-Z) from z=-18 (y=0) to z=-38 (y=12.0)
  { x: -25, z: -28, heading: 0, width: 10.0, length: 20, height: 12.0 },
  // NW Ramp 2 (SKY-HIGH 15m SKI-JUMP): faces North (-Z) beside Ramp 1, z=-17 (y=0) to z=-39 (y=15.0)
  { x: -41, z: -28, heading: 0, width: 10.5, length: 22, height: 15.0 },
  // NE Overpass South Approach: climbs heading North (-Z) from z=-7.2 (y=0) to z=-23.2 (y=8.0)
  { x: 30, z: -15.2, heading: 0, width: 9.0, length: 16, height: 8.0 },
  // NE Overpass North Approach: climbs heading South (+Z) from z=-52.8 (y=0) to z=-36.8 (y=8.0)
  { x: 30, z: -44.8, heading: Math.PI, width: 9.0, length: 16, height: 8.0 },
];

const OVERPASS_DECK = { x: 30, z: -30, hx: 4.5, hz: 7.2, height: 8.0 };

export function getStuntHeight(wx, wz) {
  let maxH = 0;

  // Flat overpass deck
  if (
    Math.abs(wx - OVERPASS_DECK.x) <= OVERPASS_DECK.hx &&
    Math.abs(wz - OVERPASS_DECK.z) <= OVERPASS_DECK.hz
  ) {
    maxH = OVERPASS_DECK.height;
  }

  for (const r of STUNT_RAMPS) {
    const dx = wx - r.x;
    const dz = wz - r.z;
    const sin = Math.sin(r.heading);
    const cos = Math.cos(r.heading);
    const lf = -dx * sin - dz * cos; // -len/2 (base) -> +len/2 (crest)
    const lr = dx * cos - dz * sin;
    if (Math.abs(lr) <= r.width / 2 && lf >= -r.length / 2 && lf <= r.length / 2) {
      const t = (lf + r.length / 2) / r.length;
      const h = t * r.height;
      if (h > maxH) maxH = h;
    }
  }

  return maxH;
}

export function isNearStuntArea(wx, wz) {
  return wz >= -60 && wz <= -4 && ((wx >= -52 && wx <= -14) || (wx >= 22 && wx <= 38));
}

export function getStuntNormal(wx, wz) {
  const e = 0.6;
  const hL = getStuntHeight(wx - e, wz);
  const hR = getStuntHeight(wx + e, wz);
  const hD = getStuntHeight(wx, wz - e);
  const hU = getStuntHeight(wx, wz + e);
  const nx = hL - hR;
  const ny = 2 * e;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}
