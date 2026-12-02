import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { TeddyBear3D } from './TeddyBear3D';
import { Character3D, OrangeCat3D, PinkDragon3D } from './StylizedCharacters3D';
import {
  Butterflies3D,
  DreamyClouds3D,
  Fireworks3D,
  FloatingGiftBox3D,
  HeartConstellation3D,
  InteractiveFlowers3D,
  PastelTree3D,
  SkyLanterns3D,
} from './NatureAndEffects3D';
import {
  Castle3D,
  Clothesline3D,
  CrescentMoonSwing3D,
  FloatingIslands3D,
  GazeboAndWell3D,
  MemoryCards3D,
  PicnicArea3D,
  WaterAndBridges3D,
  WelcomeGate3D,
} from './WorldLandmarks3D';

interface DreamyWorldSceneProps {
  sceneIndex: number; // 0..8 representing Scenes 1..9
  exploreMode: boolean;
  giftOpened: boolean;
  onGiftClick: () => void;
  onFlowerClick: (idx: number) => void;
  onInfoToast: (msg: string) => void;
}

interface CameraCue {
  pos: [number, number, number];
  lookAt: [number, number, number];
}

const SCENE_CAMERA_CUES: CameraCue[] = [
  // 1: The Beginning (Gate + Garden)
  { pos: [2.8, 2.5, 14.8], lookAt: [0, 1.3, 8.2] },
  // 2: The Castle
  { pos: [4.2, 3.6, 2.5], lookAt: [0, 2.8, -9.5] },
  // 3: The Picnic
  { pos: [-3.2, 2.6, 8.6], lookAt: [-7.6, 1.2, 4.6] },
  // 4: The Teddy Surprise
  { pos: [3.2, 2.1, 8.8], lookAt: [6.8, 1.0, 5.2] },
  // 5: Floating Islands & Dragon Flight
  { pos: [9.5, 9.5, 8.5], lookAt: [-1.5, 8.0, -5.0] },
  // 6: The Magical Crescent-Moon Swing
  { pos: [4.2, 2.8, 3.2], lookAt: [8.4, 2.2, -1.6] },
  // 7: The Starry Night + Lanterns
  { pos: [-3.6, 2.1, 6.2], lookAt: [0, 3.4, -2.5] },
  // 8: The Heart Surprise + Fireworks
  { pos: [0, 2.4, 12.5], lookAt: [0, 7.2, -8.5] },
  // 9: Final Birthday Message
  { pos: [0, 2.2, 11.5], lookAt: [0, 5.5, -8.5] },
];

const SKY_DAY = new THREE.Color('#ffdbe9');
const SKY_DUSK = new THREE.Color('#dba6ea');
const SKY_NIGHT = new THREE.Color('#271042');

export const DreamyWorldScene: React.FC<DreamyWorldSceneProps> = ({
  sceneIndex,
  exploreMode,
  giftOpened,
  onGiftClick,
  onFlowerClick,
  onInfoToast,
}) => {
  const { scene, camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useRef(new THREE.Vector3(0, 1.5, 5));

  const walkGroupRef = useRef<THREE.Group>(null);
  const dragonFlightRef = useRef<THREE.Group>(null);
  const skyColor = useRef(new THREE.Color('#ffdbe9'));

  const isStarryPhase = sceneIndex >= 6;
  const isHeartPhase = sceneIndex >= 7;
  const isDragonRiding = sceneIndex === 4;
  const isSwinging = sceneIndex === 5;
  const isPicnic = sceneIndex === 2;
  const isTeddyScene = sceneIndex === 3;
  const wearMatchingHoodies = sceneIndex >= 2 && sceneIndex <= 7;

  const treePositions = useMemo(
    () => [
      { pos: [-5.8, 0.1, 9.4] as [number, number, number], scale: 1.05, color: '#ffb7d5' },
      { pos: [6.2, 0.1, 9.2] as [number, number, number], scale: 1.0, color: '#d5b3ff' },
      { pos: [-9.8, 0.1, 4.8] as [number, number, number], scale: 1.38, color: '#ffa8cf' },
      { pos: [10.4, 0.1, 3.8] as [number, number, number], scale: 1.12, color: '#ffb7d5' },
      { pos: [-10.5, 0.1, -6.5] as [number, number, number], scale: 1.2, color: '#c89eff' },
      { pos: [10.6, 0.1, -6.5] as [number, number, number], scale: 1.15, color: '#ffb7d5' },
      { pos: [-6.4, 0.1, -12.8] as [number, number, number], scale: 1.0, color: '#d5b3ff' },
      { pos: [6.4, 0.1, -12.8] as [number, number, number], scale: 1.0, color: '#ffa8cf' },
      { pos: [12.5, 0.1, -1.2] as [number, number, number], scale: 0.95, color: '#c89eff' },
    ],
    []
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Smooth Sky & Fog Interpolation
    const goalSky = sceneIndex >= 6 ? SKY_NIGHT : sceneIndex >= 4 ? SKY_DUSK : SKY_DAY;
    skyColor.current.lerp(goalSky, Math.min(1, delta * 1.6));
    scene.background = skyColor.current;
    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(skyColor.current);
    }

    // Smooth Cinematic Camera when not in Explore Mode
    if (!exploreMode) {
      const cue = SCENE_CAMERA_CUES[sceneIndex] || SCENE_CAMERA_CUES[0];
      const swayX = Math.sin(t * 0.45) * 0.25;
      const swayY = Math.cos(t * 0.35) * 0.12;
      targetPos.set(cue.pos[0] + swayX, cue.pos[1] + swayY, cue.pos[2]);
      targetLook.set(cue.lookAt[0], cue.lookAt[1], cue.lookAt[2]);

      camera.position.lerp(targetPos, Math.min(1, delta * 1.9));
      currentLook.current.lerp(targetLook, Math.min(1, delta * 2.2));
      camera.lookAt(currentLook.current);
    }

    // Gentle Walk Cycle in Scene 1
    if (walkGroupRef.current && sceneIndex === 0) {
      walkGroupRef.current.position.z = 8.4 + Math.sin(t * 0.65) * 1.6;
    }

    // Dragon Flight Orbit in Scene 5 or Sky Heart Drawing in Scene 8
    if (dragonFlightRef.current) {
      if (isDragonRiding) {
        const a = t * 0.48;
        dragonFlightRef.current.position.set(Math.cos(a) * 6.5, 7.8 + Math.sin(t * 1.4) * 0.45, Math.sin(a) * 5.2 - 4);
        dragonFlightRef.current.rotation.y = -a;
      } else if (sceneIndex === 7) {
        const a = t * 0.85;
        dragonFlightRef.current.position.set(Math.cos(a) * 5.5, 11.8 + Math.sin(a * 2) * 1.1, -8.5);
        dragonFlightRef.current.rotation.y = -a;
      } else {
        dragonFlightRef.current.position.set(4.5, 0.25, 1.5);
        dragonFlightRef.current.rotation.y = -0.7;
      }
    }
  });

  // Determine ground characters position/pose
  const renderCouple = () => {
    if (isDragonRiding || isSwinging) return null;

    if (isPicnic) {
      return (
        <group position={[-7.6, 0.28, 4.6]}>
          <Character3D
            config={BIRTHDAY_CONFIG.characters.birthdayGirl}
            position={[-1.02, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            pose="sit"
            scale={0.78}
            overrideHoodieColor="#ff9ec7"
          />
          <Character3D
            config={BIRTHDAY_CONFIG.characters.giftGiver}
            position={[1.02, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            pose="sit"
            scale={0.82}
            overrideHoodieColor="#ff9ec7"
          />
          <OrangeCat3D
            position={[0.2, -0.18, 1.15]}
            rotation={[0, 0.4, 0]}
            onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.cat)}
          />
        </group>
      );
    }

    if (isTeddyScene) {
      return (
        <group position={[5.2, 0.1, 5.2]} rotation={[0, 0.9, 0]}>
          <Character3D
            config={BIRTHDAY_CONFIG.characters.birthdayGirl}
            position={[-0.45, 0, 0]}
            pose="wave"
            scale={0.8}
            overrideHoodieColor="#ff9ec7"
            holdHandSide="right"
          />
          <Character3D
            config={BIRTHDAY_CONFIG.characters.giftGiver}
            position={[0.45, 0, 0]}
            pose="idle"
            scale={0.84}
            overrideHoodieColor="#ff9ec7"
            holdHandSide="left"
          />
        </group>
      );
    }

    if (sceneIndex === 1) {
      // Exploring Castle Courtyard
      return (
        <group position={[0, 0.1, -4.4]} rotation={[0, Math.PI, 0]}>
          <Character3D
            config={BIRTHDAY_CONFIG.characters.birthdayGirl}
            position={[-0.4, 0, 0]}
            pose="idle"
            scale={0.8}
            holdHandSide="right"
          />
          <Character3D
            config={BIRTHDAY_CONFIG.characters.giftGiver}
            position={[0.4, 0, 0]}
            pose="idle"
            scale={0.84}
            holdHandSide="left"
          />
          <OrangeCat3D
            position={[1.1, 0, 0.4]}
            rotation={[0, 0.3, 0]}
            onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.cat)}
          />
        </group>
      );
    }

    if (sceneIndex >= 6) {
      // Scenes 7, 8, 9: Starry Night, Heart Surprise & Final Message
      return (
        <group position={[0, 0.1, 2.2]}>
          <Character3D
            config={BIRTHDAY_CONFIG.characters.birthdayGirl}
            position={[-0.38, 0, 0]}
            rotation={[0, sceneIndex === 8 ? 0.15 : Math.PI, 0]}
            pose={sceneIndex === 8 ? 'wave' : 'idle'}
            scale={0.82}
            overrideHoodieColor={wearMatchingHoodies ? '#ff9ec7' : null}
            holdHandSide="right"
          />
          <Character3D
            config={BIRTHDAY_CONFIG.characters.giftGiver}
            position={[0.38, 0, 0]}
            rotation={[0, sceneIndex === 8 ? -0.15 : Math.PI, 0]}
            pose="idle"
            scale={0.85}
            overrideHoodieColor={wearMatchingHoodies ? '#ff9ec7' : null}
            holdHandSide="left"
          />
          <OrangeCat3D
            position={[1.15, 0, 0.35]}
            rotation={[0, -0.35, 0]}
            onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.cat)}
          />
        </group>
      );
    }

    // Scene 1 Default: Walking through Flower Garden
    return (
      <group ref={walkGroupRef} position={[0, 0.1, 8.4]} rotation={[0, Math.PI, 0]}>
        <Character3D
          config={BIRTHDAY_CONFIG.characters.birthdayGirl}
          position={[-0.38, 0, 0]}
          pose="walk"
          scale={0.8}
          holdHandSide="right"
        />
        <Character3D
          config={BIRTHDAY_CONFIG.characters.giftGiver}
          position={[0.38, 0, 0]}
          pose="walk"
          scale={0.84}
          holdHandSide="left"
        />
        <OrangeCat3D
          position={[1.08, 0, 0.25]}
          walking
          onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.cat)}
        />
      </group>
    );
  };

  return (
    <>
      <fogExp2 attach="fog" args={['#ffdbe9', isStarryPhase ? 0.015 : 0.011]} />

      {/* Magical Lighting */}
      <ambientLight intensity={isStarryPhase ? 0.65 : 1.05} color={isStarryPhase ? '#c59cff' : '#fff7fa'} />
      <directionalLight
        position={[14, 22, 14]}
        intensity={isStarryPhase ? 0.75 : 1.45}
        color={isStarryPhase ? '#d8b4fe' : '#fff5ec'}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, 8, -4]} intensity={isStarryPhase ? 1.8 : 0.6} color="#ff9ec7" distance={26} />
      <pointLight position={[8, 4, -2]} intensity={0.8} color="#ffd670" distance={16} />

      {/* Explore Mode Controls */}
      {exploreMode && (
        <OrbitControls
          enableDamping
          dampingFactor={0.07}
          maxPolarAngle={Math.PI / 2 - 0.04}
          minDistance={3}
          maxDistance={34}
          target={[0, 1.8, -2]}
        />
      )}

      {/* Stars & Ambient Sparkles */}
      {isStarryPhase && <Stars radius={70} depth={45} count={2400} factor={4.5} saturation={0.4} fade speed={0.8} />}
      <Sparkles count={80} scale={[26, 10, 26]} size={2.6} speed={0.35} color={isStarryPhase ? '#ffd670' : '#ffffff'} />

      {/* Ground, Water, Paths & Landmarks */}
      <WaterAndBridges3D />
      <WelcomeGate3D />
      <Castle3D onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.castle)} />
      <GazeboAndWell3D onWellClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.wishingWell)} />
      <PicnicArea3D />
      <Clothesline3D onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.hoodies)} />
      <FloatingIslands3D />
      <MemoryCards3D />
      <DreamyClouds3D />
      <Butterflies3D />
      <InteractiveFlowers3D onFlowerClick={onFlowerClick} />

      {treePositions.map((tr, i) => (
        <PastelTree3D key={i} position={tr.pos} scale={tr.scale} foliageColor={tr.color} />
      ))}

      {/* Teddy Bear & Clickable Gift Box */}
      <TeddyBear3D
        position={[7.2, 0.12, 5.4]}
        rotation={[0, -0.75, 0]}
        scale={0.95}
        carryingGift={isTeddyScene}
        waving={!isTeddyScene}
        onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.teddy)}
        onGiftClick={onGiftClick}
      />

      {/* Standalone Clickable Gift Box near Castle Overlook */}
      <FloatingGiftBox3D
        position={[-1.9, 0.15, 2.0]}
        opened={giftOpened}
        onClick={onGiftClick}
      />

      {/* Crescent-Moon Swing (characters sit on it in Scene 6) */}
      <CrescentMoonSwing3D onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.swing)}>
        {isSwinging && (
          <group>
            <Character3D
              config={BIRTHDAY_CONFIG.characters.birthdayGirl}
              position={[-0.36, 0, 0.05]}
              pose="sit"
              scale={0.75}
              overrideHoodieColor="#ff9ec7"
            />
            <Character3D
              config={BIRTHDAY_CONFIG.characters.giftGiver}
              position={[0.36, 0, 0.05]}
              pose="sit"
              scale={0.78}
              overrideHoodieColor="#ff9ec7"
            />
          </group>
        )}
      </CrescentMoonSwing3D>

      {/* Orange Cat watching Moon Swing in Scene 6 */}
      {isSwinging && (
        <OrangeCat3D
          position={[6.9, 0.1, 0.2]}
          rotation={[0, 0.85, 0]}
          onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.cat)}
        />
      )}

      {/* Pink Winged Dragon (rides couple in Scene 5, flies sky heart in Scene 8) */}
      <group ref={dragonFlightRef} position={[4.5, 0.25, 1.5]}>
        <PinkDragon3D
          flying={isDragonRiding || sceneIndex === 7}
          scale={0.9}
          onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.dragon)}
        >
          {isDragonRiding && (
            <group position={[0, 1.05, -0.05]}>
              <Character3D
                config={BIRTHDAY_CONFIG.characters.birthdayGirl}
                position={[-0.25, 0, 0.18]}
                pose="ride"
                scale={0.68}
                overrideHoodieColor="#ff9ec7"
              />
              <Character3D
                config={BIRTHDAY_CONFIG.characters.giftGiver}
                position={[0.25, 0, -0.15]}
                pose="ride"
                scale={0.7}
                overrideHoodieColor="#ff9ec7"
              />
            </group>
          )}
        </PinkDragon3D>
      </group>

      {/* Ground Couple */}
      {renderCouple()}

      {/* Twilight Lanterns, Heart Constellation & Fireworks */}
      <SkyLanterns3D visible={isStarryPhase} />
      <HeartConstellation3D visible={isHeartPhase} />
      <Fireworks3D visible={isHeartPhase} />
    </>
  );
};
