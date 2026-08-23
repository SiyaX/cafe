/**
 * Cafe simulation state owned by the main-process CafeService.
 *
 * Staff presence is session-scoped: who is currently on duty (and therefore
 * visible in the pet window). Income and assets persist across launches.
 */

import { PetConfig } from "./pet";

export type StaffRole = "boss" | "staff";

export interface CafeStaffMember {
  id: string;
  role: StaffRole;
  displayName: string;
  /** PetConfig.id used by the renderer to load sprites / movement. */
  petConfigId: string;
}

export interface CafeAssets {
  items: Record<string, number>;
}

export interface CafeState {
  /** Staff currently clocked in (visible as pets). */
  onDuty: CafeStaffMember[];
  income: number;
  assets: CafeAssets;
}

export const EMPTY_CAFE_STATE: CafeState = {
  onDuty: [],
  income: 0,
  assets: { items: {} }
};

export const getStaff = (pet: PetConfig): CafeStaffMember => {
  return {
    id: pet.id,
    role: pet.id === "boss" ? "boss" : "staff",
    displayName: pet.displayName,
    petConfigId: pet.id
  }
}

