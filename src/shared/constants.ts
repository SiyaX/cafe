import type { AppSettings } from "./types";
import { AnimationType, type PetConfig } from "./pet";

export const PET_WINDOW_HEIGHT = 220;
export const TOOLBAR_WIDTH = 300;
export const TOOLBAR_HEIGHT = 200;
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
  sprite: {
    idle: "boss_sit",
    walk: ["boss_walk1", "boss_walk2"],
    frameDurationMs: 220,
    targetHeight: 80
  },
  movement: {
    speedPixelsPerSecond: 90,
    idleDurationMs: {
      min: 1800,
      max: 4200
    },
    movingDurationMs: {
      min: 2400,
      max: 6200
    }
  }
};
