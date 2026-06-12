import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky as DreiSky } from '@react-three/drei';
import * as THREE from 'three';

export function Sky() {
  const sunPosition = useMemo(() => new THREE.Vector3(100, 80, 100), []);

  return (
    <>
      <DreiSky
        distance={450000}
        sunPosition={[sunPosition.x, sunPosition.y, sunPosition.z]}
        inclination={0.5}
        azimuth={0.25}
        turbidity={8}
        rayleigh={2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />
      <ambientLight intensity={0.6} color="#ffeedd" />
      <directionalLight
        position={[sunPosition.x, sunPosition.y, sunPosition.z]}
        intensity={1.5}
        color="#fff8e7"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />
    </>
  );
}
