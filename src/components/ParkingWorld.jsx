import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { game, tick, obstacles, LEVELS, PAD } from '../game/parking';
import { createHighwaySignTexture } from '../utils/textures';

const Flat = ({ x, z, w, l, y, color, opacity = 1 }) => (
  <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[w, l]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} />
  </mesh>
);

export default function ParkingWorld({ carStateRef }) {
  const [level, setLevel] = useState(null);
  const bayRef = useRef();
  const sign = useMemo(() => createHighwaySignTexture('PARKING GAME', 'Stop on the blue pad'), []);
  React.useEffect(() => () => sign.dispose(), [sign]);
  useFrame((_, dt) => {
    const { position, heading, speed } = carStateRef.current;
    tick(Math.min(dt, 0.05), position.x, position.z, heading, speed);
    if (game.level !== level) setLevel(game.level);
    if (bayRef.current) bayRef.current.color.set(game.hold > 0 || game.status === 'won' ? '#22c55e' : '#facc15');
  });
  const bay = level === null ? null : LEVELS[level].bay;
  return (
    <group>
      <Flat x={PAD.x} z={PAD.z} w={7} l={5} y={0.052} color="#2563eb" opacity={0.6} />
      <mesh position={[21, 4, 49]}><planeGeometry args={[9, 2.5]} /><meshBasicMaterial map={sign} side={2} /></mesh>
      <mesh position={[21, 1.4, 49]}><boxGeometry args={[0.2, 2.8, 0.2]} /><meshStandardMaterial color="#6e7680" /></mesh>
      {bay && (
        <>
          <mesh position={[bay.x, 0.056, bay.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[bay.hx * 2, bay.hz * 2]} />
            <meshBasicMaterial ref={bayRef} transparent opacity={0.5} />
          </mesh>
          {obstacles().map((o, i) => (
            <group key={`${level}-${i}`} position={[o.x, 0, o.z]}>
              <mesh position={[0, o.wall ? 0.35 : 0.65, 0]}>
                <boxGeometry args={[o.hx * 2, o.wall ? 0.7 : 0.9, o.hz * 2]} />
                <meshStandardMaterial color={o.wall ? '#9ca3af' : ['#b91c1c', '#1d4ed8', '#e5e7eb'][i % 3]} roughness={0.4} />
              </mesh>
              {!o.wall && (
                <mesh position={[0, 1.35, 0]}>
                  <boxGeometry args={[o.hx * 1.7, 0.55, o.hz * 1.2]} />
                  <meshStandardMaterial color="#1f2937" roughness={0.2} metalness={0.5} />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}
    </group>
  );
}
