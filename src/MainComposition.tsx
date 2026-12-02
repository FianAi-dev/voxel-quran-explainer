import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { VoxelPresenter } from './components/VoxelPresenter';
import { FloatingUICard } from './components/FloatingUICard';
import { KaraokeSubtitle, WordSegment } from './components/KaraokeSubtitle';

const SUBTITLES: WordSegment[] = [
  // Kalimat 1: 0.1s - 6.5s
  { word: 'Banyak', startSec: 0.1, endSec: 0.5 },
  { word: 'dari', startSec: 0.5, endSec: 0.8 },
  { word: 'kita', startSec: 0.8, endSec: 1.2 },
  { word: 'bangga', startSec: 1.2, endSec: 1.7 },
  { word: 'sudah', startSec: 1.7, endSec: 2.1 },
  { word: 'lancar', startSec: 2.1, endSec: 2.6 },
  { word: 'baca', startSec: 2.6, endSec: 3.0 },
  { word: "Al-Qur'an,", startSec: 3.0, endSec: 3.8 },
  { word: 'tapi', startSec: 4.0, endSec: 4.3 },
  { word: 'sayangnya', startSec: 4.3, endSec: 4.9 },
  { word: 'berhenti', startSec: 4.9, endSec: 5.4 },
  { word: 'sampai', startSec: 5.4, endSec: 5.8 },
  { word: 'di', startSec: 5.8, endSec: 6.0 },
  { word: 'situ.', startSec: 6.0, endSec: 6.5 },

  // Kalimat 2: 6.8s - 16.2s
  { word: 'Bayangkan,', startSec: 6.8, endSec: 7.5 },
  { word: 'dapet', startSec: 7.7, endSec: 8.1 },
  { word: 'surat', startSec: 8.1, endSec: 8.5 },
  { word: 'penting', startSec: 8.5, endSec: 9.0 },
  { word: 'dari', startSec: 9.0, endSec: 9.3 },
  { word: 'orang', startSec: 9.3, endSec: 9.7 },
  { word: 'tersayang,', startSec: 9.7, endSec: 10.5 },
  { word: 'kita', startSec: 10.7, endSec: 11.0 },
  { word: 'baca', startSec: 11.0, endSec: 11.4 },
  { word: 'keras-keras', startSec: 11.4, endSec: 12.1 },
  { word: 'tiap', startSec: 12.1, endSec: 12.4 },
  { word: 'hurufnya,', startSec: 12.4, endSec: 13.1 },
  { word: 'tapi', startSec: 13.3, endSec: 13.6 },
  { word: 'sama', startSec: 13.6, endSec: 13.9 },
  { word: 'sekali', startSec: 13.9, endSec: 14.3 },
  { word: 'nggak', startSec: 14.3, endSec: 14.6 },
  { word: 'tahu', startSec: 14.6, endSec: 14.9 },
  { word: 'apa', startSec: 14.9, endSec: 15.2 },
  { word: 'maksud', startSec: 15.2, endSec: 15.6 },
  { word: 'isinya.', startSec: 15.6, endSec: 16.2 },

  // Kalimat 3: 16.5s - 22.2s
  { word: "Al-Qur'an", startSec: 16.5, endSec: 17.2 },
  { word: 'turun', startSec: 17.2, endSec: 17.6 },
  { word: 'bukan', startSec: 17.6, endSec: 18.0 },
  { word: 'sekedar', startSec: 18.0, endSec: 18.5 },
  { word: 'untuk', startSec: 18.5, endSec: 18.9 },
  { word: 'dilantunkan,', startSec: 18.9, endSec: 19.8 },
  { word: 'tapi', startSec: 20.0, endSec: 20.4 },
  { word: 'sebagai', startSec: 20.4, endSec: 20.9 },
  { word: 'petunjuk', startSec: 20.9, endSec: 21.5 },
  { word: 'hidup.', startSec: 21.5, endSec: 22.2 },

  // Kalimat 4 (CTA): 22.5s - 29.6s
  { word: 'Jangan', startSec: 22.5, endSec: 23.0 },
  { word: 'cuma', startSec: 23.0, endSec: 23.4 },
  { word: 'kejar', startSec: 23.4, endSec: 23.8 },
  { word: 'khatam', startSec: 23.8, endSec: 24.4 },
  { word: 'bacaannya,', startSec: 24.4, endSec: 25.2 },
  { word: 'yuk', startSec: 25.4, endSec: 25.7 },
  { word: 'mulai', startSec: 25.7, endSec: 26.2 },
  { word: 'luangkan', startSec: 26.2, endSec: 26.8 },
  { word: 'waktu', startSec: 26.8, endSec: 27.2 },
  { word: 'baca', startSec: 27.2, endSec: 27.6 },
  { word: 'terjemah', startSec: 27.6, endSec: 28.2 },
  { word: 'dan', startSec: 28.2, endSec: 28.4 },
  { word: 'tadabburi', startSec: 28.4, endSec: 29.0 },
  { word: 'pesannya!', startSec: 29.0, endSec: 29.6 },
];

export const MainComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const audioSrc = staticFile('vo-narasi.mp3');

  const currentPose =
    frame < 200 ? 'explaining' : frame < 495 ? 'idle' : 'excited';

  // Pergantian latar ruangan 3D per bab cerita
  const sceneTheme =
    frame < 200 ? 'warm-room' : frame < 495 ? 'studio' : 'night-mosque';

  return (
    <AbsoluteFill style={{ backgroundColor: '#f5efe6' }}>
      {/* Layer 1: Ruangan 3D + Karakter Chibi Full-Body */}
      <VoxelPresenter
        audioSrc={audioSrc}
        pose={currentPose}
        sceneTheme={sceneTheme}
      />

      {/* Layer 2: Kartu UI macOS Terang dengan Checklist Bertahap */}
      {frame < 200 && (
        <FloatingUICard
          badgeTitle="Refleksi Interaksi Al-Qur'an"
          windowTitle="Kebiasaan Membaca"
          startFrame={6}
          items={[
            { label: 'Lancar Tajwid & Lafadz Arab', status: 'done', revealDelayFrames: 18 },
            { label: 'Paham Arti & Makna Ayat', status: 'warning', revealDelayFrames: 110 },
          ]}
        />
      )}

      {frame >= 200 && frame < 495 && (
        <FloatingUICard
          badgeTitle="Perumpamaan Sederhana"
          windowTitle="Surat dari Orang Tersayang"
          startFrame={202}
          items={[
            { label: '📩 Dibaca Keras Tiap Hurufnya', status: 'done', revealDelayFrames: 25 },
            { label: '❓ Sama Sekali Tidak Tahu Isinya', status: 'warning', revealDelayFrames: 170 },
          ]}
        />
      )}

      {frame >= 495 && (
        <FloatingUICard
          badgeTitle="Langkah Mulai Hari Ini"
          windowTitle="Al-Qur'an Sebagai Petunjuk Hidup"
          startFrame={498}
          items={[
            { label: '📖 Baca Ayat + Terjemahannya', status: 'done', revealDelayFrames: 30 },
            { label: '💡 Tadabburi & Amalkan Pesannya', status: 'done', revealDelayFrames: 190 },
          ]}
        />
      )}

      {/* Layer 3: Subtitle Kapsul Putih */}
      <KaraokeSubtitle segments={SUBTITLES} />

      <Audio src={audioSrc} />
    </AbsoluteFill>
  );
};
