import type { AppSettings } from "./types";
import { AnimationType, PetStateType, type PetConfig } from "./pet";

export const PET_WINDOW_HEIGHT = 220;
export const TOOLBAR_WIDTH = 300;
export const TOOLBAR_HEIGHT = 300;
export const TOOLBAR_GAP = 8;
export const SETTINGS_WINDOW_WIDTH = 420;
export const SETTINGS_WINDOW_HEIGHT = 360;

export const DEFAULT_SETTINGS: AppSettings = {
  petLayerMode: "alwaysAbove",
  petPosition: {
    bottomOffset: 0,
    horizontalAnchor: "right"
  }
};

export const DEFAULT_PET_CONFIG: PetConfig = {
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
  }
};
