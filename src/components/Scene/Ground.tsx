import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const GRASS_COUNT = 5000;
const FIELD_SIZE = 200;

export function Ground() {
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const grassPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = 0; i < GRASS_COUNT; i++) {
      const x = (Math.random() - 0.5) * FIELD_SIZE;
      const z = (Math.random() - 0.5) * FIELD_SIZE;
      const height = 0.3 + Math.random() * 0.4;
      positions.push([x, height, z]);
    }
    return positions;
  }, []);

  const grassColors = useMemo(() => {
    const colors: THREE.Color[] = [];
    for (let i = 0; i < GRASS_COUNT; i++) {
      const shade = 0.6 + Math.random() * 0.4;
      colors.push(new THREE.Color().setHSL(0.25, 0.7, shade * 0.5));
    }
    return colors;
  }, []);

  useFrame((state) => {
    if (!grassRef.current) return;

    const time = state.clock.elapsedTime;

    for (let i = 0; i < GRASS_COUNT; i++) {
      const [x, baseHeight, z] = grassPositions[i];
      const sway = Math.sin(time * 2 + x * 0.1 + z * 0.1) * 0.1;

      dummy.position.set(x, baseHeight / 2, z);
      dummy.rotation.set(0, 0, sway);
      dummy.scale.set(0.05, baseHeight, 0.05);
      dummy.updateMatrix();

      grassRef.current.setMatrixAt(i, dummy.matrix);
      grassRef.current.setColorAt(i, grassColors[i]);
    }

    grassRef.current.instanceMatrix.needsUpdate = true;
    if (grassRef.current.instanceColor) {
      grassRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[FIELD_SIZE, FIELD_SIZE, 50, 50]} />
        <meshStandardMaterial
          color="#7cb342"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[8, 32]} />
        <meshStandardMaterial
          color="#8bc34a"
          roughness={0.9}
          transparent
          opacity={0.8}
        />
      </mesh>

      <instancedMesh
        ref={grassRef}
        args={[undefined, undefined, GRASS_COUNT]}
        castShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial side={THREE.DoubleSide} />
      </instancedMesh>

      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 1, 8]} />
        <meshStandardMaterial color="#8d6e63" />
      </mesh>
    </group>
  );
}
