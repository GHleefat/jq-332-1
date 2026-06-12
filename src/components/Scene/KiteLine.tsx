import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '@/store/useGameStore';
import { getPlayerPosition } from '@/utils/physics';
import { PHYSICS_CONFIG } from '@/types/game';

const SEGMENT_COUNT = 30;

export function KiteLine() {
  const lineRef = useRef<THREE.LineSegments>(null);
  const { kitePosition, lineTension, lineBroken } = useGameStore();
  const playerPosition = useMemo(() => getPlayerPosition(), []);

  const positions = useMemo(() => {
    return new Float32Array(SEGMENT_COUNT * 3);
  }, []);

  const linePositions = useMemo(() => {
    const linePositionsArray = [];
    for (let i = 0; i < SEGMENT_COUNT - 1; i++) {
      linePositionsArray.push(i * 3, i * 3 + 1, i * 3 + 2);
      linePositionsArray.push((i + 1) * 3, (i + 1) * 3 + 1, (i + 1) * 3 + 2);
    }
    return new Uint16Array(linePositionsArray);
  }, []);

  useFrame((state) => {
    if (!lineRef.current) return;

    const time = state.clock.elapsedTime;
    const geometry = lineRef.current.geometry;
    const posAttribute = geometry.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const t = i / (SEGMENT_COUNT - 1);

      const x = THREE.MathUtils.lerp(playerPosition.x, kitePosition.x, t);
      const z = THREE.MathUtils.lerp(playerPosition.z, kitePosition.z, t);

      const baseY = THREE.MathUtils.lerp(playerPosition.y, kitePosition.y, t);
      const sag = Math.sin(t * Math.PI) * (lineTension * 0.5);
      const wave = Math.sin(time * 4 + t * 10) * 0.1 * (1 - t);
      const y = baseY - sag + wave;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }

    posAttribute.needsUpdate = true;
    geometry.computeBoundingSphere();

    const material = lineRef.current.material as THREE.LineBasicMaterial;

    if (lineBroken) {
      material.color.set('#ff0000');
      material.opacity = 0.3;
      material.transparent = true;
    } else if (lineTension >= PHYSICS_CONFIG.warningTension) {
      const warningIntensity = Math.min(
        (lineTension - PHYSICS_CONFIG.warningTension) /
          (PHYSICS_CONFIG.maxTension - PHYSICS_CONFIG.warningTension),
        1
      );
      material.color.lerpColors(
        new THREE.Color('#ffff00'),
        new THREE.Color('#ff3300'),
        warningIntensity
      );
      material.transparent = true;
      material.opacity = 1;
    } else {
      material.color.set('#ffffff');
      material.transparent = true;
      material.opacity = 0.8;
    }
  });

  if (lineBroken) {
    return (
      <group>
        <lineSegments ref={lineRef as React.RefObject<THREE.LineSegments>}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={Math.floor(SEGMENT_COUNT / 2)}
              array={positions.slice(0, Math.floor(SEGMENT_COUNT / 2) * 3)}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-index"
              count={linePositions.slice(0, (SEGMENT_COUNT - 2) * 3).length}
              array={linePositions.slice(0, (SEGMENT_COUNT - 2) * 3)}
              itemSize={1}
            />
          </bufferGeometry>
          <lineBasicMaterial linewidth={1} />
        </lineSegments>
      </group>
    );
  }

  return (
    <lineSegments ref={lineRef as React.RefObject<THREE.LineSegments>}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={SEGMENT_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-index"
          count={linePositions.length}
          array={linePositions}
          itemSize={1}
        />
      </bufferGeometry>
      <lineBasicMaterial linewidth={1} />
    </lineSegments>
  );
}
