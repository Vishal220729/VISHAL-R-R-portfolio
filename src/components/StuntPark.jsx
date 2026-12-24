import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';
import { createHighwaySignTexture, createSidewalkTexture } from '../utils/textures';

/**
 * Weathered concrete proving-ground jump ramp (realistic matte concrete + galvanized steel rails,
 * zero bright cartoon toy colors!).
 */
function ConcreteRamp({ position, rotationY = 0, width = 8, length = 11, height = 2.7, concreteTex }) {
  const slopeAngle = Math.atan2(height, length);
  const slopeLen = Math.hypot(length, height);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh
        position={[0, height / 2 - 0.25, 0]}
        rotation={[slopeAngle, 0, 0]}
        receiveShadow
      >
        <boxGeometry args={[width, 0.5, slopeLen]} />
        <meshStandardMaterial map={concreteTex} color="#5e6268" roughness={0.9} />
      </mesh>
      {/* Galvanized concrete Jersey edge curbs */}
      {[-width / 2 - 0.14, width / 2 + 0.14].map((x) => (
        <mesh key={x} position={[x, height / 2 + 0.09, 0]} rotation={[slopeAngle, 0, 0]}>
          <boxGeometry args={[0.28, 0.34, slopeLen]} />
          <meshStandardMaterial color="#8f9296" roughness={0.82} />
        </mesh>
      ))}
      {/* Faded yellow painted edge stripe near launch crest */}
      <mesh position={[0, height + 0.02, -length / 2 + 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 0.2, 0.9]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.92} />
      </mesh>
      {/* Solid launch lip & center support piers for mega height */}
      <mesh position={[0, height / 2, -length / 2 + 0.45]}>
        <boxGeometry args={[width - 0.2, height, 0.85]} />
        <meshStandardMaterial color="#6d7075" roughness={0.88} />
      </mesh>
      {height >= 3.5 &&
        [-width / 2 + 0.9, width / 2 - 0.9].map((px) => (
          <group key={`pier-${px}`}>
            <mesh position={[px, height * 0.25, 0]}>
              <boxGeometry args={[0.75, height * 0.5, 0.75]} />
              <meshStandardMaterial color="#7a7e84" roughness={0.86} />
            </mesh>
            {height >= 7 && (
              <mesh position={[px, height * 0.375, -length * 0.25]}>
                <boxGeometry args={[0.75, height * 0.75, 0.75]} />
                <meshStandardMaterial color="#73777e" roughness={0.86} />
              </mesh>
            )}
          </group>
        ))}
      {/* Bold amber chevron/warning stripe across tall back face */}
      {height >= 3.5 && (
        <mesh position={[0, height - 0.45, -length / 2 - 0.01]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[width - 0.3, 0.65]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.94} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Realistic Concrete Overpass Test Bridge with steel guardrails.
 */
function OverpassBridge({ position, concreteTex }) {
  const deckHeight = 8.0;
  const deckLen = 14;
  const rampLen = 16;
  const width = 9.0;

  return (
    <group position={position}>
      <mesh position={[0, deckHeight - 0.28, 0]} receiveShadow>
        <boxGeometry args={[width, 0.56, deckLen]} />
        <meshStandardMaterial map={concreteTex} color="#53575d" roughness={0.88} />
      </mesh>
      {[-width / 2 - 0.14, width / 2 + 0.14].map((x) => (
        <mesh key={x} position={[x, deckHeight + 0.24, 0]}>
          <boxGeometry args={[0.26, 0.38, deckLen]} />
          <meshStandardMaterial color="#8f9296" metalness={0.45} roughness={0.62} />
        </mesh>
      ))}

      {[
        [-3.6, -5.8], [3.6, -5.8],
        [-3.6, 5.8], [3.6, 5.8],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, deckHeight / 2, pz]}>
          <boxGeometry args={[0.75, deckHeight, 0.75]} />
          <meshStandardMaterial color="#8c8e92" roughness={0.85} />
        </mesh>
      ))}

      <ConcreteRamp
        position={[0, 0, deckLen / 2 + rampLen / 2 - 0.2]}
        rotationY={0}
        width={width}
        length={rampLen}
        height={deckHeight}
        concreteTex={concreteTex}
      />
      <ConcreteRamp
        position={[0, 0, -(deckLen / 2 + rampLen / 2 - 0.2)]}
        rotationY={Math.PI}
        width={width}
        length={rampLen}
        height={deckHeight}
        concreteTex={concreteTex}
      />
    </group>
  );
}

/**
 * Central Concrete Proving Ground & Flyover Test Area (realistic industrial styling!).
 */
export default function StuntPark() {
  const concreteTex = useMemo(() => createSidewalkTexture(3, 3), []);
  const bannerTex = useMemo(
    () => createHighwaySignTexture('TEST TRACK & FLYOVER', 'RAMPS  \u2022  OVERPASS  \u2022  SKIDPAD'),
    []
  );
  React.useEffect(() => () => bannerTex.dispose(), [bannerTex]);

  const cones = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 6; i++) {
      arr.push([-30 + (i % 2 === 0 ? -4 : 4), 0.55, 18 + i * 5.2]);
    }
    arr.push([-36, 0.55, -18], [-34.6, 0.55, -18], [-35.3, 0.55, -16.8]);
    return arr;
  }, []);

  return (
    <group name="proving-ground">
      {[
        [-30, -30],
        [30, -30],
        [30, 30],
      ].map(([bx, bz]) => (
        <group key={`sp-${bx}-${bz}`} position={[bx, 0, bz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
            <planeGeometry args={[36, 36]} />
            <meshStandardMaterial color="#484b52" roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* NW Block (-30, -30): Colossal 12m & 15m North-Facing Mega Launch Ramps */}
      <ConcreteRamp position={[-25, 0, -28]} rotationY={0} width={10.0} length={20} height={12.0} concreteTex={concreteTex} />
      <ConcreteRamp position={[-41, 0, -28]} rotationY={0} width={10.5} length={22} height={15.0} concreteTex={concreteTex} />

      {/* NE Block (+30, -30): Concrete Flyover Overpass Bridge */}
      <OverpassBridge position={[30, 0, -30]} concreteTex={concreteTex} />

      {/* Wide-span highway-style entrance gantry clearing BOTH twin ramps */}
      <group position={[-33, 0, -10.5]}>
        {[-15, 15].map((x) => (
          <mesh key={x} position={[x, 4.2, 0]}>
            <cylinderGeometry args={[0.2, 0.26, 8.4, 7]} />
            <meshStandardMaterial color="#6e7680" metalness={0.65} roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 8.2, 0]}>
          <boxGeometry args={[30.8, 0.4, 0.42]} />
          <meshStandardMaterial color="#6e7680" metalness={0.65} roughness={0.45} />
        </mesh>
        <mesh position={[0, 8.2, 0.24]}>
          <boxGeometry args={[14.8, 2.2, 0.22]} />
          <meshStandardMaterial color="#0e5233" roughness={0.55} />
        </mesh>
        <mesh position={[0, 8.2, 0.38]}>
          <planeGeometry args={[14.2, 2.0]} />
          <meshBasicMaterial map={bannerTex} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Realistic Matte Orange Road Safety Cones */}
      {cones.map((pos, idx) => (
        <RigidBody
          key={idx}
          colliders="cuboid"
          position={pos}
          mass={0.32}
          restitution={0.42}
          friction={0.72}
          linearDamping={0.42}
          angularDamping={0.42}
        >
          <mesh position={[0, -0.45, 0]}>
            <boxGeometry args={[0.64, 0.12, 0.64]} />
            <meshStandardMaterial color="#23262b" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.08, 0.26, 0.94, 10]} />
            <meshStandardMaterial color="#d45d1a" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.15, 0.2, 0.17, 10]} />
            <meshStandardMaterial color="#e5e7eb" roughness={0.4} />
          </mesh>
        </RigidBody>
      ))}
    </group>
  );
}
