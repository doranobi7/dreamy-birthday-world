import React from 'react';
import { motion } from 'framer-motion';
import { DreamyBackdrop2D } from './DreamyBackdrop2D';

interface LoadingScreenProps {
  progress: number;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ progress }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <DreamyBackdrop2D />
      <div
        className="dreamy-glass-card"
        style={{
          position: 'relative',
          zIndex: 2,
          padding: '38px 34px',
          borderRadius: '32px',
          maxWidth: '420px',
          width: '100%',
          textAlign: 'center',
        }}
      >
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [0, 4, -4, 0] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          style={{ fontSize: '58px', marginBottom: '12px' }}
        >
          🏰
        </motion.div>
        <h2
          className="font-display"
          style={{
            fontSize: '26px',
            background: 'linear-gradient(135deg, #d93b82, #8a56d6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px',
          }}
        >
          Building Your Dreamy 3D World...
        </h2>
        <p style={{ fontSize: '14px', color: '#754c70', fontWeight: 600, marginBottom: '18px' }}>
          Planting pink blossom trees, waking the dragon & lighting the lanterns ✨
        </p>

        <div
          style={{
            width: '100%',
            height: '12px',
            borderRadius: '999px',
            background: 'rgba(255, 224, 239, 0.85)',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.9)',
          }}
        >
          <motion.div
            animate={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
            transition={{ ease: 'easeOut', duration: 0.3 }}
            style={{
              height: '100%',
              borderRadius: '999px',
              background: 'linear-gradient(90deg, #ff6aa8, #9d7be8)',
            }}
          />
        </div>
        <div
          style={{
            marginTop: '10px',
            fontSize: '13px',
            fontWeight: 700,
            color: '#9e2e6b',
          }}
        >
          {Math.round(progress)}%
        </div>
      </div>
    </motion.div>
  );
};
