import { Edges } from '@react-three/drei';
import { GREENHOUSE_DIMENSIONS_UNITS } from '../../data/greenhouseComponents';
import type {
  CameraStatus,
  FanStatus,
  GreenhouseComponentId,
} from '../../types/greenhouse';
import { PakcoyPlant } from './PakcoyPlant';
import { SensorModules } from './SensorModules';

interface GreenhouseModelProps {
  selectedComponentId: GreenhouseComponentId | null;
  showLabels: boolean;
  fanStatus: FanStatus;
  cameraStatus: CameraStatus;
  onSelect: (id: GreenhouseComponentId) => void;
  onToggleFan: () => void;
}

const WOOD_COLOR = '#9e754c';
const WOOD_DARK = '#7c5937';

export function GreenhouseModel({
  selectedComponentId,
  showLabels,
  fanStatus,
  cameraStatus,
  onSelect,
  onToggleFan,
}: GreenhouseModelProps) {
  const { lengthX, wallHeightY, ridgeHeightY, widthZ } =
    GREENHOUSE_DIMENSIONS_UNITS;

  const halfX = lengthX / 2; // 3.0 (30 cm)
  const halfZ = widthZ / 2; // 2.0 (20 cm)
  const roofRise = ridgeHeightY - wallHeightY; // 1.6 (16 cm)
  const roofSlopeLen = Math.hypot(halfZ, roofRise); // ~2.56
  const roofAngle = Math.atan2(roofRise, halfZ); // ~0.6747 rad
  const roofCenterY = (wallHeightY + ridgeHeightY) / 2; // 4.2

  const postPositions: [number, number][] = [
    [-halfX + 0.08, -halfZ + 0.08],
    [halfX - 0.08, -halfZ + 0.08],
    [-halfX + 0.08, halfZ - 0.08],
    [halfX - 0.08, halfZ - 0.08],
    [0, -halfZ + 0.08],
    [0, halfZ - 0.08],
  ];

  const gableEndsX = [-halfX + 0.08, 0, halfX - 0.08];

  return (
    <group>
      {/* Tabletop workbench surface */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[9.2, 0.12, 6.8]} />
        <meshStandardMaterial color="#18231d" roughness={0.9} />
      </mesh>

      {/* Wooden greenhouse base platform (60 x 40 cm) */}
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[lengthX, 0.14, widthZ]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.85} />
      </mesh>

      {/* Vertical wooden corner and mid posts */}
      {postPositions.map(([x, z], idx) => (
        <mesh
          key={`post-${idx}`}
          position={[x, wallHeightY / 2 + 0.07, z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.14, wallHeightY, 0.14]} />
          <meshStandardMaterial color={WOOD_COLOR} roughness={0.78} />
        </mesh>
      ))}

      {/* Top wall plates (longitudinal beams along X) */}
      {[-halfZ + 0.08, halfZ - 0.08].map((z, idx) => (
        <mesh
          key={`plate-x-${idx}`}
          position={[0, wallHeightY + 0.04, z]}
          castShadow
        >
          <boxGeometry args={[lengthX, 0.12, 0.14]} />
          <meshStandardMaterial color={WOOD_COLOR} roughness={0.78} />
        </mesh>
      ))}

      {/* End top tie beams along Z */}
      {[-halfX + 0.08, 0, halfX - 0.08].map((x, idx) => (
        <mesh
          key={`tie-z-${idx}`}
          position={[x, wallHeightY + 0.04, 0]}
          castShadow
        >
          <boxGeometry args={[0.12, 0.12, widthZ]} />
          <meshStandardMaterial color={WOOD_COLOR} roughness={0.78} />
        </mesh>
      ))}

      {/* Upper horizontal sensor crossbeam for BH1750 */}
      <mesh position={[0, 3.74, 0]} castShadow>
        <boxGeometry args={[lengthX - 0.16, 0.08, 0.1]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.8} />
      </mesh>

      {/* Roof ridge beam at 50 cm height */}
      <mesh position={[0, ridgeHeightY, 0]} castShadow>
        <boxGeometry args={[lengthX + 0.06, 0.12, 0.14]} />
        <meshStandardMaterial color={WOOD_COLOR} roughness={0.78} />
      </mesh>

      {/* Gable rafters on left, middle, and right */}
      {gableEndsX.map((x, idx) => (
        <group key={`gable-${idx}`}>
          {/* Front slope rafter */}
          <mesh
            position={[x, roofCenterY, halfZ / 2]}
            rotation={[roofAngle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.11, 0.1, roofSlopeLen]} />
            <meshStandardMaterial color={WOOD_COLOR} roughness={0.78} />
          </mesh>
          {/* Rear slope rafter */}
          <mesh
            position={[x, roofCenterY, -halfZ / 2]}
            rotation={[-roofAngle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.11, 0.1, roofSlopeLen]} />
            <meshStandardMaterial color={WOOD_COLOR} roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Transparent greenhouse walls (acrylic / polycarbonate panels) */}
      {/* Front & Back walls */}
      {[-halfZ + 0.03, halfZ - 0.03].map((z, idx) => (
        <mesh
          key={`wall-fb-${idx}`}
          position={[0, wallHeightY / 2 + 0.08, z]}
        >
          <boxGeometry args={[lengthX - 0.2, wallHeightY - 0.12, 0.03]} />
          <meshPhysicalMaterial
            color="#d9f9ec"
            transparent
            opacity={0.16}
            roughness={0.12}
            metalness={0.05}
            depthWrite={false}
          />
          <Edges threshold={15} color="#86efac" />
        </mesh>
      ))}

      {/* Left & Right walls */}
      {[-halfX + 0.03, halfX - 0.03].map((x, idx) => (
        <mesh
          key={`wall-lr-${idx}`}
          position={[x, wallHeightY / 2 + 0.08, 0]}
        >
          <boxGeometry args={[0.03, wallHeightY - 0.12, widthZ - 0.2]} />
          <meshPhysicalMaterial
            color="#d9f9ec"
            transparent
            opacity={0.16}
            roughness={0.12}
            metalness={0.05}
            depthWrite={false}
          />
          <Edges threshold={15} color="#86efac" />
        </mesh>
      ))}

      {/* Transparent pitched roof panels */}
      <mesh position={[0, roofCenterY + 0.02, halfZ / 2]} rotation={[roofAngle, 0, 0]}>
        <boxGeometry args={[lengthX - 0.1, 0.03, roofSlopeLen - 0.08]} />
        <meshPhysicalMaterial
          color="#e2f8ef"
          transparent
          opacity={0.18}
          roughness={0.1}
          depthWrite={false}
        />
        <Edges threshold={15} color="#a7f3d0" />
      </mesh>
      <mesh position={[0, roofCenterY + 0.02, -halfZ / 2]} rotation={[-roofAngle, 0, 0]}>
        <boxGeometry args={[lengthX - 0.1, 0.03, roofSlopeLen - 0.08]} />
        <meshPhysicalMaterial
          color="#e2f8ef"
          transparent
          opacity={0.18}
          roughness={0.1}
          depthWrite={false}
        />
        <Edges threshold={15} color="#a7f3d0" />
      </mesh>

      {/* Three pakcoy plants in pots */}
      <PakcoyPlant
        id="pakcoy-1"
        label="Pakcoy #1"
        position={[-1.75, 0.14, 0.1]}
        scale={0.95}
        rotationY={0.4}
        isSelected={selectedComponentId === 'pakcoy-1'}
        showLabels={showLabels}
        onSelect={onSelect}
      />
      <PakcoyPlant
        id="pakcoy-2"
        label="Pakcoy #2"
        position={[0, 0.14, -0.15]}
        scale={1.06}
        rotationY={1.3}
        isSelected={selectedComponentId === 'pakcoy-2'}
        showLabels={showLabels}
        onSelect={onSelect}
      />
      <PakcoyPlant
        id="pakcoy-3"
        label="Pakcoy #3"
        position={[1.75, 0.14, 0.15]}
        scale={0.98}
        rotationY={2.4}
        isSelected={selectedComponentId === 'pakcoy-3'}
        showLabels={showLabels}
        onSelect={onSelect}
      />

      {/* Electronic sensors, ESP32, fan, and virtual camera */}
      <SensorModules
        selectedComponentId={selectedComponentId}
        showLabels={showLabels}
        fanStatus={fanStatus}
        cameraStatus={cameraStatus}
        onSelect={onSelect}
        onToggleFan={onToggleFan}
      />
    </group>
  );
}
