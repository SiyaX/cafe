import { Application, Container, Graphics, Sprite, type Texture } from "pixi.js";
import type { Pet } from "@/engine/pet";
import { AnimationType, type AppSettings, type SpriteAnimatedPetConfig } from "../shared";
import type { AssetManager } from "./asset-manager";
import type { System } from "../shared/system";

interface SpriteAnimationState {
  sprite: Sprite;
  idleTexture: Texture;
  walkTextures: Texture[];
  frameDurationSeconds: number;
  frameIndex: number;
  elapsedSeconds: number;
  targetHeight: number;
}

export class RenderSystem implements System {
  readonly name = "RenderSystem";

  private app: Application | null = null;
  private readonly petContainers = new Map<Pet, Container>();
  private readonly spriteStates = new Map<Pet, SpriteAnimationState>();

  constructor(
    private readonly host: HTMLElement,
    private readonly pets: Pet[],
    private settings: AppSettings,
    private readonly assetManager: AssetManager
  ) {}

  async start(): Promise<void> {
    this.app = new Application();
    await this.app.init({
      resizeTo: this.host,
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1
    });

    this.host.appendChild(this.app.canvas);

    for (const pet of this.pets) {
      const petContainer = new Container();
      const display = await this.createPetDisplay(pet);
      petContainer.addChild(display);
      this.petContainers.set(pet, petContainer);
      this.app.stage.addChild(petContainer);
    }

    this.applySettings(this.settings);
    this.update(0);
  }

  update(deltaSeconds: number): void {
    for (const [pet, petContainer] of this.petContainers) {
      petContainer.x = pet.position.x;
      petContainer.y = pet.position.y;

      const spriteState = this.spriteStates.get(pet);
      if (spriteState) {
        this.updateSpriteAnimation(pet, spriteState, deltaSeconds);
      }
    }
  }

  stop(): void {
    this.app?.destroy(true);
    this.app = null;
    this.petContainers.clear();
    this.spriteStates.clear();
  }

  applySettings(settings: AppSettings): void {
    this.settings = settings;
    this.placePets();
  }

  private placePets(): void {
    const spacing = Math.max(...this.pets.map((pet) => pet.visualSize.width)) + 24;
    const centerIndex = (this.pets.length - 1) / 2;

    this.pets.forEach((pet, index) => {
      pet.setHorizontalAnchor(this.settings.petPosition.horizontalAnchor);

      const offset = (index - centerIndex) * spacing;
      const minX = pet.visualSize.width;
      const maxX = Math.max(minX, this.host.clientWidth);
      pet.position.x = Math.min(Math.max(pet.position.x + offset, minX), maxX);
    });
  }

  /**
   * Create a display for an element, could be a pet or a test element.
   * @param pet 
   * @returns 
   */
  private async createPetDisplay(pet: Pet): Promise<Container> {
    switch (pet.config.type) {
      case AnimationType.Circle:
        return this.createProceduralCircle(pet);
      case AnimationType.Sprite:
        return this.createSpriteAnimated(pet, pet.config);
      default:
        throw new Error(`Unknown pet type`);
    }
  }

  private createProceduralCircle(pet: Pet): Graphics {
    if (pet.config.type !== "procedural-circle") {
      throw new Error("Expected procedural-circle config");
    }
    const radius = pet.config.radius;

    return new Graphics()
      .circle(-radius, -radius, radius)
      .fill(pet.config.color)
      .circle(-radius - radius * 0.32, -radius - radius * 0.18, radius * 0.16)
      .circle(-radius + radius * 0.32, -radius - radius * 0.18, radius * 0.16)
      .fill("#172026")
      .circle(-radius, -radius + radius * 0.22, radius * 0.1)
      .fill("#172026");
  }

  /**
   * Create a display container for a sprite-animated pet.
   */
  private async createSpriteAnimated(pet: Pet, config: SpriteAnimatedPetConfig): Promise<Container> {
    const { sprite: spriteConfig } = config;
    const [idleTexture, ...walkTextures] = await Promise.all([
      this.assetManager.loadSpriteTexture(spriteConfig.idle),
      ...spriteConfig.walk.map((key) => this.assetManager.loadSpriteTexture(key))
    ]);

    // Wrap the sprite in a container so we can freely use container.scale.x for
    // horizontal flipping while sprite.scale is reserved for per-texture
    // aspect-preserving normalization.
    const wrapper = new Container();
    const sprite = new Sprite(idleTexture);
    // Anchor so that (0,0) is the bottom-center of the pet, matching pet.position.
    sprite.anchor.set(0.5, 1);
    wrapper.addChild(sprite);

    const targetHeight = spriteConfig.targetHeight;
    RenderSystem.applyAspectPreservingScale(sprite, idleTexture, targetHeight);

    pet.setVisualSize({
      width: (idleTexture.width / idleTexture.height) * targetHeight,
      height: targetHeight
    });

    this.spriteStates.set(pet, {
      sprite,
      idleTexture,
      walkTextures,
      frameDurationSeconds: Math.max(spriteConfig.frameDurationMs, 16) / 1000,
      frameIndex: 0,
      elapsedSeconds: 0,
      targetHeight
    });

    return wrapper;
  }

  private static applyAspectPreservingScale(sprite: Sprite, texture: Texture, targetHeight: number): void {
    const scale = targetHeight / texture.height;
    sprite.scale.set(scale, scale);
  }

  private updateSpriteAnimation(pet: Pet, state: SpriteAnimationState, deltaSeconds: number): void {
    const petState = pet.stateMachine.currentState;

    // Flip via the wrapper container so per-texture aspect scaling on the sprite
    // itself stays untouched (avoiding the earlier stretch bug).
    const wrapper = state.sprite.parent as Container | null;
    if (wrapper && pet.velocity.x !== 0) {
      const currentAbs = Math.abs(wrapper.scale.x) || 1;
      wrapper.scale.x = pet.velocity.x >= 0 ? -currentAbs : currentAbs;
    }

    const setTexture = (texture: Texture): void => {
      if (state.sprite.texture !== texture) {
        state.sprite.texture = texture;
        RenderSystem.applyAspectPreservingScale(state.sprite, texture, state.targetHeight);
      }
    };

    if (petState !== "moving" || state.walkTextures.length === 0) {
      setTexture(state.idleTexture);
      state.elapsedSeconds = 0;
      state.frameIndex = 0;
      return;
    }

    state.elapsedSeconds += deltaSeconds;
    if (state.elapsedSeconds >= state.frameDurationSeconds) {
      state.elapsedSeconds -= state.frameDurationSeconds;
      state.frameIndex = (state.frameIndex + 1) % state.walkTextures.length;
    }

    setTexture(state.walkTextures[state.frameIndex]);
  }
}
