import type { Bounds } from "@/shared";
import type { Pet } from "@/engine/pet";

export interface Behavior {
  readonly name: string;
  enter: (pet: Pet) => void;
  update: (pet: Pet, deltaSeconds: number, bounds: Bounds) => void;
  exit?: (pet: Pet) => void;
}

export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
