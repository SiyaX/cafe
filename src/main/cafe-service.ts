import { app } from "electron";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  getAchievementsForCoworkers,
  EMPTY_CAFE_STATE,
  getStaff,
  PETS_CONFIG,
  type AchievementDef,
  type CafeAssets,
  type CafeStaffMember,
  type CafeState
} from "../shared";

/** Temporary test: boss clocks in this many ms after the cafe starts. */
const TEST_BOSS_ATTEND_DELAY_MS = 5000;

interface PersistedCafeState {
  income: number;
  assets: CafeAssets;
}

/**
 * Owns cafe simulation state for the whole app.
 * - Staff attendance / withdrawal (who is currently on duty).
 * - Income and cafe assets (persisted to userData/cafe.json).
 * - Emits appear / disappear so WindowManager can notify the pet window.
 */
export class CafeService {
  private readonly storagePath = join(app.getPath("userData"), "cafe.json");
  private state: CafeState;
  private started = false;
  private attendTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly changeListeners = new Set<(state: CafeState) => void>();
  private readonly appearListeners = new Set<(staff: CafeStaffMember, achievements: AchievementDef[]) => void>();
  private readonly disappearListeners = new Set<(staff: CafeStaffMember) => void>();

  constructor() {
    const persisted = this.readFromDisk();
    this.state = {
      ...EMPTY_CAFE_STATE,
      income: persisted.income,
      assets: persisted.assets,
      onDuty: []
    };
  }

  getState(): CafeState {
    return this.state;
  }

  onChange(listener: (state: CafeState) => void): () => void {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  onStaffAppeared(listener: (staff: CafeStaffMember, achievements: AchievementDef[]) => void): () => void {
    this.appearListeners.add(listener);
    return () => this.appearListeners.delete(listener);
  }

  onStaffDisappeared(listener: (staff: CafeStaffMember) => void): () => void {
    this.disappearListeners.add(listener);
    return () => this.disappearListeners.delete(listener);
  }

  /**
   * Begin the cafe simulation. The first staff clocks in immediately;
   * later arrivals are scheduled after each attend.
   */
  start(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    this.attend(getStaff(PETS_CONFIG[0]));
  }

  stop(): void {
    this.started = false;
    this.clearAttendTimer();
  }

  /** Clock a staff member in. No-op if they are already on duty. */
  attend(staff: CafeStaffMember): CafeState {
    if (this.state.onDuty.some((member) => member.id === staff.id)) {
      return this.state;
    }

    this.state = {
      ...this.state,
      onDuty: [...this.state.onDuty, staff]
    };
    this.emitAppeared(staff);
    this.emitChange();
    this.scheduleNextAttendance();
    return this.state;
  }

  /** Clock a staff member out. No-op if they are not on duty. */
  withdraw(staffId: string): CafeState {
    const staff = this.state.onDuty.find((member) => member.id === staffId);
    if (!staff) {
      return this.state;
    }

    this.state = {
      ...this.state,
      onDuty: this.state.onDuty.filter((member) => member.id !== staffId)
    };
    this.emitDisappeared(staff);
    this.emitChange();
    return this.state;
  }

  addIncome(amount: number): CafeState {
    if (amount === 0) {
      return this.state;
    }

    this.state = {
      ...this.state,
      income: this.state.income + amount
    };
    this.persist();
    this.emitChange();
    return this.state;
  }

  addAsset(itemId: string, count = 1): CafeState {
    if (count <= 0) {
      return this.state;
    }

    const current = this.state.assets.items[itemId] ?? 0;
    this.state = {
      ...this.state,
      assets: {
        items: {
          ...this.state.assets.items,
          [itemId]: current + count
        }
      }
    };
    this.persist();
    this.emitChange();
    return this.state;
  }

  removeAsset(itemId: string, count = 1): CafeState {
    const current = this.state.assets.items[itemId] ?? 0;
    if (count <= 0 || current <= 0) {
      return this.state;
    }

    const next = Math.max(0, current - count);
    const items = { ...this.state.assets.items };
    if (next === 0) {
      delete items[itemId];
    } else {
      items[itemId] = next;
    }

    this.state = {
      ...this.state,
      assets: { items }
    };
    this.persist();
    this.emitChange();
    return this.state;
  }

  /**
   * After someone clocks in, pick a random off-duty pet and book their arrival.
   * Does not schedule withdrawals.
   */
  private scheduleNextAttendance(): void {
    this.clearAttendTimer();
    if (!this.started) {
      return;
    }

    const onDutyIds = new Set(this.state.onDuty.map((member) => member.id));
    const absent = PETS_CONFIG.filter((pet) => !onDutyIds.has(pet.id));
    if (absent.length === 0) {
      return;
    }

    const next = absent[Math.floor(Math.random() * absent.length)];
    if (!next) {
      return;
    }

    this.attendTimer = setTimeout(() => {
      this.attendTimer = null;
      if (!this.started) {
        return;
      }
      this.attend(getStaff(next));
    }, NEXT_ATTEND_DELAY_MS);
  }

  private clearAttendTimer(): void {
    if (this.attendTimer !== null) {
      clearTimeout(this.attendTimer);
      this.attendTimer = null;
    }
  }

  private emitChange(): void {
    for (const listener of this.changeListeners) {
      listener(this.state);
    }
  }

  private emitAppeared(staff: CafeStaffMember): void {
    const achievements = getAchievementsForCoworkers(
      staff.id,
      this.state.onDuty.map((member) => member.id)
    );
    for (const listener of this.appearListeners) {
      listener(staff, achievements);
    }
  }

  private emitDisappeared(staff: CafeStaffMember): void {
    for (const listener of this.disappearListeners) {
      listener(staff);
    }
  }

  private persist(): void {
    const payload: PersistedCafeState = {
      income: this.state.income,
      assets: this.state.assets
    };
    mkdirSync(dirname(this.storagePath), { recursive: true });
    writeFileSync(this.storagePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  }

  private readFromDisk(): PersistedCafeState {
    if (!existsSync(this.storagePath)) {
      return { income: 0, assets: { items: {} } };
    }
    try {
      const parsed = JSON.parse(readFileSync(this.storagePath, "utf8")) as Partial<PersistedCafeState>;
      return {
        income: typeof parsed.income === "number" ? parsed.income : 0,
        assets: parsed.assets?.items ? parsed.assets : { items: {} }
      };
    } catch {
      return { income: 0, assets: { items: {} } };
    }
  }
}
