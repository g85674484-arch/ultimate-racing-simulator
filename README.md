# Ultimate Racing Simulator

A playable 3D driving game built with React, Three.js and React Three Fiber. The default experience is a four-wheel-drive trail rig on a winding, hilly highland route with rocks, trees and mountain scenery. The Metro District remains available as an alternate city map with traffic.

## Public preview

The game is published at https://g85674484-arch.github.io/ultimate-racing-simulator/ .

## Run locally

```sh
npm install
npm run dev
```

Open the Vite URL in a desktop or mobile browser. Use **WASD** or the arrow keys to drive, **Space** for the handbrake, **N** for nitro, **C** to switch camera and **Esc** to pause. Touch controls appear on narrow screens.

## Current stage

The garage paint selector and engine/brakes/tires upgrades, daily credit claim, local profile, personal records, map/time-of-day settings, race rewards and local save are functional. Multiplayer is explicitly marked as unavailable until a server is configured. Additional cars, maps, online systems and expanded career features are future development stages.

The vehicles and environments are generated from Three.js primitives; there are no external model or audio assets. Engine and ambient tones are synthesized by Web Audio after the player starts driving.
