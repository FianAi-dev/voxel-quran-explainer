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
        bottom: 245,
        left: 90,
        right: 90,
        display: 'flex',
        justifyContent: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          padding: '9px 18px',
          borderRadius: 16,
          boxShadow: '0 10px 24px rgba(15, 23, 42, 0.12)',
          border: '1px solid rgba(226, 232, 240, 0.9)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '4px 6px',
        }}
      >
        {visibleWords.map((item, i) => {
          const isCurrent = currentSec >= item.startSec && currentSec <= item.endSec;
          return (
            <span
              key={i}
              style={{
                fontSize: 31,
                fontWeight: 800,
                padding: '3px 9px',
                borderRadius: 9,
                backgroundColor: isCurrent ? '#fde047' : 'transparent',
                color: '#1e293b',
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
