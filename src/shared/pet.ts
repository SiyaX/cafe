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

  export const PETS_CONFIG: PetConfig[] = [
    {
      id: "boss",
      type: AnimationType.Sprite,
      displayName: "Boss",
      visual: {
        targetHeight: 140
      },
      states: {
        idle: {
          type: PetStateType.Idle,
          sprite: {
            textures: ["boss_sit"],
            frameDurationMs: 220
          },
          movement: {
            speedPixelsPerSecond: 0,
            durationMs: {
              min: 1800,
              max: 4200
            }
          }
        },
        walk: {
          type: PetStateType.Walk,
          sprite: {
            textures: ["boss_walk1", "boss_walk2"],
            frameDurationMs: 220
          },
          movement: {
            speedPixelsPerSecond: 90,
            durationMs: {
              min: 2400,
              max: 6200
            }
          }
        }
      },
    },
    {
      id: "pupu",
      type: AnimationType.Sprite,
      displayName: "噗噗",
      visual: {
        targetHeight: 100
      },
      states: {
        idle: {
          type: PetStateType.Idle,
          sprite: {
            textures: ["pupu_sit"],
            frameDurationMs: 220
          },
          movement: {
            speedPixelsPerSecond: 0,
            durationMs: {
              min: 1800,
              max: 4200
            }
          }
        },
        walk: {
          type: PetStateType.Walk,
          sprite: {
            textures: ["pupu_walk1", "pupu_walk2"],
            frameDurationMs: 220
          },
          movement: {
            speedPixelsPerSecond: 90,
            durationMs: {
              min: 2400,
              max: 6200
            }
          }
        }
      },
    },
    {
      id: "qiqi",
      type: AnimationType.Sprite,
      displayName: "奇奇",
      visual: {
        targetHeight: 140
      },
      states: {
        idle: {
          type: PetStateType.Idle,
          sprite: {
            textures: ["qiqi_sit"],
            frameDurationMs: 220
          },
          movement: {
            speedPixelsPerSecond: 0,
            durationMs: {
              min: 1800,
              max: 4200
            }
          }
        },
        walk: {
          type: PetStateType.Walk,
          sprite: {
            textures: ["qiqi_walk1", "qiqi_walk2"],
            frameDurationMs: 220
          },
          movement: {
            speedPixelsPerSecond: 90,
            durationMs: {
              min: 2400,
              max: 6200
            }
          }
        }
      },
    },
  ];
