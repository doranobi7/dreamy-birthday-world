import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { PastelTree3D } from './NatureAndEffects3D';
import { DECODED_WORLD_CURVE } from './pathData';

function createSignTexture(title: string, subtitle?: string, bg = '#fff7fb', fg = '#7a2b56'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 492, 236);

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    if (subtitle) {
      ctx.font = '600 32px Georgia, serif';
      ctx.fillText(subtitle, 256, 95);
      ctx.font = 'bold 54px Georgia, serif';
      ctx.fillText(title, 256, 170);
    } else {
      ctx.font = 'bold 52px Georgia, serif';
      ctx.fillText(title, 256, 145);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOtterCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fff9fc';
    ctx.fillRect(0, 0, 384, 480);
    ctx.strokeStyle = '#ff9ec7';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, 360, 456);

    // Cute stylized otters / bears holding hands
    const drawBuddy = (cx: number, cy: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 55, 48, 60, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 32, cy - 34, 15, 0, Math.PI * 2);
      ctx.arc(cx + 32, cy - 34, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffeadd';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 10, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d1828';
      ctx.beginPath();
      ctx.arc(cx - 15, cy - 4, 5, 0, Math.PI * 2);
      ctx.arc(cx + 15, cy - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff85a9';
      ctx.beginPath();
      ctx.arc(cx - 24, cy + 8, 7, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy + 8, 7, 0, Math.PI * 2);
      ctx.fill();
    };
    drawBuddy(140, 195, '#c28b6b');
    drawBuddy(244, 195, '#d6a485');

    // Heart between them
    ctx.fillStyle = '#ff5d9e';
    ctx.font = '44px serif';
    ctx.textAlign = 'center';
    ctx.fillText('♡', 192, 130);

    ctx.fillStyle = '#6c2e5c';
    ctx.font = 'italic 600 28px Georgia, serif';
    ctx.fillText('Just us and the stars', 192, 395);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ==========================================================================
   WATER, ISLAND, PATHS & BRIDGE + PIER
   ========================================================================== */
export const WaterAndBridges3D: React.FC<{ onPathTap?: () => void }> = ({ onPathTap }) => {
  const pathStones = useMemo(() => DECODED_WORLD_CURVE.getSpacedPoints(38), []);

  return (
    <group>
      {/* Vast Shimmering Pastel Lake / Ocean */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]} receiveShadow>
        <circleGeometry args={[95, 64]} />
        <meshStandardMaterial color="#83cbe8" roughness={0.22} metalness={0.18} />
      </mesh>

      {/* Sandy Beach Shore Rim */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[19.5, 21.5, 0.36, 48]} />
        <meshStandardMaterial color="#f5e3be" roughness={0.9} />
      </mesh>

      {/* Main Pastel Green Meadow Island */}
      <mesh
        position={[0, -0.05, 0]}
        receiveShadow
        onClick={(e) => {
          if (onPathTap) {
            e.stopPropagation();
            onPathTap();
          }
        }}
      >
        <cylinderGeometry args={[17.8, 18.8, 0.34, 48]} />
        <meshStandardMaterial color="#84d468" roughness={0.85} />
      </mesh>

      {/* Decoded Adventure Stepping-Stone Path */}
      {pathStones.map((pt, idx) => (
        <mesh
          key={idx}
          position={[pt.x, 0.135, pt.z]}
          rotation={[-Math.PI / 2, 0, idx * 0.45]}
          receiveShadow
          onClick={(e) => {
            if (onPathTap) {
              e.stopPropagation();
              onPathTap();
            }
          }}
        >
          <circleGeometry args={[0.62, 14]} />
          <meshStandardMaterial
            color={idx % 4 === 0 ? '#ffe5f0' : '#f3e7dc'}
            emissive={idx % 4 === 0 ? '#ffb7d5' : '#000000'}
            emissiveIntensity={idx % 4 === 0 ? 0.18 : 0}
            roughness={0.85}
          />
        </mesh>
      ))}

      {/* Small Stream Pool & Arched Wooden Bridge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.5, 0.13, -8.5]} receiveShadow>
        <circleGeometry args={[3.8, 24]} />
        <meshStandardMaterial color="#8bd8f4" roughness={0.2} metalness={0.15} />
      </mesh>

      <group position={[-4.5, 0.25, -8.5]} rotation={[0, 0.4, 0]}>
        {Array.from({ length: 9 }).map((_, idx) => {
          const x = (idx - 4) * 0.38;
          const arcY = Math.cos((idx - 4) * 0.3) * 0.42;
          return (
            <mesh key={idx} position={[x, arcY, 0]} castShadow>
              <boxGeometry args={[0.32, 0.09, 1.35]} />
              <meshStandardMaterial color="#b37b56" roughness={0.8} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.65, 0.62]}>
          <boxGeometry args={[3.2, 0.08, 0.08]} />
          <meshStandardMaterial color="#966142" />
        </mesh>
        <mesh position={[0, 0.65, -0.62]}>
          <boxGeometry args={[3.2, 0.08, 0.08]} />
          <meshStandardMaterial color="#966142" />
        </mesh>
      </group>

      {/* Wooden Pier / Dock into Lake (from Video 1) */}
      <group position={[0, 0.02, 20.2]}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[1.9, 0.14, 4.4]} />
          <meshStandardMaterial color="#b07652" roughness={0.85} />
        </mesh>
        {[
          [-0.85, -0.1, -1.8],
          [0.85, -0.1, -1.8],
          [-0.85, -0.1, 1.8],
          [0.85, -0.1, 1.8],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.09, 0.09, 0.9, 8]} />
            <meshStandardMaterial color="#7d5034" />
          </mesh>
        ))}
      </group>

      {/* Lily Pads */}
      {[
        [-8, -0.32, 19.5],
        [-6.5, -0.32, 21.2],
        [7.5, -0.32, 19.8],
        [9.2, -0.32, 18.2],
        [-19.5, -0.32, 2.5],
      ].map((p, idx) => (
        <mesh key={idx} position={p as [number, number, number]} rotation={[-Math.PI / 2, 0, idx]}>
          <circleGeometry args={[0.55, 16, 0, Math.PI * 1.75]} />
          <meshStandardMaterial color="#60ba63" />
        </mesh>
      ))}
    </group>
  );
};

/* ==========================================================================
   GOLDEN WELCOME ARCHWAY GATE (VIDEO 1)
   ========================================================================== */
export const WelcomeGate3D: React.FC = () => {
  const signTexture = useMemo(
    () => createSignTexture(BIRTHDAY_CONFIG.gateWelcomeName, 'Welcome Princess'),
    []
  );

  return (
    <group position={[0, 0.1, 12.2]}>
      {/* Cream Pillars */}
      <mesh position={[-2.1, 1.5, 0]} castShadow>
        <boxGeometry args={[0.45, 3.0, 0.45]} />
        <meshStandardMaterial color="#fff6ef" roughness={0.6} />
      </mesh>
      <mesh position={[2.1, 1.5, 0]} castShadow>
        <boxGeometry args={[0.45, 3.0, 0.45]} />
        <meshStandardMaterial color="#fff6ef" roughness={0.6} />
      </mesh>
      {/* Golden Open Gate Wings */}
      <mesh position={[-1.45, 0.95, 0.35]} rotation={[0, 0.55, 0]}>
        <boxGeometry args={[1.35, 1.5, 0.08]} />
        <meshStandardMaterial color="#f6c85f" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[1.45, 0.95, 0.35]} rotation={[0, -0.55, 0]}>
        <boxGeometry args={[1.35, 1.5, 0.08]} />
        <meshStandardMaterial color="#f6c85f" metalness={0.35} roughness={0.35} />
      </mesh>
      {/* Top Arch & Signboard */}
      <mesh position={[0, 3.05, 0]} castShadow>
        <boxGeometry args={[4.8, 0.24, 0.32]} />
        <meshStandardMaterial color="#ffd670" metalness={0.3} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.45, 0.1]}>
        <boxGeometry args={[2.7, 1.15, 0.12]} />
        <meshStandardMaterial map={signTexture} roughness={0.4} />
      </mesh>
    </group>
  );
};

/* ==========================================================================
   GRAND PASTEL PINK & CREAM FANTASY CASTLE
   ========================================================================== */
export const Castle3D: React.FC<{ onClick?: () => void }> = ({ onClick }) => {
  const wallColor = '#fff6f9';
  const roofPink = '#f58bb8';
  const gold = '#ffd670';

  const towers: Array<{ pos: [number, number, number]; r: number; h: number }> = [
    { pos: [-3.4, 0, 1.6], r: 0.72, h: 4.2 },
    { pos: [3.4, 0, 1.6], r: 0.72, h: 4.2 },
    { pos: [-3.4, 0, -2.0], r: 0.85, h: 5.0 },
    { pos: [3.4, 0, -2.0], r: 0.85, h: 5.0 },
    { pos: [0, 0, -0.4], r: 1.15, h: 6.4 },
  ];

  return (
    <group
      position={[0, 0.1, -10.2]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Main Castle Keep & Base */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 3.6, 3.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.65} />
      </mesh>

      {/* Arched Doorway */}
      <mesh position={[0, 0.95, 1.92]}>
        <boxGeometry args={[1.35, 1.9, 0.15]} />
        <meshStandardMaterial color="#c47f64" roughness={0.7} />
      </mesh>
      {/* Heart Crest */}
      <mesh position={[0, 2.75, 1.96]}>
        <sphereGeometry args={[0.34, 14, 14]} />
        <meshStandardMaterial color="#ff5d9e" emissive="#ff5d9e" emissiveIntensity={0.35} />
      </mesh>

      {/* Towers + Pink Conical Roofs + Gold Finials */}
      {towers.map((t, idx) => (
        <group key={idx} position={t.pos}>
          <mesh position={[0, t.h / 2, 0]} castShadow>
            <cylinderGeometry args={[t.r, t.r * 1.05, t.h, 18]} />
            <meshStandardMaterial color={wallColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, t.h + 0.95, 0]} castShadow>
            <coneGeometry args={[t.r * 1.28, 2.0, 18]} />
            <meshStandardMaterial color={roofPink} roughness={0.45} />
          </mesh>
          <mesh position={[0, t.h + 2.05, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial color={gold} metalness={0.4} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ==========================================================================
   GAZEBO, WISHING WELL & LAMP POSTS
   ========================================================================== */
export const GazeboAndWell3D: React.FC<{ onWellClick?: () => void }> = ({ onWellClick }) => {
  return (
    <group>
      {/* White & Pink Gazebo */}
      <group position={[6.8, 0.1, -6.5]}>
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[2.1, 2.2, 0.24, 18]} />
          <meshStandardMaterial color="#fff5f8" />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.7, 1.25, Math.sin(a) * 1.7]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 2.2, 8]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          );
        })}
        <mesh position={[0, 2.85, 0]} castShadow>
          <coneGeometry args={[2.25, 1.35, 18]} />
          <meshStandardMaterial color="#f58bb8" roughness={0.45} />
        </mesh>
      </group>

      {/* Wishing Well */}
      <group
        position={[-6.8, 0.1, -4.4]}
        onClick={(e) => {
          if (onWellClick) {
            e.stopPropagation();
            onWellClick();
          }
        }}
      >
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.72, 0.78, 0.9, 14]} />
          <meshStandardMaterial color="#f0dbe6" roughness={0.75} />
        </mesh>
        <mesh position={[-0.6, 1.2, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 1.5, 8]} />
          <meshStandardMaterial color="#9e6d55" />
        </mesh>
        <mesh position={[0.6, 1.2, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 1.5, 8]} />
          <meshStandardMaterial color="#9e6d55" />
        </mesh>
        <mesh position={[0, 2.15, 0]} castShadow>
          <coneGeometry args={[1.0, 0.75, 4]} />
          <meshStandardMaterial color="#f58bb8" />
        </mesh>
      </group>

      {/* Glowing Garden Lamp Posts */}
      {[
        [-1.8, 0.1, 7.5],
        [1.8, 0.1, 4.2],
        [-2.0, 0.1, -0.5],
        [2.2, 0.1, -3.8],
        [6.5, 0.1, 2.5],
      ].map((p, idx) => (
        <group key={idx} position={p as [number, number, number]}>
          <mesh position={[0, 1.0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 2.0, 8]} />
            <meshStandardMaterial color="#fff8fb" />
          </mesh>
          <mesh position={[0, 2.1, 0]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshStandardMaterial
              color="#fff0c2"
              emissive="#ffd670"
              emissiveIntensity={1.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ==========================================================================
   COZY PICNIC & CAFE AREA UNDER PASTEL TREE
   ========================================================================== */
export const PicnicArea3D: React.FC<{
  onClick?: () => void;
  children?: React.ReactNode;
}> = ({ onClick, children }) => {
  return (
    <group
      position={[-7.6, 0.1, 4.6]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Pastel Checkered Picnic Mat */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
        <planeGeometry args={[3.8, 3.2]} />
        <meshStandardMaterial color="#ffe1ee" roughness={0.9} />
      </mesh>
      {/* Round Cafe Table */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 0.84, 10]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.78, 0.78, 0.08, 22]} />
        <meshStandardMaterial color="#fff9fb" />
      </mesh>
      {/* Pastel Umbrella */}
      <mesh position={[0, 1.75, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.85, 8]} />
        <meshStandardMaterial color="#ffd670" />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow>
        <coneGeometry args={[1.45, 0.65, 16]} />
        <meshStandardMaterial color="#ff9ec7" roughness={0.5} />
      </mesh>
      {/* Tiny Birthday Cake & Teacups on Table */}
      <mesh position={[0, 0.99, 0]}>
        <cylinderGeometry args={[0.22, 0.24, 0.2, 16]} />
        <meshStandardMaterial color="#ffd6e8" />
      </mesh>
      <mesh position={[0, 1.13, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.14, 6]} />
        <meshStandardMaterial color="#ffd670" emissive="#ffb703" emissiveIntensity={1} />
      </mesh>
      {/* Two Pink Chairs */}
      <mesh position={[-1.05, 0.25, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.45, 12]} />
        <meshStandardMaterial color="#ffb7d5" />
      </mesh>
      <mesh position={[1.05, 0.25, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.45, 12]} />
        <meshStandardMaterial color="#c89eff" />
      </mesh>
      {children}
    </group>
  );
};

/* ==========================================================================
   MATCHING PASTEL HOODIES CLOTHESLINE (FROM VIDEOS 2 & 3)
   ========================================================================== */
export const Clothesline3D: React.FC<{ onClick?: () => void }> = ({ onClick }) => {
  const hoodie1Ref = useRef<THREE.Group>(null);
  const hoodie2Ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (hoodie1Ref.current) hoodie1Ref.current.rotation.x = Math.sin(t * 2) * 0.08;
    if (hoodie2Ref.current) hoodie2Ref.current.rotation.x = Math.sin(t * 2 + 0.8) * 0.08;
  });

  const renderHoodie = (ref: React.RefObject<THREE.Group>, x: number, color: string) => (
    <group ref={ref} position={[x, 2.05, 0]}>
      <mesh position={[0, -0.35, 0]} castShadow>
        <boxGeometry args={[0.62, 0.72, 0.2]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      <mesh position={[-0.4, -0.32, 0]} rotation={[0, 0, -0.35]}>
        <capsuleGeometry args={[0.1, 0.42, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      <mesh position={[0.4, -0.32, 0]} rotation={[0, 0, 0.35]}>
        <capsuleGeometry args={[0.1, 0.42, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.08, -0.05]}>
        <sphereGeometry args={[0.19, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
    </group>
  );

  return (
    <group
      position={[-9.5, 0.1, 0.4]}
      rotation={[0, 0.45, 0]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      <mesh position={[-1.7, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 2.7, 8]} />
        <meshStandardMaterial color="#fff5f8" />
      </mesh>
      <mesh position={[1.7, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 2.7, 8]} />
        <meshStandardMaterial color="#fff5f8" />
      </mesh>
      <mesh position={[0, 2.45, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 3.4, 8]} />
        <meshStandardMaterial color="#ffd670" />
      </mesh>
      {renderHoodie(hoodie1Ref, -0.65, '#ff9ec7')}
      {renderHoodie(hoodie2Ref, 0.65, '#ff9ec7')}
    </group>
  );
};

/* ==========================================================================
   CRESCENT-MOON SWING (VIDEOS 2 & 3)
   ========================================================================== */
export const CrescentMoonSwing3D: React.FC<{
  swinging?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}> = ({ swinging = true, onClick, children }) => {
  const swingRef = useRef<THREE.Group>(null);
  const swingPhaseRef = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (swingRef.current) {
      if (swinging) {
        swingPhaseRef.current += delta * 1.65;
        const target = Math.sin(swingPhaseRef.current) * 0.25;
        swingRef.current.rotation.x = THREE.MathUtils.lerp(swingRef.current.rotation.x, target, 0.22);
      } else {
        swingRef.current.rotation.x = THREE.MathUtils.lerp(swingRef.current.rotation.x, 0, 0.08);
      }
    }
  });

  return (
    <group
      position={[8.4, 0.1, -1.6]}
      rotation={[0, -0.45, 0]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* Top Hanging Star */}
      <mesh position={[0, 5.4, 0]}>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshStandardMaterial color="#ffd670" emissive="#ffd670" emissiveIntensity={1.5} />
      </mesh>

      {/* Swinging Crescent Moon Rig */}
      <group ref={swingRef} position={[0, 5.2, 0]}>
        {/* Ropes */}
        <mesh position={[-0.78, -1.55, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 3.1, 8]} />
          <meshStandardMaterial color="#fff0c2" emissive="#ffd670" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0.78, -1.55, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 3.1, 8]} />
          <meshStandardMaterial color="#fff0c2" emissive="#ffd670" emissiveIntensity={0.6} />
        </mesh>

        {/* Golden Crescent Moon Seat */}
        <mesh position={[0, -2.95, 0]} rotation={[0, 0, Math.PI * 1.15]} castShadow>
          <torusGeometry args={[1.08, 0.24, 16, 34, Math.PI * 1.28]} />
          <meshStandardMaterial color="#ffd670" emissive="#ffbe44" emissiveIntensity={0.35} roughness={0.3} />
        </mesh>

        {/* Characters Seat Anchor */}
        <group position={[0, -3.52, 0]}>{children}</group>
      </group>
    </group>
  );
};

/* ==========================================================================
   FLOATING SKY ISLANDS & WATERFALL (VIDEOS 2 & 3)
   ========================================================================== */
export const FloatingIslands3D: React.FC = () => {
  const islands = useMemo(
    () => [
      { pos: [-12.5, 8.2, -10.5] as [number, number, number], r: 3.1, treeColor: '#d5b3ff', waterfall: true },
      { pos: [13.5, 9.2, -9.2] as [number, number, number], r: 2.9, treeColor: '#ffb7d5', waterfall: false },
      { pos: [0, 12.8, -18.5] as [number, number, number], r: 3.5, treeColor: '#ffc2df', waterfall: false },
      { pos: [-15.5, 6.2, 6.2] as [number, number, number], r: 2.2, treeColor: '#c89eff', waterfall: false },
    ],
    []
  );

  return (
    <group>
      {islands.map((isl, idx) => (
        <FloatingIsland key={idx} {...isl} idx={idx} />
      ))}
    </group>
  );
};

const FloatingIsland: React.FC<{
  pos: [number, number, number];
  r: number;
  treeColor: string;
  waterfall: boolean;
  idx: number;
}> = ({ pos, r, treeColor, waterfall, idx }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = pos[1] + Math.sin(clock.getElapsedTime() * 0.9 + idx) * 0.28;
    }
  });

  return (
    <group ref={ref} position={pos}>
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[r, r * 0.9, 0.75, 22]} />
        <meshStandardMaterial color="#8ae070" roughness={0.85} />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <coneGeometry args={[r * 0.88, 2.2, 16]} />
        <meshStandardMaterial color="#a98478" roughness={0.9} />
      </mesh>
      <PastelTree3D position={[-0.7, 0.3, -0.3]} scale={0.78} foliageColor={treeColor} />
      <PastelTree3D position={[0.9, 0.3, 0.4]} scale={0.62} foliageColor="#ffb7d5" />

      {waterfall && (
        <group position={[1.4, -4.1, 1.5]} rotation={[0.15, 0.4, 0]}>
          <mesh>
            <boxGeometry args={[1.1, 8.6, 0.3]} />
            <meshStandardMaterial
              color="#9ce8ff"
              emissive="#72d6ff"
              emissiveIntensity={0.45}
              transparent
              opacity={0.78}
            />
          </mesh>
          <Sparkles count={24} scale={[2.2, 8.5, 1.5]} size={3} speed={0.8} color="#ffffff" />
        </group>
      )}
    </group>
  );
};

/* ==========================================================================
   FLOATING ILLUSTRATED MEMORY CARDS (VIDEO 2)
   ========================================================================== */
export const MemoryCards3D: React.FC = () => {
  const otterTex = useMemo(() => createOtterCardTexture(), []);
  const noteTex = useMemo(() => createSignTexture('Always Special ♡', 'You & Me', '#fff5fa', '#9e2e6b'), []);
  const card1Ref = useRef<THREE.Mesh>(null);
  const card2Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (card1Ref.current) card1Ref.current.position.y = 2.6 + Math.sin(t * 1.3) * 0.14;
    if (card2Ref.current) card2Ref.current.position.y = 2.5 + Math.cos(t * 1.1) * 0.14;
  });

  return (
    <group>
      <mesh ref={card1Ref} position={[-3.9, 2.6, 1.6]} rotation={[0, 0.45, 0]}>
        <boxGeometry args={[1.45, 1.8, 0.06]} />
        <meshStandardMaterial map={otterTex} roughness={0.45} />
      </mesh>
      <mesh ref={card2Ref} position={[3.8, 2.5, 0.4]} rotation={[0, -0.5, 0]}>
        <boxGeometry args={[1.55, 1.1, 0.06]} />
        <meshStandardMaterial map={noteTex} roughness={0.45} />
      </mesh>
    </group>
  );
};
