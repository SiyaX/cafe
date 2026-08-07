import type { Bounds } from "../../shared/types";
import type { Behavior } from "../behavior";
import { randomRange } from "../behavior";
import type { Pet } from "../pet";

export class IdleBehavior implements Behavior {
  readonly name = "idle";
  private remainingSeconds = 0;

  enter(pet: Pet): void {
    pet.velocity.x = 0;
    this.remainingSeconds =
      randomRange(pet.config.movement.idleDurationMs.min, pet.config.movement.idleDurationMs.max) / 1000;
  }

  update(pet: Pet, deltaSeconds: number, _bounds: Bounds): void {
    this.remainingSeconds -= deltaSeconds;
    if (this.remainingSeconds <= 0) {
      pet.stateMachine.transitionTo(pet.behaviors.moving);
    }
  }
}
