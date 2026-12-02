import React, { Component, ErrorInfo, ReactNode, Suspense, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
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
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { soundEngine } from '../audio/soundEngine';
import { DreamyWorldScene } from '../three/DreamyWorldScene';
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
  const totalScenes = BIRTHDAY_CONFIG.scenes.length; // 9
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [exploreMode, setExploreMode] = useState(false);
  const [musicOn, setMusicOn] = useState(soundEngine.isMusicEnabled());
  const [sfxOn, setSfxOn] = useState(soundEngine.isSfxEnabled());
  const [giftOpened, setGiftOpened] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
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

  // Auto-advance cinematic journey through Scenes 1..9
  useEffect(() => {
    if (!isPlaying || exploreMode || sceneIndex >= totalScenes - 1) return;
    const duration = sceneIndex === 4 || sceneIndex === 7 ? 7500 : 6200;
    const timer = window.setTimeout(() => {
      setSceneIndex((prev) => {
        const next = Math.min(totalScenes - 1, prev + 1);
        if (next === 7) soundEngine.playFireworkPop();
        if (next === 8) soundEngine.playUnlockFanfare();
        return next;
      });
    }, duration);
    return () => window.clearTimeout(timer);
  }, [exploreMode, isPlaying, sceneIndex, totalScenes]);

  const handlePrev = () => {
    soundEngine.playClick();
    setExploreMode(false);
    setSceneIndex((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    soundEngine.playClick();
    setExploreMode(false);
    setSceneIndex((i) => {
      const next = Math.min(totalScenes - 1, i + 1);
      if (next === 7) soundEngine.playFireworkPop();
      if (next === 8) soundEngine.playUnlockFanfare();
      return next;
    });
  };

  const handleSkipAnimation = () => {
    soundEngine.playUnlockFanfare();
    setExploreMode(false);
    setIsPlaying(false);
    setSceneIndex(totalScenes - 1);
  };

  const handleReplayJourney = () => {
    soundEngine.playSparkle();
    setExploreMode(false);
    setSceneIndex(0);
    setIsPlaying(true);
  };

  const handleToggleExplore = () => {
    soundEngine.playClick();
    setExploreMode((prev) => {
      const next = !prev;
      if (next) {
        setIsPlaying(false);
        showToast('Explore Mode: Drag to orbit, scroll to zoom, & tap flowers, castle, teddy, cat or gift! ✨');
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

  const handleGiftClick = () => {
    soundEngine.playUnlockFanfare();
    setGiftOpened(true);
    setShowGiftModal(true);
  };

  const handleFlowerClick = (idx: number) => {
    const messages = BIRTHDAY_CONFIG.flowerMessages;
    showToast(messages[idx % messages.length]);
  };

  if (!webglAvailable) {
    return <WebGLFallback />;
  }

  const currentScene = BIRTHDAY_CONFIG.scenes[sceneIndex];
  const isFinale = sceneIndex === totalScenes - 1 && !exploreMode;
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
          camera={{ position: [2.8, 2.5, 14.8], fov: 48, near: 0.1, far: 160 }}
        >
          <Suspense fallback={null}>
            <DreamyWorldScene
              sceneIndex={sceneIndex}
              exploreMode={exploreMode}
              giftOpened={giftOpened}
              onGiftClick={handleGiftClick}
              onFlowerClick={handleFlowerClick}
              onInfoToast={showToast}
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
        <div
          className="hud-pill"
          style={{
            pointerEvents: 'auto',
            padding: '8px 16px',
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
              ? 'Free Explore Mode'
              : `${currentScene.badge} · ${currentScene.title}`}
          </span>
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
            title={musicOn ? 'Music ON' : 'Music OFF'}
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
            title={sfxOn ? 'Sound Effects ON' : 'Sound Effects OFF'}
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
            <span>{exploreMode ? 'Return to Story' : 'Explore World'}</span>
          </button>

          {!isFinale && !exploreMode && (
            <button
              onClick={handleSkipAnimation}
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
              <span>Skip</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Toast Banner (when clicking flowers, castle, teddy, cat, etc.) */}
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

      {/* Scene 9 Final Birthday Banner */}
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
                    onClick={handleGiftClick}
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
                    <Gift size={15} /> Open Gift
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Cinematic Pill HUD (inspired by reference video 2) */}
      <div
        style={{
          position: 'fixed',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          width: 'min(95vw, 660px)',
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
              padding: '8px 16px',
              borderRadius: '16px',
              fontSize: '13px',
              fontWeight: 600,
              textAlign: 'center',
              maxWidth: '92vw',
            }}
          >
            {currentScene.subtitle}
          </div>
        )}

        <div
          className="hud-pill-light"
          style={{
            padding: '8px 14px',
            borderRadius: '999px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <button
            onClick={handlePrev}
            disabled={sceneIndex === 0}
            aria-label="Previous Scene"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: 'none',
              background: sceneIndex === 0 ? 'rgba(0,0,0,0.06)' : '#ffe0ef',
              color: '#7c2b59',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: sceneIndex === 0 ? 'not-allowed' : 'pointer',
              opacity: sceneIndex === 0 ? 0.45 : 1,
            }}
          >
            <ChevronLeft size={18} />
          </button>

          {/* Progress Dots */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {BIRTHDAY_CONFIG.scenes.map((s, idx) => {
              const active = idx === sceneIndex && !exploreMode;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setExploreMode(false);
                    setSceneIndex(idx);
                  }}
                  title={`${s.badge}: ${s.title}`}
                  style={{
                    width: active ? '22px' : '9px',
                    height: '9px',
                    borderRadius: '999px',
                    border: 'none',
                    cursor: 'pointer',
                    background: active
                      ? 'linear-gradient(90deg, #ff5d9e, #9d7be8)'
                      : idx < sceneIndex
                        ? '#ff9ec7'
                        : 'rgba(130, 86, 150, 0.3)',
                    transition: 'all 0.25s ease',
                  }}
                />
              );
            })}
          </div>

          <button
            onClick={() => {
              soundEngine.playClick();
              setExploreMode(false);
              setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? 'Pause Journey' : 'Play Journey'}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: 'none',
              background: '#f2e6ff',
              color: '#6b3e99',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
          </button>

          <button
            onClick={handleNext}
            disabled={sceneIndex === totalScenes - 1}
            style={{
              padding: '6px 14px',
              borderRadius: '999px',
              border: 'none',
              background:
                sceneIndex === totalScenes - 1
                  ? 'rgba(0,0,0,0.08)'
                  : 'linear-gradient(135deg, #ff5d9e, #9d7be8)',
              color: sceneIndex === totalScenes - 1 ? '#7c2b59' : '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              cursor: sceneIndex === totalScenes - 1 ? 'not-allowed' : 'pointer',
              opacity: sceneIndex === totalScenes - 1 ? 0.5 : 1,
            }}
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Gift Message Popup Modal */}
      <AnimatePresence>
        {showGiftModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGiftModal(false)}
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
                maxWidth: '440px',
                width: '100%',
                borderRadius: '30px',
                padding: '30px 26px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '54px', marginBottom: '10px' }}>🎁</div>
              <h3
                className="font-display"
                style={{ fontSize: '25px', color: '#9e2e6b', marginBottom: '10px' }}
              >
                {BIRTHDAY_CONFIG.finalMessage.giftPopupTitle}
              </h3>
              <p
                style={{
                  fontSize: '15px',
                  lineHeight: 1.6,
                  color: '#5a2852',
                  fontWeight: 600,
                  marginBottom: '20px',
                }}
              >
                {BIRTHDAY_CONFIG.finalMessage.giftPopupMessage}
              </p>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setShowGiftModal(false);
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
                Close ♡
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
