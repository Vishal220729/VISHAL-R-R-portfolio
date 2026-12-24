import * as THREE from 'three';

const _texCache = new Map();

/**
 * Deterministic pseudo-random generator for reproducible textures & city layout.
 */
export function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Photographic weathered asphalt highway textures (diffuse + roughness + bump):
 * - Deep muted bitumen charcoal (#2f3237) with realistic mineral aggregate micro-grain
 * - Darkened polished rubber tire tracks + subtle tar crack repairs
 * - Dusty sandy-grey shoulders blending naturally into concrete curbs & earth verges
 * - Slightly weathered painted white dashes & muted warm yellow center divider
 */
export function createRoadSegmentTextures(repeatY = 8) {
  const cacheKey = `road-${repeatY}`;
  if (_texCache.has(cacheKey)) return _texCache.get(cacheKey);
  const w = 512;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rctx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d');

  const rand = seededRandom(1337);

  // Natural weathered bitumen base
  ctx.fillStyle = '#33363c';
  ctx.fillRect(0, 0, w, h);

  rctx.fillStyle = '#d4d4d4';
  rctx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Soft tonal patches (aged tarmac unevenness)
  for (let i = 0; i < 24; i++) {
    const px = rand() * w;
    const py = rand() * h;
    const r = 45 + rand() * 85;
    const dark = rand() > 0.5;
    const g = ctx.createRadialGradient(px, py, 6, px, py, r);
    g.addColorStop(0, dark ? 'rgba(28, 30, 34, 0.28)' : 'rgba(66, 68, 72, 0.22)');
    g.addColorStop(1, 'rgba(50, 53, 58, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine stone aggregate grain across diffuse + roughness + bump (tuned for fast startup)
  for (let i = 0; i < 8500; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const shade = 38 + Math.floor(rand() * 34);
    const warm = Math.floor(rand() * 5);
    ctx.fillStyle = `rgb(${shade + warm}, ${shade + 2}, ${shade})`;
    const sz = rand() > 0.65 ? 2 : 1;
    ctx.fillRect(x, y, sz, sz);

    const bv = 90 + Math.floor(rand() * 80);
    bctx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
    bctx.fillRect(x, y, sz, sz);

    const rv = 175 + Math.floor(rand() * 70);
    rctx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
    rctx.fillRect(x, y, 2, 2);
  }

  // Lived-in darkened rubber tire tracks (smoother roughness = realistic sun sheen!)
  const laneCenters = [w * 0.17, w * 0.34, w * 0.66, w * 0.83];
  laneCenters.forEach((lx) => {
    [-16, 16].forEach((offset) => {
      const grad = ctx.createLinearGradient(lx + offset - 15, 0, lx + offset + 15, 0);
      grad.addColorStop(0, 'rgba(22, 23, 26, 0)');
      grad.addColorStop(0.5, 'rgba(20, 21, 24, 0.44)');
      grad.addColorStop(1, 'rgba(22, 23, 26, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(lx + offset - 15, 0, 30, h);

      const rg = rctx.createLinearGradient(lx + offset - 14, 0, lx + offset + 14, 0);
      rg.addColorStop(0, 'rgba(130, 130, 130, 0)');
      rg.addColorStop(0.5, 'rgba(120, 120, 120, 0.7)');
      rg.addColorStop(1, 'rgba(130, 130, 130, 0)');
      rctx.fillStyle = rg;
      rctx.fillRect(lx + offset - 14, 0, 28, h);
    });
  });

  // Subtle dusty earth/sand road shoulder wash on outer edges
  const leftDust = ctx.createLinearGradient(0, 0, 44, 0);
  leftDust.addColorStop(0, 'rgba(120, 108, 92, 0.55)');
  leftDust.addColorStop(1, 'rgba(120, 108, 92, 0)');
  ctx.fillStyle = leftDust;
  ctx.fillRect(0, 0, 44, h);

  const rightDust = ctx.createLinearGradient(w, 0, w - 44, 0);
  rightDust.addColorStop(0, 'rgba(120, 108, 92, 0.55)');
  rightDust.addColorStop(1, 'rgba(120, 108, 92, 0)');
  ctx.fillStyle = rightDust;
  ctx.fillRect(w - 44, 0, 44, h);

  // Subtle sealed asphalt crack line
  ctx.strokeStyle = 'rgba(22, 23, 26, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.42);
  ctx.lineTo(w * 0.35, h * 0.44);
  ctx.lineTo(w * 0.62, h * 0.41);
  ctx.lineTo(w, h * 0.43);
  ctx.stroke();

  // Realistic slightly faded painted white shoulder lines
  ctx.fillStyle = 'rgba(226, 226, 220, 0.76)';
  ctx.fillRect(16, 0, 8, h);
  ctx.fillRect(w - 24, 0, 8, h);

  // Subtle weathered double amber-yellow center divider lines
  ctx.fillStyle = 'rgba(218, 174, 62, 0.8)';
  ctx.fillRect(w / 2 - 10, 0, 6, h);
  ctx.fillRect(w / 2 + 4, 0, 6, h);

  // Dashed weathered white lane dividers
  ctx.fillStyle = 'rgba(228, 228, 222, 0.76)';
  for (let y = 24; y < h; y += 128) {
    ctx.fillRect(w * 0.255 - 3, y, 6, 62);
    ctx.fillRect(w * 0.745 - 3, y, 6, 62);
  }

  // Light wear speckles over painted markings so they look painted on stone, not digital decals
  for (let i = 0; i < 1200; i++) {
    const x = rand() * w;
    const y = rand() * h;
    if (Math.abs(x - w / 2) < 16 || Math.abs(x - 20) < 8 || Math.abs(x - (w - 20)) < 8 || Math.abs(x - w * 0.255) < 6 || Math.abs(x - w * 0.745) < 6) {
      ctx.fillStyle = 'rgba(52, 54, 58, 0.45)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.wrapS = THREE.ClampToEdgeWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(1, repeatY);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, repeatY);
  roughnessMap.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, repeatY);
  bumpMap.anisotropy = 4;

  const result = { colorMap, roughnessMap, bumpMap };
  _texCache.set(cacheKey, result);
  return result;
}

/**
 * Generates weathered sunlit concrete slab texture for sidewalks & proving ground.
 */
export function createSidewalkTexture(repeatX = 2, repeatY = 12) {
  const cacheKey = `sidewalk-${repeatX}-${repeatY}`;
  if (_texCache.has(cacheKey)) return _texCache.get(cacheKey);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(909);

  ctx.fillStyle = '#a6a39c';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 138 + Math.floor(rand() * 44);
    ctx.fillStyle = `rgb(${v + 2}, ${v}, ${v - 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(72, 69, 64, 0.42)';
  ctx.lineWidth = 2.5;
  for (let p = 0; p <= size; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  _texCache.set(cacheKey, texture);
  return texture;
}

/**
 * Generates slightly weathered painted zebra crosswalk texture.
 */
export function createCrosswalkTexture() {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(515);

  ctx.clearRect(0, 0, w, h);

  const stripeCount = 9;
  const gap = w / stripeCount;
  ctx.fillStyle = 'rgba(225, 224, 218, 0.78)';
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillRect(i * gap + 12, 16, gap - 24, 108);
  }
  ctx.fillRect(10, 140, w - 20, 11);

  // Subtle tire scuff wear across crosswalk stripes
  for (let i = 0; i < 1800; i++) {
    ctx.clearRect(rand() * w, rand() * h, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Generates subtle weathered painted lane directional arrow decal.
 */
export function createLaneArrowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size * 2;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size * 2);
  ctx.fillStyle = 'rgba(226, 226, 220, 0.72)';
  ctx.beginPath();
  ctx.moveTo(64, 24);
  ctx.lineTo(104, 94);
  ctx.lineTo(78, 94);
  ctx.lineTo(78, 224);
  ctx.lineTo(50, 224);
  ctx.lineTo(50, 94);
  ctx.lineTo(24, 94);
  ctx.closePath();
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Realistic modern architectural building facade textures (muted natural tones,
 * realistic tinted low-E curtain wall reflections — zero cartoonish pastel boxes!).
 */
export function createDayBuildingTexture(style = 'glass', seed = 1) {
  const cacheKey = `bldg-${style}-${seed}`;
  if (_texCache.has(cacheKey)) return _texCache.get(cacheKey);
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(seed);

  const themes = {
    glass: { wall: '#949ca6', win: '#2d4152', winHi: '#5f7e99', trim: '#707882', balcony: '#b6bbc2' },
    concrete: { wall: '#b8b0a3', win: '#2e3842', winHi: '#536576', trim: '#928a7e', balcony: '#cdc5b8' },
    slate: { wall: '#555d66', win: '#22313e', winHi: '#496378', trim: '#3d444c', balcony: '#6f7782' },
    white: { wall: '#cbc7be', win: '#314252', winHi: '#627c94', trim: '#a6a198', balcony: '#dcd8cf' },
  };
  const th = themes[style] || themes.glass;

  ctx.fillStyle = th.wall;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural plaster/concrete micro-grain
  for (let i = 0; i < 1200; i++) {
    const x = rand() * width;
    const y = rand() * height;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }

  const cols = 6;
  const rows = 18;
  const cellW = width / cols;
  const cellH = height / rows;

  for (let r = 0; r < rows; r++) {
    // Structural floor slab ledge & subtle drop shadow under balcony
    ctx.fillStyle = th.balcony;
    ctx.fillRect(0, r * cellH + cellH - 5, width, 5);
    ctx.fillStyle = 'rgba(18, 22, 26, 0.25)';
    ctx.fillRect(0, r * cellH, width, 3);

    for (let c = 0; c < cols; c++) {
      const grad = ctx.createLinearGradient(c * cellW, r * cellH, c * cellW, (r + 1) * cellH);
      const refl = rand() > 0.55;
      grad.addColorStop(0, refl ? th.winHi : th.win);
      grad.addColorStop(0.55, th.win);
      grad.addColorStop(1, '#18222c');
      ctx.fillStyle = grad;
      ctx.fillRect(c * cellW + 5, r * cellH + 5, cellW - 10, cellH - 12);

      // Subtle window mullion divider
      ctx.fillStyle = th.trim;
      ctx.fillRect(c * cellW + cellW / 2 - 1, r * cellH + 5, 2, cellH - 12);

      // Subtle interior curtain variation
      if (rand() > 0.72) {
        ctx.fillStyle = 'rgba(218, 208, 188, 0.16)';
        ctx.fillRect(c * cellW + 6, r * cellH + 6, (cellW - 12) * 0.45, cellH - 14);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  _texCache.set(cacheKey, texture);
  return texture;
}

/**
 * Natural sunlit muted dry-olive grass & earthy soil ground texture
 * (ZERO oversaturated cartoon green!).
 */
export function createGrassTexture() {
  const cacheKey = 'grass';
  if (_texCache.has(cacheKey)) return _texCache.get(cacheKey);
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(321);

  // Muted sunlit South-Indian natural meadow base
  ctx.fillStyle = '#5c6642';
  ctx.fillRect(0, 0, size, size);

  // Subtle earthy dry patches
  for (let i = 0; i < 32; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const r = 30 + rand() * 80;
    const g = ctx.createRadialGradient(px, py, 4, px, py, r);
    const soil = rand() > 0.55;
    g.addColorStop(0, soil ? 'rgba(116, 102, 74, 0.36)' : 'rgba(72, 86, 48, 0.34)');
    g.addColorStop(1, 'rgba(92, 102, 66, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine grass blade & soil texture grain (fast startup)
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const pick = rand();
    if (pick > 0.85) {
      ctx.fillStyle = `rgb(${112 + Math.floor(rand() * 24)}, ${100 + Math.floor(rand() * 22)}, ${72 + Math.floor(rand() * 18)})`;
    } else {
      const gVal = 84 + Math.floor(rand() * 38);
      ctx.fillStyle = `rgb(${72 + Math.floor(rand() * 26)}, ${gVal}, ${48 + Math.floor(rand() * 20)})`;
    }
    ctx.fillRect(x, y, 2, 3);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(28, 28);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  _texCache.set(cacheKey, texture);
  return texture;
}

/**
 * Generates an organic alpha-cutout leafy tree foliage texture for realistic trees!
 */
export function createRealisticFoliageTexture() {
  const cacheKey = 'foliage';
  if (_texCache.has(cacheKey)) return _texCache.get(cacheKey);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(888);

  ctx.clearRect(0, 0, size, size);

  const greens = [
    '#344626',
    '#3e542c',
    '#4a6133',
    '#576e3a',
    '#2a3a1e',
    '#647844',
  ];

  // Layered organic leaf clusters fanning outward from center
  for (let i = 0; i < 120; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = Math.pow(rand(), 0.65) * 98;
    const lx = size / 2 + Math.cos(angle) * dist;
    const ly = size / 2 + Math.sin(angle) * dist;
    const rx = 8 + rand() * 14;
    const ry = 5 + rand() * 9;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rand() * Math.PI);
    ctx.fillStyle = greens[Math.floor(rand() * greens.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  _texCache.set(cacheKey, tex);
  return tex;
}

/**
 * Realistic Indian National Highway green directional overhead gantry signboard.
 */
export function createHighwaySignTexture(line1 = 'PROJECTS  \u2191', line2 = 'ABOUT \u2190    SKILLS \u2192') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0e5233';
  ctx.fillRect(0, 0, 512, 140);

  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 124);

  ctx.fillStyle = '#f3f4f6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(line1, 256, 62);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#d1fae5';
  ctx.fillText(line2, 256, 102);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Clean realistic architectural brushed-charcoal apartment complex signboard
 * (NO glowing arcade borders!).
 */
export function createLandmarkSignTexture(code, label, accent = '#cbd5e1') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 148);
  bg.addColorStop(0, '#272a30');
  bg.addColorStop(1, '#1a1c20');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 148);

  // Subtle brushed-metal horizontal hairline
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 10, 500, 132);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d4d4d8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(code, 256, 48);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText(label, 256, 108);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Realistic painted visitor parking bay decal ("P") on asphalt inside apartment courtyard.
 */
export function createParkingBayTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(232, 232, 226, 0.78)';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 14, size - 40, size - 28);

  ctx.fillStyle = 'rgba(232, 232, 226, 0.72)';
  ctx.font = 'bold 110px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', size / 2, size / 2 + 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Red-clay Indian off-road dirt & gravel texture with subtle pebbles and tire ruts.
 */
export function createDirtTrailTexture(repeatX = 4, repeatY = 4) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(555);

  ctx.fillStyle = '#8b5a36';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 22; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const r = 20 + rand() * 55;
    const g = ctx.createRadialGradient(px, py, 3, px, py, r);
    const light = rand() > 0.48;
    g.addColorStop(0, light ? 'rgba(176, 122, 74, 0.38)' : 'rgba(92, 56, 32, 0.38)');
    g.addColorStop(1, 'rgba(139, 90, 54, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const pick = rand();
    if (pick > 0.92) {
      // small gravel stone
      const v = 135 + Math.floor(rand() * 48);
      ctx.fillStyle = `rgb(${v}, ${v - 14}, ${v - 28})`;
      ctx.fillRect(x, y, 2, 2);
    } else {
      const r = 110 + Math.floor(rand() * 55);
      const g = 70 + Math.floor(rand() * 38);
      const b = 38 + Math.floor(rand() * 26);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Glossy wet mud-bog texture with dark waterlogged pools and tire tracks.
 */
export function createMudBogTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(612);

  ctx.fillStyle = '#3f2818';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 26; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const r = 18 + rand() * 48;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    const pool = rand() > 0.52;
    g.addColorStop(0, pool ? 'rgba(28, 18, 12, 0.72)' : 'rgba(104, 68, 38, 0.45)');
    g.addColorStop(1, 'rgba(63, 40, 24, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deep muddy tire ruts
  ctx.strokeStyle = 'rgba(22, 13, 8, 0.48)';
  ctx.lineWidth = 10;
  for (const offset of [64, 96, 160, 192]) {
    ctx.beginPath();
    ctx.moveTo(0, offset);
    ctx.bezierCurveTo(85, offset + 12, 170, offset - 12, size, offset);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Shallow turquoise creek water ripple texture.
 */
export function createWaterRippleTexture() {
  const cacheKey = 'water';
  if (_texCache.has(cacheKey)) return _texCache.get(cacheKey);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(719);

  ctx.fillStyle = '#1e788a';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 40; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rx = 18 + rand() * 34;
    const ry = 6 + rand() * 12;
    ctx.strokeStyle = `rgba(186, 238, 250, ${0.14 + rand() * 0.22})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 30; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const r = 10 + rand() * 24;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, 'rgba(12, 68, 82, 0.35)');
    g.addColorStop(1, 'rgba(30, 120, 138, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  _texCache.set(cacheKey, tex);
  return tex;
}

/**
 * Weathered timber plank texture for log bridges & trail arches.
 */
export function createWoodPlankTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(814);

  ctx.fillStyle = '#6f4e32';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 32) {
    const shade = 95 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.7)}, ${Math.floor(shade * 0.46)})`;
    ctx.fillRect(0, y, size, 30);
    ctx.fillStyle = '#342214';
    ctx.fillRect(0, y + 30, size, 2);
  }

  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,220,180,0.06)' : 'rgba(30,16,8,0.12)';
    ctx.fillRect(rand() * size, rand() * size, 12 + rand() * 24, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
