import type { AppSettings, PetConfig } from "./types";

export const PET_WINDOW_HEIGHT = 220;
export const TOOLBAR_WIDTH = 600;
export const TOOLBAR_HEIGHT = 400;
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
  id: "default-circle",
  type: "procedural-circle",
  displayName: "Default Circle",
  radius: 42,
  color: "#ff6f61",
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
