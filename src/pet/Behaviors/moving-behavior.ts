import type { Bounds } from "../../shared/types";
import type { Behavior } from "../behavior";
import { randomRange } from "../behavior";
import type { Pet } from "../pet";

export class MovingBehavior implements Behavior {
  readonly name = "moving";
  private remainingSeconds = 0;

  enter(pet: Pet): void {
    const direction = Math.random() > 0.5 ? 1 : -1;
    pet.velocity.x = pet.config.movement.speedPixelsPerSecond * direction;
    this.remainingSeconds =
      randomRange(pet.config.movement.movingDurationMs.min, pet.config.movement.movingDurationMs.max) / 1000;
  }

  update(pet: Pet, deltaSeconds: number, bounds: Bounds): void {
    this.remainingSeconds -= deltaSeconds;
    pet.position.x += pet.velocity.x * deltaSeconds;

    const minX = pet.visualSize.width;
    const maxX = Math.max(minX, bounds.width);

    if (pet.position.x <= minX || pet.position.x >= maxX) {
      pet.position.x = Math.min(Math.max(pet.position.x, minX), maxX);
      pet.velocity.x *= -1;
    }

    if (this.remainingSeconds <= 0) {
      pet.stateMachine.transitionTo(pet.behaviors.idle);
    }
  }
}
