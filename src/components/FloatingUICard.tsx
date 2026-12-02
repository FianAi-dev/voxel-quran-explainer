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
    config: { damping: 16, stiffness: 135 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 135,
        left: '50%',
        transform: `translate(-50%, ${(1 - windowSpring) * -35}px) scale(${0.92 + windowSpring * 0.08})`,
        opacity: windowSpring,
        width: 690,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Pil Judul Ramping */}
      <div
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          color: '#1e293b',
          fontSize: 19,
          fontWeight: 800,
          padding: '7px 22px',
          borderRadius: 999,
          boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)',
          marginBottom: 12,
          border: '1px solid rgba(226, 232, 240, 0.9)',
        }}
      >
        {badgeTitle}
      </div>

      {/* Window macOS Ramping & Clean */}
      <div
        style={{
          width: '100%',
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(14px)',
          borderRadius: 22,
          border: '1.5px solid rgba(226, 232, 240, 0.95)',
          boxShadow: '0 18px 40px rgba(15, 23, 42, 0.12)',
          overflow: 'hidden',
        }}
      >
        {/* Title Bar Ringkas */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 20px',
            borderBottom: '1px solid #f1f5f9',
            backgroundColor: 'rgba(248, 250, 252, 0.85)',
          }}
        >
          <div style={{ display: 'flex', gap: 7 }}>
            <div style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: '#fca5a5' }} />
            <div style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: '#fcd34d' }} />
            <div style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: '#86efac' }} />
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: '#475569' }}>
            {windowTitle}
          </span>
          <span
            style={{
              backgroundColor: '#fef08a',
              color: '#854d0e',
              fontSize: 13,
              fontWeight: 800,
              padding: '3px 10px',
              borderRadius: 6,
            }}
          >
            TADABBUR
          </span>
        </div>

        {/* Daftar Item Kompak */}
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 11 }}>
          {items.map((item, idx) => {
            const itemProgress = spring({
              frame: Math.max(0, localFrame - item.revealDelayFrames),
              fps,
              config: { damping: 15, stiffness: 145 },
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
                  border: '1px solid #e2e8f0',
                  padding: '12px 18px',
                  borderRadius: 14,
                  transform: `translateY(${(1 - itemProgress) * 14}px) scale(${0.96 + itemProgress * 0.04})`,
                  opacity: itemProgress,
                }}
              >
                <span style={{ fontSize: 21, fontWeight: 700, color: '#1e293b' }}>
                  {item.label}
                </span>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    backgroundColor: item.status === 'done' ? '#4ade80' : '#f87171',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 17,
                    fontWeight: 900,
                    flexShrink: 0,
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
