import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import * as THREE from 'three';

interface VoxelPresenterProps {
  audioSrc: string;
  pose?: 'idle' | 'explaining' | 'excited';
  sceneTheme?: 'studio' | 'warm-room' | 'night-mosque';
}

// Helper membuat balok bersudut membulat (bevel halus seperti di video referensi)
const createRoundedBox = (w: number, h: number, d: number, r = 0.08) => {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -hh - r);
  shape.lineTo(hw, -hh - r);
  shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  shape.lineTo(hw + r, hh);
  shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  shape.lineTo(-hw, hh + r);
  shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  shape.lineTo(-hw - r, -hh);
  shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - r * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
  });
  geo.center();
  return geo;
};

const RoundedBlock: React.FC<{
  args: [number, number, number];
  radius?: number;
  color: string;
  roughness?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
  args,
  radius = 0.07,
  color,
  roughness = 0.72,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  castShadow = true,
  receiveShadow = true,
}) => {
  const geometry = useMemo(
    () => createRoundedBox(args[0], args[1], args[2], radius),
    [args[0], args[1], args[2], radius]
  );

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <meshStandardMaterial color={color} roughness={roughness} metalness={0.02} />
    </mesh>
  );
};

const StudioEnvironment: React.FC<{ sceneTheme: string }> = ({ sceneTheme }) => {
  const isNight = sceneTheme === 'night-mosque';
  const wallColor = isNight ? '#1e293b' : sceneTheme === 'warm-room' ? '#efe9df' : '#e8eef5';
  const floorColor = isNight ? '#273449' : '#dfd3c3';
  const woodColor = isNight ? '#3b4a63' : '#cbb89d';

  return (
    <group position={[0, -2.15, -2.8]}>
      {/* Lantai Pastel Lembut */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 18]} />
        <meshStandardMaterial color={floorColor} roughness={0.85} />
      </mesh>

      {/* Dinding Latar */}
      <mesh position={[0, 5, -3]} receiveShadow>
        <planeGeometry args={[24, 15]} />
        <meshStandardMaterial color={wallColor} roughness={0.95} />
      </mesh>

      {/* Kisi-kisi Kayu Pastel Halus */}
      {[-3.8, -3.2, -2.6, -2.0].map((xPos, i) => (
        <RoundedBlock
          key={i}
          args={[0.16, 8, 0.1]}
          radius={0.03}
          color={woodColor}
          roughness={0.85}
          position={[xPos, 4, -2.85]}
        />
      ))}

      {/* Rak Dinding Minimalis Kanan */}
      <group position={[2.8, 1.8, -2.2]}>
        <RoundedBlock args={[1.6, 0.1, 0.5]} radius={0.03} color={woodColor} position={[0, 0, 0]} />
        <RoundedBlock args={[1.6, 0.1, 0.5]} radius={0.03} color={woodColor} position={[0, 1.0, 0]} />
        <RoundedBlock args={[0.18, 0.62, 0.38]} radius={0.03} color="#6ee7b7" position={[-0.4, 0.36, 0]} />
        <RoundedBlock args={[0.18, 0.58, 0.38]} radius={0.03} color="#fcd34d" position={[-0.18, 0.34, 0]} />
        <RoundedBlock args={[0.18, 0.64, 0.38]} radius={0.03} color="#93c5fd" position={[0.06, 0.37, 0]} rotation={[0, 0, -0.08]} />
      </group>

      {/* Tanaman Pot Minimalis Kiri (Ukuran Proporsional) */}
      <group position={[-2.7, 0, -1.6]}>
        <RoundedBlock args={[0.7, 0.72, 0.7]} radius={0.08} color="#f8fafc" position={[0, 0.36, 0]} />
        <RoundedBlock args={[0.98, 0.78, 0.98]} radius={0.14} color="#68a678" position={[0, 1.02, 0]} />
        <RoundedBlock args={[0.68, 0.62, 0.68]} radius={0.12} color="#82bc91" position={[0.16, 1.52, 0.08]} />
      </group>

      {/* Tanaman Pot Minimalis Kanan */}
      <group position={[2.75, 0, -1.4]}>
        <RoundedBlock args={[0.62, 0.64, 0.62]} radius={0.08} color="#f8fafc" position={[0, 0.32, 0]} />
        <RoundedBlock args={[0.86, 0.7, 0.86]} radius={0.14} color="#5b966a" position={[0, 0.9, 0]} />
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

  // Gerakan bernapas lembut (sinusoidal halus, tidak loncat-loncat)
  const bodyY = Math.sin(t * 2.6) * 0.035;
  const headRotY = Math.sin(t * 1.2) * 0.1;
  const headRotX = Math.cos(t * 1.8) * 0.04 + (mouthOpen > 0.2 ? -0.04 : 0);

  // Kedipan mata natural
  const blinkCycle = frame % 95;
  const isBlinking = blinkCycle >= 89 && blinkCycle <= 93;
  const isHappyEyes = pose === 'excited' && mouthOpen > 0.18;

  const rightArmRotZ =
    pose === 'explaining'
      ? -0.55 + Math.sin(t * 3.8) * 0.24
      : pose === 'excited'
      ? -1.05 + Math.sin(t * 4.5) * 0.2
      : -0.22 + Math.sin(t * 1.8) * 0.06;
  const rightArmRotX = pose === 'explaining' || pose === 'excited' ? -0.38 : 0;

  // Warna palet lembut (Matte Pastel)
  const skinColor = '#f7d3ba';
  const earColor = '#eec1a3';
  const kokoColor = '#f7f5f0';
  const pantsColor = '#526071';
  const peciColor = '#1e242b';
  const goldAccent = '#d4a359';

  return (
    // Skala keseluruhan diperkecil (0.78) & diturunkan agar proporsional di layar
    <group position={[0, -0.78 + bodyY, 0]} scale={[0.78, 0.78, 0.78]}>
      {/* KAKI & ALAS KAKI */}
      <group position={[0, -1.02, 0]}>
        <RoundedBlock args={[0.34, 0.42, 0.36]} radius={0.07} color={pantsColor} position={[-0.25, 0.14, 0]} />
        <RoundedBlock args={[0.34, 0.42, 0.36]} radius={0.07} color={pantsColor} position={[0.25, 0.14, 0]} />
        <RoundedBlock args={[0.36, 0.15, 0.48]} radius={0.05} color="#272e38" position={[-0.25, -0.1, 0.05]} />
        <RoundedBlock args={[0.36, 0.15, 0.48]} radius={0.05} color="#272e38" position={[0.25, -0.1, 0.05]} />
      </group>

      {/* BADAN BAJU KOKO */}
      <RoundedBlock args={[1.1, 0.98, 0.72]} radius={0.14} color={kokoColor} position={[0, -0.34, 0]} />
      {/* Kerah & Plaket */}
      <RoundedBlock args={[0.58, 0.1, 0.58]} radius={0.04} color="#e5e0d8" position={[0, 0.18, 0]} />
      <RoundedBlock args={[0.1, 0.48, 0.03]} radius={0.01} color="#dcd6cc" position={[0, -0.1, 0.36]} />
      {/* Bordir Emas Lembut */}
      <RoundedBlock args={[0.18, 0.3, 0.03]} radius={0.01} color={goldAccent} position={[-0.27, -0.04, 0.36]} />

      {/* TANGAN KIRI + MUSHAF AL-QUR'AN RAMPING */}
      <group position={[-0.7, 0.02, 0]} rotation={[-0.72, 0.18, 0.24]}>
        <RoundedBlock args={[0.28, 0.66, 0.28]} radius={0.08} color={kokoColor} position={[0, -0.32, 0]} />
        <RoundedBlock args={[0.24, 0.22, 0.24]} radius={0.07} color={skinColor} position={[0, -0.7, 0]} />

        {/* MUSHAF AL-QUR'AN */}
        <group position={[0.15, -0.74, 0.22]} rotation={[0.52, -0.2, -0.14]}>
          <RoundedBlock args={[0.58, 0.045, 0.76]} radius={0.015} color="#2d6a4f" position={[-0.29, 0, 0]} rotation={[0, 0.22, 0]} />
          <RoundedBlock args={[0.58, 0.045, 0.76]} radius={0.015} color="#2d6a4f" position={[0.29, 0, 0]} rotation={[0, -0.22, 0]} />
          <RoundedBlock args={[0.1, 0.05, 0.76]} radius={0.015} color={goldAccent} position={[0, -0.01, 0]} />
          <RoundedBlock args={[0.52, 0.05, 0.68]} radius={0.015} color="#faf6eb" position={[-0.26, 0.04, 0]} rotation={[0, 0.22, 0]} />
          <RoundedBlock args={[0.52, 0.05, 0.68]} radius={0.015} color="#faf6eb" position={[0.26, 0.04, 0]} rotation={[0, -0.22, 0]} />
          <mesh position={[-0.26, 0.07, 0]} rotation={[0, 0.22, 0]}>
            <boxGeometry args={[0.36, 0.008, 0.5]} />
            <meshStandardMaterial color={goldAccent} />
          </mesh>
          <mesh position={[0.26, 0.07, 0]} rotation={[0, -0.22, 0]}>
            <boxGeometry args={[0.36, 0.008, 0.5]} />
            <meshStandardMaterial color={goldAccent} />
          </mesh>
        </group>
      </group>

      {/* TANGAN KANAN */}
      <group position={[0.7, 0.02, 0]} rotation={[rightArmRotX, 0, rightArmRotZ]}>
        <RoundedBlock args={[0.28, 0.66, 0.28]} radius={0.08} color={kokoColor} position={[0, -0.32, 0]} />
        <RoundedBlock args={[0.24, 0.22, 0.24]} radius={0.07} color={skinColor} position={[0, -0.7, 0]} />
      </group>

      {/* KEPALA CHIBI MEMBULAT + PECI HITAM */}
      <group position={[0, 0.88, 0]} rotation={[headRotX, headRotY, 0]}>
        <RoundedBlock args={[1.38, 1.3, 1.32]} radius={0.22} color={skinColor} position={[0, 0, 0]} />

        {/* Telinga */}
        <RoundedBlock args={[0.14, 0.3, 0.24]} radius={0.05} color={earColor} position={[-0.72, -0.05, 0]} />
        <RoundedBlock args={[0.14, 0.3, 0.24]} radius={0.05} color={earColor} position={[0.72, -0.05, 0]} />

        {/* Aksen Rambut Samping di Bawah Peci */}
        <RoundedBlock args={[0.1, 0.24, 0.45]} radius={0.03} color="#2c333d" position={[-0.67, 0.34, 0.15]} />
        <RoundedBlock args={[0.1, 0.24, 0.45]} radius={0.03} color="#2c333d" position={[0.67, 0.34, 0.15]} />

        {/* PECI HITAM BELUDRU MEMBULAT */}
        <RoundedBlock args={[1.42, 0.5, 1.36]} radius={0.14} color={peciColor} roughness={0.9} position={[0, 0.82, 0]} />
        {/* List Emas Tipis */}
        <RoundedBlock args={[1.43, 0.035, 1.37]} radius={0.015} color={goldAccent} position={[0, 0.58, 0]} />

        {/* Alis */}
        <RoundedBlock args={[0.22, 0.045, 0.03]} radius={0.015} color="#374151" position={[-0.32, 0.24, 0.66]} />
        <RoundedBlock args={[0.22, 0.045, 0.03]} radius={0.015} color="#374151" position={[0.32, 0.24, 0.66]} />

        {/* MATA */}
        {isHappyEyes ? (
          <>
            <mesh position={[-0.37, 0.06, 0.67]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.14, 0.04, 0.03]} />
              <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[-0.27, 0.06, 0.67]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.14, 0.04, 0.03]} />
              <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[0.27, 0.06, 0.67]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.14, 0.04, 0.03]} />
              <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[0.37, 0.06, 0.67]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.14, 0.04, 0.03]} />
              <meshStandardMaterial color="#1f2937" />
            </mesh>
          </>
        ) : (
          <>
            <RoundedBlock
              args={[0.15, 0.21, 0.04]}
              radius={0.04}
              color="#1f2937"
              position={[-0.32, 0.06, 0.66]}
              scale={[1, isBlinking ? 0.14 : 1, 1]}
            />
            <RoundedBlock
              args={[0.15, 0.21, 0.04]}
              radius={0.04}
              color="#1f2937"
              position={[0.32, 0.06, 0.66]}
              scale={[1, isBlinking ? 0.14 : 1, 1]}
            />
            {!isBlinking && (
              <>
                <mesh position={[-0.29, 0.11, 0.685]}>
                  <boxGeometry args={[0.045, 0.045, 0.02]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0.35, 0.11, 0.685]}>
                  <boxGeometry args={[0.045, 0.045, 0.02]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
              </>
            )}
          </>
        )}

        {/* Rona Pipi Lembut */}
        <RoundedBlock args={[0.16, 0.07, 0.02]} radius={0.03} color="#f5b0a8" position={[-0.45, -0.12, 0.66]} />
        <RoundedBlock args={[0.16, 0.07, 0.02]} radius={0.03} color="#f5b0a8" position={[0.45, -0.12, 0.66]} />

        {/* Mulut Lip-Sync */}
        <group position={[0, -0.3, 0.66]}>
          <RoundedBlock
            args={[0.3, 0.18, 0.04]}
            radius={0.05}
            color="#9e3b3b"
            scale={[1, 0.28 + mouthOpen * 1.5, 1]}
          />
          {mouthOpen > 0.28 && (
            <mesh position={[0, 0.06, 0.012]}>
              <boxGeometry args={[0.22, 0.04, 0.02]} />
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

  const fogColor =
    sceneTheme === 'night-mosque'
      ? '#1e293b'
      : sceneTheme === 'warm-room'
      ? '#efe9df'
      : '#e8eef5';

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0.15, 9.6], fov: 36 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      {/* Kabut lembut agar latar menyatu dan tidak mencolok */}
      <fog attach="fog" args={[fogColor, 9, 17]} />

      <ambientLight intensity={1.45} />
      <directionalLight position={[4, 8, 6]} intensity={1.15} castShadow />
      <directionalLight position={[-4, 3, 4]} intensity={0.45} color="#fff7ed" />

      <StudioEnvironment sceneTheme={sceneTheme} />
      <CharacterModel mouthOpen={mouthOpen} pose={pose} />
    </ThreeCanvas>
  );
};
            
