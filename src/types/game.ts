import { Vector3, Euler } from 'three';

export type GameStatus = 'ready' | 'playing' | 'gameover';

export type TrickType = 'climb' | 'dive' | 'roll' | 'sway';

export interface TrickEvent {
  type: TrickType;
  name: string;
  points: number;
  timestamp: number;
}

export interface GameState {
  status: GameStatus;
  score: number;
  combo: number;
  lastTrick: TrickEvent | null;
  
  kitePosition: Vector3;
  kiteVelocity: Vector3;
  kiteRotation: Euler;
  
  lineLength: number;
  lineTension: number;
  lineBroken: boolean;
  
  windSpeed: number;
  windDirection: Vector3;
  
  reelInput: number;
  horizontalInput: number;
  
  startGame: () => void;
  endGame: () => void;
  addScore: (points: number) => void;
  resetCombo: () => void;
  setLastTrick: (trick: TrickEvent | null) => void;
  updateInputs: (reel: number, horizontal: number) => void;
  updateKiteState: (pos: Vector3, vel: Vector3, rot: Euler) => void;
  updateWind: (speed: number, direction: Vector3) => void;
  updateLineState: (length: number, tension: number) => void;
  breakLine: () => void;
  resetGame: () => void;
}

export interface PhysicsConfig {
  gravity: number;
  kiteMass: number;
  liftCoefficient: number;
  dragCoefficient: number;
  springConstant: number;
  dampingConstant: number;
  maxTension: number;
  warningTension: number;
  minLineLength: number;
  maxLineLength: number;
  reelSpeed: number;
  baseWindSpeed: number;
  windVariation: number;
}

export const PHYSICS_CONFIG: PhysicsConfig = {
  gravity: 9.8,
  kiteMass: 0.5,
  liftCoefficient: 0.8,
  dragCoefficient: 0.3,
  springConstant: 2.0,
  dampingConstant: 0.5,
  maxTension: 1.5,
  warningTension: 1.0,
  minLineLength: 10,
  maxLineLength: 200,
  reelSpeed: 15,
  baseWindSpeed: 1.5,
  windVariation: 1.0,
};

export const TRICK_CONFIG: Record<TrickType, { name: string; points: number; threshold: number }> = {
  climb: { name: '急升', points: 100, threshold: 8 },
  dive: { name: '俯冲', points: 80, threshold: 6 },
  roll: { name: '横滚', points: 150, threshold: Math.PI * 1.8 },
  sway: { name: '摆尾', points: 120, threshold: 15 },
};
