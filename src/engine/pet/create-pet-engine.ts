import { AnimationSystem } from "../animation-system";
import { AssetManager } from "../asset-manager";
import { Engine } from "../engine";
import { MovementSystem } from "../movement-system";
import { RenderSystem } from "../render-system";
import { EventBus } from "../event-bus";
import { Pet } from "./pet";
import type { AppSettings, CafeStaffMember, PetConfig } from "@/shared";
import type { EngineEvents, PetEngineRuntime } from "./types";

export function createPetEngine(
  host: HTMLElement,
  settings: AppSettings
): PetEngineRuntime {
  const eventBus = new EventBus<EngineEvents>();
  const assetManager = new AssetManager();
  const pets: Pet[] = [];

  const engine = new Engine();
  const renderSystem = new RenderSystem(host, pets, settings, assetManager, eventBus);

  // register the systems, order matters
  engine.registerSystem(new MovementSystem(pets, () => ({
    width: host.clientWidth,
    height: host.clientHeight
  })));
  engine.registerSystem(new AnimationSystem());
  engine.registerSystem(renderSystem);

  return {
    engine,
    renderSystem,
    eventBus,
    addStaff: async (staff: CafeStaffMember, petConfig: PetConfig) => {
      if (pets.some((pet) => pet.config.id === staff.id)) {
        return;
      }

      const pet = new Pet(
        {
          ...petConfig,
          id: staff.id
        },
        eventBus,
        {
          width: host.clientWidth,
          height: host.clientHeight
        }
      );
      await renderSystem.addPet(pet);
    },
    removeStaff: (staffId: string) => {
      renderSystem.removePet(staffId);
    }
  };
}
