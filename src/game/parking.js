// Parking game rules. Lot spans x,z = 12..48 (south-east test-track block).
export const PAD = { x: 30, z: 47, r: 5 };
const car = (x, z, alongX) => ({ x, z, hx: alongX ? 2.4 : 1, hz: alongX ? 1 : 2.4 });
const WALLS = [[12, 30, 0.2, 18], [48, 30, 0.2, 18], [30, 12, 18, 0.2], [30, 49.8, 18, 0.2]].map(([x, z, hx, hz]) => ({ x, z, hx, hz, wall: true }));
// head: required heading in radians (0 = facing north, PI = nose out after reversing in, null = either way)
export const LEVELS = [
  { name: 'Straight in', time: 40, start: [30, 40, 0], bay: { x: 30, z: 20, hx: 2, hz: 3.4 }, head: null, cars: [] },
  { name: 'Between two cars', time: 45, start: [30, 40, 0], bay: { x: 30, z: 19, hx: 1.8, hz: 3.2 }, head: null, cars: [car(26.4, 19), car(33.6, 19)] },
  { name: 'Turn into the slot', time: 60, start: [38, 40, 0], bay: { x: 20, z: 22, hx: 3.2, hz: 1.7 }, head: null, cars: [car(20, 18.4, true), car(20, 25.6, true)] },
  { name: 'Reverse in', time: 90, start: [20, 36, -Math.PI / 2], bay: { x: 34, z: 19, hx: 1.7, hz: 3.1 }, head: Math.PI, cars: [car(30.4, 19), car(37.6, 19)] },
  { name: 'Parallel parking', time: 120, start: [38.5, 42, 0], bay: { x: 43, z: 28, hx: 1.5, hz: 3.6 }, head: 0, cars: [car(43, 34.2), car(43, 21.8), { x: 45.4, z: 28, hx: 0.2, hz: 10, wall: true }] },
];
export const game = { level: null, status: 'idle', hits: 0, time: 0, hold: 0, lastHit: 0, teleport: null, top: false, atPad: false };
export const obstacles = () => (game.level === null ? [] : [...WALLS, ...LEVELS[game.level].cars]);
export const hitsObstacle = (x, z, r = 1) => obstacles().some((o) => Math.abs(x - o.x) < o.hx + r && Math.abs(z - o.z) < o.hz + r);
export function startLevel(i) {
  Object.assign(game, { level: i, status: 'play', hits: 0, time: LEVELS[i].time, hold: 0, lastHit: 0, teleport: LEVELS[i].start });
}
export function exitGame() { Object.assign(game, { level: null, status: 'idle', teleport: null, top: false }); }
export function registerHit(now = Date.now()) {
  if (game.status !== 'play' || now - game.lastHit < 1000) return;
  game.lastHit = now;
  game.hits += 1;
  if (game.hits >= 3) game.status = 'lost';
}
export function isParked(level, x, z, h) {
  const { bay, head } = LEVELS[level];
  const s = Math.sin(h), c = Math.cos(h);
  const inside = [[-1, -2.4], [1, -2.4], [-1, 2.4], [1, 2.4]].every(([a, b]) =>
    Math.abs(x + a * c + b * s - bay.x) <= bay.hx && Math.abs(z - a * s + b * c - bay.z) <= bay.hz);
  if (!inside) return false;
  return head === null || Math.abs(Math.atan2(Math.sin(h - head), Math.cos(h - head))) < 0.22;
}
export function tick(dt, x, z, h, speed) {
  game.atPad = Math.hypot(x - PAD.x, z - PAD.z) < PAD.r;
  if (game.status !== 'play' || game.teleport) return;
  game.time -= dt;
  if (game.time <= 0) { game.time = 0; game.status = 'lost'; return; }
  game.hold = Math.abs(speed) < 0.4 && isParked(game.level, x, z, h) ? game.hold + dt : 0;
  if (game.hold >= 1) game.status = 'won';
}
