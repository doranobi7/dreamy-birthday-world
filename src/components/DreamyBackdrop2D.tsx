import React, { useMemo } from 'react';

const SYMBOLS = ['♡', '✦', '🌸', '✨', '🌷', '💖'];

export const DreamyBackdrop2D: React.FC = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        symbol: SYMBOLS[i % SYMBOLS.length],
        left: `${(i * 37) % 98}%`,
        duration: `${10 + (i % 7) * 2.2}s`,
        delay: `${-(i * 1.1) % 12}s`,
        size: `${14 + (i % 4) * 5}px`,
        color:
          i % 3 === 0
            ? 'rgba(255, 93, 158, 0.65)'
            : i % 3 === 1
              ? 'rgba(157, 123, 232, 0.65)'
              : 'rgba(255, 200, 100, 0.8)',
      })),
    []
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        background:
          'radial-gradient(circle at 20% 20%, #ffe6f2 0%, transparent 45%), radial-gradient(circle at 82% 25%, #e9dcff 0%, transparent 45%), linear-gradient(155deg, #ffd6e8 0%, #ead6ff 52%, #fff0f7 100%)',
      }}
    >
      {/* Dreamy Soft Clouds */}
      {[
        { top: '8%', left: '6%', width: 170, delay: '0s' },
        { top: '14%', right: '8%', width: 210, delay: '-2.5s' },
        { bottom: '10%', left: '10%', width: 190, delay: '-4s' },
        { bottom: '12%', right: '12%', width: 160, delay: '-1.5s' },
      ].map((cloud, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            top: cloud.top,
            left: cloud.left,
            right: cloud.right,
            bottom: cloud.bottom,
            width: cloud.width,
            height: cloud.width * 0.36,
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.7)',
            filter: 'blur(2px)',
            boxShadow: '0 14px 36px rgba(173, 134, 219, 0.16)',
            animation: `cloudDrift 7s ease-in-out infinite`,
            animationDelay: cloud.delay,
          }}
        />
      ))}

      {/* Floating Hearts, Stars & Flower Petals */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="gate-particle"
          style={{
            left: p.left,
            fontSize: p.size,
            color: p.color,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        >
          {p.symbol}
        </span>
      ))}
    </div>
  );
};
