import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import StuntPark from './StuntPark';
import { DISTRICTS } from '../data/portfolio';
import {
  createDayBuildingTexture,
  createGrassTexture,
  createHighwaySignTexture,
  createRealisticFoliageTexture,
  createRoadSegmentTextures,
  createWaterRippleTexture,
  seededRandom,
} from '../utils/textures';

/**
 * Photographic Rayleigh-inspired golden-afternoon sky dome shader.
 */
function RealisticDaylightSky() {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(0.52, 0.34, -0.78).normalize() },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vWorldPos;
        uniform vec3 uSunDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);

          vec3 zenith = vec3(0.28, 0.46, 0.68);
          vec3 mid = vec3(0.56, 0.69, 0.81);
          vec3 horizon = vec3(0.86, 0.87, 0.85);
          vec3 warmHorizon = vec3(0.94, 0.86, 0.74);

          float sunDot = max(dot(dir, uSunDir), 0.0);
          vec3 hz = mix(horizon, warmHorizon, pow(sunDot, 2.0) * 0.72);

          vec3 col = mix(hz, mid, smoothstep(0.0, 0.24, h));
          col = mix(col, zenith, smoothstep(0.22, 0.82, h));

          if (h > 0.05) {
            vec2 cuv = dir.xz / (h + 0.28) * 1.45;
            float n = noise(cuv) * 0.6 + noise(cuv * 2.3) * 0.28 + noise(cuv * 5.0) * 0.12;
            float cloudMask = smoothstep(0.56, 0.82, n) * smoothstep(0.05, 0.22, h);
            vec3 cloudCol = mix(vec3(0.82, 0.84, 0.86), vec3(0.97, 0.94, 0.88), pow(sunDot, 1.5) * 0.65);
            col = mix(col, cloudCol, cloudMask * 0.58);
          }

          col += vec3(1.0, 0.92, 0.78) * pow(sunDot, 16.0) * 0.28;
          col += vec3(1.0, 0.96, 0.88) * smoothstep(0.9965, 0.9992, sunDot) * 1.1;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh material={material} scale={[1250, 1250, 1250]}>
      <sphereGeometry args={[1, 32, 24]} />
    </mesh>
  );
}

/**
 * Distant natural hazy hills ring enveloping BOTH the curved Grand Boulevard
 * and the integrated East Off-Road Mountain Valley!
 */
function DistantHills() {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(540, 620, 64, 72, 1, true);
    const pos = g.attributes.position;
    const rand = seededRandom(303);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const a = Math.atan2(z, x);
        const ridge = Math.sin(a * 5) * 18 + Math.cos(a * 11 + 1.2) * 10 + (rand() - 0.5) * 5;
        pos.setY(i, 18 + Math.max(0, ridge));
      }
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} position={[120, 14, 0]}>
      <meshLambertMaterial color="#7e8880" side={THREE.BackSide} />
    </mesh>
  );
}

/**
 * Iconic Central Roundabout Monument with sparkling animated turquoise reflecting pool
 * and brushed-gold floating VR sculptural ring!
 */
function CentralFountainPlaza() {
  const waterTex = useMemo(() => createWaterRippleTexture(), []);
  const ringRef = useRef();

  // Shared waterTex cached in src/utils/textures.js

  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, 0.05);
    waterTex.offset.x = (waterTex.offset.x + d * 0.05) % 1;
    waterTex.offset.y = (waterTex.offset.y + d * 0.07) % 1;
    if (ringRef.current) ringRef.current.rotation.y = clock.elapsedTime * 0.4;
  });

  return (
    <group>
      {/* Roundabout circular asphalt road (r: 11.2..22.8) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.052, 0]} receiveShadow>
        <ringGeometry args={[11.2, 22.8, 64]} />
        <meshStandardMaterial color="#34373e" roughness={0.88} />
      </mesh>
      {/* Painted white outer edge ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.072, 0]}>
        <ringGeometry args={[22.1, 22.45, 64]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.72} />
      </mesh>

      {/* Stepped stone plaza island */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[10.8, 11.2, 0.5, 48]} />
        <meshStandardMaterial color="#cdc7bc" roughness={0.82} />
      </mesh>
      {/* Sparkling turquoise reflecting pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.54, 0]}>
        <circleGeometry args={[9.0, 48]} />
        <meshStandardMaterial
          map={waterTex}
          color="#38b6cf"
          roughness={0.1}
          metalness={0.35}
        />
      </mesh>
      {/* Inner marble pedestal & floating brushed-gold sculptural ring */}
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[2.1, 2.8, 1.7, 24]} />
        <meshStandardMaterial color="#e5e0d5" roughness={0.62} />
      </mesh>
      <group ref={ringRef} position={[0, 5.2, 0]}>
        <mesh>
          <torusGeometry args={[2.6, 0.34, 16, 48]} />
          <meshStandardMaterial color="#d4af37" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.65, 0.18, 12, 36]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.65} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Curved Grand Ring Boulevard (R = 72m) + 4 Radial Avenues + East Off-Road Connector exit!
 */
function GrandCurvedBoulevard() {
  const grassTex = useMemo(() => createGrassTexture(), []);
  const roadSeg = useMemo(() => createRoadSegmentTextures(3), []);
  const signOffroad = useMemo(
    () => createHighwaySignTexture('OFF-ROAD TRAIL \u2191', 'CHECK-IN GATE \u2022 70m AHEAD'),
    []
  );

  useEffect(() => {
    return () => {
      signOffroad.dispose();
    };
  }, [signOffroad]);

  const dashRef = useRef();

  // 72 painted dashed amber center markings curving around R = 72m (1 single InstancedMesh draw call!)
  useEffect(() => {
    if (!dashRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 72, 0.078, Math.sin(a) * 72);
      dummy.rotation.set(-Math.PI / 2, 0, -a);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dashRef.current.setMatrixAt(i, dummy.matrix);
    }
    dashRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* Expansive olive meadow ground with solid collider */}
      <RigidBody type="fixed" colliders={false} friction={1.0}>
        <CuboidCollider args={[520, 0.5, 420]} position={[140, -0.5, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[140, 0, 0]}>
          <planeGeometry args={[1100, 900]} />
          <meshLambertMaterial map={grassTex} />
        </mesh>
      </RigidBody>

      {/* Main Grand Curved Ring Road (r: 63..81) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]} receiveShadow>
        <ringGeometry args={[63, 81, 96]} />
        <meshStandardMaterial color="#34373e" roughness={0.88} metalness={0.04} />
      </mesh>
      {/* Clean white inner & outer shoulder rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.068, 0]}>
        <ringGeometry args={[63.6, 64.0, 96]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.72} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.068, 0]}>
        <ringGeometry args={[80.0, 80.4, 96]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.72} />
      </mesh>

      {/* Curved dashed amber centerline around R = 72m (1 draw call!) */}
      <instancedMesh ref={dashRef} args={[null, null, 72]} frustumCulled={false}>
        <planeGeometry args={[0.38, 3.1]} />
        <meshBasicMaterial color="#e5b84b" transparent opacity={0.78} />
      </instancedMesh>

      {/* 4 Sweeping Radial Boulevards flush-joined between Roundabout (r=22.6) and Ring Road (r=63.2) — ZERO Z-fighting! */}
      {[
        { x: 0, z: -42.9, rotZ: 0 },
        { x: 0, z: 42.9, rotZ: 0 },
        { x: -42.9, z: 0, rotZ: Math.PI / 2 },
        { x: 42.9, z: 0, rotZ: Math.PI / 2 },
      ].map((seg, i) => (
        <mesh
          key={`rad-${i}`}
          rotation={[-Math.PI / 2, 0, seg.rotZ]}
          position={[seg.x, 0.024, seg.z]}
          receiveShadow
        >
          <planeGeometry args={[16.5, 40.8]} />
          <meshStandardMaterial
            map={roadSeg.colorMap}
            roughnessMap={roadSeg.roughnessMap}
            bumpMap={roadSeg.bumpMap}
            bumpScale={0.04}
            roughness={0.88}
          />
        </mesh>
      ))}

      {/* East Exit Road flush-joined from Ring Road outer edge (x=80.6) to Connector Road (x=127.5) */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[104, 0.024, 0]} receiveShadow>
        <planeGeometry args={[17.2, 47.4]} />
        <meshStandardMaterial
          map={roadSeg.colorMap}
          roughnessMap={roadSeg.roughnessMap}
          bumpMap={roadSeg.bumpMap}
          bumpScale={0.04}
          roughness={0.88}
        />
      </mesh>

      {/* Highway Direction Gantry pointing east onto the Off-Road Trail! */}
      <group position={[118, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {[-10.4, 10.4].map((x) => (
          <mesh key={x} position={[x, 4.5, 0]}>
            <cylinderGeometry args={[0.19, 0.27, 9.0, 7]} />
            <meshStandardMaterial color="#6e7680" metalness={0.68} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 8.6, 0]}>
          <boxGeometry args={[21.8, 0.42, 0.5]} />
          <meshStandardMaterial color="#6e7680" metalness={0.68} roughness={0.45} />
        </mesh>
        <mesh position={[0, 8.7, 0.34]}>
          <boxGeometry args={[11.2, 2.9, 0.14]} />
          <meshStandardMaterial color="#0e5233" roughness={0.55} />
        </mesh>
        <mesh position={[0, 8.7, 0.44]}>
          <planeGeometry args={[10.8, 2.65]} />
          <meshBasicMaterial map={signOffroad} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Subtle circular outer curb edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[122.6, 123.4, 96, 1, 0.09, Math.PI * 2 - 0.18]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Varied non-boxy outer architectural skyline (cylindrical & hexagonal towers)
 * placed organically around the distant horizon — leaving East Off-Road Valley completely open!
 */
function OrganicOuterSkyline() {
  const glassTex = useMemo(() => createDayBuildingTexture('glass', 11), []);
  const whiteTex = useMemo(() => createDayBuildingTexture('white', 33), []);
  const cylRef = useRef();
  const hexRef = useRef();

  const { cyls, hexs } = useMemo(() => {
    const rand = seededRandom(808);
    const cList = [];
    const hList = [];
    for (let i = 0; i < 42; i++) {
      const angle = (i / 42) * Math.PI * 2 + (rand() - 0.5) * 0.08;
      const dist = 148 + rand() * 56;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (x > 110 && Math.abs(z) < 142) continue; // Keep Off-Road road & valley open!
      const item = { x, z, r: 7 + rand() * 6.5, h: 24 + rand() * 52 };
      if (i % 2 === 0) cList.push(item);
      else hList.push(item);
    }
    return { cyls: cList, hexs: hList };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    cyls.forEach((t, i) => {
      dummy.position.set(t.x, t.h / 2, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(t.r, t.h, t.r);
      dummy.updateMatrix();
      cylRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (cylRef.current) {
      cylRef.current.instanceMatrix.needsUpdate = true;
      cylRef.current.computeBoundingSphere?.();
    }

    hexs.forEach((t, i) => {
      dummy.position.set(t.x, t.h / 2, t.z);
      dummy.rotation.set(0, i * 0.4, 0);
      dummy.scale.set(t.r, t.h, t.r);
      dummy.updateMatrix();
      hexRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (hexRef.current) {
      hexRef.current.instanceMatrix.needsUpdate = true;
      hexRef.current.computeBoundingSphere?.();
    }
  }, [cyls, hexs]);

  // Shared glassTex/whiteTex cached in src/utils/textures.js

  return (
    <group>
      <instancedMesh ref={cylRef} args={[null, null, cyls.length]}>
        <cylinderGeometry args={[0.85, 1, 1, 20]} />
        <meshLambertMaterial map={glassTex} />
      </instancedMesh>
      <instancedMesh ref={hexRef} args={[null, null, hexs.length]}>
        <cylinderGeometry args={[0.92, 1, 1, 6]} />
        <meshLambertMaterial map={whiteTex} />
      </instancedMesh>
    </group>
  );
}

/**
 * Lush leafy trees lining the Grand Ring Boulevard & meadows (clear of all roads & landmarks!).
 */
function BoulevardTrees() {
  const foliageTex = useMemo(() => createRealisticFoliageTexture(), []);
  const trunkRef = useRef();
  const cardRefs = [useRef(), useRef(), useRef()];

  const trees = useMemo(() => {
    const rand = seededRandom(505);
    const list = [];

    // Ring boulevard outer tree canopy (r ~ 86..118)
    for (let i = 0; i < 140 && list.length < 95; i++) {
      const a = rand() * Math.PI * 2;
      const dist = 85 + rand() * 34;
      const x = Math.cos(a) * dist;
      const z = Math.sin(a) * dist;
      if (x > 74 && Math.abs(z) < 14) continue; // Keep east exit open
      if (DISTRICTS.some((d) => Math.hypot(x - d.position[0], z - d.position[2]) < 19.5)) continue;
      list.push({ x, z, s: 0.9 + rand() * 0.55, rot: rand() * Math.PI * 2 });
    }

    // Scenic inner green meadow accents (avoid radial roads, roundabout, parking & stunt park)
    for (let i = 0; i < 36 && list.length < 115; i++) {
      const a = rand() * Math.PI * 2;
      const dist = 29 + rand() * 28;
      const x = Math.cos(a) * dist;
      const z = Math.sin(a) * dist;
      if (Math.abs(x) < 12 || Math.abs(z) < 12) continue;
      if (x > 10 && x < 50 && z > 10 && z < 50) continue; // Parking lot
      if (x < -10 && x > -50 && z < -10 && z > -50) continue; // Ramps
      if (x > 10 && x < 50 && z < -10 && z > -50) continue; // Bridge
      list.push({ x, z, s: 0.85 + rand() * 0.5, rot: rand() * Math.PI * 2 });
    }
    return list;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach((tr, i) => {
      dummy.position.set(tr.x, 2.2 * tr.s, tr.z);
      dummy.rotation.set(0, tr.rot, 0);
      dummy.scale.set(tr.s, tr.s, tr.s);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      const cy = 5.1 * tr.s;
      const cs = 5.8 * tr.s;
      [0, Math.PI / 2].forEach((a, idx) => {
        dummy.position.set(tr.x, cy, tr.z);
        dummy.rotation.set(0, tr.rot + a, 0);
        dummy.scale.set(cs, cs * 0.92, 1);
        dummy.updateMatrix();
        cardRefs[idx].current?.setMatrixAt(i, dummy.matrix);
      });
      dummy.position.set(tr.x, 6.0 * tr.s, tr.z);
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
  }, [trees]);

  // Shared foliageTex cached in src/utils/textures.js

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[null, null, trees.length]}>
        <cylinderGeometry args={[0.16, 0.34, 4.4, 7]} />
        <meshLambertMaterial color="#4a3c31" />
      </instancedMesh>
      {cardRefs.map((ref, idx) => (
        <instancedMesh key={idx} ref={ref} args={[null, null, trees.length]}>
          <planeGeometry args={[1, 1]} />
          <meshLambertMaterial
            map={foliageTex}
            alphaTest={0.46}
            side={THREE.DoubleSide}
          />
        </instancedMesh>
      ))}
    </group>
  );
}

/**
 * Curved Grand Boulevard City Environment (zero rigid boxy grid!).
 */
export default function City() {
  return (
    <group name="grand-ring-boulevard-city">
      <RealisticDaylightSky />
      <DistantHills />
      <GrandCurvedBoulevard />
      <CentralFountainPlaza />
      <StuntPark />
      <OrganicOuterSkyline />
      <BoulevardTrees />
    </group>
  );
}
