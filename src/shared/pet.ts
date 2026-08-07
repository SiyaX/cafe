
export interface PetMovementConfig {
    speedPixelsPerSecond: number;
    idleDurationMs: {
      min: number;
      max: number;
    };
    movingDurationMs: {
      min: number;
      max: number;
    };
  }
  
  export interface PetSpriteConfig {
    idle: string;
    walk: string[];
    frameDurationMs: number;
    targetHeight: number;
  }
  export enum AnimationType {
    Sprite = "sprite-animated",
    Circle = "procedural-circle",
  }
  
  export interface ProceduralCirclePetConfig {
    id: string;
    type: AnimationType.Circle;
    displayName: string;
    radius: number;
    color: string;
    movement: PetMovementConfig;
  }
  
  export interface SpriteAnimatedPetConfig {
    id: string;
    type: AnimationType.Sprite;
    displayName: string;
    sprite: PetSpriteConfig;
    movement: PetMovementConfig;
  }
  
  export type PetConfig = ProceduralCirclePetConfig | SpriteAnimatedPetConfig;
  