import { AppSettings } from "./setting";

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