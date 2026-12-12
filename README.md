# Ultimate Racing Simulator

A playable first-stage 3D racing game built with React, Three.js and React Three Fiber. The current build focuses on the core driving loop: one procedural sports car, a night-time city road, traffic to avoid, keyboard/touch controls, a free-drive run and an 800 m time trial.

## Public preview

The game is published at https://g85674484-arch.github.io/ultimate-racing-simulator/ .

## Run locally

```sh
npm install
npm run dev
```

Open the Vite URL in a desktop or mobile browser. Use **WASD** or the arrow keys to drive, **Space** for the handbrake, **N** for nitro, **C** to switch camera and **Esc** to pause. Touch controls appear on narrow screens.

## Current stage

The garage paint selector and engine/brakes/tires upgrades, daily credit claim, local profile, personal records, settings, race rewards and local save are functional. Multiplayer is explicitly marked as unavailable until a server is configured. Additional cars, maps, online systems and expanded career features are future development stages.

The car, city blocks, road, streetlights and traffic are generated from Three.js primitives; there are no external model or audio assets. Engine and ambient tones are synthesized by Web Audio after the player starts driving.
