import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CharacterConfig } from '../config/birthdayConfig';

export type CharacterPose = 'walk' | 'idle' | 'sit' | 'wave' | 'hoodie-celebrate' | 'ride';

interface Character3DProps {
  config: CharacterConfig;
  position?: [number, number, number];
  rotation?: [number, number, number];
  pose?: CharacterPose;
  scale?: number;
  overrideHoodieColor?: string | null;
  holdHandSide?: 'left' | 'right' | 'none';
}

export const Character3D: React.FC<Character3DProps> = ({
  config,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  pose = 'idle',
  scale = 1,
  overrideHoodieColor = null,
  holdHandSide = 'none',
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const primaryColor = overrideHoodieColor || config.outfitPrimaryColor;
  const isDress = !overrideHoodieColor && config.outfitStyle === 'princess-dress';
  const isHoodie = Boolean(overrideHoodieColor) || config.outfitStyle === 'cozy-hoodie';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      const bob = pose === 'walk' ? Math.abs(Math.sin(t * 7)) * 0.045 : pose === 'idle' ? Math.sin(t * 2.2) * 0.015 : 0;
      rootRef.current.position.y = position[1] + bob;
    }

    if (headRef.current) {
      headRef.current.rotation.z = pose === 'idle' || pose === 'sit' ? Math.sin(t * 1.5) * 0.04 : 0;
      headRef.current.rotation.x = pose === 'walk' ? 0.04 : 0;
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (pose === 'sit' || pose === 'ride') {
        leftLegRef.current.rotation.x = -1.25;
        rightLegRef.current.rotation.x = -1.25;
      } else if (pose === 'walk') {
        leftLegRef.current.rotation.x = Math.sin(t * 7) * 0.55;
        rightLegRef.current.rotation.x = -Math.sin(t * 7) * 0.55;
      } else {
        leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, 0.15);
        rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, 0.15);
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (pose === 'walk') {
        leftArmRef.current.rotation.x = holdHandSide === 'left' ? -0.35 : -Math.sin(t * 7) * 0.45;
        rightArmRef.current.rotation.x = holdHandSide === 'right' ? -0.35 : Math.sin(t * 7) * 0.45;
        leftArmRef.current.rotation.z = holdHandSide === 'left' ? 0.25 : 0.16;
        rightArmRef.current.rotation.z = holdHandSide === 'right' ? -0.25 : -0.16;
      } else if (pose === 'wave') {
        rightArmRef.current.rotation.z = -2.2 + Math.sin(t * 6) * 0.35;
        rightArmRef.current.rotation.x = -0.2;
        leftArmRef.current.rotation.z = 0.2;
        leftArmRef.current.rotation.x = 0;
      } else if (pose === 'hoodie-celebrate') {
        leftArmRef.current.rotation.z = 0.55 + Math.sin(t * 4) * 0.15;
        rightArmRef.current.rotation.z = -0.55 - Math.sin(t * 4) * 0.15;
        leftArmRef.current.rotation.x = -0.3;
        rightArmRef.current.rotation.x = -0.3;
      } else {
        leftArmRef.current.rotation.x = holdHandSide === 'left' ? -0.3 : 0;
        rightArmRef.current.rotation.x = holdHandSide === 'right' ? -0.3 : 0;
        leftArmRef.current.rotation.z = holdHandSide === 'left' ? 0.26 : 0.15;
        rightArmRef.current.rotation.z = holdHandSide === 'right' ? -0.26 : -0.15;
      }
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Head */}
      <group ref={headRef} position={[0, 1.32, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.28, 24, 24]} />
          <meshStandardMaterial color={config.skinColor} roughness={0.65} />
        </mesh>

        {/* Eyes + catchlights */}
        <mesh position={[-0.095, 0.02, 0.245]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#1f141e" roughness={0.2} />
        </mesh>
        <mesh position={[-0.103, 0.032, 0.27]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.095, 0.02, 0.245]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#1f141e" roughness={0.2} />
        </mesh>
        <mesh position={[0.087, 0.032, 0.27]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Soft Blush */}
        <mesh position={[-0.155, -0.05, 0.22]} scale={[1.1, 0.65, 0.4]}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshStandardMaterial color="#ff85a9" roughness={0.7} />
        </mesh>
        <mesh position={[0.155, -0.05, 0.22]} scale={[1.1, 0.65, 0.4]}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshStandardMaterial color="#ff85a9" roughness={0.7} />
        </mesh>

        {/* Hair Base Cap */}
        <mesh position={[0, 0.06, -0.03]} castShadow>
          <sphereGeometry args={[0.295, 22, 22, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
          <meshStandardMaterial color={config.hairColor} roughness={0.7} />
        </mesh>
        {/* Front Bangs */}
        <mesh position={[-0.1, 0.14, 0.2]} rotation={[0.3, 0, 0.2]}>
          <sphereGeometry args={[0.12, 14, 14]} />
          <meshStandardMaterial color={config.hairColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.1, 0.14, 0.2]} rotation={[0.3, 0, -0.2]}>
          <sphereGeometry args={[0.12, 14, 14]} />
          <meshStandardMaterial color={config.hairColor} roughness={0.7} />
        </mesh>

        {/* Hair Style Variations */}
        {config.hairStyle === 'long' && (
          <group>
            <mesh position={[0, -0.18, -0.18]} castShadow>
              <capsuleGeometry args={[0.21, 0.34, 8, 16]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.7} />
            </mesh>
            <mesh position={[-0.22, -0.14, -0.04]}>
              <capsuleGeometry args={[0.08, 0.28, 6, 12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.7} />
            </mesh>
            <mesh position={[0.22, -0.14, -0.04]}>
              <capsuleGeometry args={[0.08, 0.28, 6, 12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.7} />
            </mesh>
          </group>
        )}

        {config.hairStyle === 'bob' && (
          <group>
            <mesh position={[0, -0.08, -0.16]} castShadow>
              <sphereGeometry args={[0.25, 16, 16]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.7} />
            </mesh>
          </group>
        )}

        {config.hairStyle === 'ponytail' && (
          <group position={[0, 0.04, -0.3]} rotation={[0.45, 0, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.11, 0.32, 8, 12]} />
              <meshStandardMaterial color={config.hairColor} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.16, 0.02]}>
              <torusGeometry args={[0.08, 0.025, 8, 14]} />
              <meshStandardMaterial color="#ff7eb6" roughness={0.4} />
            </mesh>
          </group>
        )}

        {config.hairStyle === 'curly' && (
          <group>
            {[
              [-0.24, -0.05, -0.08],
              [0.24, -0.05, -0.08],
              [-0.18, -0.22, -0.15],
              [0.18, -0.22, -0.15],
              [0, -0.18, -0.24],
            ].map((p, idx) => (
              <mesh key={idx} position={p as [number, number, number]}>
                <sphereGeometry args={[0.13, 12, 12]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.75} />
              </mesh>
            ))}
          </group>
        )}

        {config.hairStyle === 'short' && (
          <mesh position={[0, 0.02, -0.16]}>
            <sphereGeometry args={[0.25, 16, 16]} />
            <meshStandardMaterial color={config.hairColor} roughness={0.7} />
          </mesh>
        )}

        {/* Optional Tiny Gold Crown */}
        {config.hasCrown && (
          <group position={[0, 0.33, 0.02]}>
            <mesh>
              <cylinderGeometry args={[0.09, 0.075, 0.07, 12]} />
              <meshStandardMaterial color="#ffd670" metalness={0.45} roughness={0.25} />
            </mesh>
            {[0, 1, 2, 3, 4].map((idx) => {
              const a = (idx / 5) * Math.PI * 2;
              return (
                <mesh key={idx} position={[Math.cos(a) * 0.075, 0.06, Math.sin(a) * 0.075]}>
                  <coneGeometry args={[0.024, 0.065, 8]} />
                  <meshStandardMaterial color="#ffd670" metalness={0.45} roughness={0.25} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* Torso */}
      <group position={[0, 0.78, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.17, 0.28, 8, 16]} />
          <meshStandardMaterial color={primaryColor} roughness={0.6} />
        </mesh>

        {/* Hoodie Hood Collar & Pocket if Hoodie */}
        {isHoodie && (
          <group>
            <mesh position={[0, 0.18, -0.06]} rotation={[0.3, 0, 0]}>
              <torusGeometry args={[0.16, 0.065, 10, 18]} />
              <meshStandardMaterial color={primaryColor} roughness={0.65} />
            </mesh>
            <mesh position={[0, -0.04, 0.16]}>
              <boxGeometry args={[0.18, 0.11, 0.04]} />
              <meshStandardMaterial color={primaryColor} roughness={0.65} />
            </mesh>
          </group>
        )}

        {/* Princess Dress Flowing Skirt */}
        {isDress && (
          <mesh position={[0, -0.26, 0]} castShadow>
            <coneGeometry args={[0.33, 0.48, 22]} />
            <meshStandardMaterial color={primaryColor} roughness={0.55} />
          </mesh>
        )}
      </group>

      {/* Arms */}
      <group ref={leftArmRef} position={[-0.22, 0.94, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.2, 6, 12]} />
          <meshStandardMaterial color={primaryColor} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={config.skinColor} roughness={0.65} />
        </mesh>
      </group>

      <group ref={rightArmRef} position={[0.22, 0.94, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.2, 6, 12]} />
          <meshStandardMaterial color={primaryColor} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={config.skinColor} roughness={0.65} />
        </mesh>
      </group>

      {/* Legs */}
      <group ref={leftLegRef} position={[-0.09, 0.52, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.062, 0.3, 6, 12]} />
          <meshStandardMaterial color={isDress ? config.skinColor : config.outfitSecondaryColor} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.43, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.08, 0.17]} />
          <meshStandardMaterial color={config.shoeColor} roughness={0.45} />
        </mesh>
      </group>

      <group ref={rightLegRef} position={[0.09, 0.52, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.062, 0.3, 6, 12]} />
          <meshStandardMaterial color={isDress ? config.skinColor : config.outfitSecondaryColor} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.43, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.08, 0.17]} />
          <meshStandardMaterial color={config.shoeColor} roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
};

interface OrangeCat3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  walking?: boolean;
  onClick?: () => void;
}

export const OrangeCat3D: React.FC<OrangeCat3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  walking = false,
  onClick,
}) => {
  const catRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (catRef.current) {
      catRef.current.position.y = position[1] + (walking ? Math.abs(Math.sin(t * 8)) * 0.045 : Math.sin(t * 2) * 0.01);
    }
    if (tailRef.current) {
      tailRef.current.rotation.z = Math.sin(t * 4.5) * 0.35;
    }
  });

  const orange = '#f59e42';
  const cream = '#fff1df';

  return (
    <group
      ref={catRef}
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Body */}
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.22, 8, 12]} />
        <meshStandardMaterial color={orange} roughness={0.75} />
      </mesh>
      {/* Head */}
      <group position={[0, 0.38, 0.2]}>
        <mesh castShadow>
          <sphereGeometry args={[0.15, 18, 18]} />
          <meshStandardMaterial color={orange} roughness={0.75} />
        </mesh>
        {/* Muzzle */}
        <mesh position={[0, -0.04, 0.12]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color={cream} roughness={0.8} />
        </mesh>
        {/* Ears */}
        <mesh position={[-0.1, 0.13, 0]} rotation={[0, 0, 0.25]}>
          <coneGeometry args={[0.05, 0.11, 8]} />
          <meshStandardMaterial color={orange} roughness={0.75} />
        </mesh>
        <mesh position={[0.1, 0.13, 0]} rotation={[0, 0, -0.25]}>
          <coneGeometry args={[0.05, 0.11, 8]} />
          <meshStandardMaterial color={orange} roughness={0.75} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.055, 0.03, 0.13]}>
          <sphereGeometry args={[0.02, 10, 10]} />
          <meshStandardMaterial color="#1f1220" />
        </mesh>
        <mesh position={[0.055, 0.03, 0.13]}>
          <sphereGeometry args={[0.02, 10, 10]} />
          <meshStandardMaterial color="#1f1220" />
        </mesh>
      </group>
      {/* Paws */}
      {[
        [-0.08, 0.08, 0.14],
        [0.08, 0.08, 0.14],
        [-0.08, 0.08, -0.14],
        [0.08, 0.08, -0.14],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.036, 0.04, 0.16, 8]} />
          <meshStandardMaterial color={cream} roughness={0.75} />
        </mesh>
      ))}
      {/* Tail */}
      <mesh ref={tailRef} position={[0, 0.3, -0.22]} rotation={[-0.6, 0, 0]}>
        <capsuleGeometry args={[0.032, 0.22, 6, 10]} />
        <meshStandardMaterial color={orange} roughness={0.75} />
      </mesh>
    </group>
  );
};

interface PinkDragon3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  flying?: boolean;
  scale?: number;
  onClick?: () => void;
  children?: React.ReactNode;
}

export const PinkDragon3D: React.FC<PinkDragon3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  flying = false,
  scale = 1,
  onClick,
  children,
}) => {
  const dragonRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (dragonRef.current) {
      dragonRef.current.position.y = position[1] + (flying ? Math.sin(t * 2.5) * 0.18 : Math.sin(t * 1.4) * 0.03);
    }
    if (leftWingRef.current && rightWingRef.current) {
      const flap = flying ? Math.sin(t * 6.5) * 0.55 : Math.sin(t * 1.8) * 0.08;
      leftWingRef.current.rotation.z = 0.25 + flap;
      rightWingRef.current.rotation.z = -0.25 - flap;
    }
  });

  const bodyPink = '#f7a8c8';
  const bellyCream = '#ffeef5';
  const wingRose = '#ea88b6';
  const hornGold = '#ffd670';

  return (
    <group
      ref={dragonRef}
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
      {/* Chubby Dragon Body */}
      <mesh position={[0, 0.6, 0]} rotation={[0.35, 0, 0]} castShadow>
        <capsuleGeometry args={[0.52, 0.95, 12, 22]} />
        <meshStandardMaterial color={bodyPink} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.52, 0.28]} rotation={[0.35, 0, 0]}>
        <sphereGeometry args={[0.42, 16, 16]} />
        <meshStandardMaterial color={bellyCream} roughness={0.7} />
      </mesh>

      {/* Head */}
      <group position={[0, 1.32, 0.65]}>
        <mesh castShadow>
          <sphereGeometry args={[0.42, 22, 22]} />
          <meshStandardMaterial color={bodyPink} roughness={0.6} />
        </mesh>
        {/* Snout */}
        <mesh position={[0, -0.06, 0.34]} scale={[1.1, 0.8, 0.9]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color={bellyCream} roughness={0.7} />
        </mesh>
        {/* Cute Eyes */}
        <mesh position={[-0.17, 0.08, 0.35]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#1f1220" />
        </mesh>
        <mesh position={[0.17, 0.08, 0.35]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#1f1220" />
        </mesh>
        {/* Golden Horns */}
        <mesh position={[-0.16, 0.38, -0.05]} rotation={[-0.25, 0, 0.25]}>
          <coneGeometry args={[0.065, 0.24, 10]} />
          <meshStandardMaterial color={hornGold} metalness={0.25} roughness={0.35} />
        </mesh>
        <mesh position={[0.16, 0.38, -0.05]} rotation={[-0.25, 0, -0.25]}>
          <coneGeometry args={[0.065, 0.24, 10]} />
          <meshStandardMaterial color={hornGold} metalness={0.25} roughness={0.35} />
        </mesh>
      </group>

      {/* Wings */}
      <group ref={leftWingRef} position={[-0.45, 0.95, 0]}>
        <mesh position={[-0.65, 0.25, -0.15]} rotation={[0.2, 0, 0.35]} castShadow>
          <boxGeometry args={[1.3, 0.04, 0.72]} />
          <meshStandardMaterial color={wingRose} roughness={0.45} />
        </mesh>
      </group>
      <group ref={rightWingRef} position={[0.45, 0.95, 0]}>
        <mesh position={[0.65, 0.25, -0.15]} rotation={[0.2, 0, -0.35]} castShadow>
          <boxGeometry args={[1.3, 0.04, 0.72]} />
          <meshStandardMaterial color={wingRose} roughness={0.45} />
        </mesh>
      </group>

      {/* Tail */}
      <mesh position={[0, 0.28, -0.92]} rotation={[-0.75, 0, 0]}>
        <coneGeometry args={[0.22, 0.95, 12]} />
        <meshStandardMaterial color={bodyPink} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.05, -1.25]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color={hornGold} />
      </mesh>

      {/* Riders Slot */}
      {children}
    </group>
  );
};
