import type { PetBehavior } from "./sprite";

export interface PetMovementConfig {
    speedPixelsPerSecond: number;
    durationMs: {
      min: number;
      max: number;
    };
  }
  
  export interface PetSpriteConfig {
    textures: string[];
    enterTextures?: string[];
    exitTextures?: string[];
    frameDurationMs: number;
  }

  export enum AnimationType {
    Sprite = "sprite-animated",
    Circle = "procedural-circle",
  }
  
  export interface ProceduralCirclePetConfig {
    id: string;
    type: AnimationType.Circle;
    displayName: string;
    visual: {
      radius: number;
      color: string;
    }
    states: Record<PetStateType, PetStateConfig>;
  }
  
  export enum PetStateType {
    Idle = "idle",
    Walk = "walk",
  }

  export interface PetStateConfig {
    type: PetStateType;
    sprite: PetSpriteConfig;
    /** Movement configuration of the behavior */
    movement: PetMovementConfig;
    /**
     * Optional runtime executor. Not present in JSON configs — Pet wires
     * IdleBehavior / MovingBehavior in code.
     */
    behavior?: PetBehavior;
  }

  export interface SpriteAnimatedPetConfig {
    id: string;
    type: AnimationType.Sprite;
    displayName: string;
    states: Record<PetStateType, PetStateConfig>;
    visual: {
      targetHeight: number;
      targetWidth?: number;
    }
  }
  
  export type PetConfig = ProceduralCirclePetConfig | SpriteAnimatedPetConfig;
