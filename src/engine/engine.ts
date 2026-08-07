import type { System } from "../shared/system";

export class Engine {
  private readonly systems: System[] = [];
  private animationFrameId: number | null = null;
  private lastTimestamp = 0;
  private running = false;

  registerSystem(system: System): void {
    this.systems.push(system);
  }

  async start(): Promise<void> {
    if (this.running) {
      return;
    }

    for (const system of this.systems) {
      await system.start?.();
    }

    this.running = true;
    this.lastTimestamp = performance.now();
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }

    for (const system of [...this.systems].reverse()) {
      system.stop?.();
    }

    this.running = false;
    this.animationFrameId = null;
  }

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
