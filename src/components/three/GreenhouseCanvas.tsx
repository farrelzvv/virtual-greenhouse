import { Component, type ReactNode, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { GreenhouseSceneContent } from './GreenhouseSceneContent';

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  WebGLErrorBoundaryState
> {
  public state: WebGLErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            height: '100%',
            display: 'grid',
            placeItems: 'center',
            padding: '2rem',
            textAlign: 'center',
            color: '#a1b5a8',
          }}
        >
          <div>
            <p style={{ fontWeight: 600, color: '#edf3ef' }}>
              3D WebGL viewport unavailable in this browser session.
            </p>
            <p style={{ fontSize: '0.85rem' }}>
              Please enable hardware acceleration or use a WebGL2-capable browser.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface GreenhouseCanvasProps {
  showLabels: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

export function GreenhouseCanvas({
  showLabels,
  controlsRef,
}: GreenhouseCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <WebGLErrorBoundary>
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%', minHeight: '460px' }}
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [7.2, 5.1, 7.6], fov: 42, near: 0.1, far: 60 }}
        >
          <GreenhouseSceneContent showLabels={showLabels} allowInteraction />
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.07}
            minDistance={3.2}
            maxDistance={16}
            maxPolarAngle={Math.PI / 2 - 0.04}
            target={[0, 2.0, 0]}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
