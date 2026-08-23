import type { Bounds } from "./setting";
import type { PetStateType } from "./pet";

/**
 * Runtime sprite animation state lives in the engine (Pixi types).
 * Shared only describes behavior contracts so the Electron main process
 * can compile this module without Vite/Pixi imports.
 */
export interface PetBehavior {
  readonly name: PetStateType;
  enter(pet: unknown): void;
  update(pet: unknown, deltaSeconds: number, bounds: Bounds): void;
  exit?(pet: unknown): void;
}

export type Behavior = PetBehavior;
export type StateType = PetStateType;
