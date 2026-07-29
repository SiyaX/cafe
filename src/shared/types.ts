export type PetLayerMode = "alwaysAbove" | "alwaysBelow";

export type HorizontalAnchor = "left" | "center" | "right";

export interface PetPositionSettings {
  bottomOffset: number;
  horizontalAnchor: HorizontalAnchor;
}

export interface AppSettings {
  petLayerMode: PetLayerMode;
  petPosition: PetPositionSettings;
}

export interface PetConfig {
  id: string;
  type: "procedural-circle";
  displayName: string;
  radius: number;
  color: string;
  movement: {
    speedPixelsPerSecond: number;
    idleDurationMs: {
      min: number;
      max: number;
    };
    movingDurationMs: {
      min: number;
      max: number;
    };
  };
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface Bounds {
  width: number;
  height: number;
}

export interface SettingsPatch {
  petLayerMode?: PetLayerMode;
  petPosition?: Partial<PetPositionSettings>;
}

export type RendererWindowKind = "pet" | "toolbar" | "settings";
