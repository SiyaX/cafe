/// <reference types="vite/client" />

import type { MazzoApi } from "./shared/preload";

declare module "*.png" {
  const src: string;
  export default src;
}

declare module "*.jpg" {
  const src: string;
  export default src;
}

declare global {
  interface Window {
    mazzo: MazzoApi;
  }
}
