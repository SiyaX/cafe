import { Application, Container, Graphics, Rectangle, Sprite, type Texture } from "pixi.js";
import type { Pet } from "@/engine/pet";
import type { EngineEvents } from "@/engine/pet/types";
import {
  AnimationType,
  PetStateType,
  type AppSettings,
  type SpriteAnimatedPetConfig
} from "@/shared";
import type { AssetManager } from "./asset-manager";
import type { EventBus } from "./event-bus";
import type { System } from "../shared/system";

interface SpriteAnimationState {
  sprite: Sprite;
  idleTextures: Texture[];
  walkTextures: Texture[];
  frameDurationSeconds: number;
  frameIndex: number;
  elapsedSeconds: number;
  targetHeight: number;
}

export class RenderSystem implements System {
  readonly name = "RenderSystem";

  private app: Application | null = null;
  /** Bumped on every stop() so an in-flight start() can bail after awaits. */
  private readonly petContainers = new Map<Pet, Container>();
  private readonly spriteStates = new Map<Pet, SpriteAnimationState>();

  constructor(
    private readonly host: HTMLElement,
    private readonly pets: Pet[],
    private settings: AppSettings,
    private readonly assetManager: AssetManager,
    private readonly eventBus: EventBus<EngineEvents>
  ) {}

  private ready = false;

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

    // Accept addPet() from this point; mountPet is idempotent if start() also
    // iterates pets that were pushed while init was in flight.
    this.ready = true;

    for (const pet of [...this.pets]) {
      await this.mountPet(pet);
    }
    this.applySettings(this.settings);
    this.update(0);
  }

  async addPet(pet: Pet): Promise<void> {
    if (this.pets.some((existing) => existing.config.id === pet.config.id)) {
      return;
    }

    this.pets.push(pet);
    console.log("addPet", pet.config);

    if (this.ready) {
      await this.mountPet(pet);
      this.placePets();
    }
  }

  removePet(petId: string): void {
    const index = this.pets.findIndex((pet) => pet.config.id === petId);
    if (index === -1) {
      return;
    }

    const [pet] = this.pets.splice(index, 1);
    if (!pet) {
      return;
    }

    const container = this.petContainers.get(pet);
    if (container) {
      container.destroy({ children: true });
      this.petContainers.delete(pet);
    }
    this.spriteStates.delete(pet);

    if (this.ready) {
      this.placePets();
    }
  }

  private async mountPet(pet: Pet): Promise<void> {
    if (!this.app || this.petContainers.has(pet)) {
      return;
    }

    const petContainer = new Container();
    const display = await this.createPetDisplay(pet);

    petContainer.addChild(display);
    this.enablePetInteraction(pet, petContainer);
    this.petContainers.set(pet, petContainer);
    this.app.stage.addChild(petContainer);
  }

  private enablePetInteraction(pet: Pet, petContainer: Container): void {
    // Pet position is bottom-center; match hit area to the visual footprint.
    const { width, height } = pet.visualSize;
    petContainer.eventMode = "static";
    petContainer.cursor = "pointer";
    petContainer.hitArea = new Rectangle(-width / 2, -height, width, height);

    petContainer.on("pointertap", () => {
      this.eventBus.emit("pet:clicked", { petId: pet.config.id });
    });
    petContainer.on("pointerover", () => {
      this.eventBus.emit("pet:pointer-enter", { petId: pet.config.id });
    });
    petContainer.on("pointerout", () => {
      this.eventBus.emit("pet:pointer-leave", { petId: pet.config.id });
    });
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
    this.ready = false;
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
    if (this.pets.length === 0) {
      return;
    }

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
    const radius = pet.config.visual.radius;

    return new Graphics()
      .circle(-radius, -radius, radius)
      .fill(pet.config.visual.color)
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
    const { states } = config;
    const idleConfig = states[PetStateType.Idle];
    const walkConfig = states[PetStateType.Walk];
    const idleTextures = await Promise.all(idleConfig.sprite.textures.map((texture) => this.assetManager.loadSpriteTexture(texture)));
    const walkTextures = await Promise.all(walkConfig.sprite.textures.map((texture) => this.assetManager.loadSpriteTexture(texture)));

    // Wrap the sprite in a container so we can freely use container.scale.x for
    // horizontal flipping while sprite.scale is reserved for per-texture
    // aspect-preserving normalization.
    const wrapper = new Container();
    const sprite = new Sprite(idleTextures[0]);
    // Anchor so that (0,0) is the bottom-center of the pet, matching pet.position.
    sprite.anchor.set(0.5, 1);
    wrapper.addChild(sprite);

    const targetHeight = config.visual.targetHeight;
    RenderSystem.applyAspectPreservingScale(sprite, idleTextures[0], targetHeight);

    pet.setVisualSize({
      width: (idleTextures[0].width / idleTextures[0].height) * targetHeight,
      height: targetHeight
    });

    this.spriteStates.set(pet, {
      sprite,
      idleTextures,
      walkTextures,
      frameDurationSeconds: Math.max(idleConfig.sprite.frameDurationMs, 16) / 1000,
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

    if (petState !== PetStateType.Walk || state.walkTextures.length === 0) {
      setTexture(state.idleTextures[0]);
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
