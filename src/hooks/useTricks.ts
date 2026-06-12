import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { TRICK_CONFIG, TrickType, TrickEvent } from '@/types/game';

export function useTricks() {
  const {
    status,
    kitePosition,
    kiteVelocity,
    kiteRotation,
    combo,
    addScore,
    setLastTrick,
    resetCombo,
  } = useGameStore();

  const velocityHistoryRef = useRef<{ y: number; timestamp: number }[]>([]);
  const positionHistoryRef = useRef<{ z: number; timestamp: number }[]>([]);
  const rotationHistoryRef = useRef<{ z: number; timestamp: number }[]>([]);
  const lastTrickTimeRef = useRef(0);
  const detectedTricksRef = useRef<Set<TrickType>>(new Set());
  const comboTimerRef = useRef<number>();

  const detectClimb = useCallback((): boolean => {
    const history = velocityHistoryRef.current;
    if (history.length < 10) return false;

    const recent = history.slice(-10);
    const avgVelocity = recent.reduce((sum, v) => sum + v.y, 0) / recent.length;

    return avgVelocity > TRICK_CONFIG.climb.threshold;
  }, []);

  const detectDive = useCallback((): boolean => {
    const history = velocityHistoryRef.current;
    if (history.length < 10) return false;

    const recent = history.slice(-10);
    const avgVelocity = recent.reduce((sum, v) => sum + v.y, 0) / recent.length;

    return avgVelocity < -TRICK_CONFIG.dive.threshold;
  }, []);

  const detectRoll = useCallback((): boolean => {
    const history = rotationHistoryRef.current;
    if (history.length < 30) return false;

    const startRoll = history[0].z;
    const endRoll = history[history.length - 1].z;
    const totalRotation = Math.abs(endRoll - startRoll);

    return totalRotation > TRICK_CONFIG.roll.threshold;
  }, []);

  const detectSway = useCallback((): boolean => {
    const history = positionHistoryRef.current;
    if (history.length < 30) return false;

    const recent = history.slice(-30);
    const positions = recent.map(p => p.z);
    const minZ = Math.min(...positions);
    const maxZ = Math.max(...positions);

    return maxZ - minZ > TRICK_CONFIG.sway.threshold;
  }, []);

  const triggerTrick = useCallback((type: TrickType) => {
    const now = Date.now();
    if (now - lastTrickTimeRef.current < 1000) return;
    if (detectedTricksRef.current.has(type)) return;

    const config = TRICK_CONFIG[type];
    const trick: TrickEvent = {
      type,
      name: config.name,
      points: config.points,
      timestamp: now,
    };

    setLastTrick(trick);
    addScore(config.points);
    lastTrickTimeRef.current = now;
    detectedTricksRef.current.add(type);

    if (comboTimerRef.current) {
      clearTimeout(comboTimerRef.current);
    }

    comboTimerRef.current = window.setTimeout(() => {
      resetCombo();
    }, 5000);

    setTimeout(() => {
      detectedTricksRef.current.delete(type);
    }, 2000);

    setTimeout(() => {
      setLastTrick(null);
    }, 2000);
  }, [setLastTrick, addScore, resetCombo]);

  useEffect(() => {
    if (status !== 'playing') return;

    const now = Date.now();

    velocityHistoryRef.current.push({
      y: kiteVelocity.y,
      timestamp: now,
    });

    positionHistoryRef.current.push({
      z: kitePosition.z,
      timestamp: now,
    });

    rotationHistoryRef.current.push({
      z: kiteRotation.z,
      timestamp: now,
    });

    const cutoffTime = now - 2000;
    velocityHistoryRef.current = velocityHistoryRef.current.filter(v => v.timestamp > cutoffTime);
    positionHistoryRef.current = positionHistoryRef.current.filter(p => p.timestamp > cutoffTime);
    rotationHistoryRef.current = rotationHistoryRef.current.filter(r => r.timestamp > cutoffTime);

    if (detectClimb()) triggerTrick('climb');
    if (detectDive()) triggerTrick('dive');
    if (detectRoll()) triggerTrick('roll');
    if (detectSway()) triggerTrick('sway');
  }, [status, kitePosition, kiteVelocity, kiteRotation, detectClimb, detectDive, detectRoll, detectSway, triggerTrick]);

  useEffect(() => {
    return () => {
      if (comboTimerRef.current) {
        clearTimeout(comboTimerRef.current);
      }
    };
  }, []);

  const getComboMultiplier = useCallback(() => {
    return 1 + Math.min(combo - 1, 5) * 0.5;
  }, [combo]);

  return { getComboMultiplier };
}
