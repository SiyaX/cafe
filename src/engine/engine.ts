import type { System } from "../shared/system";

/**
 * The Engine core
 * 1. start the systems (movement, sprite, etc)
 * 2. update the system in order each tick by rAF
 * ``` text
 * browser paints / vsync
 *       │
 *       ▼
 *   tick(timestamp)          ← DOMHighResTimeStamp from rAF
 *       │
 *       ├─ if !running → bail
 *       ├─ deltaSeconds = min((now - last) / 1000, 0.1)
 *       ├─ lastTimestamp = now
 *       ├─ for each system: system.update(deltaSeconds)
 *       │     MovementSystem  → move pets
 *       │     AnimationSystem → (placeholder)
 *       │     RenderSystem    → sync Pixi sprites to pet state
 *       └─ requestAnimationFrame(this.tick)  → next frame
 * ```
 */
export class Engine {
  private readonly systems: System[] = [];
  private animationFrameId: number | null = null;
  private lastTimestamp = 0;
  private running = false;
  /** Bumped on stop() so an in-flight start() does not begin the rAF loop. */
  private startGeneration = 0;

  registerSystem(system: System): void {
    this.systems.push(system);
  }

  async start(): Promise<void> {
    if (this.running) {
      return;
    }

    const generation = ++this.startGeneration;

    for (const system of this.systems) {
      await system.start?.();
      if (generation !== this.startGeneration) {
        return;
      }
    }

    this.running = true;
    this.lastTimestamp = performance.now();
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.startGeneration += 1;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }

    for (const system of [...this.systems].reverse()) {
      system.stop?.();
    }

    this.running = false;
    this.animationFrameId = null;
  }

  /**
   * engine render tick
   * lastTimestamp stores the last timestamp of the previous tick
   * deltaSeconds is the time elapsed since the last tick, capped at 0.1 seconds
   * @param timestamp 
   * @returns 
   */
  private readonly tick = (timestamp: number): void => {
    if (!this.running) {
      return;
    }

    const deltaSeconds = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = timestamp;

    for (const system of this.systems) {
      system.update(deltaSeconds);
    }

    this.animationFrameId = requestAnimationFrame(this.tick);
  };
}
