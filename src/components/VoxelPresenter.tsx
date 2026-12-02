import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';

interface VoxelPresenterProps {
  audioSrc: string;
  pose?: 'idle' | 'explaining' | 'excited';
}

const CharacterModel: React.FC<{ mouthOpen: number; pose: string }> = ({
  mouthOpen,
  pose,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const bodyY = Math.sin(t * 3) * 0.05;
  const headRotY = Math.sin(t * 1.4) * 0.12;
  const headRotX = Math.cos(t * 2.2) * 0.05 + (mouthOpen > 0.2 ? -0.04 : 0);

  const rightArmRotZ =
    pose === 'explaining'
      ? -0.55 + Math.sin(t * 4.5) * 0.3
      : pose === 'excited'
      ? -1.1 + Math.sin(t * 5.5) * 0.25
      : -0.25 + Math.sin(t * 2) * 0.08;

  const rightArmRotX = pose === 'explaining' || pose === 'excited' ? -0.45 : 0;

  return (
    <group position={[0, -0.75 + bodyY, 0]}>
      {/* BADAN (Baju Koko Putih Gading) */}
      <mesh position={[0, -0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.38, 1.55, 0.88]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.65} />
      </mesh>

      {/* KERAH KOKO & GARIS KANCING TENGAH */}
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[0.72, 0.14, 0.72]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.15, 0.45]}>
        <boxGeometry args={[0.14, 0.75, 0.04]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
      </mesh>
      {/* Aksen Bordir Emas Halus di Dada */}
      <mesh position={[-0.36, -0.05, 0.45]}>
        <boxGeometry args={[0.28, 0.45, 0.03]} />
        <meshStandardMaterial color="#d97706" roughness={0.4} />
      </mesh>

      {/* TANGAN KIRI + MUSHAF AL-QUR'AN TERBUKA */}
      <group
        position={[-0.92, 0.05, 0]}
        rotation={[-0.65, 0.15, 0.28]}
      >
        <mesh position={[0, -0.48, 0]} castShadow>
          <boxGeometry args={[0.38, 1.1, 0.38]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.65} />
        </mesh>
        <mesh position={[0, -1.1, 0]}>
          <boxGeometry args={[0.34, 0.28, 0.34]} />
          <meshStandardMaterial color="#fcd34d" roughness={0.5} />
        </mesh>

        {/* MUSHAF AL-QUR'AN */}
        <group
          position={[0.18, -1.12, 0.28]}
          rotation={[0.45, -0.22, -0.15]}
        >
          <mesh position={[-0.38, 0, 0]} rotation={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.76, 0.06, 0.98]} />
            <meshStandardMaterial color="#065f46" roughness={0.45} />
          </mesh>
          <mesh position={[0.38, 0, 0]} rotation={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.76, 0.06, 0.98]} />
            <meshStandardMaterial color="#065f46" roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <boxGeometry args={[0.14, 0.07, 0.98]} />
            <meshStandardMaterial color="#d97706" roughness={0.35} />
          </mesh>
          <mesh position={[-0.35, 0.055, 0]} rotation={[0, 0.22, 0]}>
            <boxGeometry args={[0.68, 0.07, 0.9]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.7} />
          </mesh>
          <mesh position={[0.35, 0.055, 0]} rotation={[0, -0.22, 0]}>
            <boxGeometry args={[0.68, 0.07, 0.9]} />
            <meshStandardMaterial color="#fef3c7" roughness={0.7} />
          </mesh>
          <mesh position={[-0.35, 0.095, 0]} rotation={[0, 0.22, 0]}>
            <boxGeometry args={[0.48, 0.01, 0.68]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.4} />
          </mesh>
          <mesh position={[0.35, 0.095, 0]} rotation={[0, -0.22, 0]}>
            <boxGeometry args={[0.48, 0.01, 0.68]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.4} />
          </mesh>
        </group>
      </group>

      {/* TANGAN KANAN */}
      <group
        position={[0.92, 0.05, 0]}
        rotation={[rightArmRotX, 0, rightArmRotZ]}
      >
        <mesh position={[0, -0.5, 0]} castShadow>
          <boxGeometry args={[0.38, 1.15, 0.38]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.65} />
        </mesh>
        <mesh position={[0, -1.15, 0]}>
          <boxGeometry args={[0.34, 0.3, 0.34]} />
          <meshStandardMaterial color="#fcd34d" roughness={0.5} />
        </mesh>
      </group>

      {/* GRUP KEPALA + PECI HITAM */}
      <group position={[0, 0.95, 0]} rotation={[headRotX, headRotY, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.35, 1.32, 1.35]} />
          <meshStandardMaterial color="#fde68a" roughness={0.45} />
        </mesh>

        {/* PECI HITAM */}
        <mesh position={[0, 0.84, 0]} castShadow>
          <boxGeometry args={[1.42, 0.56, 1.44]} />
          <meshStandardMaterial color="#0f172a" roughness={0.9} />
        </mesh>
        {/* List Emas Peci */}
        <mesh position={[0, 0.58, 0]}>
          <boxGeometry args={[1.43, 0.05, 1.45]} />
          <meshStandardMaterial color="#d97706" roughness={0.4} />
        </mesh>

        {/* Alis */}
        <mesh position={[-0.32, 0.28, 0.69]}>
          <boxGeometry args={[0.24, 0.06, 0.05]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.32, 0.28, 0.69]}>
          <boxGeometry args={[0.24, 0.06, 0.05]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>

        {/* Mata */}
        <mesh position={[-0.32, 0.1, 0.69]}>
          <boxGeometry args={[0.16, 0.22, 0.06]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.32, 0.1, 0.69]}>
          <boxGeometry args={[0.16, 0.22, 0.06]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>

        {/* Kilau Mata */}
        <mesh position={[-0.29, 0.15, 0.725]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.35, 0.15, 0.725]}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>

        {/* Mulut Lip-Sync */}
        <mesh
          position={[0, -0.32, 0.69]}
          scale={[1, 0.25 + mouthOpen * 1.8, 1]}
        >
          <boxGeometry args={[0.38, 0.2, 0.06]} />
          <meshStandardMaterial color="#991b1b" />
        </mesh>
      </group>
    </group>
  );
};

export const VoxelPresenter: React.FC<VoxelPresenterProps> = ({
  audioSrc,
  pose = 'explaining',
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
    mouthOpen = interpolate(vocalEnergy, [0.02, 0.25], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0.45, 5.6], fov: 42 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.65} color="#34d399" />

      <CharacterModel mouthOpen={mouthOpen} pose={pose} />

      <mesh position={[0, -2.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#022c22" roughness={0.85} />
      </mesh>
    </ThreeCanvas>
  );
};
