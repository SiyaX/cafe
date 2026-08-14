import type { Bounds } from "@/shared";
import type { Behavior, StateType } from "@/shared/sprite";
import type { Pet } from "@/engine/pet/pet";

export class StateMachine {
  private currentBehavior: Behavior;

  constructor(
    private readonly object: Pet,
    initialBehavior: Behavior
  ) {
    this.currentBehavior = initialBehavior;
    this.currentBehavior.enter(this.object);
  }

  get currentState(): StateType {
    return this.currentBehavior.name;
  }

  transitionTo(nextBehavior: Behavior): void {
    if (this.currentBehavior.name === nextBehavior.name) {
      return;
    }

    this.currentBehavior.exit?.(this.object);
    this.currentBehavior = nextBehavior;
    this.currentBehavior.enter(this.object);
    this.object.notifyStateChanged(this.currentBehavior.name);
  }

  update(deltaSeconds: number, bounds: Bounds): void {
    this.currentBehavior.update(this.object, deltaSeconds, bounds);
  }
}
