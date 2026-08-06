import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      // Expose class names to JS in camelCase (e.g. styles.segmentedControl)
      // and drop the original dashed keys.
      localsConvention: "camelCaseOnly"
    }
  },
  build: {
    outDir: "dist",
    emptyOutDir: true
  },
  server: {
    port: 5173,
    strictPort: true
  }
});
