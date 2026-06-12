import { Vector3, Euler } from 'three';
import { PHYSICS_CONFIG } from '@/types/game';

const PLAYER_POSITION = new Vector3(0, 1.5, 0);

export function calculateWindSpeed(time: number): number {
  const { baseWindSpeed, windVariation } = PHYSICS_CONFIG;
  const slowVariation = Math.sin(time * 0.3) * 0.5;
  const mediumVariation = Math.sin(time * 0.8) * 0.3;
  const fastVariation = Math.sin(time * 2.1) * 0.1;
  const noise = (slowVariation + mediumVariation + fastVariation) * windVariation;
  return Math.max(0.5, baseWindSpeed + noise);
}

export function calculateWindDirection(time: number): Vector3 {
  const xOffset = Math.sin(time * 0.1) * 0.15;
  const yOffset = Math.sin(time * 0.15) * 0.05 + 0.1;
  const zOffset = Math.cos(time * 0.08) * 0.1;
  return new Vector3(1 + xOffset, yOffset, zOffset).normalize();
}

export function calculateLift(
  relativeVelocity: Vector3,
  kiteAngle: number,
  windSpeed: number
): Vector3 {
  const { liftCoefficient } = PHYSICS_CONFIG;
  const speed = relativeVelocity.length();
  if (speed < 0.1) return new Vector3(0, 0, 0);
  
  const angleOfAttack = kiteAngle + Math.PI / 6;
  const liftMagnitude = liftCoefficient * windSpeed * windSpeed * Math.sin(angleOfAttack) * 5;
  
  const liftDir = new Vector3(
    -relativeVelocity.z,
    1,
    relativeVelocity.x
  ).normalize();
  
  return liftDir.multiplyScalar(Math.max(0, liftMagnitude));
}

export function calculateDrag(
  relativeVelocity: Vector3,
  windSpeed: number
): Vector3 {
  const { dragCoefficient } = PHYSICS_CONFIG;
  const speed = relativeVelocity.length();
  if (speed < 0.1) return new Vector3(0, 0, 0);
  
  const dragMagnitude = dragCoefficient * speed * windSpeed * 2;
  return relativeVelocity.clone().normalize().multiplyScalar(-dragMagnitude);
}

export function calculateSpringForce(
  kitePosition: Vector3,
  targetLineLength: number,
  velocity: Vector3,
  lineBroken: boolean
): { force: Vector3; tension: number } {
  if (lineBroken) {
    return { force: new Vector3(0, 0, 0), tension: 0 };
  }
  
  const { springConstant, dampingConstant } = PHYSICS_CONFIG;
  
  const lineDir = kitePosition.clone().sub(PLAYER_POSITION);
  const currentLength = lineDir.length();
  
  if (currentLength < 0.1) {
    return { force: new Vector3(0, 0, 0), tension: 0 };
  }
  
  lineDir.normalize();
  
  const extension = currentLength - targetLineLength;
  const springForce = lineDir.clone().multiplyScalar(-extension * springConstant);
  
  const velocityAlongLine = velocity.dot(lineDir);
  const dampingForce = lineDir.clone().multiplyScalar(-velocityAlongLine * dampingConstant);
  
  const totalForce = springForce.add(dampingForce);
  const tension = Math.abs(extension * springConstant + velocityAlongLine * dampingConstant);
  
  return { force: totalForce, tension };
}

export function calculateGravity(): Vector3 {
  return new Vector3(0, -PHYSICS_CONFIG.gravity * PHYSICS_CONFIG.kiteMass, 0);
}

export function calculateWindForce(windSpeed: number, windDirection: Vector3): Vector3 {
  return windDirection.clone().multiplyScalar(windSpeed * 3);
}

export function updateLineLength(
  currentLength: number,
  reelInput: number,
  dt: number
): number {
  const { minLineLength, maxLineLength, reelSpeed } = PHYSICS_CONFIG;
  const delta = reelInput * reelSpeed * dt;
  return Math.max(minLineLength, Math.min(maxLineLength, currentLength - delta));
}

export function applyHorizontalControl(
  force: Vector3,
  horizontalInput: number,
  windSpeed: number
): Vector3 {
  if (Math.abs(horizontalInput) < 0.1) return force;
  
  const controlForce = horizontalInput * windSpeed * 2;
  return force.add(new Vector3(0, 0, controlForce));
}

export function verletIntegration(
  position: Vector3,
  prevPosition: Vector3,
  force: Vector3,
  dt: number,
  mass: number
): Vector3 {
  const acceleration = force.clone().divideScalar(mass);
  const newPos = position.clone()
    .multiplyScalar(2)
    .sub(prevPosition)
    .add(acceleration.multiplyScalar(dt * dt));
  
  if (newPos.y < 0.5) {
    newPos.y = 0.5;
  }
  
  return newPos;
}

export function calculateKiteRotation(
  position: Vector3,
  velocity: Vector3,
  horizontalInput: number,
  time: number
): Euler {
  const toPlayer = PLAYER_POSITION.clone().sub(position).normalize();
  
  const yaw = Math.atan2(toPlayer.x, toPlayer.z);
  const pitch = Math.asin(Math.max(-0.9, Math.min(0.9, toPlayer.y))) + 0.3;
  const baseRoll = Math.sin(time * 2) * 0.1;
  const controlRoll = horizontalInput * 0.5;
  const roll = baseRoll - controlRoll;
  
  return new Euler(pitch, yaw, roll);
}

export function getPlayerPosition(): Vector3 {
  return PLAYER_POSITION.clone();
}
