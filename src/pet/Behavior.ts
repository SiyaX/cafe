import type { Bounds } from "../shared/types";
import type { Pet } from "./Pet";

export interface Behavior {
  readonly name: string;
  enter: (pet: Pet) => void;
  update: (pet: Pet, deltaSeconds: number, bounds: Bounds) => void;
  exit?: (pet: Pet) => void;
}

export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
