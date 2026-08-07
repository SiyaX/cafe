export interface System {
  readonly name: string;
  start?: () => void | Promise<void>;
  update: (deltaSeconds: number) => void;
  stop?: () => void;
}
