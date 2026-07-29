import { Application, Container, Graphics } from "pixi.js";
import type { Pet } from "../pet/Pet";
import type { AppSettings } from "../shared/types";
import type { System } from "./System";

export class RenderSystem implements System {
  readonly name = "RenderSystem";

  private app: Application | null = null;
  private readonly petContainers = new Map<Pet, Container>();

  constructor(
    private readonly host: HTMLElement,
    private readonly pets: Pet[],
    private settings: AppSettings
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
      petContainer.addChild(this.createPetDisplay(pet));
      this.petContainers.set(pet, petContainer);
      this.app.stage.addChild(petContainer);
    }

    this.applySettings(this.settings);
    this.update();
  }

  update(): void {
    for (const [pet, petContainer] of this.petContainers) {
      petContainer.x = pet.position.x;
      petContainer.y = pet.position.y;
    }
  }

  stop(): void {
    this.app?.destroy(true);
    this.app = null;
    this.petContainers.clear();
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

  private createPetDisplay(pet: Pet): Graphics {
    switch (pet.config.type) {
      case "procedural-circle":
        return this.createProceduralCircle(pet);
    }
  }

  private createProceduralCircle(pet: Pet): Graphics {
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
}
