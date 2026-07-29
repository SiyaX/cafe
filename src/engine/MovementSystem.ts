import type { Pet } from "../pet/Pet";
import type { Bounds } from "../shared/types";
import type { System } from "./System";

export class MovementSystem implements System {
  readonly name = "MovementSystem";

  constructor(
    private readonly pets: Pet[],
    private readonly getBounds: () => Bounds
  ) {}

  update(deltaSeconds: number): void {
    const bounds = this.getBounds();
    for (const pet of this.pets) {
      pet.update(deltaSeconds, bounds);
    }
  }
}
