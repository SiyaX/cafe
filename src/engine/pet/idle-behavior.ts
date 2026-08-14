import { PetStateType, type Bounds } from "@/shared";
import { type PetBehavior } from "@/shared/sprite";
import type { Pet } from "@/engine/pet/pet";
import { randomRange } from "@/utils";

export class IdleBehavior implements PetBehavior {
  readonly name = PetStateType.Idle;
  private remainingSeconds = 0;

  enter(pet: Pet): void {
    const { movement } = pet.config.states[this.name];
    pet.velocity.x = 0;
    this.remainingSeconds =
      randomRange(movement.durationMs.min, movement.durationMs.max) / 1000;
  }

  update(pet: Pet, deltaSeconds: number, _bounds: Bounds): void {
    this.remainingSeconds -= deltaSeconds;
    if (this.remainingSeconds <= 0) {
      pet.stateMachine.transitionTo(pet.states[PetStateType.Walk]);
    }
  }
}
