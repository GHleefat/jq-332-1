import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Sky } from './Scene/Sky';
import { Ground } from './Scene/Ground';
import { Clouds } from './Scene/Clouds';
import { Kite } from './Scene/Kite';
import { KiteLine } from './Scene/KiteLine';
import { useGameStore } from '@/store/useGameStore';
import { usePhysics } from '@/hooks/usePhysics';
import { useControls } from '@/hooks/useControls';
import { useTricks } from '@/hooks/useTricks';

function CameraFollow() {
  const { camera } = useThree();
  const { kitePosition } = useGameStore();
  const targetPos = useRef(new THREE.Vector3());
  const cameraPos = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    targetPos.current.set(
      kitePosition.x - 15,
      kitePosition.y + 8,
      kitePosition.z + 20
    );

    cameraPos.current.lerp(targetPos.current, delta * 2);
    camera.position.copy(cameraPos.current);

    const lookTarget = new THREE.Vector3(
      kitePosition.x,
      kitePosition.y,
      kitePosition.z
    );
    camera.lookAt(lookTarget);
  });

  return null;
}

function SceneContent() {
  usePhysics();
  useControls();
  useTricks();

  return (
    <>
      <Sky />
      <Ground />
      <Clouds />
      <Kite />
      <KiteLine />
      <CameraFollow />
      <EffectComposer>
        <Bloom
          intensity={0.3}
          luminanceThreshold={0.8}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        <Vignette offset={0.5} darkness={0.3} />
      </EffectComposer>
    </>
  );
}

export function GameCanvas() {
  return (
    <Canvas
      shadows
      camera={{ position: [-10, 10, 30], fov: 60, near: 0.1, far: 2000 }}
      gl={{ antialias: true, pixelRatio: Math.min(window.devicePixelRatio, 2) }}
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
    >
      <fog attach="fog" args={['#87ceeb', 100, 500]} />
      <SceneContent />
    </Canvas>
  );
}
