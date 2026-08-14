import type { EventBus } from "../event-bus";
import type { EngineEvents } from "./types";
import { AnimationType, PetStateType, type Bounds, type HorizontalAnchor, type PetConfig, type Vec2, PetBehavior } from "@/shared";
import { IdleBehavior } from "./idle-behavior";
import { MovingBehavior } from "./moving-behavior";
import { StateMachine } from "../state-machine";

export class Pet {
  readonly position: Vec2;
  readonly velocity: Vec2 = { x: 0, y: 0 };
  visualSize: Bounds;
  readonly states: Record<PetStateType, PetBehavior> = {
    [PetStateType.Idle]: new IdleBehavior(),
    [PetStateType.Walk]: new MovingBehavior()
  };

  readonly stateMachine: StateMachine;
  constructor(readonly config: PetConfig, private readonly eventBus: EventBus<EngineEvents>, bounds: Bounds) {
    this.position = {
      x: bounds.width,
      y: bounds.height
    };
    this.visualSize = Pet.computeInitialVisualSize(config);
    this.stateMachine = new StateMachine(this, this.states[PetStateType.Idle]);
  }

  private static computeInitialVisualSize(config: PetConfig): Bounds {
    switch (config.type) {
      case AnimationType.Circle:
        return {
          width: config.visual.radius * 2,
          height: config.visual.radius * 2
        };
      case AnimationType.Sprite:
        // Provisional square footprint; RenderSystem will refine width based on
        // the actual texture aspect ratio once assets are loaded.
        return {
          width: config.visual.targetWidth ?? config.visual.targetHeight,
          height: config.visual.targetHeight
        };
    }
  }

  updateMovement(deltaSeconds: number, bounds: Bounds): void {
    this.position.y = bounds.height;
    this.stateMachine.update(deltaSeconds, bounds);
  }

  setHorizontalAnchor(anchor: HorizontalAnchor): void {
    const width = window.innerWidth;
    if (anchor === "left") {
      this.position.x = this.visualSize.width + 24;
    } else if (anchor === "right") {
      this.position.x = width;
    } else {
      this.position.x = width / 2 + this.visualSize.width / 2;
    }
  }

  setVisualSize(size: Bounds): void {
    this.visualSize = size;
  }

  notifyStateChanged(state: string): void {
    this.eventBus.emit("pet:state-changed", {
      petId: this.config.id,
      state
    });
  }
}
