import { AnimationSystem } from "./AnimationSystem";
import { AssetManager } from "./AssetManager";
import { Engine } from "./Engine";
import { MovementSystem } from "./MovementSystem";
import { RenderSystem } from "./RenderSystem";
import { EventBus } from "./EventBus";
import { Pet } from "../pet/Pet";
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
