# Ultimate Racing Simulator

A playable 3D driving game built with React, Three.js and React Three Fiber. The default experience is a detailed, custom Jeep-style 4×4 SUV driving on paved Metro District streets, with textured asphalt, crosswalks, sidewalks, street trees, buildings and traffic. Rugged Highlands remains available as an alternate off-road map.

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

The unbranded Jeep-style SUV and environments are generated from custom Three.js geometry; this is not a licensed Jeep model, and there are no external model or audio assets. Engine and ambient tones are synthesized by Web Audio after the player starts driving.
