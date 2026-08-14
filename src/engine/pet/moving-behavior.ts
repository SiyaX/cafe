import { type Bounds, type PetBehavior, PetStateType } from "@/shared";
import type { Pet } from "@/engine/pet/pet";
import { randomRange } from "@/utils";

export class MovingBehavior implements PetBehavior {
  readonly name = PetStateType.Walk;
  private remainingSeconds = 0;

  enter(pet: Pet): void {
    const direction = Math.random() > 0.5 ? 1 : -1;
    const { movement } = pet.config.states[this.name];
    pet.velocity.x = movement.speedPixelsPerSecond * direction;
    this.remainingSeconds =
      randomRange(movement.durationMs.min, movement.durationMs.max) / 1000;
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
      pet.stateMachine.transitionTo(pet.states.idle);
    }
  }
}
