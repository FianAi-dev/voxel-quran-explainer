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

  const chunkSize = 4;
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
        bottom: 210,
        left: 70,
        right: 70,
        display: 'flex',
        justifyContent: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Kapsul Putih Melengkung seperti Video Referensi */}
      <div
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          padding: '14px 26px',
          borderRadius: 22,
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.22)',
          border: '2px solid #e2e8f0',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px 10px',
        }}
      >
        {visibleWords.map((item, i) => {
          const isCurrent = currentSec >= item.startSec && currentSec <= item.endSec;
          return (
            <span
              key={i}
              style={{
                fontSize: 44,
                fontWeight: 900,
                padding: '4px 12px',
                borderRadius: 12,
                backgroundColor: isCurrent ? '#facc15' : 'transparent',
                color: '#0f172a',
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
