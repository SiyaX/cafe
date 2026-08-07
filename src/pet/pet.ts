import type { EventBus } from "../engine/event-bus";
import type { EngineEvents } from "../engine/create-pet-engine";
import { AnimationType, type Bounds, type HorizontalAnchor, type PetConfig, type Vec2 } from "../shared";
import { IdleBehavior } from "./Behaviors/idle-behavior";
import { MovingBehavior } from "./Behaviors/moving-behavior";
import { StateMachine } from "./state-machine";

export class Pet {
  readonly position: Vec2;
  readonly velocity: Vec2 = { x: 0, y: 0 };
  visualSize: Bounds;
  readonly behaviors = {
    idle: new IdleBehavior(),
    moving: new MovingBehavior()
  };
  readonly stateMachine: StateMachine;

  constructor(
    readonly config: PetConfig,
    private readonly eventBus: EventBus<EngineEvents>,
    bounds: Bounds
  ) {
    this.position = {
      x: bounds.width,
      y: bounds.height
    };
    this.visualSize = Pet.computeInitialVisualSize(config);
    this.stateMachine = new StateMachine(this, this.behaviors.idle);
  }

  private static computeInitialVisualSize(config: PetConfig): Bounds {
    switch (config.type) {
      case AnimationType.Circle:
        return {
          width: config.radius * 2,
          height: config.radius * 2
        };
      case AnimationType.Sprite:
        // Provisional square footprint; RenderSystem will refine width based on
        // the actual texture aspect ratio once assets are loaded.
        return {
          width: config.sprite.targetHeight,
          height: config.sprite.targetHeight
        };
    }
  }

  update(deltaSeconds: number, bounds: Bounds): void {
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
