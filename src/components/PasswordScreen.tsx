import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { soundEngine } from '../audio/soundEngine';
import { TeddyBear3D } from '../three/TeddyBear3D';
import { DreamyBackdrop2D } from './DreamyBackdrop2D';

interface PasswordScreenProps {
  webglAvailable: boolean;
  onUnlock: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

export const PasswordScreen: React.FC<PasswordScreenProps> = ({
  webglAvailable,
  onUnlock,
}) => {
  const targetPasscode = String(BIRTHDAY_CONFIG.passcode || '1234');
  const dotCount = Math.max(4, targetPasscode.length);

  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const verifyCode = useCallback(
    (candidate: string) => {
      if (candidate === targetPasscode) {
        soundEngine.playUnlockFanfare();
        setErrorMsg('');
        setUnlocking(true);
        window.setTimeout(() => {
          onUnlock();
        }, 1600);
      } else {
        soundEngine.playError();
        setErrorMsg(BIRTHDAY_CONFIG.passwordGate.wrongMessage);
        setShakeKey((k) => k + 1);
        window.setTimeout(() => setCode(''), 380);
      }
    },
    [onUnlock, targetPasscode]
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (unlocking) return;
      soundEngine.playKeypadTap(digit);
      setErrorMsg('');
      setCode((prev) => {
        if (prev.length >= dotCount) return prev;
        const next = prev + digit;
        if (next.length === targetPasscode.length) {
          window.setTimeout(() => verifyCode(next), 220);
        }
        return next;
      });
    },
    [dotCount, targetPasscode.length, unlocking, verifyCode]
  );

  const handleBackspace = useCallback(() => {
    if (unlocking) return;
    soundEngine.playClick();
    setErrorMsg('');
    setCode((prev) => prev.slice(0, -1));
  }, [unlocking]);

  const handleClear = useCallback(() => {
    if (unlocking) return;
    soundEngine.playClick();
    setErrorMsg('');
    setCode('');
  }, [unlocking]);

  const handleSubmit = useCallback(() => {
    if (unlocking || code.length === 0) return;
    verifyCode(code);
  }, [code, unlocking, verifyCode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key >= '0' && e.key <= '9') || e.key === '*' || e.key === '#') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter') {
        handleSubmit();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleClear, handleDigit, handleSubmit]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.55 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto',
      }}
    >
      <DreamyBackdrop2D />

      <AnimatePresence mode="wait">
        {unlocking ? (
          <motion.div
            key="unlock-burst"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="dreamy-glass-card"
            style={{
              position: 'relative',
              zIndex: 2,
              padding: '44px 36px',
              borderRadius: '34px',
              textAlign: 'center',
              maxWidth: '440px',
              width: '100%',
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.25, 1], rotate: [0, 8, -8, 0] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              style={{ fontSize: '68px', marginBottom: '12px' }}
            >
              🔓
            </motion.div>
            <h2
              className="font-display"
              style={{
                fontSize: '28px',
                background: 'linear-gradient(135deg, #d93b82, #8a56d6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '8px',
              }}
            >
              {BIRTHDAY_CONFIG.passwordGate.successMessage}
            </h2>
            <p style={{ color: '#6b3e68', fontWeight: 600 }}>
              ✨ Preparing clouds, castle & starry skies ✨
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="keypad-card"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="dreamy-glass-card"
            style={{
              position: 'relative',
              zIndex: 2,
              width: 'min(95vw, 760px)',
              borderRadius: '34px',
              padding: '26px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '24px',
              alignItems: 'center',
            }}
          >
            {/* Left Invitation Frame & Teddy */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
              }}
            >
              {/* Heart-shaped invitation frame */}
              <div style={{ position: 'relative', width: 170, height: 158 }}>
                <svg viewBox="0 0 200 185" style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 12px 24px rgba(255, 93, 158, 0.3))' }}>
                  <defs>
                    <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffc2df" />
                      <stop offset="50%" stopColor="#e8d2ff" />
                      <stop offset="100%" stopColor="#ffd6ec" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M100 175 C55 142 12 104 12 58 C12 28 36 8 64 8 C82 8 95 18 100 30 C105 18 118 8 136 8 C164 8 188 28 188 58 C188 104 145 142 100 175 Z"
                    fill="url(#heartGrad)"
                    stroke="#ffffff"
                    strokeWidth="6"
                  />
                </svg>
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingTop: '6px',
                  }}
                >
                  <span style={{ fontSize: '40px' }}>👑</span>
                  <span
                    className="font-display"
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: '#7c2b59',
                      marginTop: '2px',
                    }}
                  >
                    {BIRTHDAY_CONFIG.recipientName} ♡
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#8f5f96' }}>
                    {BIRTHDAY_CONFIG.passwordGate.heartFrameCaption}
                  </span>
                </div>
              </div>

              {/* Cute 3D Teddy */}
              <div style={{ width: '155px', height: '130px' }}>
                {webglAvailable ? (
                  <Canvas camera={{ position: [0, 0.8, 2.45], fov: 40 }}>
                    <ambientLight intensity={1.15} />
                    <directionalLight position={[2, 3, 2]} intensity={1.2} />
                    <Suspense fallback={null}>
                      <Float speed={2} floatIntensity={0.25}>
                        <TeddyBear3D position={[0, -0.42, 0]} scale={0.95} waving />
                      </Float>
                    </Suspense>
                  </Canvas>
                ) : (
                  <div style={{ textAlign: 'center', fontSize: '58px' }}>🧸</div>
                )}
              </div>

              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#8f5f96',
                  background: 'rgba(255,255,255,0.75)',
                  padding: '6px 14px',
                  borderRadius: '999px',
                }}
              >
                🌸 Birthday Gift Invitation 🌸
              </div>
            </div>

            {/* Right Numeric Keypad */}
            <div style={{ textAlign: 'center' }}>
              <h2
                className="font-display"
                style={{
                  fontSize: '24px',
                  color: '#9e2e6b',
                  marginBottom: '4px',
                }}
              >
                {BIRTHDAY_CONFIG.passwordGate.title}
              </h2>
              <p
                style={{
                  fontSize: '13px',
                  color: '#754c70',
                  fontWeight: 600,
                  marginBottom: '14px',
                }}
              >
                {BIRTHDAY_CONFIG.passwordGate.subtitle}
              </p>

              {/* Password Dots */}
              <motion.div
                key={shakeKey}
                animate={shakeKey > 0 ? { x: [-8, 8, -6, 6, 0] } : {}}
                transition={{ duration: 0.35 }}
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '10px',
                  marginBottom: '12px',
                  minHeight: '24px',
                }}
              >
                {Array.from({ length: dotCount }).map((_, idx) => {
                  const filled = idx < code.length;
                  return (
                    <div
                      key={idx}
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        border: '2px solid #d56aa0',
                        background: filled
                          ? 'linear-gradient(135deg, #ff5d9e, #a572ee)'
                          : 'rgba(255,255,255,0.75)',
                        transform: filled ? 'scale(1.15)' : 'scale(1)',
                        transition: 'all 0.16s ease',
                        boxShadow: filled ? '0 0 10px rgba(255,93,158,0.5)' : 'none',
                      }}
                    />
                  );
                })}
              </motion.div>

              {errorMsg && (
                <div
                  style={{
                    color: '#c92a6a',
                    fontWeight: 700,
                    fontSize: '13px',
                    marginBottom: '10px',
                    background: 'rgba(255, 224, 238, 0.9)',
                    padding: '6px 12px',
                    borderRadius: '999px',
                    display: 'inline-block',
                  }}
                >
                  {errorMsg}
                </div>
              )}

              {/* Keypad Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '9px',
                  maxWidth: '260px',
                  margin: '0 auto 14px',
                }}
              >
                {KEYS.map((key) => (
                  <button
                    key={key}
                    onClick={() => handleDigit(key)}
                    className="font-display"
                    style={{
                      padding: '12px',
                      borderRadius: '16px',
                      border: '1.5px solid rgba(255, 160, 204, 0.55)',
                      background: 'rgba(255, 255, 255, 0.85)',
                      color: '#5a2852',
                      fontSize: '20px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(173, 128, 212, 0.14)',
                      transition: 'transform 0.12s ease, background 0.12s ease',
                    }}
                  >
                    {key}
                  </button>
                ))}
              </div>

              {/* Backspace, Clear, Unlock */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  onClick={handleBackspace}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '999px',
                    border: '1px solid rgba(157, 123, 232, 0.38)',
                    background: 'rgba(255, 255, 255, 0.8)',
                    color: '#6b3e68',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  ⌫ Back
                </button>
                <button
                  onClick={handleClear}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '999px',
                    border: '1px solid rgba(157, 123, 232, 0.38)',
                    background: 'rgba(255, 255, 255, 0.8)',
                    color: '#6b3e68',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Clear
                </button>
                <button
                  onClick={handleSubmit}
                  className="font-display"
                  style={{
                    padding: '9px 18px',
                    borderRadius: '999px',
                    border: '1.5px solid #ffffff',
                    background: 'linear-gradient(135deg, #ff5d9e, #9d7be8)',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: 'pointer',
                    boxShadow: '0 6px 18px rgba(255, 93, 158, 0.35)',
                  }}
                >
                  ♡ Unlock
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
