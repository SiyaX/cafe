import eslint from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Layer boundaries for the Electron desktop pet:
 *
 *   main     → OS windows, IPC, lifecycle (may use electron / node)
 *   preload  → contextBridge only (may use electron; talks to shared types)
 *   renderer → React UI; talks to main only via window.mazzo
 *   engine   → Pixi / pet logic; Electron-free
 *   shared   → isomorphic types/constants; no Electron, no UI, no engine
 *
 * Import paths are matched as written (relative or `@/…` aliases).
 */

function ban(patterns) {
  return [
    "error",
    {
      patterns: patterns.map(({ group, message }) => ({
        group,
        message,
        allowTypeImports: false
      }))
    }
  ];
}

const noRenderer = {
  group: ["@/renderer", "@/renderer/**", "**/renderer/**"],
  message: "Do not import renderer UI into this layer."
};

const noEngine = {
  group: ["@/engine", "@/engine/**", "**/engine/**"],
  message: "Do not import the game engine into this layer."
};

const noMain = {
  group: ["@/main", "@/main/**", "**/main/**"],
  message: "Do not import the Electron main process into this layer. Use IPC / window.mazzo instead."
};

const noPreloadImpl = {
  group: ["@/preload", "@/preload/**", "**/preload/**"],
  message: "Do not import the preload implementation. Renderer uses window.mazzo; types live in shared/preload."
};

const noElectron = {
  group: ["electron", "electron/**"],
  message: "Electron APIs belong in main/preload only."
};

const noNodeBuiltins = {
  group: ["node:*", "fs", "path", "os", "child_process"],
  message: "Node builtins belong in main (or preload) only."
};

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "dist-electron/**",
      "release/**",
      "node_modules/**",
      "assets/**",
      "config/**"
    ]
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module"
      }
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_"
        }
      ],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        {
          prefer: "type-imports",
          fixStyle: "separate-type-imports"
        }
      ]
    }
  },

  // main — Electron + Node; must not pull in UI or game engine
  {
    files: ["src/main/**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.node
    },
    rules: {
      "no-restricted-imports": ban([noRenderer, noEngine, noPreloadImpl])
    }
  },

  // preload — thin bridge; shared types + electron only
  {
    files: ["src/preload/**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.node
    },
    rules: {
      "no-restricted-imports": ban([noRenderer, noEngine, noMain])
    }
  },

  // renderer — React UI; Electron only via window.mazzo
  {
    files: ["src/renderer/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: {
      globals: globals.browser
    },
    rules: {
      "no-restricted-imports": ban([noMain, noPreloadImpl, noElectron, noNodeBuiltins])
    }
  },

  // engine — pure runtime; no Electron / Node / React windows
  {
    files: ["src/engine/**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.browser
    },
    rules: {
      "no-restricted-imports": ban([noMain, noPreloadImpl, noRenderer, noElectron, noNodeBuiltins])
    }
  },

  // shared — isomorphic contracts only
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ban([
        noMain,
        noPreloadImpl,
        noRenderer,
        noEngine,
        noElectron,
        noNodeBuiltins,
        {
          group: ["pixi.js", "pixi.js/**", "react", "react-dom", "react/**", "react-dom/**", "zustand", "zustand/**"],
          message: "shared must stay free of UI and engine runtime dependencies."
        }
      ])
    }
  }
);
