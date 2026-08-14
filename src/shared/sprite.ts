import type { Pet } from "@/engine/pet/pet";
import type { Sprite, Texture } from "pixi.js";
import type { Bounds } from "./types";
import { PetStateType } from "./pet";

export interface SpriteAnimationState {
    sprite: Sprite;
    idleTextures: Texture[];
    walkTextures: Texture[];
    frameDurationSeconds: number;
    frameIndex: number;
    elapsedSeconds: number;
    targetHeight: number;
}
  
export type Behavior = PetBehavior;
export type StateType = PetStateType;
  
export interface PetBehavior {
    readonly name: PetStateType;
    enter: (pet: Pet) => void;
    update: (pet: Pet, deltaSeconds: number, bounds: Bounds) => void;
    exit?: (pet: Pet) => void;
}