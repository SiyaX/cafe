import { Engine } from "../engine";
import { EventBus } from "../event-bus";
import { RenderSystem } from "../render-system";

export interface EngineEvents {
    "pet:state-changed": {
      petId: string;
      state: string;
    };
  }
  
  export interface PetEngineRuntime {
    engine: Engine;
    renderSystem: RenderSystem;
    eventBus: EventBus<EngineEvents>;
  }