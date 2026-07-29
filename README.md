# Mazzo Desktop

Mazzo is a local-first, open-source desktop pet foundation built with Electron, React, TypeScript, Vite, PixiJS v8, Zustand, pnpm, and electron-builder.

This stage intentionally avoids gameplay depth. The goal is a clean architecture with a minimal working pet overlay, toolbar, settings window, JSON configuration, and a React-independent rendering engine.

## Getting Started

```bash
pnpm install
pnpm dev
```

Build a packaged app:

```bash
pnpm build
```

Create an unpacked build for local inspection:

```bash
pnpm build:dir
```

## Architecture

```text
src/
  main/        Electron process, IPC, configuration, WindowManager
  preload/     Isolated bridge exposed as window.mazzo
  renderer/    React UI for toolbar and settings, plus Pixi host mounting
  engine/      React-independent game loop and systems
  pet/         Pet entity, finite state machine, behaviors
  shared/      Types, constants, IPC channel names

config/        JSON defaults for app settings and pet definitions
assets/        Future pet, sprite, animation, and UI assets
```

## Design Decisions

React does not render the pet. The pet window mounts a plain DOM host, then the engine creates a PixiJS application inside it. React remains responsible for application UI: the toolbar and settings window.

The engine is composition-first. `Engine` owns a list of systems and updates each system independently. Current systems are `MovementSystem`, `AnimationSystem`, and `RenderSystem`. Future systems such as sound, particles, plugins, achievements, inventory, or AI behavior can be registered without changing existing systems.

The pet uses a finite state machine. The current implementation includes `idle` and `moving` behaviors. The pet idles for a random duration, moves horizontally along the bottom of the transparent window, bounces at screen edges, then returns to idle.

Configuration is fully local. Settings are loaded from and saved to JSON in Electron's user data directory. Bundled defaults live in `config/`. There is no database and no persistence abstraction beyond JSON file loading and saving.

`WindowManager` centralizes desktop-window behavior. The pet window is transparent, frameless, omitted from the taskbar, and mouse-pass-through by default so users can interact with windows underneath it. The toolbar has a small interactive region for the settings button. The settings window is separate, so opening it does not stop or hide the pet.

## Current User-Facing Behavior

- A single procedural circle pet appears near the bottom of the primary monitor.
- The pet randomly switches between idle and moving states.
- A compact upper-right toolbar shows the local clock and a settings button.
- The settings window can change pet layer mode, bottom offset, and horizontal position immediately.

## Future Extension Points

- Add new pet types by extending `PetConfig` and introducing new render adapters.
- Add sprite animation in `AnimationSystem` without coupling animation logic to React.
- Add multiple pets by letting systems operate over a pet collection rather than one entity.
- Add Steam support from the main process behind a dedicated service boundary.
- Add inventory, collections, plugins, sound, particles, and AI behaviors as independent modules.

```
main      = owns OS, windows, filesystem, config loading
preload   = narrow safe API bridge
renderer  = React UI and Pixi engine host
engine    = rendering/movement logic, no Electron dependency
```# cafe
