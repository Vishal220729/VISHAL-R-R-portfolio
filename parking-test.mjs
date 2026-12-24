import assert from 'assert';
import { LEVELS, startLevel, hitsObstacle, isParked } from './src/game/parking.js';
const clear = (x, z, h) => [-1.5, 0, 1.5].every((o) => !hitsObstacle(x - Math.sin(h) * o, z - Math.cos(h) * o));
LEVELS.forEach((l, i) => {
  startLevel(i);
  const goal = l.head ?? (l.bay.hx > l.bay.hz ? Math.PI / 2 : 0);
  assert(clear(...l.start), 'start blocked ' + l.name);
  assert(clear(l.bay.x, l.bay.z, goal), 'bay blocked ' + l.name);
  assert(isParked(i, l.bay.x, l.bay.z, goal), 'cannot win ' + l.name);
  assert(!isParked(i, ...l.start), 'won at start ' + l.name);
  console.log('PASS level', i + 1);
});
