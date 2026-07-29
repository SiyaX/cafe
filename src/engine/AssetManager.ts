import type { PetConfig } from "../shared/types";

export class AssetManager {
  constructor(private readonly getPetConfig: () => Promise<PetConfig>) {}

  async loadDefaultPetConfig(): Promise<PetConfig> {
    return this.getPetConfig();
  }
}
