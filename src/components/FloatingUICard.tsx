import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface UIItem {
  label: string;
  status: 'done' | 'warning';
  revealDelayFrames: number;
}

interface FloatingUICardProps {
  badgeTitle: string;
  windowTitle: string;
  items: UIItem[];
  startFrame: number;
}

export const FloatingUICard: React.FC<FloatingUICardProps> = ({
  badgeTitle,
  windowTitle,
  items,
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  if (localFrame < 0) return null;

  const windowSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 130 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 120,
        left: '50%',
        transform: `translate(-50%, ${(1 - windowSpring) * -50}px) scale(${0.88 + windowSpring * 0.12})`,
        opacity: windowSpring,
        width: 900,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Pil Judul Atas (Seperti di Video Referensi) */}
      <div
        style={{
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontSize: 24,
          fontWeight: 800,
          padding: '10px 28px',
          borderRadius: 999,
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
          marginBottom: 16,
          border: '1px solid #e2e8f0',
        }}
      >
        {badgeTitle}
      </div>

      {/* Window macOS Terang */}
      <div
        style={{
          width: '100%',
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(14px)',
          borderRadius: 28,
          border: '2px solid #e2e8f0',
          boxShadow: '0 24px 48px rgba(15, 23, 42, 0.18)',
          overflow: 'hidden',
        }}
      >
        {/* Title Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 26px',
            borderBottom: '1px solid #f1f5f9',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', gap: 9 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#f87171' }} />
            <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#fbbf24' }} />
            <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#4ade80' }} />
          </div>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#334155' }}>
            {windowTitle}
          </span>
          <span
            style={{
              backgroundColor: '#facc15',
              color: '#0f172a',
              fontSize: 18,
              fontWeight: 900,
              padding: '4px 14px',
              borderRadius: 8,
            }}
          >
            TADABBUR
          </span>
        </div>

        {/* Daftar Checklist Animasi */}
        <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map((item, idx) => {
            const itemProgress = spring({
              frame: Math.max(0, localFrame - item.revealDelayFrames),
              fps,
              config: { damping: 14, stiffness: 140 },
            });

            if (localFrame < item.revealDelayFrames) return null;

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #e2e8f0',
                  padding: '18px 24px',
                  borderRadius: 18,
                  transform: `translateY(${(1 - itemProgress) * 20}px) scale(${0.95 + itemProgress * 0.05})`,
                  opacity: itemProgress,
                }}
              >
                <span style={{ fontSize: 29, fontWeight: 800, color: '#0f172a' }}>
                  {item.label}
                </span>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    backgroundColor: item.status === 'done' ? '#22c55e' : '#ef4444',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 900,
                  }}
                >
                  {item.status === 'done' ? '✓' : '✕'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
