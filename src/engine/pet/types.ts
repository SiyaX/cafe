import { Engine } from "../engine";
import { EventBus } from "../event-bus";
import { RenderSystem } from "../render-system";

export interface EngineEvents {
    "pet:state-changed": {
      petId: string;
      state: string;
    };
    "pet:clicked": {
      petId: string;
    };
    "pet:pointer-enter": {
      petId: string;
    };
    "pet:pointer-leave": {
      petId: string;
    };
  }
  
  export interface PetEngineRuntime {
    engine: Engine;
    renderSystem: RenderSystem;
    eventBus: EventBus<EngineEvents>;
  }