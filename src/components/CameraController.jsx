import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { game } from '../game/parking';
import { ISLAND, getTerrainHeight, isInOffroad } from '../game/offroad';
import { DISTRICTS } from '../data/portfolio';

/**
 * Forza / Cyberpunk-style cinematic camera controller:
 * - 'hero': Frames the sports car inside its real asphalt road lane on the right-center 3/4 angle.
 * - 'drive': Lower, grounded street-racing chase camera with corner yaw lag, braking dip,
 *   off-road bump feedback, and speed-reactive FOV rush.
 * - 'focus': Smooth GSAP fly-to transition framing any selected interactive landmark building.
 */
export default function CameraController({ mode, activeSection, carStateRef, cameraAngle = 'chase' }) {
  const { camera } = useThree();
  const targetRef = useRef(new THREE.Vector3(3.6, 1.15, 38.4));
  const desiredPosRef = useRef(new THREE.Vector3());
  const desiredLookRef = useRef(new THREE.Vector3());
  const laggedHeadingRef = useRef(0);
  const mouseParallaxRef = useRef({ x: 0, y: 0 });
  const orbitRef = useRef({ yaw: 0.65, pitch: 0.34, dist: 10.2, dragging: false, lastX: 0, lastY: 0 });
  const eyeScratchRef = useRef(new THREE.Vector3());
  const lookScratchRef = useRef(new THREE.Vector3());
  const isTweeningRef = useRef(false);
  const activeTweenRef = useRef(null);

  // Pull near-clip plane close inside real 3D Cockpit so steering wheel & gauges never clip!
  useEffect(() => {
    const targetNear = cameraAngle === 'cockpit' ? 0.05 : 0.8;
    if (camera.near !== targetNear) {
      camera.near = targetNear;
      camera.updateProjectionMatrix();
    }
  }, [cameraAngle, camera]);

  useEffect(() => {
    const isInteractiveTarget = (el) => {
      if (!el || !el.closest) return false;
      return Boolean(el.closest('button, a, input, textarea, select, .cyber-panel, .fullmap-modal, .gate-modal, .offroad-level-drawer, .parking-hud-box'));
    };

    const onDown = (e) => {
      if (isInteractiveTarget(e.target)) return;
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };

    const onMove = (e) => {
      mouseParallaxRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseParallaxRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (orbitRef.current.dragging) {
        const dx = e.clientX - orbitRef.current.lastX;
        const dy = e.clientY - orbitRef.current.lastY;
        orbitRef.current.lastX = e.clientX;
        orbitRef.current.lastY = e.clientY;
        orbitRef.current.yaw -= dx * 0.0075;
        orbitRef.current.pitch = THREE.MathUtils.clamp(orbitRef.current.pitch + dy * 0.0055, 0.06, 1.32);
      }
    };

    const onUp = () => {
      orbitRef.current.dragging = false;
    };

    const onWheel = (e) => {
      if (isInteractiveTarget(e.target)) return;
      if (cameraAngle === 'orbit' || cameraAngle === 'showcase') {
        orbitRef.current.dist = THREE.MathUtils.clamp(orbitRef.current.dist + e.deltaY * 0.012, 5.2, 26);
      }
    };

    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('wheel', onWheel);
    };
  }, [cameraAngle]);

  useEffect(() => {
    if (activeTweenRef.current) activeTweenRef.current.kill();

    if (mode === 'focus' && activeSection) {
      const district = DISTRICTS.find((d) => d.id === activeSection);
      if (!district) return;

      isTweeningRef.current = true;
      const tl = gsap.timeline({ onComplete: () => (isTweeningRef.current = false) });
      tl.to(
        camera.position,
        {
          x: district.cameraPos[0],
          y: district.cameraPos[1],
          z: district.cameraPos[2],
          duration: 1.2,
          ease: 'power3.inOut',
        },
        0
      );
      tl.to(
        targetRef.current,
        {
          x: district.cameraTarget[0],
          y: district.cameraTarget[1],
          z: district.cameraTarget[2],
          duration: 1.2,
          ease: 'power3.inOut',
        },
        0
      );
      tl.to(
        camera,
        {
          fov: 48,
          duration: 1.0,
          ease: 'power2.out',
          onUpdate: () => camera.updateProjectionMatrix(),
        },
        0
      );
      activeTweenRef.current = tl;
    } else if (mode === 'hero') {
      isTweeningRef.current = true;
      const tl = gsap.timeline({ onComplete: () => (isTweeningRef.current = false) });
      // FRONT 3/4 HERO SHOWCASE matching the Fortuner reference photo (verified right-center framing!)
      tl.to(
        camera.position,
        { x: 6.2, y: 2.25, z: 29.6, duration: 1.1, ease: 'power3.out' },
        0
      );
      tl.to(
        targetRef.current,
        { x: 3.6, y: 1.15, z: 38.4, duration: 1.1, ease: 'power3.out' },
        0
      );
      activeTweenRef.current = tl;
    } else {
      isTweeningRef.current = false;
      if (carStateRef.current) {
        laggedHeadingRef.current = carStateRef.current.heading;
      }
    }

    return () => {
      if (activeTweenRef.current) activeTweenRef.current.kill();
    };
  }, [mode, activeSection, camera, carStateRef]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const isMobileViewport = state.size.width <= 768;

    if (mode === 'hero' && !isTweeningRef.current) {
      // Iconic FRONT 3/4 Hero Showcase showing the Fortuner's sculpted grille,
      // chrome wings, bi-beam LED DRL headlights, rising chrome beltline & alloy wheels
      // right inside the real sunlit highway lane!
      const basePos = isMobileViewport
        ? [5.8, 2.75, 29.0]
        : [6.2, 2.25, 29.6];
      const baseLook = isMobileViewport
        ? [2.1, 0.55, 38.0]
        : [3.6, 1.15, 38.4];

      desiredPosRef.current.set(
        basePos[0] + Math.sin(t * 0.25) * 0.45 + mouseParallaxRef.current.x * 0.55,
        basePos[1] + Math.cos(t * 0.3) * 0.14 - mouseParallaxRef.current.y * 0.28,
        basePos[2]
      );
      desiredLookRef.current.set(
        baseLook[0] + mouseParallaxRef.current.x * 0.16,
        baseLook[1],
        baseLook[2]
      );

      const damp = (rate) => 1 - Math.exp(-rate * dt);
      camera.position.lerp(desiredPosRef.current, damp(3.8));
      targetRef.current.lerp(desiredLookRef.current, damp(3.8));
      camera.lookAt(targetRef.current);

      const heroFov = isMobileViewport ? 56 : 50;
      if (Math.abs(camera.fov - heroFov) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, heroFov, damp(4.2));
        camera.updateProjectionMatrix();
      }
      return;
    }

    if (mode === 'focus') {
      if (isTweeningRef.current) {
        camera.lookAt(targetRef.current);
      } else {
        const district = DISTRICTS.find((d) => d.id === activeSection);
        if (district) {
          desiredPosRef.current.set(
            district.cameraPos[0] + Math.sin(t * 0.35) * 1.4 + mouseParallaxRef.current.x * 0.8,
            district.cameraPos[1] + Math.cos(t * 0.4) * 0.45,
            district.cameraPos[2]
          );
          camera.position.lerp(desiredPosRef.current, 1 - Math.exp(-2.8 * dt));
        }
        camera.lookAt(targetRef.current);
      }
      return;
    }

    // DRIVE MODE: Grounded Forza / NFS street-racing chase camera!
    if (mode === 'drive' && game.level !== null && game.top) {
      const topDamp = 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(desiredPosRef.current.set(30, 52, 31), topDamp);
      targetRef.current.lerp(desiredLookRef.current.set(30, 0, 30), topDamp);
      camera.lookAt(targetRef.current);
      return;
    }

    if (carStateRef.current) {
      const { position, heading, speed, braking, onRoad } = carStateRef.current;

      // Lagged heading creates a juicy real-game corner swing so you see the car drift/turn into lanes!
      let diff = heading - laggedHeadingRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      laggedHeadingRef.current += diff * Math.min(1, dt * 4.8);

      const speedNorm = Math.min(1, Math.abs(speed) / 36);
      const inOffroad = isInOffroad(position.x);
      // Dramatic stunt-jump camera pullback when soaring high above the city!
      const airBoost = !inOffroad && position.y > 2.0
        ? THREE.MathUtils.clamp((position.y - 2.0) / 16, 0, 1)
        : 0;

      const shake = speedNorm > 0.45 && airBoost < 0.1 && cameraAngle !== 'drone'
        ? Math.sin(t * 42) * (onRoad ? 0.012 : 0.04) * speedNorm
        : 0;

      const onConnector = position.x > 110;
      const xMax = onConnector ? ISLAND.cx + 116 : 126;
      const zMax = inOffroad ? 116 : 126;
      const zMin = inOffroad ? -116 : -126;

      let camX;
      let camY;
      let camZ;
      let posRate = 8.5;
      let lookRate = 10.5;
      let targetFov = 56 + speedNorm * 14 + airBoost * 10;

      if (cameraAngle === 'cockpit') {
        // SIT INSIDE THE REAL 3D TOYOTA FORTUNER (exact driver eye behind real STEER_HR wheel!)
        const carQuat = carStateRef.current.quat;
        const localEye = carStateRef.current.driverEye;
        eyeScratchRef.current.set(
          localEye ? localEye.x : 0.37,
          localEye ? localEye.y : 0.72,
          localEye ? localEye.z : 0.25
        );
        if (carQuat) eyeScratchRef.current.applyQuaternion(carQuat);
        camX = position.x + eyeScratchRef.current.x;
        camY = position.y + eyeScratchRef.current.y;
        camZ = position.z + eyeScratchRef.current.z;

        // Forward look direction tilts WITH the real car + gentle mouse head-turn!
        const headYaw = -mouseParallaxRef.current.x * 0.62;
        const headPitch = -mouseParallaxRef.current.y * 0.28 - 0.06;
        lookScratchRef.current
          .set(Math.sin(headYaw) * 14, Math.sin(headPitch) * 14, -Math.cos(headYaw) * 14);
        if (carQuat) lookScratchRef.current.applyQuaternion(carQuat);
        desiredLookRef.current.set(
          camX + lookScratchRef.current.x,
          camY + lookScratchRef.current.y,
          camZ + lookScratchRef.current.z
        );
        desiredPosRef.current.set(camX, camY, camZ);
        camera.position.copy(desiredPosRef.current);
        targetRef.current.copy(desiredLookRef.current);
        camera.lookAt(targetRef.current);
        targetFov = 68 + speedNorm * 8;
        if (Math.abs(camera.fov - targetFov) > 0.08) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-5.0 * dt));
          camera.updateProjectionMatrix();
        }
        return;
      } else if (cameraAngle === 'showcase') {
        // Automatic continuous cinematic 360° turntable orbit showcasing the Fortuner!
        const orb = orbitRef.current;
        if (!orb.dragging) {
          orb.yaw += dt * 0.62;
        }
        const dist = orb.dist + airBoost * 4.5;
        const height = 2.6 + Math.sin(t * 0.55) * 0.8 + airBoost * 2.0;
        camX = position.x + Math.sin(orb.yaw) * dist;
        camZ = position.z + Math.cos(orb.yaw) * dist;
        camY = position.y + height;
        desiredLookRef.current.set(position.x, position.y + 0.65, position.z);
        posRate = 9.0;
        lookRate = 14.0;
        targetFov = 50 + speedNorm * 8;
      } else if (cameraAngle === 'orbit') {
        // Full 360° free-orbit camera around the moving Fortuner (drag to spin, scroll to zoom!)
        const orb = orbitRef.current;
        const cosP = Math.cos(orb.pitch);
        const dist = orb.dist + airBoost * 5.0;
        camX = position.x + Math.sin(orb.yaw) * cosP * dist;
        camZ = position.z + Math.cos(orb.yaw) * cosP * dist;
        camY = position.y + 0.9 + Math.sin(orb.pitch) * dist;
        desiredLookRef.current.set(position.x, position.y + 0.75, position.z);
        posRate = orb.dragging ? 18 : 10;
        lookRate = 16;
        targetFov = 54 + speedNorm * 8;
      } else if (cameraAngle === 'hood') {
        // Bonnet/Hood driver cam looking straight down the road!
        const sinH = Math.sin(heading);
        const cosH = Math.cos(heading);
        camX = position.x - sinH * 0.9;
        camZ = position.z - cosH * 0.9;
        camY = position.y + 1.18 + shake * 0.6;
        desiredLookRef.current.set(
          position.x - sinH * 30,
          position.y + 0.92,
          position.z - cosH * 30
        );
        posRate = 18;
        lookRate = 20;
        targetFov = 64 + speedNorm * 14;
      } else if (cameraAngle === 'close') {
        // Tight low-slung sport chase cam
        const dist = 5.9 + speedNorm * 1.3 + airBoost * 7.5 - (braking ? 0.35 : 0);
        const height = 2.15 + speedNorm * 0.25 + airBoost * 1.8;
        camX = THREE.MathUtils.clamp(position.x + Math.sin(laggedHeadingRef.current) * dist + mouseParallaxRef.current.x * 0.35, -126, xMax);
        camZ = THREE.MathUtils.clamp(position.z + Math.cos(laggedHeadingRef.current) * dist, zMin, zMax);
        camY = position.y + height + shake;
        desiredLookRef.current.set(
          position.x - Math.sin(heading) * 11.5,
          position.y + 0.95 - airBoost * 3.8,
          position.z - Math.cos(heading) * 11.5
        );
        targetFov = 62 + speedNorm * 16 + airBoost * 8;
      } else if (cameraAngle === 'drone') {
        // High sweeping aerial follow cam (great for Stunt flights & winding Off-Road maps!)
        const dist = 16.5 + speedNorm * 4.5 + airBoost * 7.0;
        const height = 14.0 + speedNorm * 2.5 + airBoost * 5.0;
        camX = THREE.MathUtils.clamp(position.x + Math.sin(laggedHeadingRef.current) * dist, -126, xMax);
        camZ = THREE.MathUtils.clamp(position.z + Math.cos(laggedHeadingRef.current) * dist, zMin, zMax);
        camY = position.y + height;
        desiredLookRef.current.set(
          position.x - Math.sin(heading) * 6.5,
          position.y + 0.5 - airBoost * 5.0,
          position.z - Math.cos(heading) * 6.5
        );
        posRate = 5.8;
        lookRate = 7.5;
        targetFov = 54 + speedNorm * 8;
      } else if (cameraAngle === 'side') {
        // Cinematic low 3/4 rolling-shot camera alongside the Fortuner
        const sinL = Math.sin(laggedHeadingRef.current);
        const cosL = Math.cos(laggedHeadingRef.current);
        const sideX = cosL * 6.8 + sinL * 3.8;
        const sideZ = -sinL * 6.8 + cosL * 3.8;
        camX = THREE.MathUtils.clamp(position.x + sideX, -126, xMax);
        camZ = THREE.MathUtils.clamp(position.z + sideZ, zMin, zMax);
        camY = position.y + 1.85 + airBoost * 1.4;
        desiredLookRef.current.set(
          position.x - Math.sin(heading) * 1.8,
          position.y + 0.85,
          position.z - Math.cos(heading) * 1.8
        );
        posRate = 7.2;
        lookRate = 11.5;
        targetFov = 50 + speedNorm * 10;
      } else {
        // Default: Forza/GTA dynamic rear chase cam
        const dist = 8.4 + speedNorm * 2.2 + airBoost * 10.0 - (braking ? 0.55 : 0);
        const height = 3.25 + speedNorm * 0.6 + airBoost * 2.6 - (braking ? 0.12 : 0);
        const backX = Math.sin(laggedHeadingRef.current) * dist;
        const backZ = Math.cos(laggedHeadingRef.current) * dist;
        camX = THREE.MathUtils.clamp(position.x + backX + mouseParallaxRef.current.x * 0.6, -126, xMax);
        camZ = THREE.MathUtils.clamp(position.z + backZ, zMin, zMax);
        camY = position.y + height + shake;
        desiredLookRef.current.set(
          position.x - Math.sin(heading) * 9.5,
          position.y + 0.95 - airBoost * 5.2,
          position.z - Math.cos(heading) * 9.5
        );
      }

      const minCamY = inOffroad
        ? getTerrainHeight(camX, camZ) + (cameraAngle === 'hood' || cameraAngle === 'cockpit' ? 1.0 : 2.0)
        : cameraAngle === 'hood' || cameraAngle === 'cockpit'
        ? 0.95
        : 1.5;
      desiredPosRef.current.set(camX, Math.max(minCamY, camY), camZ);

      // Snap immediately on large teleports (e.g. city <-> off-road) instead of flying through terrain
      if (camera.position.distanceTo(desiredPosRef.current) > 55) {
        laggedHeadingRef.current = heading;
        camera.position.copy(desiredPosRef.current);
        targetRef.current.copy(desiredLookRef.current);
      } else {
        camera.position.lerp(desiredPosRef.current, 1 - Math.exp(-posRate * dt));
        targetRef.current.lerp(desiredLookRef.current, 1 - Math.exp(-lookRate * dt));
      }
      camera.lookAt(targetRef.current);

      // Thrilling speed + big-air reactive FOV rush!
      if (Math.abs(camera.fov - targetFov) > 0.08) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-5.0 * dt));
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
