import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { DISTRICTS } from '../data/portfolio';
import ParkingWorld from './ParkingWorld';
import OffroadIsland from './OffroadIsland';
import City from './City';
import Car from './Car';
import Building from './Building';
import CameraController from './CameraController';

/**
 * Monitors car proximity to each landmark pad and syncs mini-map position cleanly.
 */
function ProximityAndRadarTracker({ carStateRef, nearbyIdRef, onNearbyChange, onRadarUpdate }) {
  const frameCounter = useRef(0);
  const lastRadarRef = useRef({ x: 9999, z: 9999, heading: 9999 });

  useFrame(() => {
    if (!carStateRef.current) return;
    const { position, heading } = carStateRef.current;

    let closestId = null;
    let closestDist = 9.5;

    for (const d of DISTRICTS) {
      const dx = position.x - d.padPosition[0];
      const dz = position.z - d.padPosition[2];
      const dist = Math.hypot(dx, dz);
      if (dist < closestDist) {
        closestDist = dist;
        closestId = d.id;
      }
    }

    if (closestId !== nearbyIdRef.current) {
      nearbyIdRef.current = closestId;
      onNearbyChange?.(closestId);
    }

    // Only notify React HUD when the car actually moved or rotated (throttled ~12Hz for smooth FPS!)
    frameCounter.current += 1;
    if (frameCounter.current % 5 === 0) {
      const last = lastRadarRef.current;
      const moved =
        Math.abs(position.x - last.x) > 0.12 ||
        Math.abs(position.z - last.z) > 0.12 ||
        Math.abs(heading - last.heading) > 0.012;
      if (moved) {
        last.x = position.x;
        last.z = position.z;
        last.heading = heading;
        onRadarUpdate?.({
          x: position.x,
          z: position.z,
          heading,
        });
      }
    }
  });

  return null;
}

/**
 * Pre-compiles ALL WebGL shaders and renders several hidden warmup frames while
 * the opaque loading screen is still covering the viewport, eliminating intro stutter!
 */
function SceneWarmup({ modelReady, onWarmupComplete }) {
  const { gl, scene, camera } = useThree();
  const phaseRef = useRef('waiting'); // 'waiting' | 'compiling' | 'warming' | 'done'
  const framesRef = useRef(0);

  useFrame(() => {
    if (!modelReady || phaseRef.current === 'done') return;

    if (phaseRef.current === 'waiting') {
      phaseRef.current = 'compiling';
      try {
        gl.compile(scene, camera);
      } catch {
        /* ignore rare driver quirk */
      }
      framesRef.current = 0;
      phaseRef.current = 'warming';
      return;
    }

    if (phaseRef.current === 'warming') {
      framesRef.current += 1;
      // Wait 14 real rendered frames so GPU queue flushes & FPS stabilizes behind the loader
      if (framesRef.current >= 14) {
        phaseRef.current = 'done';
        onWarmupComplete?.();
      }
    }
  });

  return null;
}

function World({
  mode,
  activeSection,
  nearbyDistrictId,
  cameraAngle,
  keysRef,
  touchControlsRef,
  carStateRef,
  gateStatesRef,
  nearbyIdRef,
  resetCount,
  isMobile,
  onSelectDistrict,
  onNearbyChange,
  onSpeedChange,
  onSurfaceChange,
  onRadarUpdate,
  onSceneReady,
}) {
  const [modelReady, setModelReady] = React.useState(false);

  return (
    <Canvas
      dpr={isMobile ? [1, 1.0] : [1, 1.15]}
      camera={{ fov: 46, near: 0.8, far: 1450, position: [6.2, 2.25, 29.6] }}
      gl={{
        antialias: !isMobile,
        stencil: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.96,
      }}
    >
      <color attach="background" args={['#c8d4de']} />
      <fogExp2 attach="fog" args={['#d8e0e6', 0.0021]} />

      {/* Photographic Golden-Afternoon Sky & Horizon Reflection Environment for Fortuner.glb clearcoat! */}
      <Environment resolution={64} frames={1} environmentIntensity={0.88}>
        <Lightformer
          form="ring"
          intensity={1.9}
          color="#d8e7f2"
          position={[0, 26, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={52}
        />
        <Lightformer
          form="circle"
          intensity={4.2}
          color="#fff1d6"
          position={[42, 28, -56]}
          scale={18}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#e8e2d5"
          position={[0, 8, 30]}
          scale={[70, 16, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#55584f"
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[90, 90, 1]}
        />
      </Environment>

      {/* Natural Golden-Afternoon Photographic Sunlight & Sky/Ground Bounce */}
      <hemisphereLight args={['#b8cfe2', '#686655', 0.88]} />
      <ambientLight intensity={0.28} color="#f5efe6" />
      <directionalLight
        position={[58, 46, -64]}
        intensity={2.55}
        color="#ffefd4"
      />
      <directionalLight position={[-36, 20, 42]} intensity={0.58} color="#b8cde0" />

      {/* Physics-Enabled Cyberpunk City & Interactive Vehicles/Landmarks */}
      <Physics gravity={[0, -24, 0]}>
        <City />

        <Car
          keysRef={keysRef}
          touchControlsRef={touchControlsRef}
          carStateRef={carStateRef}
          gateStatesRef={gateStatesRef}
          isDrivingEnabled={mode === 'drive'}
          cameraAngle={cameraAngle}
          resetCount={resetCount}
          onSpeedChange={onSpeedChange}
          onSurfaceChange={onSurfaceChange}
          onModelReady={() => setModelReady(true)}
        />

        {DISTRICTS.map((district) => (
          <Building
            key={district.id}
            district={district}
            isNearby={mode === 'drive' && nearbyDistrictId === district.id}
            isActive={activeSection === district.id}
            carStateRef={carStateRef}
            gateStatesRef={gateStatesRef}
            onSelect={onSelectDistrict}
          />
        ))}
        <ParkingWorld carStateRef={carStateRef} />
        {mode !== 'hero' && (
          <OffroadIsland carStateRef={carStateRef} gateStatesRef={gateStatesRef} />
        )}
      </Physics>

      <CameraController
        mode={mode}
        activeSection={activeSection}
        carStateRef={carStateRef}
        cameraAngle={cameraAngle}
      />

      <ProximityAndRadarTracker
        carStateRef={carStateRef}
        nearbyIdRef={nearbyIdRef}
        onNearbyChange={onNearbyChange}
        onRadarUpdate={onRadarUpdate}
      />

      <SceneWarmup modelReady={modelReady} onWarmupComplete={onSceneReady} />

    </Canvas>
  );
}

export default React.memo(World);
