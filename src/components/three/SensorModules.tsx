import { useState, type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type {
  CameraStatus,
  FanStatus,
  GreenhouseComponentId,
} from '../../types/greenhouse';
import { VentilationFan } from './VentilationFan';

interface InteractiveNodeProps {
  id: GreenhouseComponentId;
  label: string;
  position: [number, number, number];
  labelOffset?: [number, number, number];
  isSelected: boolean;
  showLabels: boolean;
  onSelect: (id: GreenhouseComponentId) => void;
  onActivate?: () => void;
  children: ReactNode;
}

function InteractiveNode({
  id,
  label,
  position,
  labelOffset = [0, 0.42, 0],
  isSelected,
  showLabels,
  onSelect,
  onActivate,
  children,
}: InteractiveNodeProps) {
  const [hovered, setHovered] = useState(false);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(id);
    if (onActivate) {
      onActivate();
    }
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

  return (
    <group
      position={position}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {children}

      {/* Selection / hover visual indicator */}
      {(isSelected || hovered) && (
        <mesh>
          <sphereGeometry args={[0.38, 16, 12]} />
          <meshBasicMaterial
            color={isSelected ? '#4ade80' : '#bbf7d0'}
            wireframe
            transparent
            opacity={isSelected ? 0.55 : 0.3}
          />
        </mesh>
      )}

      {showLabels && (
        <Html position={labelOffset} center distanceFactor={10}>
          <button
            type="button"
            onClick={() => {
              onSelect(id);
              if (onActivate) onActivate();
            }}
            style={{
              background: isSelected
                ? 'rgba(20, 83, 45, 0.95)'
                : 'rgba(13, 23, 18, 0.88)',
              color: isSelected ? '#ecfdf5' : '#e2e8f0',
              border: `1px solid ${isSelected ? '#4ade80' : 'rgba(148, 184, 160, 0.45)'}`,
              borderRadius: '6px',
              padding: '2px 7px',
              fontSize: '10.5px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
            }}
          >
            {label}
          </button>
        </Html>
      )}
    </group>
  );
}

function Dht22Mesh({ highlighted }: { highlighted: boolean }) {
  return (
    <group>
      {/* White perforated DHT22 casing */}
      <mesh castShadow>
        <boxGeometry args={[0.24, 0.32, 0.12]} />
        <meshStandardMaterial
          color="#e5ece8"
          roughness={0.45}
          emissive={highlighted ? '#22c55e' : '#000000'}
          emissiveIntensity={highlighted ? 0.35 : 0}
        />
      </mesh>
      {/* Front sensor vent grille */}
      <mesh position={[0, 0.03, 0.065]}>
        <boxGeometry args={[0.16, 0.18, 0.015]} />
        <meshStandardMaterial color="#334139" roughness={0.8} />
      </mesh>
      {/* 4 header pins */}
      {[-0.075, -0.025, 0.025, 0.075].map((x) => (
        <mesh key={x} position={[x, -0.21, 0]}>
          <boxGeometry args={[0.018, 0.1, 0.018]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

interface SensorModulesProps {
  selectedComponentId: GreenhouseComponentId | null;
  showLabels: boolean;
  fanStatus: FanStatus;
  cameraStatus: CameraStatus;
  onSelect: (id: GreenhouseComponentId) => void;
  onToggleFan: () => void;
}

export function SensorModules({
  selectedComponentId,
  showLabels,
  fanStatus,
  cameraStatus,
  onSelect,
  onToggleFan,
}: SensorModulesProps) {
  return (
    <group>
      {/* 1. Indoor DHT22 Sensor (rear interior wooden frame) */}
      <InteractiveNode
        id="dht22-indoor"
        label="DHT22 Indoor"
        position={[-1.45, 2.55, -1.82]}
        labelOffset={[0, 0.42, 0]}
        isSelected={selectedComponentId === 'dht22-indoor'}
        showLabels={showLabels}
        onSelect={onSelect}
      >
        <Dht22Mesh highlighted={selectedComponentId === 'dht22-indoor'} />
      </InteractiveNode>

      {/* 2. Outdoor DHT22 Sensor (outside right-front frame) */}
      <InteractiveNode
        id="dht22-outdoor"
        label="DHT22 Outdoor"
        position={[3.16, 2.2, 0.85]}
        labelOffset={[0.15, 0.42, 0]}
        isSelected={selectedComponentId === 'dht22-outdoor'}
        showLabels={showLabels}
        onSelect={onSelect}
      >
        <group rotation={[0, Math.PI / 2, 0]}>
          <Dht22Mesh highlighted={selectedComponentId === 'dht22-outdoor'} />
        </group>
      </InteractiveNode>

      {/* 3. Capacitive Soil Moisture Probe (inserted into center Pot 2 soil) */}
      <InteractiveNode
        id="soil-moisture"
        label="Soil Moisture"
        position={[0.28, 1.04, 0.14]}
        labelOffset={[0.25, 0.52, 0]}
        isSelected={selectedComponentId === 'soil-moisture'}
        showLabels={showLabels}
        onSelect={onSelect}
      >
        <group rotation={[0.1, 0, -0.14]}>
          {/* Blade inserted in soil */}
          <mesh position={[0, -0.12, 0]} castShadow>
            <boxGeometry args={[0.14, 0.62, 0.025]} />
            <meshStandardMaterial
              color="#141e19"
              roughness={0.5}
              emissive={
                selectedComponentId === 'soil-moisture' ? '#22c55e' : '#000000'
              }
              emissiveIntensity={0.35}
            />
          </mesh>
          {/* Gold capacitive trace */}
          <mesh position={[0, -0.18, 0.015]}>
            <boxGeometry args={[0.08, 0.38, 0.005]} />
            <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Top electronic head + JST connector */}
          <mesh position={[0, 0.22, 0.015]}>
            <boxGeometry args={[0.16, 0.12, 0.05]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.29, 0.015]}>
            <boxGeometry args={[0.09, 0.05, 0.05]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
          </mesh>
        </group>
      </InteractiveNode>

      {/* 4. BH1750 Light Intensity Sensor (upper crossbeam above plants) */}
      <InteractiveNode
        id="bh1750"
        label="BH1750 Light"
        position={[0, 3.68, 0]}
        labelOffset={[0, 0.36, 0]}
        isSelected={selectedComponentId === 'bh1750'}
        showLabels={showLabels}
        onSelect={onSelect}
      >
        <group>
          {/* Blue GY-302 PCB */}
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.04, 0.24]} />
            <meshStandardMaterial
              color="#1d4ed8"
              roughness={0.45}
              emissive={selectedComponentId === 'bh1750' ? '#38bdf8' : '#000000'}
              emissiveIntensity={0.45}
            />
          </mesh>
          {/* Translucent photodiode dome */}
          <mesh position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} />
          </mesh>
        </group>
      </InteractiveNode>

      {/* 5. ESP32 Development Board (mounted outside left frame) */}
      <InteractiveNode
        id="esp32"
        label="ESP32 Board"
        position={[-3.16, 1.35, 1.05]}
        labelOffset={[-0.25, 0.48, 0]}
        isSelected={selectedComponentId === 'esp32'}
        showLabels={showLabels}
        onSelect={onSelect}
      >
        <group rotation={[0, -Math.PI / 2, 0]}>
          {/* Mounting bracket */}
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[0.48, 0.68, 0.04]} />
            <meshStandardMaterial color="#27362e" roughness={0.8} />
          </mesh>
          {/* Dark ESP32 PCB */}
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.58, 0.035]} />
            <meshStandardMaterial
              color="#111827"
              roughness={0.5}
              emissive={selectedComponentId === 'esp32' ? '#22c55e' : '#000000'}
              emissiveIntensity={0.35}
            />
          </mesh>
          {/* Metal RF Shield (ESP-WROOM-32) */}
          <mesh position={[0, 0.14, 0.035]}>
            <boxGeometry args={[0.22, 0.22, 0.04]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Micro-USB / USB-C connector */}
          <mesh position={[0, -0.27, 0.03]}>
            <boxGeometry args={[0.1, 0.06, 0.04]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Dual header rails */}
          <mesh position={[-0.14, -0.02, 0.025]}>
            <boxGeometry args={[0.04, 0.46, 0.03]} />
            <meshStandardMaterial color="#1f2937" roughness={0.7} />
          </mesh>
          <mesh position={[0.14, -0.02, 0.025]}>
            <boxGeometry args={[0.04, 0.46, 0.03]} />
            <meshStandardMaterial color="#1f2937" roughness={0.7} />
          </mesh>
          {/* Power LED */}
          <mesh position={[0.07, -0.17, 0.03]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial
              color="#4ade80"
              emissive="#4ade80"
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>
      </InteractiveNode>

      {/* 6. Ventilation Fan (right side wall - clicking toggles ON/OFF) */}
      <InteractiveNode
        id="fan"
        label={`Fan (${fanStatus})`}
        position={[2.98, 2.45, -0.35]}
        labelOffset={[0.2, 0.65, 0]}
        isSelected={selectedComponentId === 'fan'}
        showLabels={showLabels}
        onSelect={onSelect}
        onActivate={onToggleFan}
      >
        <VentilationFan
          fanStatus={fanStatus}
          highlighted={selectedComponentId === 'fan'}
        />
      </InteractiveNode>

      {/* 7. Virtual Camera (upper front-left interior corner pointing at pakcoy) */}
      <InteractiveNode
        id="camera"
        label={`Camera (${cameraStatus})`}
        position={[-2.45, 3.12, 1.48]}
        labelOffset={[0, 0.38, 0]}
        isSelected={selectedComponentId === 'camera'}
        showLabels={showLabels}
        onSelect={onSelect}
      >
        <group rotation={[-0.48, 0.85, 0]}>
          {/* Camera body */}
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.2, 0.3]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.45}
              emissive={selectedComponentId === 'camera' ? '#38bdf8' : '#000000'}
              emissiveIntensity={0.35}
            />
          </mesh>
          {/* Lens barrel */}
          <mesh position={[0, 0, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.09, 0.12, 16]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} />
          </mesh>
          {/* Glass lens */}
          <mesh position={[0, 0, 0.252]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.01, 14]} />
            <meshStandardMaterial
              color="#38bdf8"
              metalness={0.5}
              roughness={0.1}
            />
          </mesh>
          {/* Status indicator LED */}
          <mesh position={[0.09, 0.06, 0.155]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial
              color={cameraStatus === 'ONLINE' ? '#4ade80' : '#fbbf24'}
              emissive={cameraStatus === 'ONLINE' ? '#4ade80' : '#fbbf24'}
              emissiveIntensity={1.2}
            />
          </mesh>
        </group>
      </InteractiveNode>
    </group>
  );
}
