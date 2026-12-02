import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface FloatingUICardProps {
  title: string;
  items: { label: string; status: 'done' | 'active' }[];
  startFrame: number;
}

export const FloatingUICard: React.FC<FloatingUICardProps> = ({
  title,
  items,
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  if (frame < startFrame) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 130,
        left: '50%',
        transform: `translate(-50%, ${(1 - progress) * -60}px) scale(${0.85 + progress * 0.15})`,
        opacity: progress,
        width: 880,
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        backdropFilter: 'blur(16px)',
        borderRadius: 28,
        border: '2px solid rgba(148, 163, 184, 0.25)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.65)',
        padding: '26px 34px',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#ef4444' }} />
        <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#f59e0b' }} />
        <div style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#22c55e' }} />
        <span style={{ marginLeft: 12, fontSize: 22, color: '#94a3b8', fontWeight: 600 }}>
          {title}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'rgba(30, 41, 59, 0.9)',
              padding: '16px 22px',
              borderRadius: 16,
              borderLeft: `6px solid ${item.status === 'done' ? '#22c55e' : '#38bdf8'}`,
            }}
          >
            <span style={{ fontSize: 28, fontWeight: 700 }}>{item.label}</span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                padding: '6px 14px',
                borderRadius: 10,
                backgroundColor: item.status === 'done' ? '#14532d' : '#0c4a6e',
                color: item.status === 'done' ? '#4ade80' : '#38bdf8',
                whiteSpace: 'nowrap',
              }}
            >
              {item.status === 'done' ? '✓ SELESAI' : '⚡ AKTIF'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
