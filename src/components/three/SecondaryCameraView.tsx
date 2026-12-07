import { useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { CameraOff, RefreshCw } from 'lucide-react';
import { useGreenhouse } from '../../context/useGreenhouse';
import { GreenhouseSceneContent } from './GreenhouseSceneContent';

export type VirtualCameraAngle = 'interior-cam' | 'canopy-top';

const CAMERA_PRESETS: Record<
  VirtualCameraAngle,
  { label: string; position: [number, number, number]; target: [number, number, number] }
> = {
  'interior-cam': {
    label: 'CAM-01 • Interior Corner',
    position: [-2.25, 2.95, 1.35],
    target: [0.35, 0.95, -0.05],
  },
  'canopy-top': {
    label: 'CAM-02 • Overhead Canopy',
    position: [0.05, 4.45, 0.25],
    target: [0, 0.65, 0],
  },
};

function FixedCameraRig({
  preset,
}: {
  preset: VirtualCameraAngle;
}) {
  const { camera } = useThree();

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    camera.position.set(...cfg.position);
    camera.lookAt(...cfg.target);
    camera.updateProjectionMatrix();
  }, [camera, preset]);

  return null;
}

export function SecondaryCameraView() {
  const { currentReading, toggleCamera } = useGreenhouse();
  const [angle, setAngle] = useState<VirtualCameraAngle>('interior-cam');

  const isOnline = currentReading.cameraStatus === 'ONLINE';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.65rem',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        padding: '0.9rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: '0.86rem', fontWeight: 600 }}>
            Virtual Camera Feed
          </p>
          <p
            style={{
              margin: '0.1rem 0 0',
              fontSize: '0.74rem',
              color: 'var(--text-muted)',
            }}
          >
            {CAMERA_PRESETS[angle].label} (SIMULATED)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            onClick={() =>
              setAngle((prev) =>
                prev === 'interior-cam' ? 'canopy-top' : 'interior-cam',
              )
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.32rem 0.55rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              fontSize: '0.73rem',
            }}
            title="Switch virtual camera angle"
          >
            <RefreshCw size={12} />
            Angle
          </button>

          <button
            type="button"
            onClick={toggleCamera}
            style={{
              padding: '0.32rem 0.6rem',
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${isOnline ? 'rgba(74, 222, 128, 0.45)' : 'var(--border-strong)'}`,
              background: isOnline ? 'var(--accent-green-dim)' : 'var(--bg-elevated)',
              color: isOnline ? 'var(--accent-leaf)' : 'var(--text-secondary)',
              fontSize: '0.73rem',
              fontWeight: 600,
            }}
          >
            {currentReading.cameraStatus}
          </button>
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          height: '210px',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          border: '1px solid var(--border-subtle)',
          background: '#09100c',
        }}
      >
        {isOnline ? (
          <>
            <Canvas
              dpr={[1, 1.4]}
              camera={{
                position: CAMERA_PRESETS[angle].position,
                fov: 54,
                near: 0.1,
                far: 40,
              }}
            >
              <FixedCameraRig preset={angle} />
              <GreenhouseSceneContent showLabels={false} allowInteraction={false} />
            </Canvas>

            {/* Camera HUD overlay */}
            <div
              style={{
                position: 'absolute',
                top: 8,
                left: 8,
                right: 8,
                display: 'flex',
                justifyContent: 'space-between',
                pointerEvents: 'none',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: '#d1fae5',
              }}
            >
              <span
                style={{
                  background: 'rgba(10, 18, 14, 0.72)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  border: '1px solid rgba(74, 222, 128, 0.35)',
                }}
              >
                ● SIMULATED CAM
              </span>
              <span
                style={{
                  background: 'rgba(10, 18, 14, 0.72)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                }}
              >
                {currentReading.indoorTemperatureC}°C | {currentReading.indoorHumidityPercent}%
              </span>
            </div>
          </>
        ) : (
          <div
            style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
            }}
          >
            <CameraOff size={22} />
            <span>Virtual camera is in STANDBY mode</span>
          </div>
        )}
      </div>
    </div>
  );
}
