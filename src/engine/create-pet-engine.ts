import { AnimationSystem } from "./animation-system";
import { AssetManager } from "./asset-manager";
import { Engine } from "./engine";
import { MovementSystem } from "./movement-system";
import { RenderSystem } from "./render-system";
import { EventBus } from "./event-bus";
import { Pet } from "@/engine/pet";
import type { AppSettings, PetConfig } from "../shared";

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

export async function createPetEngine(
  host: HTMLElement,
  settings: AppSettings,
  loadPetConfig: () => Promise<PetConfig>
): Promise<PetEngineRuntime> {
  const eventBus = new EventBus<EngineEvents>();
  const assetManager = new AssetManager(loadPetConfig);
  const petConfig = await assetManager.loadDefaultPetConfig();
  const pets = [ new Pet(
      {
        ...petConfig,
        id: `${petConfig.id}-1`
      },
      eventBus,
      {
        width: host.clientWidth,
        height: host.clientHeight
      }
    ) ] ;

  const engine = new Engine();
  const renderSystem = new RenderSystem(host, pets, settings, assetManager);

  engine.registerSystem(new MovementSystem(pets, () => ({
    width: host.clientWidth,
    height: host.clientHeight
  })));
  engine.registerSystem(new AnimationSystem());
  engine.registerSystem(renderSystem);

  return {
    engine,
    renderSystem,
    eventBus
  };
}
