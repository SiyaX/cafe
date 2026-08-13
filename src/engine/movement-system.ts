import type { Pet } from "@/engine/pet";
import type { Bounds } from "@/shared";
import type { System } from "@/shared/system";

export class MovementSystem implements System {
  readonly name = "MovementSystem";

  constructor(
    private readonly pets: Pet[],
    private readonly getBounds: () => Bounds
  ) {}

  update(deltaSeconds: number): void {
    const bounds = this.getBounds();
    for (const pet of this.pets) {
      pet.updateMovement(deltaSeconds, bounds);
    }
  }
}
