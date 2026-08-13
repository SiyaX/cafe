import type { Pet } from "@/engine/pet/pet";
import type { Sprite, Texture } from "pixi.js";
import type { Bounds } from "./types";

export interface SpriteAnimationState {
    sprite: Sprite;
    idleTextures: Texture[];
    walkTextures: Texture[];
    frameDurationSeconds: number;
    frameIndex: number;
    elapsedSeconds: number;
    targetHeight: number;
}
  
export interface Behavior {
    readonly name: string;
    enter: (pet: Pet) => void;
    update: (pet: Pet, deltaSeconds: number, bounds: Bounds) => void;
    exit?: (pet: Pet) => void;
  }
  