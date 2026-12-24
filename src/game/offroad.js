import { game } from './parking.js';

/**
 * Integrated 15-Level Sculpted Off-Road Mountain Valley connected straight off
 * the City's East Outer Highway (x = +118, z = 0) via a dedicated road & check-in gate.
 * Finishing a lap automatically transforms the entire terrain, route, jumps, river,
 * mud basin, forest biome, and minimap into the next level (1 → 15)!
 */
export const ISLAND = {
  cx: 300,
  cz: 0,
  half: 120, // x: 180..420, z: -120..120
  waterY: -0.35,
  gateX: 186,
  gateApproach: [176, 0, -Math.PI / 2],
  start: [216, 0, -Math.PI / 2],
};

export const CONNECTOR_ROAD = {
  x1: 118,
  x2: 186,
  halfWidth: 8.5,
};

export const isInOffroad = (x) => x >= 180;
export const isOnConnectorRoad = (x, z) =>
  x >= 118 && x <= 190 && Math.abs(z) <= CONNECTOR_ROAD.halfWidth + 1;

// Visitor gate state (persists visitor name in localStorage)
function loadVisitorName() {
  try {
    return localStorage.getItem('portfolio-visitor-name') || '';
  } catch {
    return '';
  }
}

export const offroadGate = {
  unlocked: false,
  visitorName: loadVisitorName(),
  openAmount: 0,
  promptOpen: false,
  welcomeFlash: 0,
  dismissedOnce: false,
};

export function unlockOffroadGate(name) {
  const clean = (name || '').trim();
  if (!clean) return false;
  offroadGate.visitorName = clean;
  offroadGate.unlocked = true;
  offroadGate.promptOpen = false;
  offroadGate.welcomeFlash = 4.0;
  try {
    localStorage.setItem('portfolio-visitor-name', clean);
  } catch {
    /* ignore storage block */
  }
  return true;
}

/**
 * 15 Distinct Off-Road Maps & Biomes.
 * Every control-point loop starts at [-86, 0] (inside the west entry gate) so the
 * entry road always connects cleanly with zero terrain cliff or seam!
 */
export const OFFROAD_LEVELS = [
  {
    id: 1,
    name: 'Western Ghats Loop',
    biome: 'Emerald Valley',
    seed: 101,
    pts: [
      [-86, 0], [-74, 48], [-32, 74], [24, 72], [66, 36],
      [82, -14], [64, -56], [18, -76], [-34, -68], [-70, -38],
    ],
    water: { x: 66, z: 28, span: 56, width: 18, depth: -0.78 },
    mud: { x: 24, z: 72, radius: 15 },
    ridge: { x: -10, z: -60, height: 8.2, spread: 70 },
    waveAmp: 3.1,
    waveFreq: 0.032,
    baseY: 1.8,
    jumpIndices: [2, 5],
    jumpHeights: [2.4, 2.2],
    treeCount: 92,
    rockCount: 40,
    palette: {
      grass: '#4d6338', lush: '#3b512a', dirt: '#96633c', dirtDark: '#6b4429',
      mud: '#3c2617', rock: '#706a61', riverBed: '#3a362e', water: '#4abfd4',
      foliage: '#ffffff', trunk: '#4a392c', rockMesh: '#6e685f', mapBg: '#162519',
    },
  },
  {
    id: 2,
    name: 'Red Canyon Sprint',
    biome: 'Laterite Desert',
    seed: 202,
    pts: [
      [-86, 0], [-60, 32], [-44, 74], [12, 82], [58, 52],
      [78, 12], [52, -30], [72, -72], [16, -80], [-42, -56],
    ],
    water: { x: 74, z: 8, span: 48, width: 17, depth: -0.72 },
    mud: { x: 12, z: 80, radius: 14 },
    ridge: { x: 20, z: -72, height: 9.0, spread: 68 },
    waveAmp: 2.8,
    waveFreq: 0.036,
    baseY: 2.0,
    jumpIndices: [3, 6],
    jumpHeights: [2.3, 2.4],
    treeCount: 48,
    rockCount: 52,
    palette: {
      grass: '#b36b43', lush: '#935131', dirt: '#c98856', dirtDark: '#854624',
      mud: '#542c17', rock: '#7c4e38', riverBed: '#5a3b2a', water: '#3caea3',
      foliage: '#d9a452', trunk: '#5c3c24', rockMesh: '#8a5940', mapBg: '#2e1b13',
    },
  },
  {
    id: 3,
    name: 'Misty Pine Switchbacks',
    biome: 'Alpine Pine',
    seed: 303,
    pts: [
      [-86, 0], [-52, 26], [-80, 62], [-28, 78], [18, 42],
      [68, 66], [80, 14], [40, -18], [72, -62], [10, -78], [-58, -50],
    ],
    water: { x: 76, z: 16, span: 52, width: 17, depth: -0.76 },
    mud: { x: -28, z: 76, radius: 13 },
    ridge: { x: 12, z: -70, height: 9.5, spread: 66 },
    waveAmp: 3.3,
    waveFreq: 0.038,
    baseY: 1.9,
    jumpIndices: [3, 8],
    jumpHeights: [2.3, 2.4],
    treeCount: 98,
    rockCount: 42,
    palette: {
      grass: '#32523d', lush: '#243d2d', dirt: '#7a634c', dirtDark: '#524030',
      mud: '#2f251d', rock: '#606b72', riverBed: '#303b42', water: '#58b4d1',
      foliage: '#9ad0a8', trunk: '#3b3027', rockMesh: '#636e75', mapBg: '#122119',
    },
  },
  {
    id: 4,
    name: 'Golden Savannah Run',
    biome: 'Amber Grassland',
    seed: 404,
    pts: [
      [-86, 0], [-68, 56], [-18, 82], [46, 68], [84, 24],
      [76, -34], [38, -76], [-24, -80], [-68, -46],
    ],
    water: { x: 80, z: 18, span: 54, width: 18, depth: -0.74 },
    mud: { x: -18, z: 80, radius: 15 },
    ridge: { x: -22, z: -70, height: 7.4, spread: 74 },
    waveAmp: 2.5,
    waveFreq: 0.029,
    baseY: 1.9,
    jumpIndices: [2, 5, 7],
    jumpHeights: [2.4, 2.3, 2.2],
    treeCount: 54,
    rockCount: 38,
    palette: {
      grass: '#9e8f42', lush: '#807432', dirt: '#b88d56', dirtDark: '#825c31',
      mud: '#4d3a1f', rock: '#7d735c', riverBed: '#4f4835', water: '#4db8b0',
      foliage: '#cfd676', trunk: '#59472c', rockMesh: '#82765b', mapBg: '#262314',
    },
  },
  {
    id: 5,
    name: 'Monsoon Mud Valley',
    biome: 'Rainforest Bog',
    seed: 505,
    pts: [
      [-86, 0], [-74, 42], [-34, 62], [-8, 84], [48, 72],
      [76, 30], [58, -16], [76, -56], [26, -72], [-28, -54], [-68, -34],
    ],
    water: { x: 68, z: 26, span: 62, width: 20, depth: -0.82 },
    mud: { x: -4, z: 78, radius: 20 },
    ridge: { x: 18, z: -68, height: 8.0, spread: 64 },
    waveAmp: 2.9,
    waveFreq: 0.035,
    baseY: 1.6,
    jumpIndices: [1, 6, 9],
    jumpHeights: [2.2, 2.4, 2.2],
    treeCount: 98,
    rockCount: 34,
    palette: {
      grass: '#2d4d2c', lush: '#1f361e', dirt: '#5c4129', dirtDark: '#382515',
      mud: '#28190d', rock: '#4f554f', riverBed: '#252925', water: '#398f9e',
      foliage: '#76b06b', trunk: '#36281c', rockMesh: '#525951', mapBg: '#102014',
    },
  },
  {
    id: 6,
    name: 'Volcanic Basalt Ridge',
    biome: 'Obsidian Highlands',
    seed: 606,
    pts: [
      [-86, 0], [-56, 38], [-64, 78], [4, 76], [56, 62],
      [82, 6], [62, -46], [22, -82], [-36, -70], [-66, -30],
    ],
    water: { x: 76, z: 10, span: 46, width: 17, depth: -0.74 },
    mud: { x: 4, z: 76, radius: 14 },
    ridge: { x: 20, z: -72, height: 10.2, spread: 62 },
    waveAmp: 3.5,
    waveFreq: 0.04,
    baseY: 2.1,
    jumpIndices: [3, 6],
    jumpHeights: [2.4, 2.5],
    treeCount: 36,
    rockCount: 58,
    palette: {
      grass: '#454340', lush: '#302e2c', dirt: '#6e5243', dirtDark: '#473329',
      mud: '#291f1a', rock: '#323236', riverBed: '#252222', water: '#c45b2c',
      foliage: '#997a5b', trunk: '#2e2623', rockMesh: '#3c3c40', mapBg: '#1f1a19',
    },
  },
  {
    id: 7,
    name: 'Emerald River Crossing',
    biome: 'Fjord Basin',
    seed: 707,
    pts: [
      [-86, 0], [-72, 48], [-24, 76], [30, 56], [70, 74],
      [84, 16], [56, -24], [78, -66], [14, -76], [-48, -62], [-76, -26],
    ],
    water: { x: 68, z: 22, span: 68, width: 22, depth: -0.82 },
    mud: { x: -24, z: 74, radius: 15 },
    ridge: { x: 10, z: -70, height: 8.6, spread: 68 },
    waveAmp: 3.0,
    waveFreq: 0.033,
    baseY: 1.7,
    jumpIndices: [2, 6, 8],
    jumpHeights: [2.3, 2.4, 2.2],
    treeCount: 90,
    rockCount: 44,
    palette: {
      grass: '#3b6b4f', lush: '#2a523b', dirt: '#8c7254', dirtDark: '#614d36',
      mud: '#3b2e21', rock: '#697378', riverBed: '#2e3c3c', water: '#22d3ee',
      foliage: '#95e0b8', trunk: '#473a2f', rockMesh: '#6e7a80', mapBg: '#122620',
    },
  },
  {
    id: 8,
    name: 'Sandstone Switchback',
    biome: 'Canyon Mesa',
    seed: 808,
    pts: [
      [-86, 0], [-50, 18], [-76, 54], [-38, 82], [20, 74],
      [66, 38], [46, -8], [80, -48], [32, -80], [-28, -74], [-64, -40],
    ],
    water: { x: 64, z: 36, span: 48, width: 17, depth: -0.74 },
    mud: { x: 20, z: 74, radius: 13 },
    ridge: { x: 24, z: -74, height: 9.2, spread: 64 },
    waveAmp: 3.1,
    waveFreq: 0.039,
    baseY: 2.0,
    jumpIndices: [4, 7],
    jumpHeights: [2.5, 2.3],
    treeCount: 42,
    rockCount: 54,
    palette: {
      grass: '#c48f58', lush: '#a67441', dirt: '#d6a66e', dirtDark: '#966639',
      mud: '#5c3c22', rock: '#966242', riverBed: '#664a32', water: '#38bdf8',
      foliage: '#c9b46d', trunk: '#63482d', rockMesh: '#9c6c4e', mapBg: '#2e2216',
    },
  },
  {
    id: 9,
    name: 'Coastal Cliff Circuit',
    biome: 'Lagoon Coast',
    seed: 909,
    pts: [
      [-86, 0], [-78, 52], [-30, 82], [28, 82], [72, 48],
      [84, -4], [70, -56], [20, -82], [-38, -72], [-76, -34],
    ],
    water: { x: 76, z: 12, span: 64, width: 22, depth: -0.8 },
    mud: { x: 28, z: 80, radius: 14 },
    ridge: { x: -30, z: -72, height: 8.8, spread: 68 },
    waveAmp: 2.7,
    waveFreq: 0.03,
    baseY: 1.8,
    jumpIndices: [2, 5, 8],
    jumpHeights: [2.4, 2.4, 2.3],
    treeCount: 68,
    rockCount: 38,
    palette: {
      grass: '#59824f', lush: '#42663a', dirt: '#c7b085', dirtDark: '#947e58',
      mud: '#5e5038', rock: '#8a8981', riverBed: '#4f5c5c', water: '#06b6d4',
      foliage: '#9be084', trunk: '#5c4b37', rockMesh: '#8f8d84', mapBg: '#152b29',
    },
  },
  {
    id: 10,
    name: 'Autumn Maple Hills',
    biome: 'Fall Forest',
    seed: 1010,
    pts: [
      [-86, 0], [-62, 44], [-18, 66], [34, 80], [74, 42],
      [78, -16], [42, -52], [68, -78], [4, -76], [-56, -58], [-74, -22],
    ],
    water: { x: 74, z: 22, span: 56, width: 18, depth: -0.76 },
    mud: { x: 34, z: 78, radius: 15 },
    ridge: { x: 4, z: -70, height: 8.8, spread: 68 },
    waveAmp: 3.1,
    waveFreq: 0.034,
    baseY: 1.85,
    jumpIndices: [2, 5, 9],
    jumpHeights: [2.3, 2.4, 2.3],
    treeCount: 94,
    rockCount: 40,
    palette: {
      grass: '#7d6336', lush: '#634d28', dirt: '#8c5432', dirtDark: '#5e341c',
      mud: '#3b2113', rock: '#6e655c', riverBed: '#3d342b', water: '#4f9bb5',
      foliage: '#f59e0b', trunk: '#422c1e', rockMesh: '#73685e', mapBg: '#291c12',
    },
  },
  {
    id: 11,
    name: 'Jade Terrace Pass',
    biome: 'Tea Plantation',
    seed: 1111,
    pts: [
      [-86, 0], [-64, 34], [-40, 74], [14, 62], [58, 78],
      [82, 22], [62, -26], [32, -76], [-18, -56], [-62, -68], [-78, -28],
    ],
    water: { x: 78, z: 20, span: 54, width: 18, depth: -0.76 },
    mud: { x: 56, z: 76, radius: 14 },
    ridge: { x: -12, z: -64, height: 9.2, spread: 66 },
    waveAmp: 3.2,
    waveFreq: 0.042,
    baseY: 1.9,
    jumpIndices: [2, 6, 9],
    jumpHeights: [2.3, 2.4, 2.2],
    treeCount: 84,
    rockCount: 36,
    palette: {
      grass: '#3b7a48', lush: '#2b5e36', dirt: '#876342', dirtDark: '#5c4128',
      mud: '#382616', rock: '#69736b', riverBed: '#344038', water: '#34d399',
      foliage: '#86efac', trunk: '#423528', rockMesh: '#69736c', mapBg: '#11291b',
    },
  },
  {
    id: 12,
    name: 'Thunder Gorge Trail',
    biome: 'Storm Ravine',
    seed: 1212,
    pts: [
      [-86, 0], [-74, 50], [-42, 82], [18, 80], [64, 48],
      [84, -8], [52, -40], [74, -76], [12, -82], [-44, -64], [-72, -32],
    ],
    water: { x: 72, z: 24, span: 62, width: 20, depth: -0.82 },
    mud: { x: 18, z: 78, radius: 17 },
    ridge: { x: 14, z: -76, height: 10.0, spread: 62 },
    waveAmp: 3.4,
    waveFreq: 0.037,
    baseY: 1.95,
    jumpIndices: [3, 5, 8],
    jumpHeights: [2.5, 2.4, 2.4],
    treeCount: 68,
    rockCount: 54,
    palette: {
      grass: '#3e4f54', lush: '#2c393d', dirt: '#5c5956', dirtDark: '#3d3a38',
      mud: '#262422', rock: '#4c545c', riverBed: '#283038', water: '#60a5fa',
      foliage: '#7c999c', trunk: '#2e3336', rockMesh: '#525a63', mapBg: '#161e24',
    },
  },
  {
    id: 13,
    name: 'Sunset Dune Loop',
    biome: 'Golden Dunes',
    seed: 1313,
    pts: [
      [-86, 0], [-68, 48], [-22, 82], [40, 74], [80, 32],
      [78, -28], [46, -74], [-14, -82], [-66, -54],
    ],
    water: { x: 76, z: 22, span: 48, width: 17, depth: -0.72 },
    mud: { x: -22, z: 80, radius: 14 },
    ridge: { x: -12, z: -74, height: 8.6, spread: 70 },
    waveAmp: 3.4,
    waveFreq: 0.031,
    baseY: 2.0,
    jumpIndices: [2, 4, 6],
    jumpHeights: [2.5, 2.4, 2.5],
    treeCount: 30,
    rockCount: 34,
    palette: {
      grass: '#d4a15e', lush: '#b58445', dirt: '#e3b878', dirtDark: '#ad8045',
      mud: '#704d26', rock: '#9c7852', riverBed: '#6e583b', water: '#38bdf8',
      foliage: '#e6c27a', trunk: '#705232', rockMesh: '#a3805a', mapBg: '#2e2414',
    },
  },
  {
    id: 14,
    name: 'Glacier Valley Run',
    biome: 'Snow Alpine',
    seed: 1414,
    pts: [
      [-86, 0], [-60, 42], [-26, 78], [28, 72], [72, 38],
      [82, -18], [52, -62], [6, -80], [-48, -68], [-76, -30],
    ],
    water: { x: 74, z: 20, span: 56, width: 19, depth: -0.78 },
    mud: { x: 28, z: 72, radius: 14 },
    ridge: { x: 6, z: -72, height: 10.0, spread: 64 },
    waveAmp: 3.2,
    waveFreq: 0.035,
    baseY: 2.0,
    jumpIndices: [2, 5, 8],
    jumpHeights: [2.4, 2.5, 2.4],
    treeCount: 74,
    rockCount: 48,
    palette: {
      grass: '#cbd5e1', lush: '#94a3b8', dirt: '#64748b', dirtDark: '#475569',
      mud: '#334155', rock: '#475569', riverBed: '#1e293b', water: '#7dd3fc',
      foliage: '#e2e8f0', trunk: '#3b424c', rockMesh: '#64748b', mapBg: '#1c2633',
    },
  },
  {
    id: 15,
    name: 'Apex Summit Finale',
    biome: 'Grand Championship',
    seed: 1515,
    pts: [
      [-86, 0], [-74, 48], [-38, 82], [18, 84], [66, 56],
      [84, 4], [66, -48], [32, -82], [-22, -78], [-64, -56], [-78, -24],
    ],
    water: { x: 76, z: 20, span: 64, width: 20, depth: -0.82 },
    mud: { x: 18, z: 82, radius: 18 },
    ridge: { x: 24, z: -74, height: 10.4, spread: 62 },
    waveAmp: 3.5,
    waveFreq: 0.038,
    baseY: 2.0,
    jumpIndices: [1, 4, 7, 9],
    jumpHeights: [2.5, 2.5, 2.5, 2.3],
    treeCount: 88,
    rockCount: 46,
    palette: {
      grass: '#3f6e4e', lush: '#284d35', dirt: '#a86b3d', dirtDark: '#6e4221',
      mud: '#362112', rock: '#696259', riverBed: '#302c26', water: '#f59e0b',
      foliage: '#fde047', trunk: '#473322', rockMesh: '#6e655b', mapBg: '#1d1b29',
    },
  },
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

// Live exported arrays updated in-place whenever the active level changes!
export const TRAIL_SAMPLES = [];
export const CHECKPOINTS = [];
export const JUMPS = [];

function loadBestTimes() {
  try {
    const raw = localStorage.getItem('portfolio-offroad-best-times');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const trailState = {
  level: 0, // 0..14 (display as LVL 1..15)
  version: 0, // increments on every level switch so 3D mesh & minimap rebuild cleanly
  active: false,
  nextCp: 1,
  lapTime: 0,
  bestLap: null,
  laps: 0,
  finishedFlash: 0,
  levelUpFlash: 0,
  levelUpText: '',
  completed: loadBestTimes().map((t) => (typeof t === 'number' ? t : null)),
};

export function getActiveLevel() {
  return OFFROAD_LEVELS[trailState.level] || OFFROAD_LEVELS[0];
}

function buildLevelGeometryData(cfg) {
  const pts = cfg.pts;
  const n = pts.length;
  const perSeg = 18;

  TRAIL_SAMPLES.length = 0;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let s = 0; s < perSeg; s++) {
      const t = s / perSeg;
      TRAIL_SAMPLES.push([
        catmullRom(p0[0], p1[0], p2[0], p3[0], t),
        catmullRom(p0[1], p1[1], p2[1], p3[1], t),
      ]);
    }
  }

  CHECKPOINTS.length = 0;
  for (let i = 0; i < n; i++) {
    const [lx, lz] = pts[i];
    const next = pts[(i + 1) % n];
    CHECKPOINTS.push({
      index: i,
      x: ISLAND.cx + lx,
      z: ISLAND.cz + lz,
      heading: Math.atan2(-(next[0] - lx), -(next[1] - lz)),
      isStart: i === 0,
    });
  }

  JUMPS.length = 0;
  cfg.jumpIndices.forEach((cpIdx, k) => {
    const idx = ((cpIdx % n) + n) % n;
    const sampleIdx = (idx * perSeg + Math.floor(perSeg * 0.45)) % TRAIL_SAMPLES.length;
    const nextSample = TRAIL_SAMPLES[(sampleIdx + 4) % TRAIL_SAMPLES.length];
    const cur = TRAIL_SAMPLES[sampleIdx];
    JUMPS.push({
      x: ISLAND.cx + cur[0],
      z: ISLAND.cz + cur[1],
      heading: Math.atan2(-(nextSample[0] - cur[0]), -(nextSample[1] - cur[1])),
      width: 7.4,
      length: 13.0,
      height: Math.min(1.85, cfg.jumpHeights[k] ?? 1.8),
    });
  });

  // Update ISLAND.start heading to face straight down the new level's first segment!
  ISLAND.start[0] = CHECKPOINTS[0].x;
  ISLAND.start[1] = CHECKPOINTS[0].z;
  ISLAND.start[2] = CHECKPOINTS[0].heading;
}

export function setOffroadLevel(levelIndex, { announce = false, teleport = false } = {}) {
  const count = OFFROAD_LEVELS.length;
  const idx = ((levelIndex % count) + count) % count;
  trailState.level = idx;
  buildLevelGeometryData(OFFROAD_LEVELS[idx]);

  trailState.active = false;
  trailState.nextCp = 1;
  trailState.lapTime = 0;
  trailState.bestLap = trailState.completed[idx] ?? null;
  trailState.version += 1;

  if (announce) {
    const lvl = OFFROAD_LEVELS[idx];
    trailState.levelUpFlash = 4.2;
    trailState.levelUpText =
      idx === 0
        ? `ALL 15 COMPLETE! → LVL 1: ${lvl.name}`
        : `LVL ${lvl.id}/15 • ${lvl.name}`;
  }

  if (teleport) {
    game.teleport = [CHECKPOINTS[0].x, CHECKPOINTS[0].z, CHECKPOINTS[0].heading];
  }
}

// Initialize Level 1 immediately on module load
buildLevelGeometryData(OFFROAD_LEVELS[0]);

// Entry connector path from west gate (-120, 0) into start checkpoint (-86, 0)
export function entryRoadDist(lx, lz) {
  if (lx < -122 || lx > -82) return Infinity;
  return Math.abs(lz);
}

export function nearestTrail(wx, wz) {
  const lx = wx - ISLAND.cx;
  const lz = wz - ISLAND.cz;
  let bestD2 = Infinity;
  let bestIdx = 0;
  // Step by 2 for 2x faster per-frame trail lookup (~0.5m accuracy!)
  for (let i = 0; i < TRAIL_SAMPLES.length; i += 2) {
    const dx = lx - TRAIL_SAMPLES[i][0];
    const dz = lz - TRAIL_SAMPLES[i][1];
    const d2 = dx * dx + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestIdx = i;
    }
  }
  const eDist = entryRoadDist(lx, lz);
  const trailDist = Math.sqrt(bestD2);
  return { dist: Math.min(trailDist, eDist), index: bestIdx };
}

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function baseTerrainHeight(lx, lz) {
  const cfg = getActiveLevel();
  const phase = cfg.seed * 0.13;
  let h =
    cfg.baseY +
    Math.sin(lx * cfg.waveFreq + phase) * Math.cos(lz * (cfg.waveFreq * 0.88) - phase * 0.6) * cfg.waveAmp +
    Math.sin(lx * (cfg.waveFreq * 2.1) + 1.1) * Math.sin(lz * (cfg.waveFreq * 1.9) - 0.5) * 1.05;

  // Scenic high ridge specific to the active level
  const rdg = cfg.ridge;
  const ridge = smoothstep(-5, -75, lz - (rdg.z + 60)) * smoothstep(rdg.spread, -10, Math.abs(lx - rdg.x));
  h += ridge * rdg.height;

  // Carved shallow river ford crossing
  const wtr = cfg.water;
  const riverCenterX = wtr.x + Math.sin(lz * 0.045 + phase) * 9;
  const riverDist = Math.abs(lx - riverCenterX);
  const riverSpan = smoothstep(wtr.span, wtr.span * 0.45, Math.abs(lz - wtr.z));
  const riverCarve = (1 - smoothstep(6, wtr.width + 6, riverDist)) * riverSpan;
  h = h * (1 - riverCarve) + wtr.depth * riverCarve;

  // Wet mud basin specific to the active level (clamped gently above waterline!)
  const mud = cfg.mud;
  const mudDist = Math.hypot(lx - mud.x, lz - mud.z);
  const mudBlend = 1 - smoothstep(4, mud.radius, mudDist);
  h = h * (1 - mudBlend) + 0.28 * mudBlend;

  // Outer perimeter mountain rim cradling the valley (OPEN at west gate entry!)
  const edge = Math.max(Math.abs(lx), Math.abs(lz));
  const rim = smoothstep(92, 118, edge);
  const gateOpenMask = smoothstep(10, 34, Math.abs(lz)) + smoothstep(-85, -40, lx);
  const rimFactor = rim * Math.min(1, gateOpenMask);
  h += rimFactor * (10.5 + Math.sin(Math.atan2(lz, lx) * 7 + phase) * 3.5);

  // Flush flat blend along west connector road & gate entry (lx: -120..-80, |lz| < 18)
  const entryXMask = 1 - smoothstep(-94, -68, lx);
  const entryZMask = 1 - smoothstep(8, 28, Math.abs(lz));
  const entryFlat = entryXMask * entryZMask;
  h = h * (1 - entryFlat) + 0.02 * entryFlat;

  return h;
}

export function getTerrainHeight(wx, wz) {
  if (wx < 180) return 0;
  const lx = wx - ISLAND.cx;
  const lz = wz - ISLAND.cz;
  let h = baseTerrainHeight(lx, lz);

  const { dist } = nearestTrail(wx, wz);
  if (dist < 10) {
    const roadFlat = 1 - smoothstep(3.5, 10, dist);
    const avg =
      (baseTerrainHeight(lx + 2, lz) +
        baseTerrainHeight(lx - 2, lz) +
        baseTerrainHeight(lx, lz + 2) +
        baseTerrainHeight(lx, lz - 2)) *
      0.25;
    h = h * (1 - roadFlat * 0.65) + avg * (roadFlat * 0.65);
  }

  for (const j of JUMPS) {
    const dx = wx - j.x;
    const dz = wz - j.z;
    const sin = Math.sin(j.heading);
    const cos = Math.cos(j.heading);
    const localForward = -dx * sin - dz * cos;
    const localRight = dx * cos - dz * sin;
    if (
      Math.abs(localRight) <= j.width / 2 &&
      localForward >= -j.length / 2 &&
      localForward <= j.length / 2
    ) {
      const t = (localForward + j.length / 2) / j.length;
      h += t * j.height;
    }
  }

  return h;
}

export function getTerrainNormal(wx, wz) {
  const e = 0.8;
  const hL = getTerrainHeight(wx - e, wz);
  const hR = getTerrainHeight(wx + e, wz);
  const hD = getTerrainHeight(wx, wz - e);
  const hU = getTerrainHeight(wx, wz + e);
  const nx = hL - hR;
  const ny = 2 * e;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

export function getOffroadSurface(wx, wz) {
  if (wx < 180) return 'asphalt';
  const cfg = getActiveLevel();
  const lx = wx - ISLAND.cx;
  const lz = wz - ISLAND.cz;
  if (Math.hypot(lx - cfg.mud.x, lz - cfg.mud.z) < cfg.mud.radius * 0.82) return 'mud';
  const h = getTerrainHeight(wx, wz);
  if (h < ISLAND.waterY + 0.08) return 'water';
  const { dist } = nearestTrail(wx, wz);
  if (dist < 6.8) return 'dirt';
  return 'grass';
}

export function resetTrailState() {
  trailState.active = false;
  trailState.nextCp = 1;
  trailState.lapTime = 0;
  trailState.finishedFlash = 0;
}

export function tickTrail(dt, wx, wz) {
  if (offroadGate.welcomeFlash > 0) {
    offroadGate.welcomeFlash = Math.max(0, offroadGate.welcomeFlash - dt);
  }
  if (trailState.levelUpFlash > 0) {
    trailState.levelUpFlash = Math.max(0, trailState.levelUpFlash - dt);
  }
  if (!isInOffroad(wx)) return;
  if (trailState.finishedFlash > 0) {
    trailState.finishedFlash = Math.max(0, trailState.finishedFlash - dt);
  }
  if (trailState.active) trailState.lapTime += dt;

  const cp = CHECKPOINTS[trailState.nextCp % CHECKPOINTS.length];
  if (!cp) return;
  if (Math.hypot(wx - cp.x, wz - cp.z) < 11.5) {
    if (!trailState.active && trailState.nextCp === 1) {
      trailState.active = true;
      trailState.lapTime = 0;
    }
    if (cp.isStart && trailState.active) {
      const idx = trailState.level;
      const lap = trailState.lapTime;
      if (trailState.completed[idx] == null || lap < trailState.completed[idx]) {
        trailState.completed[idx] = lap;
        try {
          localStorage.setItem('portfolio-offroad-best-times', JSON.stringify(trailState.completed));
        } catch {
          /* ignore storage error */
        }
      }
      trailState.laps += 1;
      trailState.finishedFlash = 3.0;
      // Auto-advance to the NEXT BRAND-NEW MAP (1 → 2 → ... → 15 → 1)!
      setOffroadLevel((idx + 1) % OFFROAD_LEVELS.length, { announce: true, teleport: true });
    } else {
      trailState.nextCp = (trailState.nextCp + 1) % CHECKPOINTS.length;
    }
  }
}
