import assert from 'assert';
import fs from 'fs';

const d = fs.readFileSync('src/data/portfolio.js', 'utf8');
const c = fs.readFileSync('src/components/Car.jsx', 'utf8');

// Evaluate DISTRICTS radially
const startIdx = d.indexOf('function makeRadialDistrict');
const endIdx = d.length;
const DISTRICTS = new Function(d.slice(startIdx, endIdx).replace('export const DISTRICTS =', 'const DISTRICTS =') + ';return DISTRICTS;')();

const a = c.indexOf('const POSTS =');
const b = c.indexOf('\n}\n', c.indexOf('function isBlockedByWallOrBuilding')) + 2;
const { carHits } = new Function('DISTRICTS', 'hitsObstacle', c.slice(a, b) + ';return{carHits}')(DISTRICTS, () => false);

assert.equal(DISTRICTS.length, 6);

// Check Hero spawn is clear
assert.equal(carHits(2.2, 38.0, 0, {}), 0, 'hero spawn clear');
// Central fountain plinth is solid
assert(carHits(0, 0, 0, {}) > 0, 'fountain plinth solid');
// Entire Ring Boulevard (R=72) is completely clear all 360°!
for (let deg = 0; deg < 360; deg += 2) {
  const rad = (deg * Math.PI) / 180;
  const x = Math.cos(rad) * 72;
  const z = Math.sin(rad) * 72;
  assert.equal(carHits(x, z, rad + Math.PI / 2, {}), 0, `ring road clear at ${deg}deg`);
}
console.log('PASS ring boulevard 360deg');

// Every radial landmark building core is solid, and its gate driveway is clear
for (const s of DISTRICTS) {
  assert(carHits(s.position[0], s.position[2], 0, {}) > 0, `${s.id} building solid`);
  assert.equal(carHits(s.gatePosition[0], s.gatePosition[2], s.rotationY, {}), 0, `${s.id} gate driveway clear`);
  console.log('PASS', s.id);
}

// East Off-Road connector corridor: clear when open, blocked when gate closed
for (let x = 72; x <= 181; x += 2) {
  assert.equal(carHits(x, 0, -Math.PI / 2, {}), 0, `connector clear at x=${x}`);
}
assert(carHits(186, 0, -Math.PI / 2, {}) > 0, 'closed offroad gate blocks');
assert.equal(carHits(186, 0, -Math.PI / 2, { offroadGate: true }), 0, 'open offroad gate allows');
console.log('PASS offroad connector and gate');
