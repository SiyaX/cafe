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

export type RendererWindowKind = "pet" | "toolbar" | "settings" | "reward";

/** Payload sent to the fullscreen reward overlay window. */
export interface RevealedReward {
  src: string;
  displayName: string;
}
