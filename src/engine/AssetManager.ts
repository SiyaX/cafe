import { Assets, type Texture } from "pixi.js";
import type { PetConfig } from "../shared";

const spriteUrlMap = import.meta.glob<string>("../../assets/sprites/*.png", {
  eager: true,
  import: "default",
  query: "?url"
});

function buildSpriteRegistry(): Record<string, string> {
  const registry: Record<string, string> = {};
  for (const [path, url] of Object.entries(spriteUrlMap)) {
    const match = path.match(/([^/]+)\.png$/);
    if (match) {
      registry[match[1]] = url;
    }
  }
  return registry;
}

export class AssetManager {
  private readonly spriteRegistry = buildSpriteRegistry();

  constructor(private readonly getPetConfig: () => Promise<PetConfig>) {}

  async loadDefaultPetConfig(): Promise<PetConfig> {
    return this.getPetConfig();
  }

  resolveSpriteUrl(key: string): string {
    const url = this.spriteRegistry[key];
    if (!url) {
      throw new Error(`Sprite asset not found: ${key}`);
    }
    return url;
  }

  async loadSpriteTexture(key: string): Promise<Texture> {
    const url = this.resolveSpriteUrl(key);
    return (await Assets.load(url)) as Texture;
  }
}
