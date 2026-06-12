import { useEffect, useRef, useCallback } from 'react';
import { Vector3, Euler } from 'three';
import { useGameStore } from '@/store/useGameStore';
import { PHYSICS_CONFIG } from '@/types/game';
import {
  calculateWindSpeed,
  calculateWindDirection,
  calculateLift,
  calculateDrag,
  calculateSpringForce,
  calculateGravity,
  calculateWindForce,
  updateLineLength,
  applyHorizontalControl,
  verletIntegration,
  calculateKiteRotation,
} from '@/utils/physics';

export function usePhysics() {
  const {
    status,
    kitePosition,
    lineLength,
    lineBroken,
    reelInput,
    horizontalInput,
    windSpeed,
    windDirection,
    updateKiteState,
    updateWind,
    updateLineState,
    breakLine,
  } = useGameStore();

  const prevPositionRef = useRef<Vector3>(kitePosition.clone());
  const currentPositionRef = useRef<Vector3>(kitePosition.clone());
  const timeRef = useRef(0);
  const lastUpdateRef = useRef(performance.now());
  const animationFrameRef = useRef<number>();

  const updatePhysics = useCallback(() => {
    if (status !== 'playing') {
      animationFrameRef.current = requestAnimationFrame(updatePhysics);
      return;
    }

    const now = performance.now();
    const dt = Math.min((now - lastUpdateRef.current) / 1000, 1 / 30);
    lastUpdateRef.current = now;
    timeRef.current += dt;

    const time = timeRef.current;

    const newWindSpeed = calculateWindSpeed(time);
    const newWindDirection = calculateWindDirection(time);
    updateWind(newWindSpeed, newWindDirection);

    let newLineLength = updateLineLength(lineLength, reelInput, dt);

    const windVector = newWindDirection.clone().multiplyScalar(newWindSpeed);
    const velocity = currentPositionRef.current.clone().sub(prevPositionRef.current).divideScalar(dt || 0.016);
    const relativeVelocity = velocity.clone().sub(windVector);

    const kiteAngle = Math.atan2(velocity.y, Math.abs(velocity.x) + 0.1);

    const lift = calculateLift(relativeVelocity, kiteAngle, newWindSpeed);
    const drag = calculateDrag(relativeVelocity, newWindSpeed);
    const windForce = calculateWindForce(newWindSpeed, newWindDirection);
    const gravity = calculateGravity();
    const { force: springForce, tension } = calculateSpringForce(
      currentPositionRef.current,
      newLineLength,
      velocity,
      lineBroken
    );

    let totalForce = new Vector3()
      .add(lift)
      .add(drag)
      .add(windForce)
      .add(springForce)
      .add(gravity);

    totalForce = applyHorizontalControl(totalForce, horizontalInput, newWindSpeed);

    const newPosition = verletIntegration(
      currentPositionRef.current,
      prevPositionRef.current,
      totalForce,
      dt,
      PHYSICS_CONFIG.kiteMass
    );

    if (lineBroken) {
      if (newPosition.y <= 0.5) {
        newPosition.y = 0.5;
      }
    }

    prevPositionRef.current.copy(currentPositionRef.current);
    currentPositionRef.current.copy(newPosition);

    const newVelocity = newPosition.clone().sub(prevPositionRef.current).divideScalar(dt || 0.016);
    const newRotation = calculateKiteRotation(newPosition, newVelocity, horizontalInput, time);

    const normalizedTension = Math.min(tension / PHYSICS_CONFIG.maxTension, 1.0);
    updateLineState(newLineLength, normalizedTension);

    if (!lineBroken && normalizedTension >= 1.0) {
      breakLine();
    }

    updateKiteState(newPosition, newVelocity, newRotation);

    animationFrameRef.current = requestAnimationFrame(updatePhysics);
  }, [status, lineLength, lineBroken, reelInput, horizontalInput, updateWind, updateLineState, breakLine, updateKiteState]);

  useEffect(() => {
    lastUpdateRef.current = performance.now();
    animationFrameRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [updatePhysics]);

  const resetPhysics = useCallback((initialPosition: Vector3) => {
    prevPositionRef.current.copy(initialPosition);
    currentPositionRef.current.copy(initialPosition);
    timeRef.current = 0;
    lastUpdateRef.current = performance.now();
  }, []);

  return { resetPhysics };
}
