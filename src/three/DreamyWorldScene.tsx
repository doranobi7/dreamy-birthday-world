import React, { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { BIRTHDAY_CONFIG, GiftBoxItem } from '../config/birthdayConfig';
import { TeddyBear3D } from './TeddyBear3D';
import { Character3D, OrangeCat3D, PinkDragon3D } from './StylizedCharacters3D';
import { DECODED_WORLD_CURVE } from './pathData';
import {
  BirthdayCake3D,
  Butterflies3D,
  DreamyClouds3D,
  Fireworks3D,
  FloatingGiftBox3D,
  FloatingHearts3D,
  HeartConstellation3D,
  InteractiveFlowers3D,
  LightningFlash3D,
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

export type ActivityMode = 'none' | 'table' | 'dragon' | 'star-swing';
export type NearbyAction = 'table' | 'dragon' | 'star-swing' | null;

interface DreamyWorldSceneProps {
  pathProgressRef: React.MutableRefObject<number>;
  stepTargetRef: React.MutableRefObject<number | null>;
  holdDirectionRef: React.MutableRefObject<number>;
  autoPlay: boolean;
  exploreMode: boolean;
  cakeCut: boolean;
  activityMode: ActivityMode;
  swingActive: boolean;
  openedBoxIds: string[];
  onProgressSync: (progress: number, isWalking: boolean) => void;
  onProximityChange: (nearbyAction: NearbyAction, nearbyBox: GiftBoxItem | null) => void;
  onAutoEnterStarSwing: () => void;
  onSitAtTable: () => void;
  onMountDragon: () => void;
  onMountStarSwing: () => void;
  onReachFinale: () => void;
  onCutCake: () => void;
  onBoxClick: (box: GiftBoxItem) => void;
  onFlowerClick: (idx: number) => void;
  onInfoToast: (msg: string) => void;
  onPathTapWalk: () => void;
}

const SKY_DAY = new THREE.Color('#ffdbe9');
const SKY_DUSK = new THREE.Color('#dba6ea');
const SKY_NIGHT = new THREE.Color('#271042');

export const DreamyWorldScene: React.FC<DreamyWorldSceneProps> = ({
  pathProgressRef,
  stepTargetRef,
  holdDirectionRef,
  autoPlay,
  exploreMode,
  cakeCut,
  activityMode,
  swingActive,
  openedBoxIds,
  onProgressSync,
  onProximityChange,
  onAutoEnterStarSwing,
  onSitAtTable,
  onMountDragon,
  onMountStarSwing,
  onReachFinale,
  onCutCake,
  onBoxClick,
  onFlowerClick,
  onInfoToast,
  onPathTapWalk,
}) => {
  const { scene, camera } = useThree();
  const coupleGroupRef = useRef<THREE.Group>(null);
  const dragonFlightRef = useRef<THREE.Group>(null);
  const skyColor = useRef(new THREE.Color('#ffdbe9'));
  const currentLook = useRef(new THREE.Vector3(0, 1.4, 10));
  const lastSyncRef = useRef(0);
  const reachedFinaleRef = useRef(false);
  const lastNearbyRef = useRef<{ action: NearbyAction; boxId: string | null }>({ action: null, boxId: null });
  const starAutoTriggeredRef = useRef(false);

  const [phaseState, setPhaseState] = useState({
    walking: false,
    progress: 0,
  });

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpCamPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const tmpRight = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tableCenter = useMemo(() => new THREE.Vector3(-7.6, 0.1, 4.6), []);
  const dragonCenter = useMemo(() => new THREE.Vector3(4.5, 0.1, 1.5), []);
  const starSwingCenter = useMemo(() => new THREE.Vector3(8.4, 0.1, -1.6), []);

  const isStarryPhase = phaseState.progress >= 0.86 || activityMode === 'star-swing';
  const isCakePhase = phaseState.progress >= 0.91 && activityMode === 'none';
  const isCelebration = cakeCut || (phaseState.progress >= 0.99 && activityMode === 'none');
  const isDragonRiding = activityMode === 'dragon';
  const isSwinging = activityMode === 'star-swing';
  const isSittingAtTable = activityMode === 'table';
  // Switch back to Princess Dress for the Birthday Cake & Final Celebration!
  const wearMatchingHoodies = phaseState.progress >= 0.52 && phaseState.progress < 0.90;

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

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = clock.getElapsedTime();

    // 1. Advance / Hold / Step along the decoded path (paused while seated/riding/swinging)
    let movingNow = false;
    let nextT = pathProgressRef.current;

    if (activityMode === 'none') {
      if (holdDirectionRef.current !== 0) {
        nextT = THREE.MathUtils.clamp(nextT + delta * 0.085 * holdDirectionRef.current, 0, 1);
        movingNow = nextT !== pathProgressRef.current;
      } else if (stepTargetRef.current !== null) {
        const diff = stepTargetRef.current - nextT;
        if (Math.abs(diff) <= delta * 0.11) {
          nextT = stepTargetRef.current;
          stepTargetRef.current = null;
          movingNow = false;
        } else {
          nextT += Math.sign(diff) * delta * 0.11;
          movingNow = true;
        }
      } else if (autoPlay && !exploreMode) {
        if (nextT < 1) {
          nextT = Math.min(1, nextT + delta * 0.042);
          movingNow = true;
        }
      }
    }

    pathProgressRef.current = nextT;

    if (nextT < 0.80) {
      starAutoTriggeredRef.current = false;
    }

    if (
      activityMode === 'none' &&
      !starAutoTriggeredRef.current &&
      nextT >= 0.855 &&
      nextT <= 0.888
    ) {
      starAutoTriggeredRef.current = true;
      stepTargetRef.current = null;
      holdDirectionRef.current = 0;
      movingNow = false;
      onAutoEnterStarSwing();
    }

    if (nextT >= 0.995 && !reachedFinaleRef.current) {
      reachedFinaleRef.current = true;
      onReachFinale();
    } else if (nextT < 0.95) {
      reachedFinaleRef.current = false;
    }

    if (elapsed - lastSyncRef.current > 0.08 || movingNow !== phaseState.walking) {
      lastSyncRef.current = elapsed;
      onProgressSync(nextT, movingNow);
      setPhaseState((prev) =>
        prev.walking === movingNow && Math.abs(prev.progress - nextT) < 0.015
          ? prev
          : { walking: movingNow, progress: nextT }
      );
    }

    // 2. Smooth Sky & Fog Interpolation
    const goalSky = nextT >= 0.86 || activityMode === 'star-swing' ? SKY_NIGHT : nextT >= 0.72 ? SKY_DUSK : SKY_DAY;
    skyColor.current.lerp(goalSky, Math.min(1, delta * 1.8));
    scene.background = skyColor.current;
    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(skyColor.current);
    }

    // 3. Position & Orient Couple along Decoded Curve
    DECODED_WORLD_CURVE.getPointAt(nextT, tmpPos);
    DECODED_WORLD_CURVE.getTangentAt(nextT, tmpTan);

    // Proximity checks for interactive spots (Table, Dragon, Star Swing) and unopened Gift Boxes
    const dTable = Math.hypot(tmpPos.x - tableCenter.x, tmpPos.z - tableCenter.z);
    const dDragon = Math.hypot(tmpPos.x - dragonCenter.x, tmpPos.z - dragonCenter.z);
    const dStar = Math.hypot(tmpPos.x - starSwingCenter.x, tmpPos.z - starSwingCenter.z);

    let nextAction: NearbyAction = null;
    if (activityMode === 'none') {
      if (dTable < 4.7 || (nextT >= 0.52 && nextT <= 0.67)) nextAction = 'table';
      else if (dDragon < 4.9 || (nextT >= 0.76 && nextT <= 0.84)) nextAction = 'dragon';
      else if (dStar < 4.7 || (nextT > 0.84 && nextT <= 0.90)) nextAction = 'star-swing';
    }

    let closestBox: GiftBoxItem | null = null;
    let bestBoxDist = 3.9;
    for (const bx of BIRTHDAY_CONFIG.giftBoxes) {
      if (openedBoxIds.includes(bx.id)) continue;
      const dist = Math.hypot(tmpPos.x - bx.position[0], tmpPos.z - bx.position[2]);
      if (dist < bestBoxDist) {
        bestBoxDist = dist;
        closestBox = bx;
      }
    }

    const nextBoxId = closestBox ? closestBox.id : null;
    if (lastNearbyRef.current.action !== nextAction || lastNearbyRef.current.boxId !== nextBoxId) {
      lastNearbyRef.current = { action: nextAction, boxId: nextBoxId };
      onProximityChange(nextAction, closestBox);
    }

    if (coupleGroupRef.current) {
      coupleGroupRef.current.position.set(tmpPos.x, 0.1, tmpPos.z);
      const targetYaw = nextT >= 0.985 ? 0 : Math.atan2(tmpTan.x, tmpTan.z);
      let diff = targetYaw - coupleGroupRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      coupleGroupRef.current.rotation.y += diff * Math.min(1, delta * 6);
    }

    // 4. Third-Person Video-Game Follow Camera
    if (!exploreMode) {
      if (isSittingAtTable) {
        tmpCamPos.set(-7.6, 2.35, 9.15);
        tmpLook.set(-7.6, 1.05, 4.6);
      } else if (isDragonRiding) {
        tmpCamPos.set(9.2, 9.2, 8.2);
        tmpLook.set(-1.5, 7.8, -5.0);
      } else if (isSwinging) {
        tmpCamPos.set(4.0, 2.9, 3.3);
        tmpLook.set(8.4, 2.2, -1.6);
      } else if (nextT >= 0.91) {
        // Birthday Cake & Grand Finale framing showing Couple (in Dress) + Cake + Castle + Heart Constellation
        tmpCamPos.set(0, 2.35, 10.6);
        tmpLook.set(0, 4.4, -7.0);
      } else {
        tmpRight.crossVectors(tmpTan, upVec).normalize();
        tmpCamPos
          .copy(tmpPos)
          .addScaledVector(tmpTan, -4.6)
          .addScaledVector(tmpRight, 1.35)
          .add(new THREE.Vector3(0, 2.45, 0));
        tmpLook
          .copy(tmpPos)
          .addScaledVector(tmpTan, 3.8)
          .add(new THREE.Vector3(0, 1.35, 0));
      }

      camera.position.lerp(tmpCamPos, Math.min(1, delta * 3.2));
      currentLook.current.lerp(tmpLook, Math.min(1, delta * 3.8));
      camera.lookAt(currentLook.current);
    }

    // 5. Dragon Animation
    if (dragonFlightRef.current) {
      if (isDragonRiding) {
        const a = elapsed * 0.55;
        dragonFlightRef.current.position.set(
          Math.cos(a) * 6.5,
          7.8 + Math.sin(elapsed * 1.4) * 0.45,
          Math.sin(a) * 5.2 - 4
        );
        dragonFlightRef.current.rotation.y = -a;
      } else if (isCelebration) {
        const a = elapsed * 0.85;
        dragonFlightRef.current.position.set(
          Math.cos(a) * 5.5,
          11.8 + Math.sin(a * 2) * 1.1,
          -8.5
        );
        dragonFlightRef.current.rotation.y = -a;
      } else {
        dragonFlightRef.current.position.set(4.5, 0.25, 1.5);
        dragonFlightRef.current.rotation.y = -0.7;
      }
    }
  });

  const activePos = DECODED_WORLD_CURVE.getPointAt(phaseState.progress);

  return (
    <>
      <fogExp2 attach="fog" args={['#ffdbe9', isStarryPhase ? 0.015 : 0.011]} />

      <ambientLight intensity={isStarryPhase ? 0.68 : 1.05} color={isStarryPhase ? '#c59cff' : '#fff7fa'} />
      <directionalLight
        position={[14, 22, 14]}
        intensity={isStarryPhase ? 0.78 : 1.45}
        color={isStarryPhase ? '#d8b4fe' : '#fff5ec'}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[0, 8, -4]} intensity={isStarryPhase ? 1.8 : 0.6} color="#ff9ec7" distance={26} />
      <pointLight position={[8, 4, -2]} intensity={0.8} color="#ffd670" distance={16} />

      {exploreMode && (
        <OrbitControls
          enableDamping
          dampingFactor={0.07}
          maxPolarAngle={Math.PI / 2 - 0.04}
          minDistance={3}
          maxDistance={32}
          target={[activePos.x, 1.35, activePos.z]}
        />
      )}

      {isStarryPhase && <Stars radius={70} depth={45} count={2400} factor={4.5} saturation={0.4} fade speed={0.8} />}
      <Sparkles count={80} scale={[26, 10, 26]} size={2.6} speed={0.35} color={isStarryPhase ? '#ffd670' : '#ffffff'} />

      <WaterAndBridges3D onPathTap={onPathTapWalk} />
      <WelcomeGate3D />
      <Castle3D onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.castle)} />
      <GazeboAndWell3D onWellClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.wishingWell)} />
      <PicnicArea3D onClick={() => onSitAtTable()}>
        {isSittingAtTable && (
          <group>
            <Character3D
              config={BIRTHDAY_CONFIG.characters.birthdayGirl}
              position={[-1.05, 0.34, 0]}
              rotation={[0, Math.PI / 2, 0]}
              pose="sit"
              scale={0.76}
              overrideHoodieColor={wearMatchingHoodies ? '#ff9ec7' : null}
            />
            <Character3D
              config={BIRTHDAY_CONFIG.characters.giftGiver}
              position={[1.05, 0.34, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              pose="sit"
              scale={0.8}
              overrideHoodieColor={wearMatchingHoodies ? '#ff9ec7' : null}
            />
          </group>
        )}
      </PicnicArea3D>
      <Clothesline3D onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.hoodies)} />
      <FloatingIslands3D />
      <MemoryCards3D />
      <DreamyClouds3D />
      <Butterflies3D />
      <InteractiveFlowers3D onFlowerClick={onFlowerClick} />

      {treePositions.map((tr, i) => (
        <PastelTree3D key={i} position={tr.pos} scale={tr.scale} foliageColor={tr.color} />
      ))}

      <TeddyBear3D
        position={[7.2, 0.12, 5.4]}
        rotation={[0, -0.75, 0]}
        scale={0.95}
        carryingGift
        waving={false}
        onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.teddy)}
        onGiftClick={() => onBoxClick(BIRTHDAY_CONFIG.giftBoxes[4])}
      />

      {BIRTHDAY_CONFIG.giftBoxes.map((box) => (
        <FloatingGiftBox3D
          key={box.id}
          position={box.position}
          opened={openedBoxIds.includes(box.id)}
          boxColor={box.color}
          ribbonColor={box.ribbonColor}
          onClick={() => onBoxClick(box)}
        />
      ))}

      <CrescentMoonSwing3D
        swinging={isSwinging ? swingActive : true}
        onClick={() => onMountStarSwing()}
      >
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

      <group ref={dragonFlightRef} position={[4.5, 0.25, 1.5]}>
        <PinkDragon3D
          flying={isDragonRiding || isCelebration}
          scale={0.9}
          onClick={() => onMountDragon()}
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

      {!isSittingAtTable && !isDragonRiding && !isSwinging && (
        <group ref={coupleGroupRef} position={[0, 0.1, 14.5]}>
          <Character3D
            config={BIRTHDAY_CONFIG.characters.birthdayGirl}
            position={[-0.36, 0, 0]}
            pose={phaseState.walking ? 'walk' : phaseState.progress >= 0.99 ? 'wave' : 'idle'}
            scale={0.8}
            overrideHoodieColor={wearMatchingHoodies ? '#ff9ec7' : null}
            holdHandSide="right"
          />
          <Character3D
            config={BIRTHDAY_CONFIG.characters.giftGiver}
            position={[0.36, 0, 0]}
            pose={phaseState.walking ? 'walk' : 'idle'}
            scale={0.84}
            overrideHoodieColor={wearMatchingHoodies ? '#ff9ec7' : null}
            holdHandSide="left"
          />
          <OrangeCat3D
            position={[1.05, 0, 0.25]}
            walking={phaseState.walking}
            onClick={() => onInfoToast(BIRTHDAY_CONFIG.landmarkMessages.cat)}
          />
        </group>
      )}

      {/* Birthday Cake on Golden Stand (Visible in Cake & Finale scenes, or anytime nearby) */}
      {isCakePhase && (
        <BirthdayCake3D
          position={[0, 0.1, 3.85]}
          cut={cakeCut}
          onClick={onCutCake}
        />
      )}

      <SkyLanterns3D visible={isStarryPhase} />
      <LightningFlash3D active={isCelebration} />
      <HeartConstellation3D visible={isCelebration} />
      <FloatingHearts3D visible={isCelebration} />
      <Fireworks3D visible={isCelebration} />
    </>
  );
};
