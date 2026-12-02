import React, { Component, ErrorInfo, ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Compass,
  Footprints,
  Gift,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BIRTHDAY_CONFIG, GiftBoxItem } from '../config/birthdayConfig';
import { soundEngine } from '../audio/soundEngine';
import { DreamyWorldScene } from '../three/DreamyWorldScene';
import { MILESTONE_T } from '../three/pathData';
import { WebGLFallback } from './WebGLFallback';

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.warn('3D Canvas error, switching to fallback:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface WorldExperienceProps {
  webglAvailable: boolean;
}

export const WorldExperience: React.FC<WorldExperienceProps> = ({ webglAvailable }) => {
  const pathProgressRef = useRef(0);
  const stepTargetRef = useRef<number | null>(null);
  const holdDirectionRef = useRef(0);
  const holdStartRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [isWalking, setIsWalking] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [exploreMode, setExploreMode] = useState(false);
  const [musicOn, setMusicOn] = useState(soundEngine.isMusicEnabled());
  const [sfxOn, setSfxOn] = useState(soundEngine.isSfxEnabled());
  const [cakeCut, setCakeCut] = useState(false);
  const [openedBoxIds, setOpenedBoxIds] = useState<string[]>([]);
  const [activeBox, setActiveBox] = useState<GiftBoxItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    soundEngine.playSparkle();
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentMilestoneIdx = MILESTONE_T.reduce(
    (bestIdx, tVal, idx) => (progress >= tVal - 0.04 ? idx : bestIdx),
    0
  );
  const currentScene = BIRTHDAY_CONFIG.scenes[currentMilestoneIdx];
  const isCakeReady = progress >= 0.91 && !cakeCut && !exploreMode;
  const isFinale = cakeCut && progress >= 0.97 && !exploreMode;

  const handleProgressSync = useCallback((p: number, walking: boolean) => {
    setProgress(p);
    setIsWalking(walking);
    if (p >= 1) {
      setAutoPlay(false);
    }
  }, []);

  const handleReachFinale = useCallback(() => {
    soundEngine.playUnlockFanfare();
    setAutoPlay(false);
  }, []);

  const handleTapStepForward = useCallback(() => {
    soundEngine.playClick();
    setExploreMode(false);
    setAutoPlay(false);
    const base = stepTargetRef.current !== null ? stepTargetRef.current : pathProgressRef.current;
    stepTargetRef.current = Math.min(1, base + 0.075);
  }, []);

  const handleTapStepBackward = useCallback(() => {
    soundEngine.playClick();
    setExploreMode(false);
    setAutoPlay(false);
    const base = stepTargetRef.current !== null ? stepTargetRef.current : pathProgressRef.current;
    stepTargetRef.current = Math.max(0, base - 0.075);
  }, []);

  const handleStartHold = useCallback((dir: 1 | -1) => {
    soundEngine.playClick();
    setExploreMode(false);
    setAutoPlay(false);
    stepTargetRef.current = null;
    holdDirectionRef.current = dir;
    holdStartRef.current = Date.now();
  }, []);

  const handleStopHold = useCallback(
    (dir: 1 | -1) => {
      const heldMs = Date.now() - holdStartRef.current;
      holdDirectionRef.current = 0;
      if (heldMs < 180) {
        if (dir === 1) handleTapStepForward();
        else handleTapStepBackward();
      }
    },
    [handleTapStepBackward, handleTapStepForward]
  );

  const handleToggleAutoPlay = () => {
    soundEngine.playClick();
    setExploreMode(false);
    stepTargetRef.current = null;
    holdDirectionRef.current = 0;
    if (pathProgressRef.current >= 0.995) {
      pathProgressRef.current = 0;
      setProgress(0);
      setAutoPlay(true);
    } else {
      setAutoPlay((prev) => !prev);
    }
  };

  const handleJumpToMilestone = (idx: number) => {
    soundEngine.playClick();
    setExploreMode(false);
    setAutoPlay(false);
    stepTargetRef.current = MILESTONE_T[idx];
  };

  const handleSkipToFinale = () => {
    soundEngine.playSparkle();
    setExploreMode(false);
    setAutoPlay(false);
    stepTargetRef.current = null;
    pathProgressRef.current = 0.95;
    setProgress(0.95);
  };

  const handleCutCake = useCallback(() => {
    soundEngine.playCakeCutCelebration();
    setCakeCut(true);
    setExploreMode(false);
    setAutoPlay(false);
    stepTargetRef.current = null;
    pathProgressRef.current = 1;
    setProgress(1);
    showToast('Make a wish! ✨ Lightning & Hearts for Princess Bugu (Eda) ♡');
  }, [showToast]);

  const handleReplayJourney = () => {
    soundEngine.playSparkle();
    setExploreMode(false);
    setCakeCut(false);
    stepTargetRef.current = null;
    pathProgressRef.current = 0;
    setProgress(0);
    setAutoPlay(true);
  };

  const handleToggleExplore = () => {
    soundEngine.playClick();
    setAutoPlay(false);
    holdDirectionRef.current = 0;
    stepTargetRef.current = null;
    setExploreMode((prev) => {
      const next = !prev;
      if (next) {
        showToast('Free Camera: Drag to rotate around Eda, scroll to zoom, & tap any Gift Box! 🎁');
      }
      return next;
    });
  };

  const handleToggleMusic = () => {
    const next = !musicOn;
    soundEngine.setMusicEnabled(next);
    setMusicOn(next);
    soundEngine.playClick();
  };

  const handleToggleSfx = () => {
    const next = !sfxOn;
    soundEngine.setSfxEnabled(next);
    setSfxOn(next);
    if (next) soundEngine.playClick();
  };

  const handleBoxClick = useCallback((box: GiftBoxItem) => {
    soundEngine.playUnlockFanfare();
    setOpenedBoxIds((prev) => (prev.includes(box.id) ? prev : [...prev, box.id]));
    setActiveBox(box);
  }, []);

  const handleFlowerClick = useCallback(
    (idx: number) => {
      const messages = BIRTHDAY_CONFIG.flowerMessages;
      showToast(messages[idx % messages.length]);
    },
    [showToast]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (holdDirectionRef.current !== 1) {
          setExploreMode(false);
          setAutoPlay(false);
          stepTargetRef.current = null;
          holdDirectionRef.current = 1;
        }
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        if (holdDirectionRef.current !== -1) {
          setExploreMode(false);
          setAutoPlay(false);
          stepTargetRef.current = null;
          holdDirectionRef.current = -1;
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTapStepForward();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowUp' ||
        e.key === 'w' ||
        e.key === 'W' ||
        e.key === 'ArrowDown' ||
        e.key === 's' ||
        e.key === 'S'
      ) {
        holdDirectionRef.current = 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleTapStepForward]);

  if (!webglAvailable) {
    return <WebGLFallback />;
  }

  const finalTitle = BIRTHDAY_CONFIG.finalMessage.headingTemplate.replace(
    '{NAME}',
    BIRTHDAY_CONFIG.recipientName.toUpperCase()
  );

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <CanvasErrorBoundary fallback={<WebGLFallback />}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [1.4, 2.55, 19.1], fov: 48, near: 0.1, far: 160 }}
        >
          <Suspense fallback={null}>
            <DreamyWorldScene
              pathProgressRef={pathProgressRef}
              stepTargetRef={stepTargetRef}
              holdDirectionRef={holdDirectionRef}
              autoPlay={autoPlay}
              exploreMode={exploreMode}
              cakeCut={cakeCut}
              openedBoxIds={openedBoxIds}
              onProgressSync={handleProgressSync}
              onReachFinale={handleReachFinale}
              onCutCake={handleCutCake}
              onBoxClick={handleBoxClick}
              onFlowerClick={handleFlowerClick}
              onInfoToast={showToast}
              onPathTapWalk={handleTapStepForward}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>

      {/* Top Controls Bar */}
      <div
        style={{
          position: 'fixed',
          top: '14px',
          left: '14px',
          right: '14px',
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          pointerEvents: 'none',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', pointerEvents: 'auto' }}>
          <div
            className="hud-pill"
            style={{
              padding: '8px 15px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              fontWeight: 700,
            }}
          >
            <Sparkles size={15} color="#ffd670" />
            <span>
              {exploreMode
                ? 'Free Camera'
                : `${currentScene.badge} · ${currentScene.title}`}
            </span>
          </div>

          <div
            className="hud-pill"
            style={{
              padding: '8px 14px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#ffe8a8',
            }}
          >
            <Gift size={14} color="#ffd670" />
            <span>
              Boxes: {openedBoxIds.length} / {BIRTHDAY_CONFIG.giftBoxes.length}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            pointerEvents: 'auto',
          }}
        >
          <button
            onClick={handleToggleMusic}
            className="hud-pill"
            style={{
              padding: '8px 13px',
              borderRadius: '999px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            <Music size={14} color={musicOn ? '#ffd670' : '#bda8cc'} />
            <span>{musicOn ? 'Music ON' : 'Music OFF'}</span>
          </button>

          <button
            onClick={handleToggleSfx}
            className="hud-pill"
            style={{
              padding: '8px 13px',
              borderRadius: '999px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            {sfxOn ? <Volume2 size={14} color="#ff9ec7" /> : <VolumeX size={14} color="#bda8cc" />}
            <span>{sfxOn ? 'SFX ON' : 'SFX OFF'}</span>
          </button>

          <button
            onClick={handleToggleExplore}
            className="hud-pill"
            style={{
              padding: '8px 14px',
              borderRadius: '999px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
              background: exploreMode ? 'linear-gradient(135deg, #ff5d9e, #9d7be8)' : undefined,
            }}
          >
            <Compass size={14} />
            <span>{exploreMode ? 'Follow Mode' : 'Explore World'}</span>
          </button>

          {!isFinale && !exploreMode && (
            <button
              onClick={handleSkipToFinale}
              className="hud-pill"
              style={{
                padding: '8px 13px',
                borderRadius: '999px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              <SkipForward size={14} />
              <span>Finale</span>
            </button>
          )}
        </div>
      </div>

      {/* Centered Toast Banner */}
      <AnimatePresence>
        {toast && (
          <div
            style={{
              position: 'fixed',
              top: '70px',
              left: 0,
              right: 0,
              zIndex: 25,
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
              padding: '0 16px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="hud-pill-light"
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                fontSize: '14px',
                fontWeight: 700,
                maxWidth: '90vw',
                textAlign: 'center',
                pointerEvents: 'auto',
              }}
            >
              {toast}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Scene 8: Birthday Cake Cut Prompt */}
      <AnimatePresence>
        {isCakeReady && (
          <div
            style={{
              position: 'fixed',
              top: '74px',
              left: 0,
              right: 0,
              zIndex: 18,
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
              padding: '0 16px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="hud-pill"
              style={{
                padding: '18px 24px',
                borderRadius: '26px',
                textAlign: 'center',
                maxWidth: '460px',
                width: '92vw',
                pointerEvents: 'auto',
              }}
            >
              <div style={{ fontSize: '12px', letterSpacing: '1.8px', color: '#ffd670', fontWeight: 700, marginBottom: '4px' }}>
                🎂 BIRTHDAY SURPRISE 🎂
              </div>
              <h2 className="font-display" style={{ fontSize: '24px', color: '#ffffff', marginBottom: '6px' }}>
                Make a Wish, Princess Bugu! ♡
              </h2>
              <p style={{ fontSize: '13.5px', color: '#ffe3f1', fontWeight: 600, marginBottom: '14px' }}>
                Tap below (or tap your 3D cake) to cut the birthday cake!
              </p>
              <button
                onClick={handleCutCake}
                className="font-display"
                style={{
                  padding: '11px 26px',
                  borderRadius: '999px',
                  border: '2px solid #ffffff',
                  background: 'linear-gradient(135deg, #ff5d9e, #ffb703)',
                  color: '#ffffff',
                  fontSize: '16px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(255, 93, 158, 0.5)',
                }}
              >
                🎂🔪 Cut the Cake! ♡
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Centered Scene 9 Final Birthday Banner */}
      <AnimatePresence>
        {isFinale && (
          <div
            style={{
              position: 'fixed',
              top: '70px',
              left: 0,
              right: 0,
              zIndex: 18,
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
              padding: '0 16px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              style={{
                textAlign: 'center',
                width: 'min(92vw, 640px)',
                pointerEvents: 'none',
              }}
            >
              <div
                className="hud-pill"
                style={{
                  padding: '20px 24px',
                  borderRadius: '28px',
                  pointerEvents: 'auto',
                }}
              >
                <div style={{ fontSize: '12px', letterSpacing: '2px', color: '#ffd670', fontWeight: 700, marginBottom: '6px' }}>
                  {BIRTHDAY_CONFIG.birthdayDate}
                </div>
                <h1
                  className="font-display"
                  style={{
                    fontSize: 'clamp(26px, 5vw, 42px)',
                    fontWeight: 700,
                    color: '#ffffff',
                    textShadow: '0 0 24px rgba(255, 130, 190, 0.75)',
                    marginBottom: '6px',
                  }}
                >
                  {finalTitle}
                </h1>
                <p
                  style={{
                    fontSize: 'clamp(14px, 3vw, 17px)',
                    color: '#ffe3f1',
                    fontWeight: 600,
                    marginBottom: '16px',
                  }}
                >
                  {BIRTHDAY_CONFIG.finalMessage.subtitle}
                </p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleToggleExplore}
                    className="font-display"
                    style={{
                      padding: '10px 20px',
                      borderRadius: '999px',
                      border: '1.5px solid #ffffff',
                      background: 'linear-gradient(135deg, #ff5d9e, #9d7be8)',
                      color: '#fff',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Compass size={15} /> Explore World
                  </button>
                  <button
                    onClick={handleReplayJourney}
                    className="font-display"
                    style={{
                      padding: '10px 18px',
                      borderRadius: '999px',
                      border: '1px solid rgba(255,255,255,0.45)',
                      background: 'rgba(255,255,255,0.14)',
                      color: '#fff',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <RotateCcw size={15} /> Replay Journey
                  </button>
                  <button
                    onClick={() =>
                      handleBoxClick({
                        id: 'finale-gift',
                        position: [0, 0, 0],
                        color: '#ff5d9e',
                        ribbonColor: '#ffd670',
                        title: BIRTHDAY_CONFIG.finalMessage.giftPopupTitle,
                        message: BIRTHDAY_CONFIG.finalMessage.giftPopupMessage,
                      })
                    }
                    className="font-display"
                    style={{
                      padding: '10px 18px',
                      borderRadius: '999px',
                      border: '1px solid #ffd670',
                      background: 'rgba(255, 214, 112, 0.2)',
                      color: '#ffe8a8',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <Gift size={15} /> Final Gift
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Video-Game Controls & Path Progress HUD */}
      <div
        style={{
          position: 'fixed',
          bottom: '14px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          width: 'min(96vw, 720px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        {!exploreMode && !isFinale && (
          <div
            className="hud-pill"
            style={{
              padding: '7px 15px',
              borderRadius: '16px',
              fontSize: '12.5px',
              fontWeight: 600,
              textAlign: 'center',
              maxWidth: '92vw',
            }}
          >
            {isWalking
              ? `Walking along path (${Math.round(progress * 100)}%) — Tap any Gift Box 🎁 to open!`
              : 'Stopped here ♡ Tap "Walk Forward" / the path to move, or tap any glowing Gift Box 🎁'}
          </div>
        )}

        <div
          className="hud-pill-light"
          style={{
            padding: '9px 14px',
            borderRadius: '999px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <button
            onPointerDown={() => handleStartHold(-1)}
            onPointerUp={() => handleStopHold(-1)}
            onPointerLeave={() => {
              if (holdDirectionRef.current === -1) holdDirectionRef.current = 0;
            }}
            disabled={progress <= 0.005}
            title="Tap or hold to walk back (S / Down)"
            style={{
              padding: '7px 12px',
              borderRadius: '999px',
              border: 'none',
              background: progress <= 0.005 ? 'rgba(0,0,0,0.06)' : '#ffe5f2',
              color: '#7c2b59',
              fontSize: '13px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              cursor: progress <= 0.005 ? 'not-allowed' : 'pointer',
              opacity: progress <= 0.005 ? 0.45 : 1,
            }}
          >
            <ArrowLeft size={15} /> Back
          </button>

          <button
            onClick={handleToggleAutoPlay}
            title={autoPlay ? 'Pause right here' : 'Play continuous walk'}
            className="font-display"
            style={{
              padding: '7px 15px',
              borderRadius: '999px',
              border: 'none',
              background: autoPlay ? '#f2e6ff' : 'linear-gradient(135deg, #9d7be8, #7a5af5)',
              color: autoPlay ? '#6b3e99' : '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              cursor: 'pointer',
            }}
          >
            {autoPlay ? <Pause size={15} /> : <Play size={15} />}
            <span>{autoPlay ? 'Pause' : 'Play'}</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            {BIRTHDAY_CONFIG.scenes.map((s, idx) => {
              const active = idx === currentMilestoneIdx;
              return (
                <button
                  key={s.id}
                  onClick={() => handleJumpToMilestone(idx)}
                  title={`${s.badge}: ${s.title}`}
                  style={{
                    width: active ? '20px' : '8px',
                    height: '8px',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    background: active
                      ? 'linear-gradient(90deg, #ff5d9e, #9d7be8)'
                      : idx < currentMilestoneIdx
                        ? '#ff9ec7'
                        : 'rgba(130, 86, 150, 0.28)',
                    transition: 'all 0.25s ease',
                  }}
                />
              );
            })}
          </div>

          <button
            onPointerDown={() => handleStartHold(1)}
            onPointerUp={() => handleStopHold(1)}
            onPointerLeave={() => {
              if (holdDirectionRef.current === 1) holdDirectionRef.current = 0;
            }}
            disabled={progress >= 0.995}
            title="Tap to step forward or hold to walk (W / Up / Space)"
            className="font-display"
            style={{
              padding: '8px 18px',
              borderRadius: '999px',
              border: 'none',
              background:
                progress >= 0.995
                  ? 'rgba(0,0,0,0.08)'
                  : 'linear-gradient(135deg, #ff5d9e, #9d7be8)',
              color: progress >= 0.995 ? '#7c2b59' : '#ffffff',
              fontSize: '13.5px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              cursor: progress >= 0.995 ? 'not-allowed' : 'pointer',
              opacity: progress >= 0.995 ? 0.5 : 1,
              boxShadow: progress >= 0.995 ? 'none' : '0 4px 14px rgba(255, 93, 158, 0.35)',
            }}
          >
            <Footprints size={15} />
            <span>Walk Forward</span>
          </button>
        </div>
      </div>

      {/* Gift Box Message Modal */}
      <AnimatePresence>
        {activeBox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveBox(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 40,
              background: 'rgba(26, 12, 42, 0.55)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="dreamy-glass-card"
              style={{
                maxWidth: '450px',
                width: '100%',
                borderRadius: '30px',
                padding: '30px 26px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '54px', marginBottom: '10px' }}>🎁</div>
              <h3
                className="font-display"
                style={{ fontSize: '24px', color: '#9e2e6b', marginBottom: '10px' }}
              >
                {activeBox.title}
              </h3>
              <p
                style={{
                  fontSize: '15.5px',
                  lineHeight: 1.6,
                  color: '#5a2852',
                  fontWeight: 600,
                  marginBottom: '20px',
                }}
              >
                {activeBox.message}
              </p>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveBox(null);
                }}
                className="font-display"
                style={{
                  padding: '10px 26px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #ff5d9e, #9d7be8)',
                  color: '#ffffff',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Keep Exploring ♡
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
