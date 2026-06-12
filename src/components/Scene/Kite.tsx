import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '@/store/useGameStore';

function createDiamondShape(scale: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, 2 * scale);
  shape.lineTo(1.5 * scale, 0);
  shape.lineTo(0, -1.5 * scale);
  shape.lineTo(-1.5 * scale, 0);
  shape.lineTo(0, 2 * scale);
  return shape;
}

export function Kite() {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const { kitePosition, kiteRotation, lineBroken, status } = useGameStore();

  const shapes = useMemo(() => {
    return [
      { shape: createDiamondShape(1), color: '#e53935', z: 0 },
      { shape: createDiamondShape(0.8), color: '#ffeb3b', z: 0.01, yOffset: 0.2 },
      { shape: createDiamondShape(0.6), color: '#4caf50', z: 0.02, yOffset: 0.4 },
      { shape: createDiamondShape(0.4), color: '#2196f3', z: 0.03, yOffset: 0 },
    ];
  }, []);

  const framePositions = useMemo(() => {
    return new Float32Array([
      0, 2, 0.05,
      1.5, 0, 0.05,
      0, -1.5, 0.05,
      -1.5, 0, 0.05,
      0, 2, 0.05,
    ]);
  }, []);

  const crossPositions1 = useMemo(() => {
    return new Float32Array([-1.5, 0, 0.05, 1.5, 0, 0.05]);
  }, []);

  const crossPositions2 = useMemo(() => {
    return new Float32Array([0, 2, 0.05, 0, -1.5, 0.05]);
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;

    const time = state.clock.elapsedTime;

    groupRef.current.position.copy(kitePosition);
    groupRef.current.rotation.copy(kiteRotation);

    if (tailRef.current) {
      tailRef.current.children.forEach((segment, i) => {
        const wave = Math.sin(time * 3 + i * 0.5) * 0.3;
        segment.rotation.z = wave;
        segment.position.y = -i * 0.8;
      });
    }

    if (lineBroken && status === 'gameover') {
      groupRef.current.rotation.z += 0.05;
      groupRef.current.rotation.x += 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <group>
        {shapes.map((item, i) => (
          <mesh key={i} position={[0, item.yOffset || 0, item.z]} castShadow>
            <shapeGeometry args={[item.shape]} />
            <meshStandardMaterial
              color={item.color}
              side={THREE.DoubleSide}
              roughness={0.7}
              metalness={i === 0 ? 0.1 : 0}
            />
          </mesh>
        ))}

        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={5}
              array={framePositions}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#1a1a1a" />
        </lineSegments>

        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={crossPositions1}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#1a1a1a" />
        </lineSegments>

        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={crossPositions2}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#1a1a1a" />
        </lineSegments>
      </group>

      <group ref={tailRef} position={[0, -1.5, 0]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <group key={i}>
            <mesh position={[0, -0.4, 0]}>
              <boxGeometry args={[0.1, 0.8, 0.05]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#e53935' : '#ffeb3b'}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
      </group>

      <mesh position={[0, -1.5, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
}
