import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { FanStatus } from '../../types/greenhouse';

interface VentilationFanProps {
  fanStatus: FanStatus;
  highlighted: boolean;
}

const BLADE_ANGLES = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
const CORNER_POSITIONS: [number, number][] = [
  [-0.37, -0.37],
  [0.37, -0.37],
  [-0.37, 0.37],
  [0.37, 0.37],
];

const TARGET_SPIN_SPEED = 15; // rad/s when ON

function createRoundedSquareWithHoleGeometry(): THREE.ExtrudeGeometry {
  const half = 0.47;
  const r = 0.07;

  const frameShape = new THREE.Shape();
  frameShape.moveTo(-half + r, -half);
  frameShape.lineTo(half - r, -half);
  frameShape.quadraticCurveTo(half, -half, half, -half + r);
  frameShape.lineTo(half, half - r);
  frameShape.quadraticCurveTo(half, half, half - r, half);
  frameShape.lineTo(-half + r, half);
  frameShape.quadraticCurveTo(-half, half, -half, half - r);
  frameShape.lineTo(-half, -half + r);
  frameShape.quadraticCurveTo(-half, -half, -half + r, -half);

  const boreHole = new THREE.Path();
  boreHole.absarc(0, 0, 0.38, 0, Math.PI * 2, true);
  frameShape.holes.push(boreHole);

  const geometry = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    curveSegments: 24,
  });
  geometry.center();
  return geometry;
}

function createAxialBladeGeometry(): THREE.ExtrudeGeometry {
  // Blade extends radially along +Y from hub edge (0.125) to tip (0.35)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.045, 0.125);
  bladeShape.quadraticCurveTo(-0.1, 0.23, -0.075, 0.335);
  bladeShape.quadraticCurveTo(0.01, 0.365, 0.088, 0.325);
  bladeShape.quadraticCurveTo(0.105, 0.22, 0.055, 0.125);
  bladeShape.closePath();

  const geometry = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    curveSegments: 14,
  });
  // Center along blade thickness (Z) while keeping radial origin along +Y
  geometry.translate(0, 0, -0.008);
  return geometry;
}

export function VentilationFan({
  fanStatus,
  highlighted,
}: VentilationFanProps) {
  const rotorRef = useRef<THREE.Group>(null);
  const angularVelocityRef = useRef<number>(0);

  const housingGeometry = useMemo(() => createRoundedSquareWithHoleGeometry(), []);
  const bladeGeometry = useMemo(() => createAxialBladeGeometry(), []);

  useEffect(() => {
    return () => {
      housingGeometry.dispose();
      bladeGeometry.dispose();
    };
  }, [housingGeometry, bladeGeometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetSpeed = fanStatus === 'ON' ? TARGET_SPIN_SPEED : 0;
    const damping = fanStatus === 'ON' ? 6.0 : 2.6;

    angularVelocityRef.current +=
      (targetSpeed - angularVelocityRef.current) * Math.min(1, damping * dt);

    if (fanStatus === 'OFF' && Math.abs(angularVelocityRef.current) < 0.02) {
      angularVelocityRef.current = 0;
    }

    if (rotorRef.current && angularVelocityRef.current > 0) {
      rotorRef.current.rotation.x -= angularVelocityRef.current * dt;
    }
  });

  return (
    <group>
      {/* 1. Stationary Square Outer Housing with Open Circular Bore */}
      <mesh
        geometry={housingGeometry}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#1b2620"
          roughness={0.58}
          metalness={0.18}
          emissive={highlighted ? '#22c55e' : '#000000'}
          emissiveIntensity={highlighted ? 0.28 : 0}
        />
      </mesh>

      {/* Inner circular shroud lining */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.382, 0.382, 0.175, 28, 1, true]} />
        <meshStandardMaterial
          color="#2c3d34"
          roughness={0.48}
          metalness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Four corner mounting screws on outer frame */}
      {CORNER_POSITIONS.map(([y, z], idx) => (
        <group key={`mount-${idx}`} position={[0, y, z]}>
          <mesh position={[0.098, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.02, 10]} />
            <meshStandardMaterial
              color="#94a3b8"
              metalness={0.75}
              roughness={0.32}
            />
          </mesh>
        </group>
      ))}

      {/* Rear stationary stator arms supporting the motor */}
      {BLADE_ANGLES.map((angle, idx) => (
        <group key={`strut-${idx}`} rotation={[angle + Math.PI / 4, 0, 0]}>
          <mesh position={[-0.075, 0.25, 0]}>
            <boxGeometry args={[0.022, 0.25, 0.028]} />
            <meshStandardMaterial color="#25332b" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Status indicator LED on top-right corner of outer frame */}
      <mesh position={[0.102, 0.37, 0.26]}>
        <sphereGeometry args={[0.026, 10, 10]} />
        <meshStandardMaterial
          color={fanStatus === 'ON' ? '#4ade80' : '#64748b'}
          emissive={fanStatus === 'ON' ? '#4ade80' : '#000000'}
          emissiveIntensity={fanStatus === 'ON' ? 1.4 : 0}
        />
      </mesh>

      {/* 2, 3, 4. Rotating Group: Circular Inner Rotor + Central Motor Hub + 4 Fan Blades */}
      <group ref={rotorRef}>
        {/* Circular inner rotor shell */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.14, 0.145, 0.11, 24]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.42}
            metalness={0.35}
          />
        </mesh>

        {/* Central motor hub cap */}
        <mesh position={[0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.095, 0.115, 0.07, 20]} />
          <meshStandardMaterial
            color="#475569"
            roughness={0.35}
            metalness={0.5}
          />
        </mesh>

        {/* Subtle metallic center emblem so hub rotation is clearly legible */}
        <mesh position={[0.072, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[0.042, 0.068, 18]} />
          <meshStandardMaterial
            color={fanStatus === 'ON' ? '#86efac' : '#cbd5e1'}
            roughness={0.3}
            metalness={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 4 pitched axial fan blades */}
        {BLADE_ANGLES.map((angle, idx) => (
          <group key={`blade-${idx}`} rotation={[angle, 0, 0]}>
            <mesh
              geometry={bladeGeometry}
              rotation={[0, 0.54, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                color={fanStatus === 'ON' ? '#bbf7d0' : '#cbd5e1'}
                roughness={0.36}
                metalness={0.18}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. Protective outer wire finger grill (thin so blades remain clearly visible) */}
      <group position={[0.108, 0, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.21, 0.008, 8, 24]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.75}
            roughness={0.3}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.33, 0.008, 8, 28]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.75}
            roughness={0.3}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[0.012, 0.74, 0.012]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.75}
            roughness={0.3}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[0.012, 0.012, 0.74]} />
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.75}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}
