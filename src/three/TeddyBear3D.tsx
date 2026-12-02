import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TeddyBear3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  carryingGift?: boolean;
  waving?: boolean;
  onClick?: () => void;
  onGiftClick?: () => void;
}

export const TeddyBear3D: React.FC<TeddyBear3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  carryingGift = false,
  waving = true,
  onClick,
  onGiftClick,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 2.4) * 0.04;
    }
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.6) * 0.06;
    }
    if (rightArmRef.current) {
      if (carryingGift) {
        rightArmRef.current.rotation.x = -0.75;
        rightArmRef.current.rotation.z = -0.35;
      } else if (waving) {
        rightArmRef.current.rotation.z = 0.65 + Math.sin(t * 5) * 0.38;
        rightArmRef.current.rotation.x = -0.25;
      }
    }
    if (leftArmRef.current && carryingGift) {
      leftArmRef.current.rotation.x = -0.75;
      leftArmRef.current.rotation.z = 0.35;
    }
  });

  const furColor = '#dfa685';
  const creamColor = '#fff0e5';
  const blushColor = '#ff8fab';
  const ribbonColor = '#ff5d9e';

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Body */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshStandardMaterial color={furColor} roughness={0.78} />
      </mesh>
      {/* Cream Tummy Patch */}
      <mesh position={[0, 0.44, 0.25]} scale={[0.9, 1.05, 0.55]}>
        <sphereGeometry args={[0.25, 20, 20]} />
        <meshStandardMaterial color={creamColor} roughness={0.85} />
      </mesh>
      {/* Bowtie */}
      <group position={[0, 0.76, 0.26]}>
        <mesh position={[-0.08, 0, 0]} rotation={[0, 0, 0.25]}>
          <coneGeometry args={[0.065, 0.14, 12]} />
          <meshStandardMaterial color={ribbonColor} roughness={0.4} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, 0, -0.25]}>
          <coneGeometry args={[0.065, 0.14, 12]} />
          <meshStandardMaterial color={ribbonColor} roughness={0.4} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#ffd670" roughness={0.35} />
        </mesh>
      </group>

      {/* Head */}
      <group ref={headRef} position={[0, 1.02, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshStandardMaterial color={furColor} roughness={0.78} />
        </mesh>
        {/* Ears */}
        <group position={[-0.27, 0.28, -0.02]}>
          <mesh castShadow>
            <sphereGeometry args={[0.13, 18, 18]} />
            <meshStandardMaterial color={furColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial color={creamColor} roughness={0.85} />
          </mesh>
        </group>
        <group position={[0.27, 0.28, -0.02]}>
          <mesh castShadow>
            <sphereGeometry args={[0.13, 18, 18]} />
            <meshStandardMaterial color={furColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial color={creamColor} roughness={0.85} />
          </mesh>
        </group>

        {/* Muzzle */}
        <mesh position={[0, -0.06, 0.29]} scale={[1.15, 0.9, 0.8]}>
          <sphereGeometry args={[0.14, 18, 18]} />
          <meshStandardMaterial color={creamColor} roughness={0.85} />
        </mesh>
        {/* Nose */}
        <mesh position={[0, -0.01, 0.41]} scale={[1.2, 0.85, 0.7]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color="#4a2545" roughness={0.35} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.13, 0.07, 0.31]}>
          <sphereGeometry args={[0.042, 14, 14]} />
          <meshStandardMaterial color="#1f1220" roughness={0.2} />
        </mesh>
        <mesh position={[-0.14, 0.085, 0.345]}>
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.13, 0.07, 0.31]}>
          <sphereGeometry args={[0.042, 14, 14]} />
          <meshStandardMaterial color="#1f1220" roughness={0.2} />
        </mesh>
        <mesh position={[0.12, 0.085, 0.345]}>
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Rosy Cheeks */}
        <mesh position={[-0.21, -0.04, 0.27]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.058, 12, 12]} />
          <meshStandardMaterial color={blushColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.21, -0.04, 0.27]} scale={[1, 0.7, 0.5]}>
          <sphereGeometry args={[0.058, 12, 12]} />
          <meshStandardMaterial color={blushColor} roughness={0.7} />
        </mesh>
      </group>

      {/* Arms */}
      <group ref={leftArmRef} position={[-0.35, 0.62, 0.04]} rotation={[0, 0, 0.45]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.22, 8, 14]} />
          <meshStandardMaterial color={furColor} roughness={0.78} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.35, 0.62, 0.04]} rotation={[0, 0, -0.45]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.22, 8, 14]} />
          <meshStandardMaterial color={furColor} roughness={0.78} />
        </mesh>
      </group>

      {/* Legs */}
      <group position={[-0.19, 0.14, 0.14]} rotation={[1.25, 0.18, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.11, 0.2, 8, 14]} />
          <meshStandardMaterial color={furColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.13, 0.03]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color={creamColor} roughness={0.85} />
        </mesh>
      </group>
      <group position={[0.19, 0.14, 0.14]} rotation={[1.25, -0.18, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.11, 0.2, 8, 14]} />
          <meshStandardMaterial color={furColor} roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.13, 0.03]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color={creamColor} roughness={0.85} />
        </mesh>
      </group>

      {/* Optional Wrapped Birthday Gift Box */}
      {carryingGift && (
        <group
          position={[0, 0.52, 0.48]}
          onClick={(e) => {
            if (onGiftClick) {
              e.stopPropagation();
              onGiftClick();
            }
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.3, 0.36]} />
            <meshStandardMaterial color="#ff7eb6" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.39, 0.07, 0.39]} />
            <meshStandardMaterial color="#ff5d9e" roughness={0.35} />
          </mesh>
          {/* Gold Ribbon */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.4, 0.34, 0.06]} />
            <meshStandardMaterial color="#ffd670" metalness={0.3} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.06, 0.34, 0.4]} />
            <meshStandardMaterial color="#ffd670" metalness={0.3} roughness={0.25} />
          </mesh>
          {/* Top Bow */}
          <mesh position={[-0.06, 0.23, 0]} rotation={[0, 0, 0.4]}>
            <torusGeometry args={[0.055, 0.02, 10, 20]} />
            <meshStandardMaterial color="#ffd670" metalness={0.3} roughness={0.25} />
          </mesh>
          <mesh position={[0.06, 0.23, 0]} rotation={[0, 0, -0.4]}>
            <torusGeometry args={[0.055, 0.02, 10, 20]} />
            <meshStandardMaterial color="#ffd670" metalness={0.3} roughness={0.25} />
          </mesh>
        </group>
      )}
    </group>
  );
};
