# Ultimate Racing Simulator

A playable 3D driving game built with React, Three.js and React Three Fiber. The unbranded Jeep-style 4×4 SUV can drive city streets, rural village roads or the Rugged Highlands trail. City and village routes use a repeating road segment so the 10,000 km trip can continue without running out of scenery.

## Public preview

The game is published at https://g85674484-arch.github.io/ultimate-racing-simulator/ .

## Run locally

```sh
npm install
npm run dev
```

Open the Vite URL in a desktop or mobile browser. Use **WASD** or the arrow keys to drive, **Space** for the handbrake, **N** for nitro, **C** to switch camera and **Esc** to pause. Touch controls appear on narrow screens.

## Current stage

The route planner accepts any typed origin and destination names and sets a fixed 10,000 km in-game trip. It does not geocode cities or provide real-world road directions. The garage paint selector and engine/brakes/tires upgrades, daily credit claim, local profile, personal records, map/time-of-day settings, race rewards and local save are functional. Multiplayer is explicitly marked as unavailable until a server is configured. Additional cars, maps, online systems and expanded career features are future development stages.

The unbranded Jeep-style SUV and environments are generated from custom Three.js geometry; this is not a licensed Jeep model, and there are no external model or audio assets. Engine and ambient tones are synthesized by Web Audio after the player starts driving.
