import { useState } from 'react';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type { GreenhouseComponentId } from '../../types/greenhouse';

interface PakcoyPlantProps {
  id: GreenhouseComponentId;
  label: string;
  position: [number, number, number];
  scale?: number;
  rotationY?: number;
  isSelected: boolean;
  showLabels: boolean;
  onSelect: (id: GreenhouseComponentId) => void;
}

const OUTER_LEAF_ANGLES = [0, 1.05, 2.1, 3.14, 4.19, 5.24];
const INNER_LEAF_ANGLES = [0.52, 1.78, 3.04, 4.3, 5.56];

export function PakcoyPlant({
  id,
  label,
  position,
  scale = 1,
  rotationY = 0,
  isSelected,
  showLabels,
  onSelect,
}: PakcoyPlantProps) {
  const [hovered, setHovered] = useState(false);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const emissiveColor = isSelected
    ? '#22c55e'
    : hovered
      ? '#166534'
      : '#000000';
  const emissiveIntensity = isSelected ? 0.35 : hovered ? 0.2 : 0;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={scale}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* Selection halo ring at pot base */}
      {(isSelected || hovered) && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.66, 28]} />
          <meshBasicMaterial
            color={isSelected ? '#4ade80' : '#86efac'}
            transparent
            opacity={isSelected ? 0.9 : 0.5}
          />
        </mesh>
      )}

      {/* Terracotta / matte ceramic pot */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.44, 0.84, 20]} />
        <meshStandardMaterial
          color="#8f4e35"
          roughness={0.78}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity * 0.4}
        />
      </mesh>

      {/* Pot top rim */}
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.64, 0.61, 0.1, 20]} />
        <meshStandardMaterial color="#9c583d" roughness={0.75} />
      </mesh>

      {/* Soil / organic growing media */}
      <mesh position={[0, 0.79, 0]} receiveShadow>
        <cylinderGeometry args={[0.56, 0.54, 0.12, 18]} />
        <meshStandardMaterial color="#38281e" roughness={0.95} />
      </mesh>

      {/* Pakcoy rosette */}
      <group position={[0, 0.85, 0]}>
        {/* Outer mature leaves */}
        {OUTER_LEAF_ANGLES.map((angle, idx) => (
          <group key={`outer-${idx}`} rotation={[0, angle, 0]}>
            {/* Pale green petiole stem */}
            <mesh
              position={[0.16, 0.22, 0]}
              rotation={[0, 0, -0.58]}
              castShadow
            >
              <cylinderGeometry args={[0.045, 0.065, 0.44, 8]} />
              <meshStandardMaterial
                color="#cce8b5"
                roughness={0.55}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity * 0.5}
              />
            </mesh>
            {/* Broad spoon-shaped pakcoy leaf blade */}
            <mesh
              position={[0.36, 0.42, 0]}
              rotation={[0, 0, -0.82]}
              scale={[0.24, 0.045, 0.19]}
              castShadow
            >
              <sphereGeometry args={[1, 12, 10]} />
              <meshStandardMaterial
                color="#2e7d32"
                roughness={0.48}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
          </group>
        ))}

        {/* Inner upright young leaves */}
        {INNER_LEAF_ANGLES.map((angle, idx) => (
          <group key={`inner-${idx}`} rotation={[0, angle, 0]}>
            <mesh
              position={[0.09, 0.24, 0]}
              rotation={[0, 0, -0.3]}
              castShadow
            >
              <cylinderGeometry args={[0.032, 0.048, 0.36, 8]} />
              <meshStandardMaterial color="#dcf2c9" roughness={0.5} />
            </mesh>
            <mesh
              position={[0.19, 0.44, 0]}
              rotation={[0, 0, -0.42]}
              scale={[0.16, 0.038, 0.14]}
              castShadow
            >
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial
                color="#43a047"
                roughness={0.45}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity}
              />
            </mesh>
          </group>
        ))}

        {/* Central heart bud */}
        <mesh position={[0, 0.24, 0]} scale={[0.1, 0.16, 0.1]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#a3e635" roughness={0.45} />
        </mesh>
      </group>

      {showLabels && (
        <Html position={[0, 1.62, 0]} center distanceFactor={10}>
          <button
            type="button"
            onClick={() => onSelect(id)}
            style={{
              background: isSelected
                ? 'rgba(22, 101, 52, 0.92)'
                : 'rgba(13, 23, 18, 0.85)',
              color: isSelected ? '#dcfce7' : '#d1fae5',
              border: `1px solid ${isSelected ? '#4ade80' : 'rgba(134, 239, 172, 0.35)'}`,
              borderRadius: '999px',
              padding: '2px 8px',
              fontSize: '11px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        </Html>
      )}
    </group>
  );
}
