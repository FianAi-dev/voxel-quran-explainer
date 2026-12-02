import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export interface WordSegment {
  word: string;
  startSec: number;
  endSec: number;
}

export const KaraokeSubtitle: React.FC<{ segments: WordSegment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const chunkSize = 5;
  const activeIndex = segments.findIndex(
    (s) => currentSec >= s.startSec && currentSec <= s.endSec
  );

  if (activeIndex === -1) return null;

  const chunkStart = Math.floor(activeIndex / chunkSize) * chunkSize;
  const visibleWords = segments.slice(chunkStart, chunkStart + chunkSize);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 220,
        left: 60,
        right: 60,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '12px 16px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {visibleWords.map((item, i) => {
        const isCurrent = currentSec >= item.startSec && currentSec <= item.endSec;
        return (
          <span
            key={i}
            style={{
              fontSize: 52,
              fontWeight: 900,
              textTransform: 'uppercase',
              padding: '6px 16px',
              borderRadius: 14,
              backgroundColor: isCurrent ? '#facc15' : 'rgba(15, 23, 42, 0.78)',
              color: isCurrent ? '#0f172a' : '#ffffff',
              boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
              transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
            }}
          >
            {item.word}
          </span>
        );
      })}
    </div>
  );
};
