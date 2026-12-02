import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { DreamyBackdrop2D } from './DreamyBackdrop2D';

export const WebGLFallback: React.FC = () => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [giftOpened, setGiftOpened] = useState(false);
  const current = BIRTHDAY_CONFIG.scenes[sceneIdx];

  const finalHeading = BIRTHDAY_CONFIG.finalMessage.headingTemplate.replace(
    '{NAME}',
    BIRTHDAY_CONFIG.recipientName.toUpperCase()
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <DreamyBackdrop2D />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="dreamy-glass-card"
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: '580px',
          width: '100%',
          borderRadius: '30px',
          padding: '32px 26px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>
          {sceneIdx === 8 ? '💖' : sceneIdx === 3 ? '🧸' : sceneIdx === 4 ? '🐉' : '🏰'}
        </div>
        <span
          style={{
            display: 'inline-block',
            padding: '4px 14px',
            borderRadius: '999px',
            background: 'rgba(255, 224, 239, 0.9)',
            color: '#9e2e6b',
            fontSize: '12px',
            fontWeight: 700,
            marginBottom: '10px',
          }}
        >
          {current.badge} · Cozy 2D Storybook Mode
        </span>
        <h2
          className="font-display"
          style={{
            fontSize: '28px',
            color: '#7c2b59',
            marginBottom: '8px',
          }}
        >
          {sceneIdx === 8 ? finalHeading : current.title}
        </h2>
        <p style={{ fontSize: '15px', color: '#6b3e68', fontWeight: 600, marginBottom: '22px' }}>
          {sceneIdx === 8 ? BIRTHDAY_CONFIG.finalMessage.subtitle : current.subtitle}
        </p>

        {giftOpened && (
          <div
            style={{
              background: 'rgba(255, 236, 246, 0.95)',
              borderRadius: '18px',
              padding: '14px',
              marginBottom: '18px',
              border: '1.5px dashed #ff84b7',
              fontSize: '14px',
              fontWeight: 600,
              color: '#5a2852',
            }}
          >
            <strong>{BIRTHDAY_CONFIG.finalMessage.giftPopupTitle}</strong>
            <p style={{ marginTop: '6px' }}>{BIRTHDAY_CONFIG.finalMessage.giftPopupMessage}</p>
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            disabled={sceneIdx === 0}
            onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
            style={{
              padding: '10px 18px',
              borderRadius: '999px',
              border: '1px solid #c99ce8',
              background: '#fff',
              color: '#5a2852',
              fontWeight: 700,
              cursor: sceneIdx === 0 ? 'not-allowed' : 'pointer',
              opacity: sceneIdx === 0 ? 0.45 : 1,
            }}
          >
            ← Prev
          </button>
          <button
            onClick={() => setGiftOpened((v) => !v)}
            style={{
              padding: '10px 18px',
              borderRadius: '999px',
              border: '1px solid #ff84b7',
              background: '#ffeaf4',
              color: '#a33a6f',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            🎁 {giftOpened ? 'Hide Gift' : 'Open Gift'}
          </button>
          <button
            onClick={() => setSceneIdx((i) => (i + 1) % BIRTHDAY_CONFIG.scenes.length)}
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              border: 'none',
              background: 'linear-gradient(135deg, #ff5d9e, #9d7be8)',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {sceneIdx === BIRTHDAY_CONFIG.scenes.length - 1 ? 'Replay ♡' : 'Next →'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
