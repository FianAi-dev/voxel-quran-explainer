import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';

interface VoxelPresenterProps {
  audioSrc: string;
  pose?: 'idle' | 'explaining' | 'excited';
  sceneTheme?: 'studio' | 'warm-room' | 'night-mosque';
}

const StudioEnvironment: React.FC<{ sceneTheme: string }> = ({ sceneTheme }) => {
  const isNight = sceneTheme === 'night-mosque';
  const wallColor = isNight ? '#0f172a' : sceneTheme === 'warm-room' ? '#f5efe6' : '#f1f5f9';
  const floorColor = isNight ? '#1e293b' : '#d6b892';

  return (
    <group position={[0, -2.05, -2.2]}>
      {/* Lantai Ruangan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color={floorColor} roughness={0.75} />
      </mesh>

      {/* Dinding Belakang */}
      <mesh position={[0, 4.5, -2.5]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>

      {/* Panel Kisi-kisi Kayu Vertikal (Kiri) */}
      {[-3.4, -2.9, -2.4, -1.9].map((xPos, i) => (
        <mesh key={i} position={[xPos, 3.8, -2.35]}>
          <boxGeometry args={[0.18, 7.5, 0.12]} />
          <meshStandardMaterial color={isNight ? '#334155' : '#c89d6c'} roughness={0.7} />
        </mesh>
      ))}

      {/* Rak Buku / Mushaf di Sisi Kanan Belakang */}
      <group position={[2.4, 1.5, -1.8]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[1.6, 0.12, 0.6]} />
          <meshStandardMaterial color="#85583f" />
        </mesh>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[1.6, 0.12, 0.6]} />
          <meshStandardMaterial color="#85583f" />
        </mesh>
        {/* Deretan Buku Berwarna */}
        <mesh position={[-0.4, 0.42, 0]}>
          <boxGeometry args={[0.22, 0.72, 0.45]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
        <mesh position={[-0.15, 0.4, 0]}>
          <boxGeometry args={[0.2, 0.68, 0.45]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>
        <mesh position={[0.12, 0.44, 0]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.2, 0.74, 0.45]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
      </group>

      {/* Tanaman Hias Pot (Kiri Bawah) */}
      <group position={[-2.3, 0, -1.2]}>
        {/* Pot Putih */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.85, 0.9, 0.85]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        {/* Rimbun Daun Voxel */}
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[1.25, 0.95, 1.25]} />
          <meshStandardMaterial color="#16a34a" roughness={0.8} />
        </mesh>
        <mesh position={[0.2, 1.85, 0.1]} castShadow>
          <boxGeometry args={[0.85, 0.75, 0.85]} />
          <meshStandardMaterial color="#22c55e" roughness={0.8} />
        </mesh>
      </group>

      {/* Tanaman Hias Pot (Kanan Bawah) */}
      <group position={[2.35, 0, -1.0]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.75, 0.8, 0.75]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[1.05, 0.85, 1.05]} />
          <meshStandardMaterial color="#15803d" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

const CharacterModel: React.FC<{ mouthOpen: number; pose: string }> = ({
  mouthOpen,
  pose,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gerakan memantul lembut (chibi bounce)
  const bodyY = Math.abs(Math.sin(t * 3.2)) * 0.06;
  const headRotY = Math.sin(t * 1.5) * 0.14;
  const headRotX = Math.cos(t * 2.4) * 0.05 + (mouthOpen > 0.2 ? -0.05 : 0);

  // Kedipan mata otomatis setiap ~3 detik
  const blinkCycle = frame % 90;
  const isBlinking = blinkCycle >= 84 && blinkCycle <= 88;
  const isHappyEyes = pose === 'excited' && mouthOpen > 0.15;

  // Gestur tangan kanan
  const rightArmRotZ =
    pose === 'explaining'
      ? -0.65 + Math.sin(t * 5) * 0.35
      : pose === 'excited'
      ? -1.25 + Math.sin(t * 6) * 0.25
      : -0.25 + Math.sin(t * 2) * 0.08;
  const rightArmRotX = pose === 'explaining' || pose === 'excited' ? -0.45 : 0;

  return (
    <group position={[0, -0.85 + bodyY, 0]}>
      {/* ======================================================== */}
      {/* KAKI & SEPATU/SANDAL (Proporsi Chibi Full-Body)          */}
      {/* ======================================================== */}
      <group position={[0, -1.05, 0]}>
        {/* Celana Kiri & Kanan */}
        <mesh position={[-0.28, 0.15, 0]} castShadow>
          <boxGeometry args={[0.38, 0.45, 0.42]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[0.28, 0.15, 0]} castShadow>
          <boxGeometry args={[0.38, 0.45, 0.42]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        {/* Alas Kaki Kiri & Kanan */}
        <mesh position={[-0.28, -0.1, 0.06]} castShadow>
          <boxGeometry args={[0.4, 0.16, 0.54]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0.28, -0.1, 0.06]} castShadow>
          <boxGeometry args={[0.4, 0.16, 0.54]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      </group>

      {/* ======================================================== */}
      {/* BADAN BAJU KOKO (Proporsi Chibi Kompak)                  */}
      {/* ======================================================== */}
      <mesh position={[0, -0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 1.05, 0.78]} />
        <meshStandardMaterial color="#ffffff" roughness={0.55} />
      </mesh>
      {/* Kerah & Plaket Kancing */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.64, 0.12, 0.64]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0, -0.12, 0.4]}>
        <boxGeometry args={[0.12, 0.52, 0.03]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      {/* Bordir Emas Dada */}
      <mesh position={[-0.3, -0.05, 0.4]}>
        <boxGeometry args={[0.22, 0.34, 0.03]} />
        <meshStandardMaterial color="#d97706" roughness={0.35} />
      </mesh>

      {/* ======================================================== */}
      {/* TANGAN KIRI + MUSHAF AL-QUR'AN TERBUKA                   */}
      {/* ======================================================== */}
      <group position={[-0.76, 0.04, 0]} rotation={[-0.75, 0.18, 0.25]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.32, 0.72, 0.32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.76, 0]}>
          <boxGeometry args={[0.28, 0.24, 0.28]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.45} />
        </mesh>

        {/* MUSHAF AL-QUR'AN */}
        <group position={[0.16, -0.8, 0.24]} rotation={[0.55, -0.2, -0.15]}>
          <mesh position={[-0.34, 0, 0]} rotation={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.68, 0.05, 0.88]} />
            <meshStandardMaterial color="#047857" roughness={0.4} />
          </mesh>
          <mesh position={[0.34, 0, 0]} rotation={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.68, 0.05, 0.88]} />
            <meshStandardMaterial color="#047857" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[0.12, 0.06, 0.88]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.3} />
          </mesh>
          <mesh position={[-0.31, 0.05, 0]} rotation={[0, 0.22, 0]}>
            <boxGeometry args={[0.6, 0.06, 0.8]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.65} />
          </mesh>
          <mesh position={[0.31, 0.05, 0]} rotation={[0, -0.22, 0]}>
            <boxGeometry args={[0.6, 0.06, 0.8]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.65} />
          </mesh>
          <mesh position={[-0.31, 0.085, 0]} rotation={[0, 0.22, 0]}>
            <boxGeometry args={[0.42, 0.01, 0.58]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
          <mesh position={[0.31, 0.085, 0]} rotation={[0, -0.22, 0]}>
            <boxGeometry args={[0.42, 0.01, 0.58]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        </group>
      </group>

      {/* ======================================================== */}
      {/* TANGAN KANAN (Gestur Menjelaskan)                        */}
      {/* ======================================================== */}
      <group position={[0.76, 0.04, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.32, 0.72, 0.32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.76, 0]}>
          <boxGeometry args={[0.28, 0.24, 0.28]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.45} />
        </mesh>
      </group>

      {/* ======================================================== */}
      {/* GRUP KEPALA CHIBI BESAR + PECI HITAM                     */}
      {/* ======================================================== */}
      <group position={[0, 0.92, 0]} rotation={[headRotX, headRotY, 0]}>
        {/* Kepala Utama */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.48, 1.38, 1.42]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.42} />
        </mesh>

        {/* Telinga Kiri & Kanan */}
        <mesh position={[-0.78, -0.05, 0]}>
          <boxGeometry args={[0.14, 0.34, 0.28]} />
          <meshStandardMaterial color="#fdba74" />
        </mesh>
        <mesh position={[0.78, -0.05, 0]}>
          <boxGeometry args={[0.14, 0.34, 0.28]} />
          <meshStandardMaterial color="#fdba74" />
        </mesh>

        {/* PECI HITAM BELUDRU */}
        <mesh position={[0, 0.88, 0]} castShadow>
          <boxGeometry args={[1.54, 0.56, 1.48]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        {/* List Emas Peci */}
        <mesh position={[0, 0.61, 0]}>
          <boxGeometry args={[1.55, 0.045, 1.49]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.35} />
        </mesh>

        {/* Alis Kiri & Kanan */}
        <mesh position={[-0.35, 0.26, 0.72]}>
          <boxGeometry args={[0.26, 0.06, 0.04]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.35, 0.26, 0.72]}>
          <boxGeometry args={[0.26, 0.06, 0.04]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* MATA (Bisa Berkedip & Tersenyum Melengkung ^ ^) */}
        {isHappyEyes ? (
          <>
            {/* Mata Kiri Tersenyum ^ */}
            <mesh position={[-0.41, 0.06, 0.72]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[-0.29, 0.06, 0.72]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {/* Mata Kanan Tersenyum ^ */}
            <mesh position={[0.29, 0.06, 0.72]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.41, 0.06, 0.72]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          </>
        ) : (
          <>
            {/* Mata Normal + Kedip */}
            <mesh position={[-0.35, 0.06, 0.72]} scale={[1, isBlinking ? 0.12 : 1, 1]}>
              <boxGeometry args={[0.18, 0.24, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.35, 0.06, 0.72]} scale={[1, isBlinking ? 0.12 : 1, 1]}>
              <boxGeometry args={[0.18, 0.24, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {!isBlinking && (
              <>
                <mesh position={[-0.31, 0.12, 0.745]}>
                  <boxGeometry args={[0.06, 0.06, 0.02]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0.39, 0.12, 0.745]}>
                  <boxGeometry args={[0.06, 0.06, 0.02]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
              </>
            )}
          </>
        )}

        {/* Rona Pipi Hangat */}
        <mesh position={[-0.48, -0.14, 0.715]}>
          <boxGeometry args={[0.18, 0.09, 0.02]} />
          <meshStandardMaterial color="#fca5a5" />
        </mesh>
        <mesh position={[0.48, -0.14, 0.715]}>
          <boxGeometry args={[0.18, 0.09, 0.02]} />
          <meshStandardMaterial color="#fca5a5" />
        </mesh>

        {/* Mulut Lip-Sync (Buka-Tutup + Gigi Putih) */}
        <group position={[0, -0.34, 0.72]}>
          <mesh scale={[1, 0.28 + mouthOpen * 1.65, 1]}>
            <boxGeometry args={[0.36, 0.22, 0.04]} />
            <meshStandardMaterial color="#7f1d1d" />
          </mesh>
          {mouthOpen > 0.25 && (
            <mesh position={[0, 0.08, 0.01]}>
              <boxGeometry args={[0.28, 0.05, 0.03]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

export const VoxelPresenter: React.FC<VoxelPresenterProps> = ({
  audioSrc,
  pose = 'explaining',
  sceneTheme = 'warm-room',
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const audioData = useAudioData(audioSrc);

  let mouthOpen = 0;
  if (audioData) {
    const visualization = visualizeAudio({
      fps,
      frame,
      audioData,
      numberOfSamples: 16,
    });
    const vocalEnergy = (visualization[2] + visualization[3] + visualization[4]) / 3;
    mouthOpen = interpolate(vocalEnergy, [0.02, 0.24], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0.15, 7.6], fov: 40 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      {/* Pencahayaan Studio Terang & Hangat seperti Video Referensi */}
      <ambientLight intensity={1.35} />
      <directionalLight position={[4, 7, 6]} intensity={1.45} castShadow />
      <directionalLight position={[-4, 3, 4]} intensity={0.55} color="#fef3c7" />

      {/* Latar Ruangan 3D */}
      <StudioEnvironment sceneTheme={sceneTheme} />

      {/* Karakter Chibi Full-Body */}
      <CharacterModel mouthOpen={mouthOpen} pose={pose} />
    </ThreeCanvas>
  );
};
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';

interface VoxelPresenterProps {
  audioSrc: string;
  pose?: 'idle' | 'explaining' | 'excited';
  sceneTheme?: 'studio' | 'warm-room' | 'night-mosque';
}

const StudioEnvironment: React.FC<{ sceneTheme: string }> = ({ sceneTheme }) => {
  const isNight = sceneTheme === 'night-mosque';
  const wallColor = isNight ? '#0f172a' : sceneTheme === 'warm-room' ? '#f5efe6' : '#f1f5f9';
  const floorColor = isNight ? '#1e293b' : '#d6b892';

  return (
    <group position={[0, -2.05, -2.2]}>
      {/* Lantai Ruangan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color={floorColor} roughness={0.75} />
      </mesh>

      {/* Dinding Belakang */}
      <mesh position={[0, 4.5, -2.5]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>

      {/* Panel Kisi-kisi Kayu Vertikal (Kiri) */}
      {[-3.4, -2.9, -2.4, -1.9].map((xPos, i) => (
        <mesh key={i} position={[xPos, 3.8, -2.35]}>
          <boxGeometry args={[0.18, 7.5, 0.12]} />
          <meshStandardMaterial color={isNight ? '#334155' : '#c89d6c'} roughness={0.7} />
        </mesh>
      ))}

      {/* Rak Buku / Mushaf di Sisi Kanan Belakang */}
      <group position={[2.4, 1.5, -1.8]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[1.6, 0.12, 0.6]} />
          <meshStandardMaterial color="#85583f" />
        </mesh>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[1.6, 0.12, 0.6]} />
          <meshStandardMaterial color="#85583f" />
        </mesh>
        {/* Deretan Buku Berwarna */}
        <mesh position={[-0.4, 0.42, 0]}>
          <boxGeometry args={[0.22, 0.72, 0.45]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
        <mesh position={[-0.15, 0.4, 0]}>
          <boxGeometry args={[0.2, 0.68, 0.45]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>
        <mesh position={[0.12, 0.44, 0]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.2, 0.74, 0.45]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
      </group>

      {/* Tanaman Hias Pot (Kiri Bawah) */}
      <group position={[-2.3, 0, -1.2]}>
        {/* Pot Putih */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.85, 0.9, 0.85]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        {/* Rimbun Daun Voxel */}
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[1.25, 0.95, 1.25]} />
          <meshStandardMaterial color="#16a34a" roughness={0.8} />
        </mesh>
        <mesh position={[0.2, 1.85, 0.1]} castShadow>
          <boxGeometry args={[0.85, 0.75, 0.85]} />
          <meshStandardMaterial color="#22c55e" roughness={0.8} />
        </mesh>
      </group>

      {/* Tanaman Hias Pot (Kanan Bawah) */}
      <group position={[2.35, 0, -1.0]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.75, 0.8, 0.75]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[1.05, 0.85, 1.05]} />
          <meshStandardMaterial color="#15803d" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

const CharacterModel: React.FC<{ mouthOpen: number; pose: string }> = ({
  mouthOpen,
  pose,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gerakan memantul lembut (chibi bounce)
  const bodyY = Math.abs(Math.sin(t * 3.2)) * 0.06;
  const headRotY = Math.sin(t * 1.5) * 0.14;
  const headRotX = Math.cos(t * 2.4) * 0.05 + (mouthOpen > 0.2 ? -0.05 : 0);

  // Kedipan mata otomatis setiap ~3 detik
  const blinkCycle = frame % 90;
  const isBlinking = blinkCycle >= 84 && blinkCycle <= 88;
  const isHappyEyes = pose === 'excited' && mouthOpen > 0.15;

  // Gestur tangan kanan
  const rightArmRotZ =
    pose === 'explaining'
      ? -0.65 + Math.sin(t * 5) * 0.35
      : pose === 'excited'
      ? -1.25 + Math.sin(t * 6) * 0.25
      : -0.25 + Math.sin(t * 2) * 0.08;
  const rightArmRotX = pose === 'explaining' || pose === 'excited' ? -0.45 : 0;

  return (
    <group position={[0, -0.85 + bodyY, 0]}>
      {/* ======================================================== */}
      {/* KAKI & SEPATU/SANDAL (Proporsi Chibi Full-Body)          */}
      {/* ======================================================== */}
      <group position={[0, -1.05, 0]}>
        {/* Celana Kiri & Kanan */}
        <mesh position={[-0.28, 0.15, 0]} castShadow>
          <boxGeometry args={[0.38, 0.45, 0.42]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[0.28, 0.15, 0]} castShadow>
          <boxGeometry args={[0.38, 0.45, 0.42]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        {/* Alas Kaki Kiri & Kanan */}
        <mesh position={[-0.28, -0.1, 0.06]} castShadow>
          <boxGeometry args={[0.4, 0.16, 0.54]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        <mesh position={[0.28, -0.1, 0.06]} castShadow>
          <boxGeometry args={[0.4, 0.16, 0.54]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      </group>

      {/* ======================================================== */}
      {/* BADAN BAJU KOKO (Proporsi Chibi Kompak)                  */}
      {/* ======================================================== */}
      <mesh position={[0, -0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 1.05, 0.78]} />
        <meshStandardMaterial color="#ffffff" roughness={0.55} />
      </mesh>
      {/* Kerah & Plaket Kancing */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.64, 0.12, 0.64]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0, -0.12, 0.4]}>
        <boxGeometry args={[0.12, 0.52, 0.03]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      {/* Bordir Emas Dada */}
      <mesh position={[-0.3, -0.05, 0.4]}>
        <boxGeometry args={[0.22, 0.34, 0.03]} />
        <meshStandardMaterial color="#d97706" roughness={0.35} />
      </mesh>

      {/* ======================================================== */}
      {/* TANGAN KIRI + MUSHAF AL-QUR'AN TERBUKA                   */}
      {/* ======================================================== */}
      <group position={[-0.76, 0.04, 0]} rotation={[-0.75, 0.18, 0.25]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.32, 0.72, 0.32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.76, 0]}>
          <boxGeometry args={[0.28, 0.24, 0.28]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.45} />
        </mesh>

        {/* MUSHAF AL-QUR'AN */}
        <group position={[0.16, -0.8, 0.24]} rotation={[0.55, -0.2, -0.15]}>
          <mesh position={[-0.34, 0, 0]} rotation={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.68, 0.05, 0.88]} />
            <meshStandardMaterial color="#047857" roughness={0.4} />
          </mesh>
          <mesh position={[0.34, 0, 0]} rotation={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.68, 0.05, 0.88]} />
            <meshStandardMaterial color="#047857" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.015, 0]}>
            <boxGeometry args={[0.12, 0.06, 0.88]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.3} />
          </mesh>
          <mesh position={[-0.31, 0.05, 0]} rotation={[0, 0.22, 0]}>
            <boxGeometry args={[0.6, 0.06, 0.8]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.65} />
          </mesh>
          <mesh position={[0.31, 0.05, 0]} rotation={[0, -0.22, 0]}>
            <boxGeometry args={[0.6, 0.06, 0.8]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.65} />
          </mesh>
          <mesh position={[-0.31, 0.085, 0]} rotation={[0, 0.22, 0]}>
            <boxGeometry args={[0.42, 0.01, 0.58]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
          <mesh position={[0.31, 0.085, 0]} rotation={[0, -0.22, 0]}>
            <boxGeometry args={[0.42, 0.01, 0.58]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        </group>
      </group>

      {/* ======================================================== */}
      {/* TANGAN KANAN (Gestur Menjelaskan)                        */}
      {/* ======================================================== */}
      <group position={[0.76, 0.04, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
        <mesh position={[0, -0.34, 0]} castShadow>
          <boxGeometry args={[0.32, 0.72, 0.32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.76, 0]}>
          <boxGeometry args={[0.28, 0.24, 0.28]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.45} />
        </mesh>
      </group>

      {/* ======================================================== */}
      {/* GRUP KEPALA CHIBI BESAR + PECI HITAM                     */}
      {/* ======================================================== */}
      <group position={[0, 0.92, 0]} rotation={[headRotX, headRotY, 0]}>
        {/* Kepala Utama */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.48, 1.38, 1.42]} />
          <meshStandardMaterial color="#fed7aa" roughness={0.42} />
        </mesh>

        {/* Telinga Kiri & Kanan */}
        <mesh position={[-0.78, -0.05, 0]}>
          <boxGeometry args={[0.14, 0.34, 0.28]} />
          <meshStandardMaterial color="#fdba74" />
        </mesh>
        <mesh position={[0.78, -0.05, 0]}>
          <boxGeometry args={[0.14, 0.34, 0.28]} />
          <meshStandardMaterial color="#fdba74" />
        </mesh>

        {/* PECI HITAM BELUDRU */}
        <mesh position={[0, 0.88, 0]} castShadow>
          <boxGeometry args={[1.54, 0.56, 1.48]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        {/* List Emas Peci */}
        <mesh position={[0, 0.61, 0]}>
          <boxGeometry args={[1.55, 0.045, 1.49]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.35} />
        </mesh>

        {/* Alis Kiri & Kanan */}
        <mesh position={[-0.35, 0.26, 0.72]}>
          <boxGeometry args={[0.26, 0.06, 0.04]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.35, 0.26, 0.72]}>
          <boxGeometry args={[0.26, 0.06, 0.04]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* MATA (Bisa Berkedip & Tersenyum Melengkung ^ ^) */}
        {isHappyEyes ? (
          <>
            {/* Mata Kiri Tersenyum ^ */}
            <mesh position={[-0.41, 0.06, 0.72]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[-0.29, 0.06, 0.72]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {/* Mata Kanan Tersenyum ^ */}
            <mesh position={[0.29, 0.06, 0.72]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.41, 0.06, 0.72]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.16, 0.05, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          </>
        ) : (
          <>
            {/* Mata Normal + Kedip */}
            <mesh position={[-0.35, 0.06, 0.72]} scale={[1, isBlinking ? 0.12 : 1, 1]}>
              <boxGeometry args={[0.18, 0.24, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.35, 0.06, 0.72]} scale={[1, isBlinking ? 0.12 : 1, 1]}>
              <boxGeometry args={[0.18, 0.24, 0.04]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {!isBlinking && (
              <>
                <mesh position={[-0.31, 0.12, 0.745]}>
                  <boxGeometry args={[0.06, 0.06, 0.02]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0.39, 0.12, 0.745]}>
                  <boxGeometry args={[0.06, 0.06, 0.02]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
              </>
            )}
          </>
        )}

        {/* Rona Pipi Hangat */}
        <mesh position={[-0.48, -0.14, 0.715]}>
          <boxGeometry args={[0.18, 0.09, 0.02]} />
          <meshStandardMaterial color="#fca5a5" />
        </mesh>
        <mesh position={[0.48, -0.14, 0.715]}>
          <boxGeometry args={[0.18, 0.09, 0.02]} />
          <meshStandardMaterial color="#fca5a5" />
        </mesh>

        {/* Mulut Lip-Sync (Buka-Tutup + Gigi Putih) */}
        <group position={[0, -0.34, 0.72]}>
          <mesh scale={[1, 0.28 + mouthOpen * 1.65, 1]}>
            <boxGeometry args={[0.36, 0.22, 0.04]} />
            <meshStandardMaterial color="#7f1d1d" />
          </mesh>
          {mouthOpen > 0.25 && (
            <mesh position={[0, 0.08, 0.01]}>
              <boxGeometry args={[0.28, 0.05, 0.03]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

export const VoxelPresenter: React.FC<VoxelPresenterProps> = ({
  audioSrc,
  pose = 'explaining',
  sceneTheme = 'warm-room',
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const audioData = useAudioData(audioSrc);

  let mouthOpen = 0;
  if (audioData) {
    const visualization = visualizeAudio({
      fps,
      frame,
      audioData,
      numberOfSamples: 16,
    });
    const vocalEnergy = (visualization[2] + visualization[3] + visualization[4]) / 3;
    mouthOpen = interpolate(vocalEnergy, [0.02, 0.24], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0.15, 7.6], fov: 40 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      {/* Pencahayaan Studio Terang & Hangat seperti Video Referensi */}
      <ambientLight intensity={1.35} />
      <directionalLight position={[4, 7, 6]} intensity={1.45} castShadow />
      <directionalLight position={[-4, 3, 4]} intensity={0.55} color="#fef3c7" />

      {/* Latar Ruangan 3D */}
      <StudioEnvironment sceneTheme={sceneTheme} />

      {/* Karakter Chibi Full-Body */}
      <CharacterModel mouthOpen={mouthOpen} pose={pose} />
    </ThreeCanvas>
  );
};
                              
