import { useGreenhouse } from '../../context/useGreenhouse';
import { GreenhouseModel } from './GreenhouseModel';

/**
 * Shared 3D scene contents used by both the primary interactive viewport
 * and the secondary virtual camera viewport so visual state stays identical.
 */
export function GreenhouseSceneContent({
  showLabels = true,
  allowInteraction = true,
}: {
  showLabels?: boolean;
  allowInteraction?: boolean;
}) {
  const {
    currentReading,
    selectedComponentId,
    setSelectedComponentId,
    toggleFan,
  } = useGreenhouse();

  const handleSelect = allowInteraction
    ? setSelectedComponentId
    : () => undefined;
  const handleToggleFan = allowInteraction ? toggleFan : () => undefined;

  return (
    <>
      <color attach="background" args={['#0d1612']} />
      <fog attach="fog" args={['#0d1612', 16, 30]} />

      <ambientLight intensity={0.75} color="#e8f5ee" />
      <hemisphereLight args={['#d1fae5', '#1e2923', 0.65]} />
      <directionalLight
        position={[6, 10, 7]}
        intensity={1.5}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <pointLight position={[-4, 4, -3]} intensity={0.45} color="#a7f3d0" />

      <GreenhouseModel
        selectedComponentId={selectedComponentId}
        showLabels={showLabels}
        fanStatus={currentReading.fanStatus}
        cameraStatus={currentReading.cameraStatus}
        onSelect={handleSelect}
        onToggleFan={handleToggleFan}
      />
    </>
  );
}
