import { MathUtils } from "three";

export const tau = Math.PI * 2;

export function noise(index: number) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

export function damp(current: number, target: number, delta: number, speed = 5) {
  return MathUtils.damp(current, target, speed, Math.min(delta, 0.08));
}
