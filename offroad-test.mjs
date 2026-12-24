import assert from 'assert';
import {
  CHECKPOINTS,
  ISLAND,
  JUMPS,
  TRAIL_SAMPLES,
  getOffroadSurface,
  getTerrainHeight,
  getTerrainNormal,
  isInOffroad,
  offroadGate,
  unlockOffroadGate,
} from './src/game/offroad.js';

assert(isInOffroad(ISLAND.start[0]), 'start inside offroad');
assert(!isInOffroad(2.2), 'city spawn not in offroad');
assert(!isInOffroad(176), 'gate approach is flat connector road');

// Entry gate road should meet city level smoothly (zero bump!)
const gateEntryH = getTerrainHeight(186, 0);
assert(Math.abs(gateEntryH) < 0.25, `gate entry height not flush: ${gateEntryH}`);

// Verify gate unlock rejects blank name and accepts real visitor name
assert.equal(unlockOffroadGate('   '), false);
assert.equal(offroadGate.unlocked, false);
assert.equal(unlockOffroadGate('Arun'), true);
assert.equal(offroadGate.unlocked, true);
assert.equal(offroadGate.visitorName, 'Arun');

// Verify every trail sample is finite and inside island bounds
let minH = Infinity;
let maxH = -Infinity;
let hasWater = false;
let hasMud = false;
let hasDirt = false;
for (const [lx, lz] of TRAIL_SAMPLES) {
  const wx = ISLAND.cx + lx;
  const wz = ISLAND.cz + lz;
  assert(Math.abs(lx) < ISLAND.half - 10 && Math.abs(lz) < ISLAND.half - 10, `trail outside bounds: ${lx},${lz}`);
  const h = getTerrainHeight(wx, wz);
  const [nx, ny, nz] = getTerrainNormal(wx, wz);
  assert(Number.isFinite(h) && Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz), 'non-finite terrain');
  assert(ny > 0.5, `too steep slope at ${lx},${lz}: ny=${ny}`);
  if (h < minH) minH = h;
  if (h > maxH) maxH = h;
  const s = getOffroadSurface(wx, wz);
  if (s === 'water') hasWater = true;
  if (s === 'mud') hasMud = true;
  if (s === 'dirt') hasDirt = true;
}

assert(hasWater, 'trail must include river water crossing');
assert(hasMud, 'trail must include mud stretch');
assert(hasDirt, 'trail must include dirt road');
assert(maxH - minH > 6, `insufficient elevation variety: ${minH.toFixed(1)}..${maxH.toFixed(1)}`);
assert.equal(CHECKPOINTS.length, 10);
assert.equal(JUMPS.length, 2);

console.log(`PASS offroad island (gate=${gateEntryH.toFixed(2)}m, elev ${minH.toFixed(1)}m .. ${maxH.toFixed(1)}m, river+mud+dirt+2 jumps+checkin)`);
