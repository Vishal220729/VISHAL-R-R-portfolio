import React, { useMemo, useRef, useEffect, useCallback, Component } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { DISTRICTS } from '../data/portfolio';

import { game, hitsObstacle, registerHit } from '../game/parking';
import {
  ISLAND,
  getOffroadSurface,
  getTerrainHeight,
  getTerrainNormal,
  isInOffroad,
  isOnConnectorRoad,
  offroadGate,
} from '../game/offroad';
import { getStuntHeight, getStuntNormal, isNearStuntArea } from '../game/stunt';

const MODEL_URL = '/models/Fortuner.glb';
useGLTF.preload(MODEL_URL);

const HIDDEN_INTERIOR_MATS = new Set([
  'stitch',
  'decal_int',
  'black_int',
  'black_metallic_int',
  'black_second_int',
  'leather',
  'chrome_int',
  'acnt_int',
  'leather_123_all',
  'plastic_egg',
  'leather_egg',
  'seatbelt',
  'seat_leather',
]);

// Disable R3F pointer raycasting on car meshes so mouse moves never test car triangles on CPU!
const NO_RAYCAST = () => null;

// Spawn inside the northbound South Radial Avenue facing the Central Fountain Plaza (-Z)
const SPAWN_POS = [2.2, 0.72, 38.0];
const TARGET_LENGTH = 4.8; // Exact real Toyota Fortuner length in meters
const COLLIDER_HALF_HEIGHT = 0.72; // Collider bottom sits at local y = -0.72

const MAX_SPEED = 45;
const BOOST_SPEED = 52;
const REVERSE_MAX = -9;
const ACCEL_LOW = 9;
const ACCEL_HIGH = 2.5;
const BRAKE_DECEL = 34;
const COAST_DRAG = 1.6;
const OFFROAD_DRAG = 5;
const TIRE_GRIP_NORMAL = 10;
const TIRE_GRIP_DRIFT = 2.5;

/**
 * Checks whether (x, z) is on the curved Grand Ring Boulevard, Central Roundabout,
 * 4 radial avenues, or East Off-Road Connector Road.
 */
function isOnPavedRoad(x, z) {
  if (isOnConnectorRoad(x, z)) return true;
  const r = Math.hypot(x, z);
  if (r >= 11 && r <= 23.2) return true; // Roundabout road
  if (r >= 62.5 && r <= 81.5) return true; // Grand Ring Boulevard
  if (r <= 65 && (Math.abs(x) <= 8.8 || Math.abs(z) <= 8.8)) return true; // 4 radial avenues
  return Math.abs(x) <= 51 && Math.abs(z) <= 51;
}

/**
 * Smooth Radial & Open-Plaza Collision Guard for the curved Grand Ring Boulevard:
 * - Central Fountain Plaza monument plinth (r < 11.4m)
 * - 6 unique architectural landmark footprints (r < 10.6m around each building)
 * - Outer circular curb boundary (r > 121.5m), OPEN east at z: -7.8..7.8 for Off-Road Trail
 * - Closed Off-Road Check-In Gate at x = 186
 */
const POSTS = [
  [-48, -10.5], [-18, -10.5], [21, 49], [118, -10.4], [118, 10.4],
];

function carHits(x, z, heading, gates) {
  return [-1.5, 0, 1.5].filter((o) =>
    isBlockedByWallOrBuilding(x - Math.sin(heading) * o, z - Math.cos(heading) * o, gates) ||
    hitsObstacle(x - Math.sin(heading) * o, z - Math.cos(heading) * o)
  ).length;
}

function isBlockedByWallOrBuilding(x, z, gateStates) {
  // East connector road corridor (x: 84..186) leading to the Off-Road Check-In Gate
  if (x > 120) {
    if (Math.abs(z) > 7.8) return true;
    if (x > 184.2 && !gateStates?.offroadGate) return true;
    return false;
  }

  // Central Fountain Monument plinth
  const rCenter = Math.hypot(x, z);
  if (rCenter < 11.4) return true;

  // Outer curved city boundary (OPEN east at z: -7.8..7.8 for Off-Road Trail)
  if (rCenter > 121.5 && !(x > 80 && Math.abs(z) <= 7.8)) return true;

  // Sign gantry / parking posts
  if (POSTS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.15)) return true;

  // 6 unique radial landmark footprints
  return DISTRICTS.some((d) => {
    const [bx, , bz] = d.position;
    return Math.hypot(x - bx, z - bz) < (d.radius || 10.5);
  });
}

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Loads the real Toyota Fortuner 2021 GLB model, auto-normalizes scale/center/ground height
 * using THREE.Box3 so all 4 tires kiss the asphalt exactly, enhances sunny reflections/shadows,
 * and exposes live wheel nodes (WHEEL_RF, WHEEL_LF, WHEEL_RR, WHEEL_LR) + brake taillight material!
 */
function RealFortunerMesh({
  wheelNodesRef,
  brakeMatsRef,
  windowMatsRef,
  interiorMeshesRef,
  steerWheelRef,
  onDriverEye,
  onLoaded,
}) {
  const { scene } = useGLTF(MODEL_URL);

  const normalizedData = useMemo(() => {
    const clone = scene.clone(true);

    // 1. Rotate model so its +Z front faces our physics local -Z forward!
    const holder = new THREE.Group();
    const rotWrapper = new THREE.Group();
    rotWrapper.rotation.y = Math.PI;
    rotWrapper.add(clone);
    holder.add(rotWrapper);

    holder.updateMatrixWorld(true);

    // 2. Measure true bounding box & normalize to exact 4.80m real Fortuner length!
    const box = new THREE.Box3().setFromObject(holder);
    const size = new THREE.Vector3();
    box.getSize(size);

    const rawLength = Math.max(size.z, size.x, 0.001);
    const scale = TARGET_LENGTH / rawLength;

    rotWrapper.scale.setScalar(scale);
    holder.updateMatrixWorld(true);

    // Recompute scaled bounds to center X/Z and place bottom of tires flush at local y = -0.72!
    const scaledBox = new THREE.Box3().setFromObject(holder);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    rotWrapper.position.set(
      -scaledCenter.x,
      -COLLIDER_HALF_HEIGHT - scaledBox.min.y,
      -scaledCenter.z
    );
    holder.updateMatrixWorld(true);

    // 3. Performance-optimized materials:
    //  - Hide 114 unseen interior-only meshes (~38k more triangles & 114 draw calls saved!)
    //  - Smoke-tint factory SUV windows so exterior looks ultra-sleek & realistic
    //  - Disable raycast on every mesh so mousemove never stalls CPU
    //  - Deduplicate cloned materials via Map (~25 unique mats instead of 285!)
    const brakeMats = [];
    const windowMats = [];
    const interiorMeshes = [];
    const clonedMats = [];
    const matCache = new Map();
    clone.traverse((obj) => {
      if (obj.isMesh) {
        const rawMatName = obj.material?.name || '';
        const matName = rawMatName.toLowerCase();
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.raycast = NO_RAYCAST;

        if (HIDDEN_INTERIOR_MATS.has(matName)) {
          obj.visible = false;
          interiorMeshes.push(obj);
        }

        if (obj.material) {
          let mat = matCache.get(obj.material);
          if (!mat) {
            mat = obj.material.clone();
            matCache.set(obj.material, mat);
            clonedMats.push(mat);
            if (matName.includes('carpaint')) {
              mat.envMapIntensity = 1.35;
              if ('clearcoat' in mat) {
                mat.clearcoat = 1.0;
                mat.clearcoatRoughness = 0.08;
              }
            } else if (matName === 'windows_glass') {
              // Sleek factory-smoked glossy SUV glass outside (crystal clear inside Cockpit!)
              mat.color.set('#0e1726');
              mat.roughness = 0.08;
              mat.metalness = 0.88;
              mat.transparent = true;
              mat.opacity = 0.94;
              mat.envMapIntensity = 1.4;
              windowMats.push(mat);
            } else if (matName === 'r_glass' || matName === 'glass_decal') {
              windowMats.push(mat);
            } else if (matName.includes('chrome')) {
              mat.envMapIntensity = 1.4;
            }
            if (matName.includes('tailight') || matName.includes('taillight')) {
              brakeMats.push(mat);
            }
          }
          obj.material = mat;
        }
      }
    });

    // 4. Find separate wheel nodes + REAL steering wheel (STEER_HR) for spinning & Cockpit view!
    const wheels = ['WHEEL_LF', 'WHEEL_RF', 'WHEEL_LR', 'WHEEL_RR'].map((name) => {
      const node = clone.getObjectByName(name);
      return node
        ? {
            name,
            node,
            baseQuat: node.quaternion.clone(),
            isFront: name.endsWith('F'),
          }
        : null;
    }).filter(Boolean);

    const steerNode = clone.getObjectByName('STEER_HR');
    let steerInfo = null;
    let driverEye = new THREE.Vector3(0.37, 0.72, 0.25);
    if (steerNode) {
      steerInfo = { node: steerNode, baseQuat: steerNode.quaternion.clone() };
      holder.updateMatrixWorld(true);
      const steerBox = new THREE.Box3().setFromObject(steerNode);
      const steerCenter = new THREE.Vector3();
      steerBox.getCenter(steerCenter);
      // Natural driver eye position right behind & above the REAL Fortuner steering wheel!
      driverEye.set(steerCenter.x, steerCenter.y + 0.27, steerCenter.z + 0.44);
    }

    return { holder, wheels, brakeMats, windowMats, interiorMeshes, steerInfo, driverEye, clonedMats };
  }, [scene]);

  useEffect(() => {
    return () => {
      normalizedData.clonedMats.forEach((m) => m.dispose());
    };
  }, [normalizedData]);

  useEffect(() => {
    wheelNodesRef.current = normalizedData.wheels;
    brakeMatsRef.current = normalizedData.brakeMats;
    if (windowMatsRef) windowMatsRef.current = normalizedData.windowMats;
    if (interiorMeshesRef) interiorMeshesRef.current = normalizedData.interiorMeshes;
    if (steerWheelRef) steerWheelRef.current = normalizedData.steerInfo;
    onDriverEye?.(normalizedData.driverEye);
    onLoaded?.();
  }, [
    normalizedData,
    wheelNodesRef,
    brakeMatsRef,
    windowMatsRef,
    interiorMeshesRef,
    steerWheelRef,
    onDriverEye,
    onLoaded,
  ]);

  return <primitive object={normalizedData.holder} />;
}

/**
 * Minimal clean fallback silhouette while the 12MB Fortuner GLB streams & parses.
 */
function FortunerLoadingPlaceholder() {
  return (
    <group>
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[2.0, 0.9, 4.7]} />
        <meshStandardMaterial color="#3f3834" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.95, 0.3]} castShadow>
        <boxGeometry args={[1.82, 0.6, 2.8]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.3} />
      </mesh>
    </group>
  );
}

/**
 * Real Toyota Fortuner 2021 GLB SUV with full Rapier physics, real-road 2D tire grip/drift,
 * suspension weight transfer, rolling & steering GLB wheels, reactive brake taillights,
 * tire skid marks, and grounded highway driving feel!
 */
export default function Car({
  keysRef,
  touchControlsRef,
  carStateRef,
  gateStatesRef,
  isDrivingEnabled,
  cameraAngle = 'chase',
  resetCount,
  onSpeedChange,
  onSurfaceChange,
  onModelReady,
}) {
  const rigidBodyRef = useRef();
  const visualGroupRef = useRef();
  const skidMeshRef = useRef();
  const splashMeshRef = useRef();
  const wheelNodesRef = useRef([]);
  const brakeMatsRef = useRef([]);
  const windowMatsRef = useRef([]);
  const interiorMeshesRef = useRef([]);
  const steerWheelRef = useRef(null);
  const loadedNotifiedRef = useRef(false);

  const handleDriverEye = useCallback((eyeVec) => {
    if (carStateRef?.current && eyeVec) {
      if (!carStateRef.current.driverEye) {
        carStateRef.current.driverEye = new THREE.Vector3();
      }
      carStateRef.current.driverEye.copy(eyeVec);
    }
  }, [carStateRef]);

  // Toggle REAL 3D Fortuner interior & crystal-clear windshield glass for Cockpit drive!
  useEffect(() => {
    const isCockpit = cameraAngle === 'cockpit';
    if (visualGroupRef.current) {
      visualGroupRef.current.visible = true;
    }
    for (const mesh of interiorMeshesRef.current) {
      mesh.visible = isCockpit;
    }
    for (const mat of windowMatsRef.current) {
      const n = (mat.name || '').toLowerCase();
      if (n === 'windows_glass') {
        mat.opacity = isCockpit ? 0.04 : 0.94;
        mat.depthWrite = !isCockpit;
      } else {
        mat.transparent = isCockpit ? true : mat.transparent;
        mat.opacity = isCockpit ? 0.12 : 1.0;
      }
      mat.needsUpdate = true;
    }
  }, [cameraAngle]);

  const headingRef = useRef(0);
  const velXRef = useRef(0);
  const velZRef = useRef(0);
  const airVyRef = useRef(0);
  const airYRef = useRef(SPAWN_POS[1]);
  const prevSlopeVyRef = useRef(0);
  const groundNormalRef = useRef(new THREE.Vector3(0, 1, 0));
  const targetNormalRef = useRef(new THREE.Vector3(0, 1, 0));
  const normScratchRef = useRef(new THREE.Vector3(0, 1, 0));
  const steerInputSmoothRef = useRef(0);
  const wheelSpinRef = useRef(0);
  const lastReportedSpeedRef = useRef(-1);
  const lastSurfaceRef = useRef('asphalt');
  const skidIndexRef = useRef(0);
  const skidCooldownRef = useRef(0);
  const splashCooldownRef = useRef(0);
  const splashPoolRef = useRef(
    Array.from({ length: 56 }, () => ({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.6, size: 0.45 }))
  );
  const splashCursorRef = useRef(0);
  const splashColor = useMemo(() => new THREE.Color(), []);

  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const slopeQuat = useMemo(() => new THREE.Quaternion(), []);
  const spinQuat = useMemo(() => new THREE.Quaternion(), []);
  const steerQuat = useMemo(() => new THREE.Quaternion(), []);
  const cockpitSteerQuat = useMemo(() => new THREE.Quaternion(), []);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const xAxis = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const zAxis = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const maxSkids = 160;
  const maxSplashes = 56;

  useEffect(() => {
    if (!skidMeshRef.current && !splashMeshRef.current) return;
    dummy.position.set(0, -10, 0);
    dummy.scale.set(0, 0, 0);
    dummy.updateMatrix();
    if (skidMeshRef.current) {
      for (let i = 0; i < maxSkids; i++) {
        skidMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      skidMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (splashMeshRef.current) {
      for (let i = 0; i < maxSplashes; i++) {
        splashMeshRef.current.setMatrixAt(i, dummy.matrix);
        splashMeshRef.current.setColorAt(i, splashColor.set('#c48f60'));
      }
      splashMeshRef.current.instanceMatrix.needsUpdate = true;
      if (splashMeshRef.current.instanceColor) splashMeshRef.current.instanceColor.needsUpdate = true;
    }
  }, [dummy, splashColor]);

  useEffect(() => {
    if (!rigidBodyRef.current) return;
    rigidBodyRef.current.setTranslation({ x: SPAWN_POS[0], y: SPAWN_POS[1], z: SPAWN_POS[2] }, true);
    rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    rigidBodyRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
    headingRef.current = 0;
    velXRef.current = 0;
    velZRef.current = 0;
    airVyRef.current = 0;
    airYRef.current = SPAWN_POS[1];
    prevSlopeVyRef.current = 0;
    groundNormalRef.current.set(0, 1, 0);
    lastSurfaceRef.current = 'asphalt';
    steerInputSmoothRef.current = 0;
    onSurfaceChange?.('asphalt');
    tempQuat.setFromAxisAngle(upAxis, 0);
    rigidBodyRef.current.setRotation(
      { x: tempQuat.x, y: tempQuat.y, z: tempQuat.z, w: tempQuat.w },
      true
    );
    if (carStateRef.current) {
      carStateRef.current.position.set(...SPAWN_POS);
      carStateRef.current.heading = 0;
      carStateRef.current.speed = 0;
      carStateRef.current.braking = false;
      carStateRef.current.drifting = false;
      carStateRef.current.onRoad = true;
    }
  }, [resetCount, carStateRef, tempQuat, upAxis]);

  useFrame((state, rawDelta) => {
    const body = rigidBodyRef.current;
    if (!body) return;

    if (game.teleport) {
      const [x, z, h] = game.teleport;
      const ty = isInOffroad(x) ? getTerrainHeight(x, z) + COLLIDER_HALF_HEIGHT : SPAWN_POS[1];
      body.setTranslation({ x, y: ty, z }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      tempQuat.setFromAxisAngle(upAxis, h);
      body.setRotation(
        { x: tempQuat.x, y: tempQuat.y, z: tempQuat.z, w: tempQuat.w },
        true
      );
      headingRef.current = h;
      velXRef.current = 0;
      velZRef.current = 0;
      airVyRef.current = 0;
      airYRef.current = ty;
      prevSlopeVyRef.current = 0;
      groundNormalRef.current.set(0, 1, 0);
      steerInputSmoothRef.current = 0;
      carStateRef.current.position.set(x, ty, z);
      carStateRef.current.heading = h;
      carStateRef.current.speed = 0;
      carStateRef.current.lateralSpeed = 0;
      carStateRef.current.braking = false;
      carStateRef.current.drifting = false;
      game.teleport = null;
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // Skip physics/wheel/particle CPU work while parked on Hero or Focus panel!
    if (!isDrivingEnabled && Math.abs(velXRef.current) < 0.02 && Math.abs(velZRef.current) < 0.02) {
      return;
    }

    const kb = keysRef.current || {};
    const touch = touchControlsRef.current || {};

    const forward = isDrivingEnabled && (kb.forward || touch.forward);
    const backward = isDrivingEnabled && (kb.backward || touch.backward);
    const left = isDrivingEnabled && (kb.left || touch.left);
    const right = isDrivingEnabled && (kb.right || touch.right);
    const brake = isDrivingEnabled && (kb.brake || touch.brake);
    const boost = isDrivingEnabled && (kb.boost || false);

    const pos = body.translation();
    const linvel = body.linvel();
    const inOffroad = isInOffroad(pos.x);
    const surface = inOffroad ? getOffroadSurface(pos.x, pos.z) : 'asphalt';
    const onRoad = !inOffroad && isOnPavedRoad(pos.x, pos.z);

    if (surface !== lastSurfaceRef.current) {
      lastSurfaceRef.current = surface;
      onSurfaceChange?.(surface);
    }

    const fx = -Math.sin(headingRef.current);
    const fz = -Math.cos(headingRef.current);
    const rx = Math.cos(headingRef.current);
    const rz = -Math.sin(headingRef.current);

    let forwardSpeed = velXRef.current * fx + velZRef.current * fz;
    let lateralSpeed = velXRef.current * rx + velZRef.current * rz;

    const parkingOn = game.level !== null;
    const surfaceSpeedMul =
      surface === 'mud'
        ? boost ? 0.78 : 0.62
        : surface === 'water'
        ? boost ? 0.85 : 0.72
        : surface === 'grass'
        ? 0.78
        : surface === 'dirt'
        ? 0.9
        : onRoad
        ? 1
        : 0.85;
    const maxSpd = parkingOn ? 6 : (boost ? BOOST_SPEED : MAX_SPEED) * surfaceSpeedMul;
    const speedRatio = Math.min(1, Math.abs(forwardSpeed) / maxSpd);
    const accelForce = (parkingOn ? 0.45 : 1) * THREE.MathUtils.lerp(ACCEL_LOW, ACCEL_HIGH, speedRatio) * (boost ? 1.35 : 1);

    if (brake) {
      if (forwardSpeed > 0.65) forwardSpeed = Math.max(0, forwardSpeed - BRAKE_DECEL * dt);
      else if (forwardSpeed < -0.65) forwardSpeed = Math.min(0, forwardSpeed + BRAKE_DECEL * dt);
      else forwardSpeed = 0;
    } else if (forward) {
      forwardSpeed = Math.min(maxSpd, forwardSpeed + accelForce * dt);
    } else if (backward) {
      if (forwardSpeed > 0.8) forwardSpeed = Math.max(0, forwardSpeed - BRAKE_DECEL * 0.92 * dt);
      else forwardSpeed = Math.max(parkingOn ? -4 : REVERSE_MAX, forwardSpeed - ACCEL_LOW * 0.72 * dt);
    } else {
      const drag =
        surface === 'mud'
          ? 7.5
          : surface === 'water'
          ? 5.8
          : onRoad
          ? COAST_DRAG
          : OFFROAD_DRAG;
      if (forwardSpeed > 0) forwardSpeed = Math.max(0, forwardSpeed - drag * dt);
      else if (forwardSpeed < 0) forwardSpeed = Math.min(0, forwardSpeed + drag * dt);
    }

    if (parkingOn && game.status !== 'play') forwardSpeed = 0;

    const rawSteer = (left ? 1 : 0) - (right ? 1 : 0);
    steerInputSmoothRef.current = THREE.MathUtils.lerp(
      steerInputSmoothRef.current,
      rawSteer,
      1 - Math.exp(-(rawSteer !== 0 ? 10.5 : 13.5) * dt)
    );

    const lowSpeedRamp = Math.min(1, Math.abs(forwardSpeed) / 3.2);
    const isDrifting =
      (brake && Math.abs(forwardSpeed) > 7 && Math.abs(steerInputSmoothRef.current) > 0.25) ||
      Math.abs(lateralSpeed) > 4;

    const prevHeading = headingRef.current;
    // Calibrated bicycle model using ACTUAL speed (not maxSpd ratio!) so parking & hairpins keep full sharp lock!
    const absSpd = Math.abs(forwardSpeed);
    const highSpdT = Math.min(1, absSpd / 40);
    const maxWheelAngle = THREE.MathUtils.lerp(0.78, 0.46, highSpdT);
    const wheelAngle = steerInputSmoothRef.current * maxWheelAngle;
    const gripLimit = (isDrifting ? 42 : onRoad ? 34 : 28) / Math.max(absSpd * 0.85, 1);
    const yawRate = (forwardSpeed * Math.tan(wheelAngle)) / 2.15;
    headingRef.current += THREE.MathUtils.clamp(yawRate, -gripLimit, gripLimit) * dt;

    const nfx = -Math.sin(headingRef.current);
    const nfz = -Math.cos(headingRef.current);
    const nrx = Math.cos(headingRef.current);
    const nrz = -Math.sin(headingRef.current);

    const grip = isDrifting
      ? TIRE_GRIP_DRIFT
      : brake
      ? 14
      : surface === 'mud'
      ? 3.2
      : surface === 'water'
      ? 5.8
      : surface === 'dirt'
      ? 6.6
      : onRoad
      ? TIRE_GRIP_NORMAL
      : 5.6;
    lateralSpeed *= Math.exp(-grip * dt);

    velXRef.current = nfx * forwardSpeed + nrx * lateralSpeed;
    velZRef.current = nfz * forwardSpeed + nrz * lateralSpeed;

    const nextX = pos.x + velXRef.current * dt;
    const nextZ = pos.z + velZRef.current * dt;
    const gates = gateStatesRef?.current || {};

    let renderX = pos.x;
    let renderZ = pos.z;
    let renderY = pos.y;
    let usingStuntSolver = false;

    if (inOffroad && pos.x >= ISLAND.gateX) {
      // Allow exiting straight back through the open/unlocked gate onto the connector road!
      const gateOpen = Boolean(gates?.offroadGate || offroadGate.unlocked);
      const exitingToCity = Math.abs(nextZ) <= 7.8 && nextX < ISLAND.cx - 88 && gateOpen;
      const minX = exitingToCity ? 120 : Math.abs(nextZ) <= 7.8 ? ISLAND.gateX + 0.5 : ISLAND.cx - 106;
      const clampedX = THREE.MathUtils.clamp(nextX, minX, ISLAND.cx + 106);
      const clampedZ = THREE.MathUtils.clamp(nextZ, ISLAND.cz - 106, ISLAND.cz + 106);
      if (clampedX !== nextX) velXRef.current *= -0.15;
      if (clampedZ !== nextZ) velZRef.current *= -0.15;

      const prevGround = getTerrainHeight(pos.x, pos.z) + COLLIDER_HALF_HEIGHT;
      const groundY = getTerrainHeight(clampedX, clampedZ) + COLLIDER_HALF_HEIGHT;
      const slopeDelta = (groundY - prevGround) / Math.max(dt, 0.008);

      // Real uphill/downhill gravity assist/drag!
      if (Math.abs(airYRef.current - prevGround) < 0.25) {
        forwardSpeed -= THREE.MathUtils.clamp(slopeDelta, -12, 12) * 0.6 * dt;
        velXRef.current = nfx * forwardSpeed + nrx * lateralSpeed;
        velZRef.current = nfz * forwardSpeed + nrz * lateralSpeed;
      }

      // Smooth airtime & crest-launch physics (CHECK LAUNCH BEFORE AIRBORNE GRAVITY!)
      const prevVy = prevSlopeVyRef.current;
      const nextAirY = airYRef.current + airVyRef.current * dt;
      const wasGrounded = airVyRef.current === 0 && Math.abs(airYRef.current - prevGround) < 0.35;
      if (wasGrounded && prevVy > 1.8 && slopeDelta < prevVy - 2.6) {
        airVyRef.current = Math.min(18.0, prevVy * 1.35 + 2.2);
        airYRef.current = prevGround + airVyRef.current * dt;
        prevSlopeVyRef.current = 0;
      } else if (nextAirY > groundY + 0.05) {
        airVyRef.current -= 17.5 * dt;
        airYRef.current = nextAirY;
      } else {
        airVyRef.current = 0;
        airYRef.current = groundY;
        prevSlopeVyRef.current = slopeDelta > 0.2 ? Math.min(18.0, slopeDelta) : 0;
      }

      renderX = clampedX;
      renderZ = clampedZ;
      renderY = airYRef.current;

      const isIdle =
        Math.abs(forwardSpeed) < 0.02 &&
        Math.abs(lateralSpeed) < 0.02 &&
        airVyRef.current === 0 &&
        Math.abs(airYRef.current - groundY) < 0.05;

      if (!isIdle) {
        body.setTranslation({ x: clampedX, y: renderY, z: clampedZ }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);

        // Align SUV pitch & roll seamlessly to mountain terrain normal (zero per-frame GC!)
        const [nx, ny, nz] = getTerrainNormal(clampedX, clampedZ);
        targetNormalRef.current.set(nx, ny, nz);
        const slopeDamp = 1 - Math.exp(-(airYRef.current > groundY + 0.3 ? 2.8 : 9.5) * dt);
        groundNormalRef.current.lerp(targetNormalRef.current, slopeDamp);
        normScratchRef.current.copy(groundNormalRef.current).normalize();
        tempQuat.setFromAxisAngle(upAxis, headingRef.current);
        slopeQuat.setFromUnitVectors(upAxis, normScratchRef.current);
        slopeQuat.multiply(tempQuat);
        body.setRotation(
          { x: slopeQuat.x, y: slopeQuat.y, z: slopeQuat.z, w: slopeQuat.w },
          true
        );
      }
    } else {
      // Skip ground-level wall/post checks while soaring high above the city!
      if (airYRef.current < SPAWN_POS[1] + 2.4) {
        const h = headingRef.current;
        const now = carHits(pos.x, pos.z, prevHeading, gates);
        // Never let steering swing a bumper deeper into a wall
        if (carHits(pos.x, pos.z, h, gates) > now) headingRef.current = prevHeading;
        const next = carHits(nextX, nextZ, headingRef.current, gates);
        // Smooth axis-separated wall sliding so the car NEVER sticks or freezes against walls!
        if (next > 0 && next >= now) {
          const impactSpeed = Math.hypot(velXRef.current, velZRef.current);
          if (parkingOn && impactSpeed > 0.6) registerHit();
          const hitX = carHits(nextX, pos.z, headingRef.current, gates);
          const hitZ = carHits(pos.x, nextZ, headingRef.current, gates);
          if (hitX > 0 && hitX >= now) velXRef.current = 0;
          if (hitZ > 0 && hitZ >= now) velZRef.current = 0;
          // Corner pinch fallback: gentle bounce back out without trapping the SUV
          const slideHit = carHits(pos.x + velXRef.current * dt, pos.z + velZRef.current * dt, headingRef.current, gates);
          if (slideHit > 0 && slideHit >= now) {
            velXRef.current *= -0.12;
            velZRef.current *= -0.12;
          }
        }
      }

      const movedX = pos.x + velXRef.current * dt;
      const movedZ = pos.z + velZRef.current * dt;
      const inStunt = isNearStuntArea(movedX, movedZ) || airYRef.current > SPAWN_POS[1] + 0.08;

      if (inStunt) {
        usingStuntSolver = true;
        const prevGround = SPAWN_POS[1] + getStuntHeight(pos.x, pos.z);
        const groundY = SPAWN_POS[1] + getStuntHeight(movedX, movedZ);
        const slopeDelta = (groundY - prevGround) / Math.max(dt, 0.008);

        if (Math.abs(airYRef.current - prevGround) < 0.35) {
          // Very light uphill drag so the SUV storms up the 8.5m & 10.5m mega ramps at full power!
          forwardSpeed -= THREE.MathUtils.clamp(slopeDelta, -16, 16) * 0.12 * dt;
          velXRef.current = nfx * forwardSpeed + nrx * lateralSpeed;
          velZRef.current = nfz * forwardSpeed + nrz * lateralSpeed;
        }

        // CHECK LAUNCH BEFORE AIRBORNE GRAVITY so car launches RIGHT off the ramp lip!
        const prevVy = prevSlopeVyRef.current;
        const nextAirY = airYRef.current + airVyRef.current * dt;
        const wasGrounded = airVyRef.current === 0 && Math.abs(airYRef.current - prevGround) < 0.35;
        if (wasGrounded && prevVy > 1.8 && slopeDelta < prevVy - 2.2) {
          // Colossal sky-high launch off the 12m & 15m mega ramp crests!
          airVyRef.current = Math.min(28.0, prevVy * 1.55 + 4.0);
          airYRef.current = prevGround + airVyRef.current * dt;
          prevSlopeVyRef.current = 0;
        } else if (nextAirY > groundY + 0.05) {
          airVyRef.current -= 15.0 * dt; // Huge floaty big-air hangtime!
          airYRef.current = nextAirY;
          // Gentle horizontal air drag so colossal jumps land inside the city!
          const airDrag = Math.exp(-0.42 * dt);
          velXRef.current *= airDrag;
          velZRef.current *= airDrag;
        } else {
          airVyRef.current = 0;
          airYRef.current = groundY;
          prevSlopeVyRef.current = slopeDelta > 0.2 ? Math.min(26, slopeDelta) : 0;
        }

        renderX = movedX;
        renderZ = movedZ;
        renderY = airYRef.current;
        body.setTranslation({ x: movedX, y: renderY, z: movedZ }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);

        const [nx, ny, nz] = getStuntNormal(movedX, movedZ);
        const isAirborne = airYRef.current > groundY + 0.22;
        if (isAirborne) {
          // Dynamic movie-jump pitch: nose tilts UP while climbing, slightly DOWN while landing!
          const hSpd = Math.max(10, Math.abs(forwardSpeed));
          const pitchFactor = THREE.MathUtils.clamp((airVyRef.current * 0.52) / hSpd, -0.35, 0.42);
          targetNormalRef.current.set(-nfx * pitchFactor, 1, -nfz * pitchFactor).normalize();
        } else {
          targetNormalRef.current.set(nx, ny, nz);
        }
        groundNormalRef.current.lerp(targetNormalRef.current, 1 - Math.exp(-(isAirborne ? 5.2 : 10.5) * dt));
        normScratchRef.current.copy(groundNormalRef.current).normalize();
        tempQuat.setFromAxisAngle(upAxis, headingRef.current);
        slopeQuat.setFromUnitVectors(upAxis, normScratchRef.current);
        slopeQuat.multiply(tempQuat);
        body.setRotation(
          { x: slopeQuat.x, y: slopeQuat.y, z: slopeQuat.z, w: slopeQuat.w },
          true
        );
      } else {
        groundNormalRef.current.lerp(upAxis, 1 - Math.exp(-8 * dt));
        airVyRef.current = 0;
        airYRef.current = SPAWN_POS[1];
        prevSlopeVyRef.current = 0;

        body.setLinvel(
          { x: velXRef.current, y: Math.min(linvel.y, 1.4), z: velZRef.current },
          true
        );

        normScratchRef.current.copy(groundNormalRef.current).normalize();
        tempQuat.setFromAxisAngle(upAxis, headingRef.current);
        slopeQuat.setFromUnitVectors(upAxis, normScratchRef.current);
        slopeQuat.multiply(tempQuat);
        body.setRotation(
          { x: slopeQuat.x, y: slopeQuat.y, z: slopeQuat.z, w: slopeQuat.w },
          true
        );
      }

      if (renderY > 75 || renderY < -2 || pos.y > 75 || pos.y < -2) {
        const [rx, rz, rh] = [SPAWN_POS[0], SPAWN_POS[2], 0];
        body.setTranslation({ x: rx, y: SPAWN_POS[1], z: rz }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        body.setAngvel({ x: 0, y: 0, z: 0 }, true);
        tempQuat.setFromAxisAngle(upAxis, rh);
        body.setRotation(
          { x: tempQuat.x, y: tempQuat.y, z: tempQuat.z, w: tempQuat.w },
          true
        );
        headingRef.current = rh;
        velXRef.current = 0;
        velZRef.current = 0;
        airVyRef.current = 0;
        airYRef.current = SPAWN_POS[1];
        prevSlopeVyRef.current = 0;
        groundNormalRef.current.set(0, 1, 0);
        steerInputSmoothRef.current = 0;
        renderX = rx;
        renderZ = rz;
        renderY = SPAWN_POS[1];
        carStateRef.current.position.set(rx, SPAWN_POS[1], rz);
        carStateRef.current.heading = rh;
        carStateRef.current.speed = 0;
      }
    }

    // Tire skid marks on hard braking or drifting (flat city asphalt only)
    skidCooldownRef.current -= dt;
    const hardBrake = brake && Math.abs(forwardSpeed) > 6.5;
    if (
      !inOffroad &&
      (!usingStuntSolver || renderY <= SPAWN_POS[1] + 0.14) &&
      (isDrifting || hardBrake) &&
      skidMeshRef.current &&
      skidCooldownRef.current <= 0
    ) {
      skidCooldownRef.current = 0.035;
      [-0.84, 0.84].forEach((side) => {
        const idx = skidIndexRef.current % maxSkids;
        skidIndexRef.current += 1;
        const wx = pos.x + nrx * side - nfx * 1.42;
        const wz = pos.z + nrz * side - nfz * 1.42;
        dummy.position.set(wx, 0.062, wz);
        dummy.rotation.set(-Math.PI / 2, 0, headingRef.current);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        skidMeshRef.current.setMatrixAt(idx, dummy.matrix);
      });
      skidMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate the real Fortuner.glb wheels (rolling spin + front steering!)
    wheelSpinRef.current += (forwardSpeed * dt) / 0.39;
    const steerAngle = steerInputSmoothRef.current * THREE.MathUtils.lerp(0.55, 0.22, speedRatio);
    spinQuat.setFromAxisAngle(xAxis, wheelSpinRef.current);
    steerQuat.setFromAxisAngle(upAxis, steerAngle);

    if (wheelNodesRef.current.length > 0) {
      for (const w of wheelNodesRef.current) {
        w.node.quaternion.copy(w.baseQuat);
        if (w.isFront) {
          w.node.quaternion.multiply(steerQuat);
        }
        w.node.quaternion.multiply(spinQuat);
      }
    }

    // Rotate the REAL Toyota Fortuner 3D steering wheel (STEER_HR)!
    if (cameraAngle === 'cockpit' && steerWheelRef.current) {
      cockpitSteerQuat.setFromAxisAngle(zAxis, -steerInputSmoothRef.current * 1.6);
      steerWheelRef.current.node.quaternion
        .copy(steerWheelRef.current.baseQuat)
        .multiply(cockpitSteerQuat);
    }

    // Reactive real brake taillights!
    const braking = brake || backward;
    if (brakeMatsRef.current.length > 0) {
      for (const mat of brakeMatsRef.current) {
        if ('emissive' in mat) {
          mat.emissive.set(braking ? '#ff1744' : '#3a0009');
          mat.emissiveIntensity = braking ? 2.6 : 0.45;
        }
      }
    }

    // Tall-SUV suspension lean, brake nose-dive & subtle road micro-vibration
    if (visualGroupRef.current) {
      const targetRoll = THREE.MathUtils.clamp(
        -steerInputSmoothRef.current * lowSpeedRamp * speedRatio * 0.09 - lateralSpeed * 0.004,
        -0.055,
        0.055
      );
      const targetPitch = brake && forwardSpeed > 1
        ? 0.048
        : forward
        ? -0.018 * (1 - speedRatio)
        : backward
        ? 0.022
        : 0;

      const suspDamp = 1 - Math.exp(-5.2 * dt);
      visualGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        visualGroupRef.current.rotation.z,
        targetRoll,
        suspDamp
      );
      visualGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        visualGroupRef.current.rotation.x,
        targetPitch,
        suspDamp
      );

      const vibAmp =
        surface === 'mud'
          ? Math.min(0.055, Math.abs(forwardSpeed) * 0.004)
          : surface === 'dirt'
          ? Math.min(0.042, Math.abs(forwardSpeed) * 0.0024)
          : surface === 'water'
          ? Math.min(0.028, Math.abs(forwardSpeed) * 0.0016)
          : onRoad
          ? Math.min(0.011, Math.abs(forwardSpeed) * 0.00012)
          : Math.min(0.036, Math.abs(forwardSpeed) * 0.002);
      visualGroupRef.current.position.y = Math.sin(t * (onRoad ? 34 : 22)) * vibAmp;
    }

    // Soft feathered dust / mud / water-spray billboard sprites from tires!
    if (splashMeshRef.current) {
      const spdAbs = Math.abs(forwardSpeed);
      splashCooldownRef.current -= dt;
      if (inOffroad && spdAbs > 2.4 && splashCooldownRef.current <= 0) {
        splashCooldownRef.current = surface === 'water' ? 0.025 : 0.04;
        const pColor =
          surface === 'water'
            ? '#e8f9ff'
            : surface === 'mud'
            ? '#52341e'
            : surface === 'grass'
            ? '#748252'
            : '#c69362';
        [-0.92, 0.92].forEach((side) => {
          const idx = splashCursorRef.current % maxSplashes;
          splashCursorRef.current += 1;
          const p = splashPoolRef.current[idx];
          const baseY = renderY - COLLIDER_HALF_HEIGHT;
          p.x = pos.x + nrx * side - nfx * (surface === 'water' ? 0.3 : 1.55);
          p.y = baseY + (surface === 'water' ? 0.42 : 0.28);
          p.z = pos.z + nrz * side - nfz * (surface === 'water' ? 0.3 : 1.55);
          const spread = (Math.random() - 0.5) * 1.8;
          p.vx = nrx * side * (surface === 'water' ? 2.8 : 0.6) - nfx * 0.9 + spread;
          p.vy = (surface === 'water' ? 2.6 : 1.4) + Math.random() * 1.2;
          p.vz = nrz * side * (surface === 'water' ? 2.8 : 0.6) - nfz * 0.9 + spread;
          p.maxLife = surface === 'dirt' ? 0.78 : 0.52;
          p.life = p.maxLife;
          p.size = surface === 'dirt' ? 0.95 : surface === 'water' ? 0.85 : 0.62;
          splashMeshRef.current.setColorAt(idx, splashColor.set(pColor));
        });
        if (splashMeshRef.current.instanceColor) splashMeshRef.current.instanceColor.needsUpdate = true;
      }

      const camQuat = state.camera.quaternion;
      let dirty = false;
      for (let i = 0; i < maxSplashes; i++) {
        const p = splashPoolRef.current[i];
        if (p.life <= 0) continue;
        dirty = true;
        p.life -= dt;
        if (p.life <= 0) {
          dummy.position.set(0, -10, 0);
          dummy.scale.set(0, 0, 0);
        } else {
          const age = 1 - p.life / p.maxLife;
          p.vy -= (surface === 'dirt' ? 0.8 : 5.5) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          const sc = p.size * (0.45 + age * 1.25) * (1 - age * 0.45);
          dummy.position.set(p.x, p.y, p.z);
          dummy.quaternion.copy(camQuat);
          dummy.scale.setScalar(sc);
        }
        dummy.updateMatrix();
        splashMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      if (dirty) splashMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (carStateRef.current) {
      carStateRef.current.position.set(renderX, renderY, renderZ);
      carStateRef.current.heading = headingRef.current;
      carStateRef.current.speed = forwardSpeed;
      carStateRef.current.lateralSpeed = lateralSpeed;
      carStateRef.current.braking = braking && forwardSpeed > 1;
      carStateRef.current.drifting = isDrifting;
      carStateRef.current.onRoad = onRoad;
      carStateRef.current.surface = surface;
      carStateRef.current.steer = steerInputSmoothRef.current;
      const bodyRot = body.rotation();
      if (!carStateRef.current.quat) carStateRef.current.quat = new THREE.Quaternion();
      carStateRef.current.quat.set(bodyRot.x, bodyRot.y, bodyRot.z, bodyRot.w);
    }

    const kmh = Math.round(Math.abs(forwardSpeed) * 3.6);
    if (kmh !== lastReportedSpeedRef.current) {
      lastReportedSpeedRef.current = kmh;
      const gearLabel =
        forwardSpeed < -0.5
          ? 'R'
          : kmh === 0
          ? 'P'
          : boost
          ? 'PWR'
          : Math.min(6, Math.ceil(kmh / 32));
      onSpeedChange?.(kmh, gearLabel);
    }
  });

  const handleLoaded = useCallback(() => {
    if (!loadedNotifiedRef.current) {
      loadedNotifiedRef.current = true;
      onModelReady?.();
    }
  }, [onModelReady]);

  const contactShadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 128, 12, 64, 128, 60);
    g.addColorStop(0, 'rgba(10, 14, 20, 0.72)');
    g.addColorStop(0.6, 'rgba(10, 14, 20, 0.42)');
    g.addColorStop(1, 'rgba(10, 14, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
    const t = new THREE.CanvasTexture(c);
    return t;
  }, []);

  const splashTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.45)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    return () => {
      contactShadowTex.dispose();
      splashTex.dispose();
    };
  }, [contactShadowTex, splashTex]);

  return (
    <>
      <instancedMesh ref={skidMeshRef} args={[null, null, maxSkids]} frustumCulled={false}>
        <planeGeometry args={[0.28, 0.95]} />
        <meshBasicMaterial color="#1a1e24" transparent opacity={0.55} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={splashMeshRef} args={[null, null, maxSplashes]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={splashTex} transparent opacity={0.62} depthWrite={false} />
      </instancedMesh>

      <RigidBody
        ref={rigidBodyRef}
        type="dynamic"
        position={SPAWN_POS}
        colliders={false}
        enabledRotations={[false, false, false]}
        mass={6.2}
        linearDamping={0.25}
        friction={0.3}
        restitution={0.04}
      >
        <CuboidCollider args={[1.05, COLLIDER_HALF_HEIGHT, 2.42]} position={[0, 0, 0]} />

        {/* Fast grounded contact shadow beneath the SUV (zero shadow-map lag!) */}
        <mesh position={[0, -0.685, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.9, 5.8]} />
          <meshBasicMaterial map={contactShadowTex} transparent depthWrite={false} />
        </mesh>

        {/* Subtle warm cabin fill light ONLY when sitting inside the real Fortuner! */}
        {cameraAngle === 'cockpit' && (
          <pointLight position={[0.15, 0.85, 0.15]} intensity={1.9} distance={4.8} color="#fff7e8" />
        )}

        <group ref={visualGroupRef}>
          <ModelErrorBoundary fallback={<FortunerLoadingPlaceholder />}>
            <React.Suspense fallback={<FortunerLoadingPlaceholder />}>
              <RealFortunerMesh
                wheelNodesRef={wheelNodesRef}
                brakeMatsRef={brakeMatsRef}
                windowMatsRef={windowMatsRef}
                interiorMeshesRef={interiorMeshesRef}
                steerWheelRef={steerWheelRef}
                onDriverEye={handleDriverEye}
                onLoaded={handleLoaded}
              />
            </React.Suspense>
          </ModelErrorBoundary>
        </group>
      </RigidBody>
    </>
  );
}
