import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { soundEngine } from '../audio/soundEngine';
import { TeddyBear3D } from '../three/TeddyBear3D';
import { DreamyBackdrop2D } from './DreamyBackdrop2D';

interface OpeningScreenProps {
  webglAvailable: boolean;
  onProceed: () => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({
  webglAvailable,
  onProceed,
}) => {
  const [laterPrompt, setLaterPrompt] = useState(false);

  const handleYes = () => {
    soundEngine.playSparkle();
    soundEngine.startMusic();
    onProceed();
  };

  const handleLater = () => {
    soundEngine.playClick();
    setLaterPrompt(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.6 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <DreamyBackdrop2D />

      <motion.div
        initial={{ y: 28, opacity: 0, scale: 0.94 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] as const }}
        className="dreamy-glass-card"
        style={{
          position: 'relative',
          zIndex: 2,
          width: 'min(94vw, 490px)',
          borderRadius: '34px',
          padding: '28px 26px 32px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: 999,
            background: 'rgba(255, 224, 239, 0.8)',
            border: '1px solid rgba(255, 146, 194, 0.5)',
            color: '#a33a6f',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '1.4px',
            textTransform: 'uppercase',
            marginBottom: '10px',
          }}
        >
          <span>✨</span> A Little Surprise <span>♡</span>
        </div>

        {/* Live 3D Teddy Bear Stage */}
        <div
          style={{
            width: '100%',
            height: '200px',
            margin: '0 auto 6px',
            borderRadius: '24px',
            overflow: 'hidden',
            background:
              'radial-gradient(circle at 50% 60%, rgba(255,255,255,0.8) 0%, rgba(246, 224, 255, 0.45) 70%, transparent 100%)',
          }}
        >
          {webglAvailable ? (
            <Canvas camera={{ position: [0, 0.85, 2.55], fov: 40 }}>
              <ambientLight intensity={1.1} />
              <directionalLight position={[2, 4, 3]} intensity={1.3} color="#fff5f9" />
              <pointLight position={[-2, 1, 2]} intensity={0.7} color="#ffc2e2" />
              <Suspense fallback={null}>
                <Float speed={2.2} rotationIntensity={0.2} floatIntensity={0.35}>
                  <TeddyBear3D position={[0, -0.45, 0]} scale={0.95} waving carryingGift />
                </Float>
              </Suspense>
            </Canvas>
          ) : (
            <div
              style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '84px',
              }}
            >
              🧸
            </div>
          )}
        </div>

        <h1
          className="font-display"
          style={{
            fontSize: 'clamp(34px, 7vw, 48px)',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #d93b82, #8a56d6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px',
          }}
        >
          {BIRTHDAY_CONFIG.opening.heading}
        </h1>

        <p
          style={{
            fontSize: 'clamp(16px, 3.6vw, 19px)',
            fontWeight: 600,
            color: '#6b3e68',
            lineHeight: 1.5,
            marginBottom: '22px',
          }}
        >
          {BIRTHDAY_CONFIG.opening.subheading}
        </p>

        <AnimatePresence>
          {laterPrompt && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{
                background: 'rgba(255, 232, 244, 0.95)',
                border: '1.5px dashed #ff84b7',
                borderRadius: '18px',
                padding: '12px 16px',
                marginBottom: '18px',
                fontSize: '14px',
                fontWeight: 700,
                color: '#8f3060',
              }}
            >
              {BIRTHDAY_CONFIG.opening.laterReply}
            </motion.div>
          )}
        </AnimatePresence>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <button
            onClick={handleYes}
            className="font-display"
            style={{
              padding: '14px 28px',
              borderRadius: '999px',
              border: '2px solid #ffffff',
              background: 'linear-gradient(135deg, #ff5d9e, #a572ee)',
              color: '#ffffff',
              fontSize: '17px',
              fontWeight: 600,
              cursor: 'pointer',
              animation: 'softPulse 2.4s infinite',
              transition: 'transform 0.2s ease',
            }}
          >
            {BIRTHDAY_CONFIG.opening.yesLabel}
          </button>

          <button
            onClick={handleLater}
            className="font-display"
            style={{
              padding: '14px 24px',
              borderRadius: '999px',
              border: '1.5px solid rgba(157, 123, 232, 0.45)',
              background: 'rgba(255, 255, 255, 0.78)',
              color: '#6b3e68',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
            }}
          >
            {BIRTHDAY_CONFIG.opening.laterLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
