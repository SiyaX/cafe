import type { Bounds } from "@/shared";
import type { Behavior } from "@/engine/behavior";
import type { Pet } from "@/engine/pet/pet";

export class StateMachine {
  private currentBehavior: Behavior;

  constructor(
    private readonly pet: Pet,
    initialBehavior: Behavior
  ) {
    this.currentBehavior = initialBehavior;
    this.currentBehavior.enter(this.pet);
  }

  get currentState(): string {
    return this.currentBehavior.name;
  }

  transitionTo(nextBehavior: Behavior): void {
    if (this.currentBehavior.name === nextBehavior.name) {
      return;
    }

    this.currentBehavior.exit?.(this.pet);
    this.currentBehavior = nextBehavior;
    this.currentBehavior.enter(this.pet);
    this.pet.notifyStateChanged(this.currentBehavior.name);
  }

  update(deltaSeconds: number, bounds: Bounds): void {
    this.currentBehavior.update(this.pet, deltaSeconds, bounds);
  }
}
