import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const CLOUD_COUNT = 8;

interface CloudData {
  position: [number, number, number];
  scale: number;
  speed: number;
}

export function Clouds() {
  const groupRef = useRef<THREE.Group>(null);

  const clouds: CloudData[] = useMemo(() => {
    const result: CloudData[] = [];
    for (let i = 0; i < CLOUD_COUNT; i++) {
      result.push({
        position: [
          (Math.random() - 0.5) * 300,
          40 + Math.random() * 40,
          (Math.random() - 0.5) * 200,
        ],
        scale: 2 + Math.random() * 4,
        speed: 0.5 + Math.random() * 1,
      });
    }
    return result;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    groupRef.current.children.forEach((cloud, i) => {
      const cloudData = clouds[i];
      cloud.position.x += cloudData.speed * delta * 5;

      if (cloud.position.x > 200) {
        cloud.position.x = -200;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((cloud, i) => (
        <group
          key={i}
          position={cloud.position}
          scale={[cloud.scale, cloud.scale * 0.6, cloud.scale * 0.8]}
        >
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.9}
              roughness={1}
              metalness={0}
            />
          </mesh>
          <mesh position={[1.2, 0.3, 0]}>
            <sphereGeometry args={[0.8, 16, 12]} />
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.9}
              roughness={1}
              metalness={0}
            />
          </mesh>
          <mesh position={[-1, 0.2, 0.2]}>
            <sphereGeometry args={[0.7, 16, 12]} />
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.9}
              roughness={1}
              metalness={0}
            />
          </mesh>
          <mesh position={[0.5, 0.5, -0.5]}>
            <sphereGeometry args={[0.6, 16, 12]} />
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.9}
              roughness={1}
              metalness={0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
