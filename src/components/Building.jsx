import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createDayBuildingTexture,
  createLandmarkSignTexture,
  createParkingBayTexture,
} from '../utils/textures';

const GATE_TRIGGER_R = 15;

// Small clean potted courtyard shrubs flanking entrances (reusable, ultra-lightweight!)
function EntrancePlanters({ xOffset = 5.4, zPos = 8.4 }) {
  return (
    <group>
      {[-xOffset, xOffset].map((x) => (
        <group key={x} position={[x, 0, zPos]}>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.62, 0.48, 0.84, 8]} />
            <meshStandardMaterial color="#8c7a6b" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <dodecahedronGeometry args={[0.72, 1]} />
            <meshStandardMaterial color="#3f6232" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 6 realistic, distinct, performance-optimized architectural destinations:
 * - home (About Me): South-Indian duplex villa ("En Veedu") with sloped terracotta roof & portico
 * - lab (Projects): Cantilevered glass Innovation Studio & Maker Lab with solar roof
 * - hall (Achievements): Grand Honors & Trophy Pavilion with columns & bronze-gold dome
 * - office (Contact): Sleek modern Executive Office with glass curtain wall & reception canopy
 * - company (Experience): Corporate Tech Company HQ — twin wings joined by glass sky-bridge
 * - hub (Skills): Faceted hexagonal Engineering & Tech Center
 */
function LandmarkArchitecture({ shape, height, accent, facadeTex, hovered, isActive }) {
  const matProps = {
    map: facadeTex,
    color: hovered || isActive ? '#f8fafc' : '#ffffff',
    roughness: 0.48,
    metalness: 0.25,
  };

  switch (shape) {
    case 'home': // ABOUT ME — Modern Duplex Villa ("En Veedu")
      return (
        <group>
          {/* Ground floor warm cream stucco */}
          <mesh position={[0, 2.2, 0]} receiveShadow>
            <boxGeometry args={[14.2, 4.4, 11.4]} />
            <meshStandardMaterial color="#efe6d5" roughness={0.86} />
          </mesh>
          {/* First floor set slightly back with cozy balcony */}
          <mesh position={[0, 6.2, -1.0]} receiveShadow>
            <boxGeometry args={[11.8, 3.8, 8.8]} />
            <meshStandardMaterial color="#f5ede0" roughness={0.85} />
          </mesh>
          {/* Balcony floor slab + glass railing */}
          <mesh position={[0, 4.42, 4.2]}>
            <boxGeometry args={[12.2, 0.28, 3.4]} />
            <meshStandardMaterial color="#8c7a6b" roughness={0.78} />
          </mesh>
          <mesh position={[0, 5.1, 5.8]}>
            <boxGeometry args={[12.0, 1.0, 0.14]} />
            <meshStandardMaterial color="#bae6fd" metalness={0.35} roughness={0.18} transparent opacity={0.62} />
          </mesh>
          {/* Front car porch portico + twin cream pillars */}
          <mesh position={[0, 3.45, 7.2]}>
            <boxGeometry args={[7.4, 0.34, 4.2]} />
            <meshStandardMaterial color="#6e5a49" roughness={0.78} />
          </mesh>
          {[-3.2, 3.2].map((px) => (
            <mesh key={px} position={[px, 1.72, 8.8]}>
              <cylinderGeometry args={[0.24, 0.28, 3.44, 10]} />
              <meshStandardMaterial color="#dfd4c0" roughness={0.82} />
            </mesh>
          ))}
          {/* Warm wooden front door */}
          <mesh position={[0, 1.4, 5.76]}>
            <boxGeometry args={[2.0, 2.8, 0.12]} />
            <meshStandardMaterial color="#6b3f22" roughness={0.68} />
          </mesh>
          {/* Tinted cozy home windows (ground + upper) */}
          {[-4.4, 4.4].map((wx) => (
            <mesh key={`gw-${wx}`} position={[wx, 2.3, 5.76]}>
              <boxGeometry args={[2.4, 1.6, 0.12]} />
              <meshStandardMaterial color="#334c61" metalness={0.55} roughness={0.18} />
            </mesh>
          ))}
          {[-3.4, 0, 3.4].map((wx) => (
            <mesh key={`uw-${wx}`} position={[wx, 6.2, 3.46]}>
              <boxGeometry args={[2.0, 1.6, 0.12]} />
              <meshStandardMaterial color="#334c61" metalness={0.55} roughness={0.18} />
            </mesh>
          ))}
          {/* Sloped South-Indian Terracotta Tiled Roof */}
          <mesh position={[0, 9.6, -1.0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[9.4, 3.4, 4]} />
            <meshStandardMaterial color="#b4532a" roughness={0.78} />
          </mesh>
          {/* Cute rooftop water tank */}
          <mesh position={[4.2, 8.8, -3.8]}>
            <cylinderGeometry args={[0.9, 0.9, 1.6, 12]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
          <EntrancePlanters xOffset={5.8} zPos={7.6} />
        </group>
      );

    case 'lab': // PROJECTS — Modern Innovation Lab & Maker Studio
      return (
        <group>
          {/* Base concrete workshop hall */}
          <mesh position={[0, 3.6, 0]} receiveShadow>
            <boxGeometry args={[15.8, 7.2, 12.2]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
          </mesh>
          {/* Cantilevered glass upper design studio */}
          <mesh position={[1.4, 10.0, 1.0]} receiveShadow>
            <boxGeometry args={[13.6, 5.6, 10.6]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Glowing cyan skylight studio strip */}
          <mesh position={[1.4, 10.0, 6.36]}>
            <boxGeometry args={[11.8, 3.2, 0.16]} />
            <meshStandardMaterial color="#0ea5e9" metalness={0.65} roughness={0.15} emissive="#0284c7" emissiveIntensity={0.28} />
          </mesh>
          {/* Dark-steel roof overhang + solar panel array */}
          <mesh position={[1.4, 13.05, 1.0]}>
            <boxGeometry args={[14.8, 0.5, 11.8]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.38} />
          </mesh>
          {[-3.2, 1.4, 6.0].map((sx) => (
            <mesh key={sx} position={[sx, 13.6, 0.5]} rotation={[-0.26, 0, 0]}>
              <boxGeometry args={[3.4, 0.12, 5.4]} />
              <meshStandardMaterial color="#1e3a8a" metalness={0.78} roughness={0.18} />
            </mesh>
          ))}
          {/* Wide industrial glass garage/maker bay */}
          <mesh position={[-1.4, 2.2, 6.18]}>
            <boxGeometry args={[7.4, 4.0, 0.16]} />
            <meshStandardMaterial color="#1e3a5f" metalness={0.68} roughness={0.18} />
          </mesh>
          {/* Steel vertical fins */}
          {[-5.6, -3.2, -0.8, 1.6, 4.0, 6.4].map((fx) => (
            <mesh key={fx} position={[fx, 6.4, 6.15]}>
              <boxGeometry args={[0.24, 12.8, 0.45]} />
              <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
            </mesh>
          ))}
          <EntrancePlanters xOffset={6.4} zPos={7.6} />
        </group>
      );

    case 'hall': // ACHIEVEMENTS — Grand Honors & Trophy Pavilion
      return (
        <group>
          {/* Elevated marble podium steps */}
          <mesh position={[0, 0.45, 0]} receiveShadow>
            <cylinderGeometry args={[11.2, 11.8, 0.9, 28]} />
            <meshStandardMaterial color="#dcd5c8" roughness={0.78} />
          </mesh>
          {/* Central hall rotunda */}
          <mesh position={[0, 5.2, 0]} receiveShadow>
            <cylinderGeometry args={[7.6, 8.0, 8.8, 24]} />
            <meshStandardMaterial color="#ebe4d7" roughness={0.72} />
          </mesh>
          {/* 8 Classical colonnade pillars around perimeter */}
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 9.5, 4.9, Math.sin(a) * 9.5]}>
                <cylinderGeometry args={[0.42, 0.5, 8.4, 10]} />
                <meshStandardMaterial color="#f1ede4" roughness={0.74} />
              </mesh>
            );
          })}
          {/* Cornice ring */}
          <mesh position={[0, 9.5, 0]}>
            <cylinderGeometry args={[10.4, 10.2, 0.95, 28]} />
            <meshStandardMaterial color="#475569" roughness={0.55} />
          </mesh>
          {/* Warm Bronze-Gold Dome */}
          <mesh position={[0, 9.95, 0]}>
            <sphereGeometry args={[7.8, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={accent} metalness={0.68} roughness={0.26} />
          </mesh>
          {/* Gleaming gold trophy spire */}
          <mesh position={[0, 18.8, 0]}>
            <cylinderGeometry args={[0.16, 0.34, 3.0, 10]} />
            <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 20.6, 0]}>
            <octahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial color="#fde047" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>
      );

    case 'office': // CONTACT — Sleek Modern Executive Office Building
      return (
        <group>
          {/* Ground-floor dark granite lobby base */}
          <mesh position={[0, 2.2, 0]} receiveShadow>
            <boxGeometry args={[14.8, 4.4, 11.4]} />
            <meshStandardMaterial color="#1f2937" roughness={0.55} metalness={0.35} />
          </mesh>
          {/* Reflective blue glass main office block */}
          <mesh position={[0, 12.2, 0]} receiveShadow>
            <boxGeometry args={[13.6, 15.6, 10.4]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Vertical architectural steel mullions */}
          {[-5.2, -1.8, 1.8, 5.2].map((mx) => (
            <mesh key={mx} position={[mx, 12.2, 5.28]}>
              <boxGeometry args={[0.28, 15.8, 0.34]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.32} />
            </mesh>
          ))}
          {/* Stepped executive rooftop suite + red corporate accent crown */}
          <mesh position={[0, 21.4, -0.8]}>
            <boxGeometry args={[10.0, 2.8, 7.6]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 23.0, -0.8]}>
            <boxGeometry args={[10.6, 0.48, 8.2]} />
            <meshStandardMaterial color={accent} metalness={0.52} roughness={0.34} />
          </mesh>
          {/* Sleek cantilevered reception glass canopy & lobby doors */}
          <mesh position={[0, 3.85, 7.3]}>
            <boxGeometry args={[8.8, 0.34, 3.6]} />
            <meshStandardMaterial color="#0f172a" metalness={0.68} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.8, 5.76]}>
            <boxGeometry args={[6.2, 3.4, 0.14]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.78} roughness={0.12} />
          </mesh>
          <EntrancePlanters xOffset={5.6} zPos={7.6} />
        </group>
      );

    case 'company': // EXPERIENCE — Corporate Tech Company Campus (Dual-Wing HQ!)
      return (
        <group>
          {/* Left corporate glass wing */}
          <mesh position={[-5.4, 9.6, 0]} receiveShadow>
            <boxGeometry args={[7.4, 19.2, 10.6]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Right corporate glass wing */}
          <mesh position={[5.4, 8.0, 0]} receiveShadow>
            <boxGeometry args={[7.4, 16.0, 10.6]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          {/* Elevated glass sky-bridge connecting both wings */}
          <mesh position={[0, 11.2, 0.2]}>
            <boxGeometry args={[4.2, 3.4, 6.2]} />
            <meshStandardMaterial color="#0f172a" metalness={0.62} roughness={0.28} />
          </mesh>
          <mesh position={[0, 11.2, 3.36]}>
            <planeGeometry args={[3.8, 2.2]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.82} roughness={0.12} />
          </mesh>
          {/* Emerald corporate roof trims */}
          <mesh position={[-5.4, 19.45, 0]}>
            <boxGeometry args={[7.8, 0.55, 11.0]} />
            <meshStandardMaterial color={accent} metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[5.4, 16.25, 0]}>
            <boxGeometry args={[7.8, 0.55, 11.0]} />
            <meshStandardMaterial color={accent} metalness={0.5} roughness={0.35} />
          </mesh>
          {/* Corporate lobby entrance bridge & glass doors */}
          <mesh position={[0, 3.6, 6.2]}>
            <boxGeometry args={[12.8, 0.36, 3.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.38} />
          </mesh>
          {/* Twin corporate flagpoles */}
          {[-8.2, 8.2].map((fx, i) => (
            <group key={fx} position={[fx, 0, 7.8]}>
              <mesh position={[0, 4.2, 0]}>
                <cylinderGeometry args={[0.06, 0.09, 8.4, 6]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[0.7, 7.6, 0]}>
                <boxGeometry args={[1.4, 0.85, 0.04]} />
                <meshBasicMaterial color={i === 0 ? '#059669' : '#0ea5e9'} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'hub': // SKILLS — Faceted Hexagonal Engineering & Tech Center
    default:
      return (
        <group>
          <mesh position={[0, height / 2, 0]} receiveShadow>
            <cylinderGeometry args={[7.8, 9.0, height, 6]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
          <mesh position={[0, height + 0.5, 0]}>
            <cylinderGeometry args={[8.5, 8.5, 1.0, 6]} />
            <meshStandardMaterial color={accent} metalness={0.6} roughness={0.28} />
          </mesh>
          {/* Upper glass tech observatory dome */}
          <mesh position={[0, height + 1.0, 0]}>
            <sphereGeometry args={[5.4, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.78} roughness={0.14} />
          </mesh>
          {/* Ground entrance canopy */}
          <mesh position={[0, 3.6, 9.4]}>
            <boxGeometry args={[7.6, 0.34, 3.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
          </mesh>
          <EntrancePlanters xOffset={5.4} zPos={9.4} />
        </group>
      );
  }
}

export default function Building({
  district,
  isNearby,
  isActive,
  carStateRef,
  gateStatesRef,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);
  const boomArmRef = useRef();
  const signalMatRef = useRef();
  const openAmountRef = useRef(0);

  const facadeTex = useMemo(() => {
    const styles = {
      about: 'white',
      projects: 'glass',
      achievements: 'concrete',
      contact: 'slate',
      experience: 'glass',
      skills: 'slate',
    };
    return createDayBuildingTexture(styles[district.id] || 'glass', 11);
  }, [district.id]);

  const signTexture = useMemo(
    () => createLandmarkSignTexture(district.code, district.label, district.color),
    [district.code, district.label, district.color]
  );
  const parkingTex = useMemo(() => createParkingBayTexture(), []);

  useEffect(() => {
    return () => {
      signTexture.dispose();
      parkingTex.dispose();
    };
  }, [signTexture, parkingTex]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    let shouldOpen = false;
    if (carStateRef?.current) {
      const cp = carStateRef.current.position;
      const dist = Math.hypot(cp.x - district.gatePosition[0], cp.z - district.gatePosition[2]);
      shouldOpen = dist < GATE_TRIGGER_R;
    }

    openAmountRef.current = THREE.MathUtils.lerp(
      openAmountRef.current,
      shouldOpen ? 1 : 0,
      1 - Math.exp(-5.0 * dt)
    );

    if (gateStatesRef?.current) {
      gateStatesRef.current[district.id] = openAmountRef.current > 0.55;
    }
    if (boomArmRef.current) {
      // Bar extends along -X from pivot, so negative Z rotation lifts it UP cleanly!
      boomArmRef.current.rotation.z = -openAmountRef.current * (Math.PI * 0.48);
    }
    if (signalMatRef.current) {
      signalMatRef.current.color.set(openAmountRef.current > 0.55 ? '#22c55e' : '#ef4444');
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect?.(district.id);
  };

  const handlePointerOver = (e) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  useEffect(() => {
    if (isActive) {
      setHovered(false);
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [isActive]);

  const [px, , pz] = district.position;
  // Position signboard flush on each themed building's front fascia
  const signY =
    district.shape === 'home'
      ? 5.2
      : district.shape === 'lab'
      ? 5.6
      : district.shape === 'office'
      ? 6.4
      : district.shape === 'company'
      ? 14.6
      : district.shape === 'hall'
      ? 7.2
      : 7.4;
  const signZ =
    district.shape === 'home'
      ? 6.1
      : district.shape === 'lab'
      ? 6.8
      : district.shape === 'office'
      ? 5.85
      : district.shape === 'company'
      ? 5.6
      : district.shape === 'hall'
      ? 10.1
      : 9.15;

  return (
    <group position={[px, 0, pz]} rotation={[0, district.rotationY, 0]}>
      {/* Open Circular Landscaped Forecourt Plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, 0]} receiveShadow>
        <circleGeometry args={[16.5, 32]} />
        <meshStandardMaterial color="#c9c4b8" roughness={0.86} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.044, 0]}>
        <ringGeometry args={[15.6, 16.5, 32]} />
        <meshStandardMaterial color={district.color} roughness={0.62} />
      </mesh>

      {/* Driveway Apron connecting smoothly to Ring Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 16.5]}>
        <planeGeometry args={[11.6, 10]} />
        <meshStandardMaterial color="#3c3f45" roughness={0.88} />
      </mesh>

      {/* Entrance Gate Arch & Lifting Boom Barrier */}
      <group position={[0, 0, 17.5]}>
        {[-5.6, 5.6].map((x) => (
          <mesh key={x} position={[x, 1.35, 0]}>
            <cylinderGeometry args={[0.38, 0.45, 2.7, 10]} />
            <meshStandardMaterial color="#334155" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[5.6, 2.85, 0]}>
          <boxGeometry args={[0.36, 0.36, 0.36]} />
          <meshBasicMaterial ref={signalMatRef} color="#ef4444" />
        </mesh>
        <group position={[5.2, 1.1, 0]}>
          <group ref={boomArmRef}>
            <mesh position={[-5.1, 0, 0]}>
              <boxGeometry args={[10.2, 0.14, 0.16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.4} />
            </mesh>
            <mesh position={[-5.1, 0, 0.09]}>
              <boxGeometry args={[4.2, 0.14, 0.02]} />
              <meshStandardMaterial color={district.color} roughness={0.45} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Realistic Themed Destination Building */}
      <group
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <LandmarkArchitecture
          shape={district.shape}
          height={district.height}
          accent={district.color}
          facadeTex={facadeTex}
          hovered={hovered}
          isActive={isActive}
        />

        {/* Crisp Architectural Nameplate */}
        <mesh position={[0, signY, signZ]}>
          <planeGeometry args={[9.4, 2.65]} />
          <meshBasicMaterial map={signTexture} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Painted White "P" Visitor Bay right in front of the entrance */}
      <mesh
        position={[0, 0.058, 13.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <planeGeometry args={[6.0, 6.0]} />
        <meshBasicMaterial
          map={parkingTex}
          color={isNearby || hovered ? '#bbf7d0' : '#f1f5f9'}
          transparent
          opacity={isNearby || hovered ? 0.96 : 0.82}
        />
      </mesh>
    </group>
  );
}
