import { create } from 'zustand';
import { Vector3, Euler } from 'three';
import { GameState, GameStatus, TrickEvent, PHYSICS_CONFIG } from '@/types/game';

const getInitialState = () => ({
  status: 'playing' as GameStatus,
  score: 0,
  combo: 0,
  lastTrick: null as TrickEvent | null,
  
  kitePosition: new Vector3(0, 15, -20),
  kiteVelocity: new Vector3(0, 0, 0),
  kiteRotation: new Euler(0, 0, 0),
  
  lineLength: 30,
  lineTension: 0.3,
  lineBroken: false,
  
  windSpeed: PHYSICS_CONFIG.baseWindSpeed,
  windDirection: new Vector3(1, 0.1, 0).normalize(),
  
  reelInput: 0,
  horizontalInput: 0,
});

export const useGameStore = create<GameState>((set) => ({
  ...getInitialState(),
  
  startGame: () => set({ status: 'playing' }),
  
  endGame: () => set({ status: 'gameover' }),
  
  addScore: (points: number) => set((state) => {
    const newCombo = state.combo + 1;
    const multiplier = 1 + Math.min(newCombo - 1, 5) * 0.5;
    const totalPoints = Math.round(points * multiplier);
    return {
      score: state.score + totalPoints,
      combo: newCombo,
    };
  }),
  
  resetCombo: () => set({ combo: 0 }),
  
  setLastTrick: (trick: TrickEvent | null) => set({ lastTrick: trick }),
  
  updateInputs: (reel: number, horizontal: number) => set({
    reelInput: reel,
    horizontalInput: horizontal,
  }),
  
  updateKiteState: (pos: Vector3, vel: Vector3, rot: Euler) => set({
    kitePosition: pos.clone(),
    kiteVelocity: vel.clone(),
    kiteRotation: rot.clone(),
  }),
  
  updateWind: (speed: number, direction: Vector3) => set({
    windSpeed: speed,
    windDirection: direction.clone(),
  }),
  
  updateLineState: (length: number, tension: number) => set({
    lineLength: length,
    lineTension: tension,
  }),
  
  breakLine: () => set({
    lineBroken: true,
    status: 'gameover',
  }),
  
  resetGame: () => set(getInitialState()),
}));
