import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

/* ==========================================================================
   PASTEL TREES (PINK BLOSSOM, LAVENDER, MINT)
   ========================================================================== */
interface PastelTreeProps {
  position: [number, number, number];
  scale?: number;
  foliageColor?: string;
}

export const PastelTree3D: React.FC<PastelTreeProps> = ({
  position,
  scale = 1,
  foliageColor = '#ffb7d5',
}) => {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.26, 2.2, 10]} />
        <meshStandardMaterial color="#8f635b" roughness={0.85} />
      </mesh>
      {/* Multi-puff stylized crown */}
      <mesh position={[0, 2.55, 0]} castShadow>
        <sphereGeometry args={[1.05, 18, 18]} />
        <meshStandardMaterial color={foliageColor} roughness={0.65} />
      </mesh>
      <mesh position={[-0.65, 2.25, 0.35]} castShadow>
        <sphereGeometry args={[0.72, 14, 14]} />
        <meshStandardMaterial color={foliageColor} roughness={0.65} />
      </mesh>
      <mesh position={[0.68, 2.28, -0.25]} castShadow>
        <sphereGeometry args={[0.76, 14, 14]} />
        <meshStandardMaterial color={foliageColor} roughness={0.65} />
      </mesh>
      <mesh position={[0.15, 3.05, 0.22]} castShadow>
        <sphereGeometry args={[0.62, 14, 14]} />
        <meshStandardMaterial color={foliageColor} roughness={0.65} />
      </mesh>
    </group>
  );
};

/* ==========================================================================
   INTERACTIVE BLOOMING FLOWERS
   ========================================================================== */
interface InteractiveFlowers3DProps {
  onFlowerClick: (index: number) => void;
}

const FLOWER_SPOTS: Array<{ pos: [number, number, number]; color: string }> = [
  { pos: [-2.2, 0.05, 8.8], color: '#ff7eb6' },
  { pos: [2.4, 0.05, 8.2], color: '#c89eff' },
  { pos: [-3.4, 0.05, 6.2], color: '#ffd670' },
  { pos: [3.2, 0.05, 5.4], color: '#ff8fab' },
  { pos: [-4.6, 0.05, 2.2], color: '#a0e7e5' },
  { pos: [4.2, 0.05, 1.4], color: '#ffb7d5' },
  { pos: [-2.8, 0.05, -1.8], color: '#d5b3ff' },
  { pos: [2.9, 0.05, -2.5], color: '#ff9ebb' },
  { pos: [-5.4, 0.05, -6.5], color: '#ffd670' },
  { pos: [5.2, 0.05, -3.5], color: '#a0e7e5' },
  { pos: [-8.8, 0.05, 6.8], color: '#ff7eb6' },
  { pos: [7.6, 0.05, 7.2], color: '#d5b3ff' },
];

const SingleFlower: React.FC<{
  pos: [number, number, number];
  color: string;
  onClick: () => void;
}> = ({ pos, color, onClick }) => {
  const [popped, setPopped] = useState(false);
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      ref.current.rotation.z = Math.sin(t * 2 + pos[0]) * 0.06;
      const targetScale = popped ? 1.45 : 1;
      ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
    }
  });

  return (
    <group
      ref={ref}
      position={pos}
      onClick={(e) => {
        e.stopPropagation();
        setPopped(true);
        onClick();
        window.setTimeout(() => setPopped(false), 900);
      }}
    >
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.36, 6]} />
        <meshStandardMaterial color="#67b868" />
      </mesh>
      {[0, 1, 2, 3, 4].map((p) => {
        const a = (p / 5) * Math.PI * 2;
        return (
          <mesh key={p} position={[Math.cos(a) * 0.1, 0.38, Math.sin(a) * 0.1]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={popped ? 0.9 : 0.25}
            />
          </mesh>
        );
      })}
      <mesh position={[0, 0.4, 0]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshStandardMaterial color="#ffe066" emissive="#ffd670" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
};

export const InteractiveFlowers3D: React.FC<InteractiveFlowers3DProps> = ({ onFlowerClick }) => {
  return (
    <group>
      {FLOWER_SPOTS.map((f, idx) => (
        <SingleFlower
          key={idx}
          pos={f.pos}
          color={f.color}
          onClick={() => onFlowerClick(idx)}
        />
      ))}
    </group>
  );
};

/* ==========================================================================
   ANIMATED BUTTERFLIES
   ========================================================================== */
export const Butterflies3D: React.FC = () => {
  const specs = useMemo(
    () => [
      { center: [-1.5, 1.4, 7.5], color: '#ff9ec7', speed: 1.4, radius: 1.5 },
      { center: [2.2, 1.6, 5.2], color: '#c89eff', speed: 1.7, radius: 1.8 },
      { center: [-5.8, 1.5, 3.8], color: '#ffd670', speed: 1.2, radius: 1.6 },
      { center: [5.5, 1.8, -1.5], color: '#9cf2ff', speed: 1.5, radius: 1.9 },
      { center: [0.5, 1.7, -3.5], color: '#ff7eb6', speed: 1.3, radius: 2.1 },
    ],
    []
  );

  return (
    <group>
      {specs.map((b, i) => (
        <Butterfly key={i} {...b} offset={i * 1.3} />
      ))}
    </group>
  );
};

const Butterfly: React.FC<{
  center: number[];
  color: string;
  speed: number;
  radius: number;
  offset: number;
}> = ({ center, color, speed, radius, offset }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftWing = useRef<THREE.Mesh>(null);
  const rightWing = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + offset;
    if (groupRef.current) {
      groupRef.current.position.set(
        center[0] + Math.cos(t) * radius,
        center[1] + Math.sin(t * 2.2) * 0.28,
        center[2] + Math.sin(t) * radius
      );
      groupRef.current.rotation.y = -t;
    }
    if (leftWing.current && rightWing.current) {
      const flap = Math.sin(t * 11) * 0.75;
      leftWing.current.rotation.z = flap;
      rightWing.current.rotation.z = -flap;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={leftWing} position={[-0.07, 0, 0]}>
        <circleGeometry args={[0.1, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={rightWing} position={[0.07, 0, 0]}>
        <circleGeometry args={[0.1, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/* ==========================================================================
   DREAMY CLOUDS
   ========================================================================== */
export const DreamyClouds3D: React.FC = () => {
  const clouds = useMemo(
    () => [
      { pos: [-16, 13, -16] as [number, number, number], scale: 2.2 },
      { pos: [17, 14, -15] as [number, number, number], scale: 2.4 },
      { pos: [0, 17, -26] as [number, number, number], scale: 2.9 },
      { pos: [-22, 10, 6] as [number, number, number], scale: 1.9 },
      { pos: [21, 11, 5] as [number, number, number], scale: 2.0 },
    ],
    []
  );

  return (
    <group>
      {clouds.map((c, idx) => (
        <CloudCluster key={idx} position={c.pos} scale={c.scale} idx={idx} />
      ))}
    </group>
  );
};

const CloudCluster: React.FC<{ position: [number, number, number]; scale: number; idx: number }> = ({
  position,
  scale,
  idx,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.x = position[0] + Math.sin(clock.getElapsedTime() * 0.18 + idx) * 1.4;
    }
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1.1, 16, 16]} />
        <meshStandardMaterial color="#fff9fd" roughness={0.95} />
      </mesh>
      <mesh position={[-0.95, -0.18, 0.15]}>
        <sphereGeometry args={[0.78, 14, 14]} />
        <meshStandardMaterial color="#fff9fd" roughness={0.95} />
      </mesh>
      <mesh position={[0.95, -0.15, -0.1]}>
        <sphereGeometry args={[0.85, 14, 14]} />
        <meshStandardMaterial color="#fff9fd" roughness={0.95} />
      </mesh>
    </group>
  );
};

/* ==========================================================================
   RISING PAPER SKY LANTERNS (SCENE 7 - 9)
   ========================================================================== */
export const SkyLanterns3D: React.FC<{ visible: boolean }> = ({ visible }) => {
  const lanterns = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: Math.sin(i * 1.7) * 12,
        yBase: 2 + (i % 5) * 2.4,
        z: -12 + Math.cos(i * 2.1) * 11,
        speed: 0.45 + (i % 4) * 0.14,
      })),
    []
  );

  if (!visible) return null;

  return (
    <group>
      {lanterns.map((l, idx) => (
        <SingleLantern key={idx} {...l} offset={idx * 0.9} />
      ))}
    </group>
  );
};

const SingleLantern: React.FC<{
  x: number;
  yBase: number;
  z: number;
  speed: number;
  offset: number;
}> = ({ x, yBase, z, speed, offset }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      const cycle = ((t * speed + offset) % 14);
      ref.current.position.y = yBase + cycle;
      ref.current.position.x = x + Math.sin(t + offset) * 0.4;
    }
  });
  return (
    <group ref={ref} position={[x, yBase, z]}>
      <mesh>
        <cylinderGeometry args={[0.26, 0.2, 0.52, 10]} />
        <meshStandardMaterial
          color="#ffd080"
          emissive="#ff9f43"
          emissiveIntensity={1.6}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
};

/* ==========================================================================
   GIANT GLOWING HEART CONSTELLATION & FIREWORKS (SCENES 8 - 9)
   ========================================================================== */
export const HeartConstellation3D: React.FC<{ visible: boolean }> = ({ visible }) => {
  const groupRef = useRef<THREE.Group>(null);

  const heartPoints = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    const total = 28;
    for (let i = 0; i < total; i++) {
      const t = (i / total) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) * 0.34;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.34;
      pts.push([x, y, 0]);
    }
    return pts;
  }, []);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      const s = visible ? 1 + Math.sin(clock.getElapsedTime() * 2.2) * 0.04 : 0.01;
      groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), 0.1);
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={[0, 12.2, -9]}>
      {heartPoints.map((pt, idx) => (
        <mesh key={idx} position={pt}>
          <sphereGeometry args={[idx % 2 === 0 ? 0.22 : 0.14, 10, 10]} />
          <meshStandardMaterial
            color="#fff0a8"
            emissive={idx % 2 === 0 ? '#ffd670' : '#ff7eb6'}
            emissiveIntensity={2.1}
          />
        </mesh>
      ))}
      <Sparkles count={70} scale={[12, 10, 3]} size={4} speed={0.5} color="#ffd670" />
    </group>
  );
};

export const Fireworks3D: React.FC<{ visible: boolean }> = ({ visible }) => {
  const bursts = useMemo(
    () => [
      { pos: [-9, 13.5, -10] as [number, number, number], color: '#ff7eb6', delay: 0 },
      { pos: [9, 14.2, -10] as [number, number, number], color: '#ffd670', delay: 1.1 },
      { pos: [0, 16, -13] as [number, number, number], color: '#c89eff', delay: 2.2 },
    ],
    []
  );

  if (!visible) return null;

  return (
    <group>
      {bursts.map((b, i) => (
        <FireworkBurst key={i} {...b} />
      ))}
    </group>
  );
};

const FireworkBurst: React.FC<{ pos: [number, number, number]; color: string; delay: number }> = ({
  pos,
  color,
  delay,
}) => {
  const ref = useRef<THREE.Group>(null);
  const rays = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const theta = (i / 14) * Math.PI * 2;
        const phi = ((i % 3) - 1) * 0.7;
        return new THREE.Vector3(
          Math.cos(theta) * Math.cos(phi),
          Math.sin(phi),
          Math.sin(theta) * Math.cos(phi)
        );
      }),
    []
  );

  useFrame(({ clock }) => {
    const cycle = ((clock.getElapsedTime() + delay) % 3.2) / 3.2;
    if (ref.current) {
      const radius = cycle * 3.4;
      const scale = Math.max(0.01, (1 - cycle) * 1.2);
      ref.current.children.forEach((child, idx) => {
        const dir = rays[idx];
        child.position.set(dir.x * radius, dir.y * radius, dir.z * radius);
        child.scale.setScalar(scale);
      });
    }
  });

  return (
    <group ref={ref} position={pos}>
      {rays.map((_, idx) => (
        <mesh key={idx}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} />
        </mesh>
      ))}
    </group>
  );
};

/* ==========================================================================
   STANDALONE INTERACTIVE BIRTHDAY GIFT BOX
   ========================================================================== */
export const FloatingGiftBox3D: React.FC<{
  position: [number, number, number];
  opened: boolean;
  boxColor?: string;
  ribbonColor?: string;
  onClick: () => void;
}> = ({
  position,
  opened,
  boxColor = '#ff79b3',
  ribbonColor = '#ffd670',
  onClick,
}) => {
  const ref = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.rotation.y = Math.sin(t * 0.9 + position[0]) * 0.25;
      ref.current.position.y = position[1] + Math.sin(t * 2.1 + position[2]) * 0.07;
    }
    if (lidRef.current) {
      const targetRot = opened ? -0.95 : 0;
      const targetY = opened ? 0.56 : 0.34;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRot, 0.12);
      lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, targetY, 0.12);
    }
  });

  return (
    <group
      ref={ref}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[0.64, 0.48, 0.64]} />
        <meshStandardMaterial
          color={boxColor}
          emissive={opened ? '#000000' : boxColor}
          emissiveIntensity={opened ? 0 : 0.22}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.68, 0.5, 0.12]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.3} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.12, 0.5, 0.68]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.3} roughness={0.25} />
      </mesh>
      <group ref={lidRef} position={[0, 0.34, 0]}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <boxGeometry args={[0.7, 0.13, 0.7]} />
          <meshStandardMaterial color={boxColor} roughness={0.35} />
        </mesh>
        <mesh position={[-0.1, 0.19, 0]} rotation={[0, 0, 0.45]}>
          <torusGeometry args={[0.09, 0.032, 10, 18]} />
          <meshStandardMaterial color={ribbonColor} metalness={0.35} roughness={0.25} />
        </mesh>
        <mesh position={[0.1, 0.19, 0]} rotation={[0, 0, -0.45]}>
          <torusGeometry args={[0.09, 0.032, 10, 18]} />
          <meshStandardMaterial color={ribbonColor} metalness={0.35} roughness={0.25} />
        </mesh>
      </group>
      {!opened && <Sparkles count={20} scale={[1.4, 1.4, 1.4]} size={2.8} speed={0.45} color={ribbonColor} />}
    </group>
  );
};
