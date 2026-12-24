import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CHECKPOINTS,
  ISLAND,
  JUMPS,
  getActiveLevel,
  getTerrainHeight,
  nearestTrail,
  offroadGate,
  tickTrail,
  trailState,
} from '../game/offroad';
import {
  createHighwaySignTexture,
  createRealisticFoliageTexture,
  createRoadSegmentTextures,
  createWaterRippleTexture,
  createWoodPlankTexture,
  seededRandom,
} from '../utils/textures';

function mixColor(out, c1, c2, t) {
  const k = Math.max(0, Math.min(1, t));
  out.setRGB(
    c1.r + (c2.r - c1.r) * k,
    c1.g + (c2.g - c1.g) * k,
    c1.b + (c2.b - c1.b) * k
  );
  return out;
}

/**
 * High-resolution vertex-colored sculpted mountain valley terrain mesh.
 * Seamlessly blends green mountain grass, red-clay dirt ghat track, wet mud,
 * granite rock cliffs, and dark pebbled riverbeds with zero sharp rectangular seams.
 */
function SculptedTerrainMesh({ levelVersion, levelCfg }) {
  const geo = useMemo(() => {
    const segs = 84; // Fast rebuild (<15ms) when morphing between all 15 levels!
    const size = ISLAND.half * 2;
    const g = new THREE.PlaneGeometry(size, size, segs, segs);
    g.rotateX(-Math.PI / 2);

    const pos = g.attributes.position;
    const trailDists = new Float32Array(pos.count);
    // First pass: sculpt heights (without ramp offsets so ramps sit cleanly on top) & cache trail dist
    const sampleH = (wx, wz) => {
      const h = getTerrainHeight(wx, wz);
      for (const j of JUMPS) {
        const dx = wx - j.x;
        const dz = wz - j.z;
        const sin = Math.sin(j.heading);
        const cos = Math.cos(j.heading);
        const lf = -dx * sin - dz * cos;
        const lr = dx * cos - dz * sin;
        if (Math.abs(lr) <= j.width / 2 && lf >= -j.length / 2 && lf <= j.length / 2) {
          const t = (lf + j.length / 2) / j.length;
          return h - t * j.height;
        }
      }
      return h;
    };

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = ISLAND.cx + lx;
      const wz = ISLAND.cz + lz;
      pos.setY(i, sampleH(wx, wz));
      trailDists[i] = nearestTrail(wx, wz).dist;
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();

    // Second pass: rich organic biome vertex colors unique to each of the 15 levels!
    const norm = g.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    const pal = levelCfg.palette;

    const cGrass = new THREE.Color(pal.grass);
    const cLush = new THREE.Color(pal.lush);
    const cDirt = new THREE.Color(pal.dirt);
    const cDirtDark = new THREE.Color(pal.dirtDark);
    const cMud = new THREE.Color(pal.mud);
    const cRock = new THREE.Color(pal.rock);
    const cRiver = new THREE.Color(pal.riverBed);
    const tmp = new THREE.Color();
    const rand = seededRandom(4242 + levelCfg.seed);

    const mudX = levelCfg.mud.x;
    const mudZ = levelCfg.mud.z;
    const mudR = levelCfg.mud.radius;

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const y = pos.getY(i);
      const ny = norm.getY(i);

      // Subtle biome tonal variation
      const grassMix = Math.max(0, Math.min(1, 0.5 + Math.sin(lx * 0.08 + lz * 0.07) * 0.5 + (rand() - 0.5) * 0.16));
      mixColor(tmp, cGrass, cLush, grassMix);

      // Rock exposure on steeper cliffs & outer rim
      const slopeRock = Math.max(0, Math.min(1, (0.91 - ny) / 0.18));
      if (slopeRock > 0) mixColor(tmp, tmp, cRock, slopeRock * 0.92);

      // Winding trail surface (cached dist -> zero duplicate lookup!)
      const dist = trailDists[i];
      if (dist < 8.8) {
        const outer = 1 - Math.max(0, Math.min(1, (dist - 4.4) / 4.4));
        const inner = 1 - Math.max(0, Math.min(1, (dist - 1.2) / 3.4));
        mixColor(tmp, tmp, cDirt, outer * 0.95);
        mixColor(tmp, tmp, cDirtDark, inner * 0.52);
      }

      // Dynamic wet mud basin per level
      const mudDist = Math.hypot(lx - mudX, lz - mudZ);
      if (mudDist < mudR) {
        const mudK = 1 - Math.max(0, Math.min(1, (mudDist - 4) / Math.max(1, mudR - 4)));
        mixColor(tmp, tmp, cMud, mudK * 0.88);
      }

      // Wet pebbled riverbank sloping into water
      if (y < ISLAND.waterY + 0.55) {
        const wetK = 1 - Math.max(0, Math.min(1, (y - ISLAND.waterY) / 0.55));
        mixColor(tmp, tmp, cRiver, wetK * 0.85);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, [levelVersion, levelCfg]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} position={[ISLAND.cx, 0, ISLAND.cz]}>
      <meshLambertMaterial vertexColors />
    </mesh>
  );
}

/**
 * Natural sparkling river surface matched to each level's biome color & basin location.
 */
function MountainRiverWater({ levelCfg }) {
  const waterTex = useMemo(() => createWaterRippleTexture(), []);
  // Shared waterTex cached in src/utils/textures.js

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    waterTex.offset.x = (waterTex.offset.x + d * 0.04) % 1;
    waterTex.offset.y = (waterTex.offset.y + d * 0.11) % 1;
  });

  const wSize = Math.max(60, levelCfg.water.width * 3.1);
  const hSize = Math.max(114, levelCfg.water.span * 2.1);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[ISLAND.cx + levelCfg.water.x, ISLAND.waterY, ISLAND.cz + levelCfg.water.z]}
    >
      <planeGeometry args={[wSize, hSize]} />
      <meshStandardMaterial
        map={waterTex}
        color={levelCfg.palette.water}
        roughness={0.14}
        metalness={0.32}
        transparent
        opacity={0.82}
      />
    </mesh>
  );
}

/**
 * Sculpted timber/earth launch ramps matched smoothly to terrain height underneath.
 */
function TrailJumpRamp({ jump, woodTex }) {
  const baseH = useMemo(() => {
    const samples = [-1, 0, 1].map((t) => {
      const sin = Math.sin(jump.heading);
      const cos = Math.cos(jump.heading);
      const wx = jump.x - sin * t * (jump.length * 0.45);
      const wz = jump.z - cos * t * (jump.length * 0.45);
      // Remove jump ramp offset to get underlying ground height
      const lf = t * jump.length * 0.45;
      const u = (lf + jump.length / 2) / jump.length;
      return getTerrainHeight(wx, wz) - u * jump.height;
    });
    return (samples[0] + samples[1] + samples[2]) / 3;
  }, [jump]);

  const slopeAngle = Math.atan2(jump.height, jump.length);
  const slopeLen = Math.hypot(jump.length, jump.height);

  return (
    <group position={[jump.x, baseH, jump.z]} rotation={[0, jump.heading, 0]}>
      <mesh position={[0, jump.height / 2 - 0.18, 0]} rotation={[slopeAngle, 0, 0]}>
        <boxGeometry args={[jump.width, 0.36, slopeLen]} />
        <meshStandardMaterial map={woodTex} roughness={0.84} />
      </mesh>
      {/* Timber launch support back */}
      <mesh position={[0, jump.height / 2 - 0.05, -jump.length / 2 + 0.35]}>
        <boxGeometry args={[jump.width - 0.2, jump.height, 0.7]} />
        <meshStandardMaterial color="#513823" roughness={0.92} />
      </mesh>
      {/* Subtle amber safety edge strips */}
      {[-jump.width / 2 + 0.14, jump.width / 2 - 0.14].map((x) => (
        <mesh key={x} position={[x, jump.height / 2 + 0.08, 0]} rotation={[slopeAngle, 0, 0]}>
          <boxGeometry args={[0.2, 0.2, slopeLen]} />
          <meshStandardMaterial color="#d97706" roughness={0.58} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Dense lush mountain forest & natural rounded boulders framing the winding trail.
 */
function MountainNature({ levelVersion, levelCfg }) {
  const foliageTex = useMemo(() => createRealisticFoliageTexture(), []);
  const trunkRef = useRef();
  const cardRefs = [useRef(), useRef(), useRef()];
  const rockRef = useRef();

  const { trees, rocks } = useMemo(() => {
    const rand = seededRandom(2026 + levelCfg.seed * 17);
    const tList = [];
    const rList = [];
    const maxTrees = levelCfg.treeCount || 85;
    const maxRocks = levelCfg.rockCount || 40;

    // Optimized biome forest density framing each level's unique route
    for (let i = 0; i < maxTrees * 3 && tList.length < maxTrees; i++) {
      const lx = (rand() - 0.5) * (ISLAND.half * 2 - 22);
      const lz = (rand() - 0.5) * (ISLAND.half * 2 - 22);
      const wx = ISLAND.cx + lx;
      const wz = ISLAND.cz + lz;
      const { dist } = nearestTrail(wx, wz);
      if (dist < 10.5) continue;
      const y = getTerrainHeight(wx, wz);
      if (y < ISLAND.waterY + 0.35) continue;
      if (Math.hypot(lx + 86, lz) < 13) continue; // Keep start gate clearing open
      if (lx < -72 && Math.abs(lz) < 16) continue; // Keep entry road corridor open
      tList.push({ x: wx, y, z: wz, s: 0.9 + rand() * 0.75, rot: rand() * Math.PI * 2 });
    }

    for (let i = 0; i < maxRocks * 3 && rList.length < maxRocks; i++) {
      const lx = (rand() - 0.5) * (ISLAND.half * 2 - 14);
      const lz = (rand() - 0.5) * (ISLAND.half * 2 - 14);
      const wx = ISLAND.cx + lx;
      const wz = ISLAND.cz + lz;
      const { dist } = nearestTrail(wx, wz);
      if (dist < 8.6) continue;
      const y = getTerrainHeight(wx, wz);
      rList.push({
        x: wx,
        y,
        z: wz,
        sx: 0.8 + rand() * 1.9,
        sy: 0.55 + rand() * 1.35,
        sz: 0.8 + rand() * 1.8,
        ry: rand() * Math.PI * 2,
      });
    }

    return { trees: tList, rocks: rList };
  }, [levelVersion, levelCfg]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach((tr, i) => {
      dummy.position.set(tr.x, tr.y + 2.3 * tr.s, tr.z);
      dummy.rotation.set(0, tr.rot, 0);
      dummy.scale.set(tr.s, tr.s, tr.s);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      const cy = tr.y + 5.2 * tr.s;
      const cs = 5.9 * tr.s;
      [0, Math.PI / 2].forEach((a, idx) => {
        dummy.position.set(tr.x, cy, tr.z);
        dummy.rotation.set(0, tr.rot + a, 0);
        dummy.scale.set(cs, cs * 0.92, 1);
        dummy.updateMatrix();
        cardRefs[idx].current?.setMatrixAt(i, dummy.matrix);
      });

      dummy.position.set(tr.x, tr.y + 6.3 * tr.s, tr.z);
      dummy.rotation.set(-Math.PI / 2, 0, tr.rot);
      dummy.scale.set(cs * 0.9, cs * 0.9, 1);
      dummy.updateMatrix();
      cardRefs[2].current?.setMatrixAt(i, dummy.matrix);
    });
    if (trunkRef.current) {
      trunkRef.current.instanceMatrix.needsUpdate = true;
      trunkRef.current.computeBoundingSphere?.();
    }
    cardRefs.forEach((r) => {
      if (r.current) {
        r.current.instanceMatrix.needsUpdate = true;
        r.current.computeBoundingSphere?.();
      }
    });

    rocks.forEach((rk, i) => {
      dummy.position.set(rk.x, rk.y + rk.sy * 0.25, rk.z);
      dummy.rotation.set(0, rk.ry, 0);
      dummy.scale.set(rk.sx, rk.sy, rk.sz);
      dummy.updateMatrix();
      rockRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (rockRef.current) {
      rockRef.current.instanceMatrix.needsUpdate = true;
      rockRef.current.computeBoundingSphere?.();
    }
  }, [trees, rocks]);

  // Shared foliageTex cached in src/utils/textures.js

  return (
    <group key={`nature-${levelVersion}`}>
      <instancedMesh ref={trunkRef} args={[null, null, trees.length]}>
        <cylinderGeometry args={[0.16, 0.34, 4.8, 7]} />
        <meshLambertMaterial color={levelCfg.palette.trunk} />
      </instancedMesh>
      {cardRefs.map((ref, i) => (
        <instancedMesh key={i} ref={ref} args={[null, null, trees.length]}>
          <planeGeometry args={[1, 1]} />
          <meshLambertMaterial
            map={foliageTex}
            color={levelCfg.palette.foliage}
            alphaTest={0.46}
            side={THREE.DoubleSide}
          />
        </instancedMesh>
      ))}
      <instancedMesh ref={rockRef} args={[null, null, rocks.length]}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshLambertMaterial color={levelCfg.palette.rockMesh} />
      </instancedMesh>
    </group>
  );
}

/**
 * Start/Finish timber arch + glowing sequential trail checkpoint rings.
 */
function TrailCheckpoints({ carStateRef, levelVersion, levelCfg }) {
  const ringRefs = useRef([]);
  const startSign = useMemo(
    () =>
      createHighwaySignTexture(
        `LVL ${levelCfg.id}/15 • ${levelCfg.name.toUpperCase()}`,
        `${levelCfg.biome.toUpperCase()}  •  FINISH LAP FOR NEXT MAP`
      ),
    [levelCfg]
  );
  useEffect(() => () => startSign.dispose(), [startSign]);

  useFrame(({ clock }, dt) => {
    const pos = carStateRef.current.position;
    tickTrail(Math.min(dt, 0.05), pos.x, pos.z);
    const pulse = 1 + Math.sin(clock.elapsedTime * 4.5) * 0.07;

    for (let i = 0; i < CHECKPOINTS.length; i++) {
      const m = ringRefs.current[i];
      if (!m) continue;
      const isNext = i === trailState.nextCp;
      m.visible = isNext;
      if (isNext) m.scale.setScalar(pulse);
    }
  });

  const start = CHECKPOINTS[0];
  const startY = getTerrainHeight(start.x, start.z);

  return (
    <group key={`cps-${levelVersion}`}>
      {/* Rustic Start/Finish Gantry */}
      <group position={[start.x, startY, start.z]} rotation={[0, start.heading, 0]}>
        {[-6.2, 6.2].map((x) => (
          <mesh key={x} position={[x, 3.2, 0]}>
            <cylinderGeometry args={[0.22, 0.3, 6.4, 8]} />
            <meshStandardMaterial color="#4e3521" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 6.1, 0]}>
          <boxGeometry args={[13.8, 1.9, 0.28]} />
          <meshStandardMaterial color="#0e5233" roughness={0.55} />
        </mesh>
        <mesh position={[0, 6.1, 0.16]}>
          <planeGeometry args={[13.2, 1.68]} />
          <meshBasicMaterial map={startSign} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Active Checkpoint Beacon (only next target visible -> clean, zero visual clutter!) */}
      {CHECKPOINTS.map((cp, i) => {
        const y = getTerrainHeight(cp.x, cp.z);
        return (
          <mesh
            key={cp.index}
            ref={(el) => { ringRefs.current[i] = el; }}
            position={[cp.x, y + 3.6, cp.z]}
            rotation={[0, cp.heading, 0]}
            visible={i === trailState.nextCp}
          >
            <torusGeometry args={[4.4, 0.26, 12, 36]} />
            <meshBasicMaterial color={cp.isStart ? '#22c55e' : '#f59e0b'} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Dedicated scenic road connecting City East Highway (x=118) to the Off-Road Check-In Gate (x=186),
 * complete with a closed sliding security gate + boom barrier + guard cabin!
 */
function ConnectorRoadAndGate({ carStateRef, gateStatesRef }) {
  const roadSeg = useMemo(() => createRoadSegmentTextures(3), []);
  const gateSign = useMemo(
    () => createHighwaySignTexture('GHAT OFF-ROAD TRAIL', 'STOP AT GATE  •  VISITOR CHECK-IN'),
    []
  );
  const gateLeftRef = useRef();
  const gateRightRef = useRef();
  const boomArmRef = useRef();
  const signalMatRef = useRef();

  useEffect(() => {
    return () => {
      gateSign.dispose();
    };
  }, [gateSign]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const cp = carStateRef?.current?.position;
    const speed = Math.abs(carStateRef?.current?.speed || 0);

    // Trigger visitor name prompt when car stops in front of the closed gate!
    if (cp) {
      const nearGateFront =
        cp.x >= ISLAND.gateX - 20 &&
        cp.x <= ISLAND.gateX + 1 &&
        Math.abs(cp.z) <= 9.5;

      if (!offroadGate.unlocked && nearGateFront && speed < 2.2) {
        if (!offroadGate.dismissedOnce) {
          offroadGate.promptOpen = true;
        }
      } else if (!nearGateFront) {
        offroadGate.dismissedOnce = false;
        if (offroadGate.promptOpen) offroadGate.promptOpen = false;
      }
    }

    const targetOpen = offroadGate.unlocked ? 1 : 0;
    offroadGate.openAmount = THREE.MathUtils.lerp(
      offroadGate.openAmount,
      targetOpen,
      1 - Math.exp(-4.0 * dt)
    );

    if (gateStatesRef?.current) {
      gateStatesRef.current.offroadGate = offroadGate.openAmount > 0.62;
    }

    const slide = offroadGate.openAmount * 6.4;
    if (gateLeftRef.current) gateLeftRef.current.position.z = -3.4 - slide;
    if (gateRightRef.current) gateRightRef.current.position.z = 3.4 + slide;
    if (boomArmRef.current) boomArmRef.current.rotation.x = offroadGate.openAmount * (Math.PI * 0.49);
    if (signalMatRef.current) {
      signalMatRef.current.color.set(offroadGate.openAmount > 0.62 ? '#22c55e' : '#ef4444');
    }
  });

  const barOffsets = [-2.8, -2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1, 2.8];

  const renderLeaf = (ref) => (
    <group ref={ref}>
      <mesh position={[0, 2.75, 0]}>
        <boxGeometry args={[0.16, 0.16, 6.7]} />
        <meshStandardMaterial color="#1f2329" metalness={0.8} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.16, 0.48, 6.7]} />
        <meshStandardMaterial color="#1f2329" metalness={0.8} roughness={0.36} />
      </mesh>
      {barOffsets.map((bz) => (
        <mesh key={bz} position={[0, 1.6, bz]}>
          <boxGeometry args={[0.08, 2.2, 0.08]} />
          <meshStandardMaterial color="#272c33" metalness={0.82} roughness={0.34} />
        </mesh>
      ))}
      <mesh position={[-0.09, 1.55, 0]}>
        <boxGeometry args={[0.03, 0.14, 6.6]} />
        <meshStandardMaterial color="#d97706" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );

  return (
    <group name="offroad-connector-and-gate">
      {/* Dedicated asphalt connector road (x: 127..186, width 17m) */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[156.5, 0.032, 0]} receiveShadow>
        <planeGeometry args={[17.2, 60]} />
        <meshStandardMaterial
          map={roadSeg.colorMap}
          roughnessMap={roadSeg.roughnessMap}
          bumpMap={roadSeg.bumpMap}
          bumpScale={0.04}
          roughness={0.88}
        />
      </mesh>

      {/* Subtle dirt apron transition immediately past the gate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[189, 0.038, 0]}>
        <planeGeometry args={[10, 17]} />
        <meshStandardMaterial color="#7d5232" roughness={0.96} />
      </mesh>

      {/* Wooden/steel roadside guardrails along both sides of connector road */}
      {[-9.2, 9.2].map((rz) => (
        <group key={rz}>
          <mesh position={[156.5, 0.58, rz]}>
            <boxGeometry args={[59, 0.34, 0.22]} />
            <meshStandardMaterial color="#8d949c" metalness={0.58} roughness={0.52} />
          </mesh>
          {[132, 144, 156, 168, 178].map((px) => (
            <mesh key={px} position={[px, 0.45, rz]}>
              <cylinderGeometry args={[0.09, 0.11, 0.9, 6]} />
              <meshStandardMaterial color="#4b3624" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Painted STOP line before the gate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[179.5, 0.052, 0]}>
        <planeGeometry args={[0.8, 15.6]} />
        <meshBasicMaterial color="#f8fafc" transparent opacity={0.85} />
      </mesh>

      {/* Closed Off-Road Check-In Gate at x = 186 */}
      <group position={[ISLAND.gateX, 0, 0]}>
        {/* Side fence wings joining valley rim */}
        {[-12.2, 12.2].map((wz) => (
          <mesh key={`wing-${wz}`} position={[0, 1.5, wz]}>
            <boxGeometry args={[0.7, 3.0, 9.6]} />
            <meshStandardMaterial color="#9e988e" roughness={0.86} />
          </mesh>
        ))}

        {/* Stone entrance pillars */}
        {[-7.2, 7.2].map((pz) => (
          <group key={pz} position={[0, 0, pz]}>
            <mesh position={[0, 2.9, 0]}>
              <boxGeometry args={[1.55, 5.8, 1.55]} />
              <meshStandardMaterial color="#7d776e" roughness={0.84} />
            </mesh>
            <mesh position={[0, 5.95, 0]}>
              <boxGeometry args={[1.8, 0.34, 1.8]} />
              <meshStandardMaterial color="#3c4046" roughness={0.72} />
            </mesh>
          </group>
        ))}

        {/* Overhead timber arch & check-in signboard */}
        <mesh position={[0, 5.7, 0]}>
          <boxGeometry args={[1.1, 0.85, 16.0]} />
          <meshStandardMaterial color="#3b2819" roughness={0.78} />
        </mesh>
        <mesh position={[-0.65, 6.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[11.4, 2.9]} />
          <meshBasicMaterial map={gateSign} side={THREE.DoubleSide} />
        </mesh>

        {/* Gate status LED indicator */}
        <mesh position={[-0.85, 3.6, 7.2]}>
          <boxGeometry args={[0.16, 0.42, 0.42]} />
          <meshBasicMaterial ref={signalMatRef} color="#ef4444" />
        </mesh>

        {/* Security Check-In Cabin */}
        <group position={[-2.6, 0, 10.6]}>
          <mesh position={[0, 1.45, 0]}>
            <boxGeometry args={[3.0, 2.9, 3.0]} />
            <meshStandardMaterial color="#d4cec3" roughness={0.85} />
          </mesh>
          <mesh position={[0, 3.0, 0]}>
            <boxGeometry args={[3.5, 0.28, 3.5]} />
            <meshStandardMaterial color="#3f444a" roughness={0.72} />
          </mesh>
          <mesh position={[-1.53, 1.7, 0]}>
            <boxGeometry args={[0.06, 1.1, 1.9]} />
            <meshStandardMaterial color="#2f4354" roughness={0.18} metalness={0.65} />
          </mesh>
        </group>

        {/* Dual Sliding Steel Gates + Lifting Boom Barrier */}
        {renderLeaf(gateLeftRef)}
        {renderLeaf(gateRightRef)}
        <group position={[-0.95, 1.2, 6.6]}>
          <mesh position={[0, -0.6, 0]}>
            <boxGeometry args={[0.45, 1.2, 0.45]} />
            <meshStandardMaterial color="#d97706" roughness={0.55} />
          </mesh>
          <group ref={boomArmRef}>
            <mesh position={[0, 0, -6.2]}>
              <boxGeometry args={[0.14, 0.16, 12.4]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.45} />
            </mesh>
            <mesh position={[-0.08, 0, -6.2]}>
              <boxGeometry args={[0.02, 0.16, 5.2]} />
              <meshStandardMaterial color="#dc2626" roughness={0.5} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function OffroadIsland({ carStateRef, gateStatesRef }) {
  const woodTex = useMemo(() => createWoodPlankTexture(), []);
  const [levelVersion, setLevelVersion] = useState(trailState.version);

  useEffect(() => {
    const id = setInterval(() => {
      if (trailState.version !== levelVersion) {
        setLevelVersion(trailState.version);
      }
    }, 120);
    return () => clearInterval(id);
  }, [levelVersion]);

  useEffect(() => () => woodTex.dispose(), [woodTex]);
  const levelCfg = getActiveLevel();

  return (
    <group name="offroad-mountain-island">
      <ConnectorRoadAndGate carStateRef={carStateRef} gateStatesRef={gateStatesRef} />
      <SculptedTerrainMesh levelVersion={levelVersion} levelCfg={levelCfg} />
      <MountainRiverWater levelCfg={levelCfg} />
      {JUMPS.map((jump, i) => (
        <TrailJumpRamp key={`${levelVersion}-${i}`} jump={jump} woodTex={woodTex} />
      ))}
      <MountainNature levelVersion={levelVersion} levelCfg={levelCfg} />
      <TrailCheckpoints carStateRef={carStateRef} levelVersion={levelVersion} levelCfg={levelCfg} />
    </group>
  );
}
