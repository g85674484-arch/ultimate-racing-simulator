import React from "react";
import { Canvas } from "@react-three/fiber";
import { useCallback, useEffect, useRef, useState } from "react";
import World from "./game/World.jsx";
import { CITY_TRIP_DISTANCE_METERS, TIME_TRIAL_DISTANCE_METERS } from "./game/constants.js";

const SAVE_KEY = "ultimate-racing-save-v1";
const ROUTE_KEY = "ultimate-racing-route-v1";
const MAP_LABELS = {
  city: "METRO DISTRICT",
  village: "VILLAGE ROADS",
  offroad: "RUGGED HIGHLANDS",
};
const CAMERA_MODES = ["chase", "front", "inside", "left", "right", "hood"];
const CAMERA_LABELS = {
  chase: "REAR",
  front: "FRONT",
  inside: "INSIDE",
  left: "LEFT",
  right: "RIGHT",
  hood: "OVERHEAD",
};
const CAR_COLORS = [
  { name: "Solar red", value: "#d9413e" },
  { name: "Arctic white", value: "#d6e0e6" },
  { name: "Voltage blue", value: "#3274c5" },
  { name: "Midnight", value: "#252c39" },
  { name: "Racing green", value: "#39846a" },
];
const DEFAULT_SAVE = {
  coins: 1200,
  xp: 0,
  races: 0,
  bestDistance: 0,
  bestTime: null,
  claimedDate: "",
  paint: CAR_COLORS[0].value,
  upgrades: { engine: 0, brakes: 0, tires: 0 },
};

function readSave() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (!stored || typeof stored !== "object") return DEFAULT_SAVE;
    return {
      ...DEFAULT_SAVE,
      ...stored,
      upgrades: { ...DEFAULT_SAVE.upgrades, ...stored.upgrades },
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

function readRoute() {
  try {
    const stored = JSON.parse(localStorage.getItem(ROUTE_KEY) || "null");
    if (!stored || typeof stored !== "object") return { origin: "", destination: "" };
    return {
      origin: typeof stored.origin === "string" ? stored.origin : "",
      destination: typeof stored.destination === "string" ? stored.destination : "",
    };
  } catch {
    return { origin: "", destination: "" };
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toFixed(1).padStart(4, "0");
  return `${mins}:${secs}`;
}

function Icon({ children }) {
  return <span className="nav-icon" aria-hidden="true">{children}</span>;
}

export default function App() {
  const [save, setSave] = useState(readSave);
  const [screen, setScreen] = useState("home");
  const [mode, setMode] = useState("free");
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [quality, setQuality] = useState("high");
  const [night, setNight] = useState(false);
  const [map, setMap] = useState("city");
  const [route, setRoute] = useState(readRoute);
  const [cameraMode, setCameraMode] = useState("chase");
  const [sensitivity, setSensitivity] = useState(1);
  const [volume, setVolume] = useState(0.35);
  const [musicVolume, setMusicVolume] = useState(0.16);
  const [telemetry, setTelemetry] = useState({
    speed: 0, rpm: 850, gear: 1, nitro: 100, distance: 0, elapsed: 0, damage: 0, x: 0,
  });
  const [result, setResult] = useState(null);
  const [runId, setRunId] = useState(0);
  const [toast, setToast] = useState("");
  const controls = useRef({
    accelerate: false, brake: false, left: false, right: false,
    handbrake: false, nitro: false,
  });
  const audio = useRef(null);
  const rewardedDistance = useRef(0);
  const toastTimer = useRef(null);

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  }, [save]);

  useEffect(() => {
    localStorage.setItem(ROUTE_KEY, JSON.stringify(route));
  }, [route]);

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  const startEngineAudio = useCallback(() => {
    if (audio.current) {
      audio.current.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    const engine = context.createOscillator();
    const engineFilter = context.createBiquadFilter();
    const engineGain = context.createGain();
    engine.type = "sawtooth";
    engine.frequency.value = 48;
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 420;
    engineGain.gain.value = 0;
    engine.connect(engineFilter).connect(engineGain).connect(context.destination);
    engine.start();

    const music = context.createOscillator();
    const musicGain = context.createGain();
    const musicFilter = context.createBiquadFilter();
    music.type = "sine";
    music.frequency.value = 55;
    musicFilter.type = "lowpass";
    musicFilter.frequency.value = 145;
    musicGain.gain.value = musicVolume;
    music.connect(musicFilter).connect(musicGain).connect(context.destination);
    music.start();
    audio.current = { context, engine, engineGain, engineFilter, musicGain };
  }, [musicVolume]);

  useEffect(() => {
    if (!audio.current) return;
    const { engine, engineGain, engineFilter, musicGain } = audio.current;
    engine.frequency.setTargetAtTime(42 + telemetry.rpm / 95, audio.current.context.currentTime, 0.08);
    engineGain.gain.setTargetAtTime(running && !paused ? volume * (0.055 + telemetry.speed / 1600) : 0, audio.current.context.currentTime, 0.12);
    engineFilter.frequency.setTargetAtTime(260 + telemetry.rpm * 0.22, audio.current.context.currentTime, 0.1);
    musicGain.gain.setTargetAtTime(musicVolume, audio.current.context.currentTime, 0.2);
  }, [telemetry.rpm, telemetry.speed, running, paused, volume, musicVolume]);

  useEffect(() => () => {
    window.clearTimeout(toastTimer.current);
    audio.current?.context.close();
  }, []);

  const finishRace = useCallback((distance, elapsed) => {
    const reward = mode === "time" ? 350 : 150 + Math.floor(distance / 10);
    const xp = Math.max(50, Math.floor(distance / 8));
    setSave((current) => ({
      ...current,
      coins: current.coins + reward,
      xp: current.xp + xp,
      races: current.races + 1,
      bestDistance: Math.max(current.bestDistance, Math.floor(distance)),
      bestTime: mode === "time"
        ? (current.bestTime === null ? elapsed : Math.min(current.bestTime, elapsed))
        : current.bestTime,
    }));
    setResult({ reward, xp, distance: Math.floor(distance), elapsed });
    setRunning(false);
    setPaused(false);
    notify(`Race complete · +${reward} credits`);
  }, [mode, notify]);

  const updateTelemetry = useCallback((next) => {
    setTelemetry(next);
    const nextMilestone = Math.floor(next.distance / 10_000);
    if (mode === "free" && nextMilestone > rewardedDistance.current) {
      const earned = (nextMilestone - rewardedDistance.current) * 40;
      rewardedDistance.current = nextMilestone;
      setSave((current) => ({ ...current, coins: current.coins + earned }));
      notify(`Distance bonus · +${earned} credits`);
    }
  }, [mode, notify]);

  const beginRace = (nextMode = "free") => {
    startEngineAudio();
    setMode(nextMode);
    setScreen("drive");
    setRunning(true);
    setPaused(false);
    setResult(null);
    setTelemetry({ speed: 0, rpm: 850, gear: 1, nitro: 100, distance: 0, elapsed: 0, damage: 0, x: 0 });
    rewardedDistance.current = 0;
    setRunId((id) => id + 1);
    controls.current = {
      accelerate: false, brake: false, left: false, right: false,
      handbrake: false, nitro: false,
    };
  };

  const leaveDrive = () => {
    setRunning(false);
    setPaused(false);
    setScreen("home");
    controls.current = {
      accelerate: false, brake: false, left: false, right: false,
      handbrake: false, nitro: false,
    };
  };

  useEffect(() => {
    const keyMap = {
      w: "accelerate", ArrowUp: "accelerate",
      s: "brake", ArrowDown: "brake",
      a: "left", ArrowLeft: "left",
      d: "right", ArrowRight: "right",
      " ": "handbrake", n: "nitro",
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape" && running) {
        setPaused((value) => !value);
        return;
      }
      if (event.key.toLowerCase() === "c" && running) {
        setCameraMode((value) => CAMERA_MODES[(CAMERA_MODES.indexOf(value) + 1) % CAMERA_MODES.length]);
        return;
      }
      const control = keyMap[event.key] || keyMap[event.key.toLowerCase()];
      if (control) {
        event.preventDefault();
        controls.current[control] = true;
      }
    };
    const onKeyUp = (event) => {
      const control = keyMap[event.key] || keyMap[event.key.toLowerCase()];
      if (control) controls.current[control] = false;
    };
    const onBlur = () => {
      controls.current = {
        accelerate: false, brake: false, left: false, right: false,
        handbrake: false, nitro: false, sensitivity,
      };
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [running, sensitivity]);

  const claimDailyReward = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (save.claimedDate === today) {
      notify("Today's reward has already been claimed.");
      return;
    }
    setSave((current) => ({ ...current, coins: current.coins + 250, claimedDate: today }));
    notify("Daily reward claimed · +250 credits");
  };

  const buyUpgrade = (name, level) => {
    const cost = 300 + level * 250;
    if (level >= 3) {
      notify(`${name} is already at maximum level.`);
      return;
    }
    if (save.coins < cost) {
      notify("Not enough credits for this upgrade.");
      return;
    }
    setSave((current) => ({
      ...current,
      coins: current.coins - cost,
      upgrades: { ...current.upgrades, [name.toLowerCase()]: level + 1 },
    }));
    notify(`${name} upgraded to level ${level + 1}`);
  };

  const setControl = (name, pressed) => {
    controls.current[name] = pressed;
  };
  controls.current.sensitivity = sensitivity;
  const tripDistance = mode === "time" ? TIME_TRIAL_DISTANCE_METERS : CITY_TRIP_DISTANCE_METERS;
  const progress = Math.min(100, (telemetry.distance / tripDistance) * 100);
  const todayClaimed = save.claimedDate === new Date().toISOString().slice(0, 10);
  const mapLabel = MAP_LABELS[map];

  const beginPlannedRoute = (event) => {
    event.preventDefault();
    const origin = route.origin.trim();
    const destination = route.destination.trim();
    if (!origin || !destination) {
      notify("Enter both a source city and a destination city.");
      return;
    }
    setRoute({ origin, destination });
    beginRace("free");
  };

  return (
    <main className="game-shell">
      <Canvas
        className="game-canvas"
        shadows={quality !== "low"}
        dpr={quality === "low" ? 1 : [1, quality === "high" ? 1.65 : 1.25]}
        camera={{ position: [0, 5, 11], fov: 63, near: 0.1, far: 550 }}
        gl={{ antialias: quality !== "low", powerPreference: "high-performance" }}
      >
        <World
          controls={controls}
          carColor={save.paint}
          map={map}
          isDriving={running}
          paused={paused}
          cameraMode={cameraMode}
          routeDistance={tripDistance}
          night={night}
          quality={quality}
          onTelemetry={updateTelemetry}
          onFinish={finishRace}
          runId={runId}
        />
      </Canvas>

      {screen === "home" && (
        <section className="home-screen">
          <div className="home-shade" />
          <header className="topbar">
            <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
              <span className="brand-mark">UR</span>
              <span>ULTIMATE <b>RACING</b></span>
            </a>
            <button className="profile-chip" onClick={() => setScreen("profile")}>
              <span className="avatar">DR</span>
              <span><small>DRIVER LEVEL {Math.floor(save.xp / 500) + 1}</small><b>Roadrunner</b></span>
              <span className="coin-label">◈ {save.coins.toLocaleString()}</span>
            </button>
          </header>
          <div className="hero-copy">
            <div className="eyebrow"><span /> {map === "offroad" ? "OFF-ROAD 4×4 · RUGGED HIGHLANDS" : map === "village" ? "COUNTRY 4×4 · VILLAGE ROADS" : "URBAN 4×4 DRIVE · METRO DISTRICT"}</div>
            <h1>{map === "offroad" ? "OWN THE" : map === "village" ? "EXPLORE THE" : "OWN THE"}<br /><em>{map === "offroad" ? "WILD." : map === "village" ? "VILLAGE." : "STREETS."}</em></h1>
            <p>{map === "offroad" ? "Climb the rough trail, pick your line through the rocks and put your 4×4 to work." : map === "village" ? "Drive quiet paved lanes past cottages, fields and village scenery." : "Take your 4×4 through paved city streets, traffic and tight corners."}</p>
            <button className="primary-button" onClick={() => beginRace("free")}>
              <span className="play-triangle">▶</span> START DRIVING <span className="button-arrow">↗</span>
            </button>
            <div className="hero-footnote"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> OR ARROW KEYS TO DRIVE</div>
          </div>
          <nav className="main-nav" aria-label="Main menu">
            <button onClick={() => beginRace("free")}><Icon>▰</Icon><span>Free Drive</span><b>01</b></button>
            <button onClick={() => setScreen("garage")}><Icon>◈</Icon><span>Garage</span><b>02</b></button>
            <button onClick={() => setScreen("modes")}><Icon>⌁</Icon><span>Game Modes</span><b>03</b></button>
            <button onClick={() => setScreen("collection")}><Icon>▤</Icon><span>Car Collection</span><b>04</b></button>
            <button onClick={() => setScreen("daily")}><Icon>✦</Icon><span>Daily Rewards</span><b>{todayClaimed ? "✓" : "05"}</b></button>
            <button onClick={() => setScreen("records")}><Icon>♜</Icon><span>Local Records</span><b>06</b></button>
            <button onClick={() => setScreen("settings")}><Icon>⚙</Icon><span>Settings</span><b>07</b></button>
            <button onClick={() => setScreen("route")}><Icon>⌖</Icon><span>Route Planner</span><b>08</b></button>
            <button onClick={() => setScreen("multiplayer")}><Icon>◎</Icon><span>Multiplayer</span><b className="nav-muted">09</b></button>
          </nav>
          <div className="bottom-status">
            <span><i className="live-dot" /> BUILD 0.1 · PLAYABLE PREVIEW</span>
            <span>{mapLabel} <b>—</b> {night ? "23:48" : "14:20"}</span>
            <span>LOCAL PROFILE <b>●</b></span>
          </div>
        </section>
      )}

      {screen !== "home" && screen !== "drive" && (
        <section className="subscreen">
          <div className="subscreen-top">
            <button className="back-button" onClick={() => setScreen("home")}>← <span>BACK</span></button>
            <span className="panel-kicker">ULTIMATE RACING SIMULATOR <i>/</i> {screen.toUpperCase()}</span>
            <span className="coin-label">◈ {save.coins.toLocaleString()}</span>
          </div>
          {screen === "garage" && (
            <div className="panel-content garage-panel">
              <div className="section-label">YOUR GARAGE <span>01 VEHICLE</span></div>
              <h2>4×4 <em>UTILITY SUV</em></h2>
              <p className="panel-description">A detailed all-terrain SUV with a reinforced chassis, chunky tires and the grip for both city streets and rough country.</p>
              <div className="car-specs">
                <div><small>TOP SPEED</small><b>{94 + save.upgrades.engine * 7}<i> MPH</i></b><span className="stat-track"><i style={{ width: `${58 + save.upgrades.engine * 8}%` }} /></span></div>
                <div><small>0–60 MPH</small><b>{(7.2 - save.upgrades.engine * 0.45).toFixed(1)}<i> SEC</i></b><span className="stat-track"><i style={{ width: `${72 + save.upgrades.engine * 6}%` }} /></span></div>
                <div><small>ALL-TERRAIN GRIP</small><b>{78 + save.upgrades.tires * 5}<i> / 100</i></b><span className="stat-track"><i style={{ width: `${78 + save.upgrades.tires * 5}%` }} /></span></div>
              </div>
              <div className="garage-controls">
                <div className="paint-row"><span>PAINT</span>{CAR_COLORS.map((paint) => (
                  <button
                    key={paint.value}
                    className={`paint-swatch ${save.paint === paint.value ? "selected" : ""}`}
                    style={{ "--swatch": paint.value }}
                    title={paint.name}
                    aria-label={`Select ${paint.name} paint`}
                    onClick={() => setSave((current) => ({ ...current, paint: paint.value }))}
                  />
                ))}</div>
                <div className="upgrade-list">
                  {[["Engine", "engine"], ["Brakes", "brakes"], ["Tires", "tires"]].map(([label, key]) => {
                    const level = save.upgrades[key];
                    return <div className="upgrade-row" key={key}>
                      <span>{label}<small>LEVEL {level} / 3</small></span>
                      <button className="upgrade-button" onClick={() => buyUpgrade(label, level)}>
                        {level === 3 ? "MAXED" : `UPGRADE · ◈ ${300 + level * 250}`}
                      </button>
                    </div>;
                  })}
                </div>
              </div>
              <button className="primary-button garage-drive" onClick={() => beginRace("free")}>TAKE IT FOR A DRIVE <span className="button-arrow">↗</span></button>
            </div>
          )}
          {screen === "modes" && (
            <div className="panel-content modes-panel">
              <div className="section-label">CHOOSE YOUR RUN <span>{mapLabel}</span></div>
              <h2>FIND YOUR <em>LINE.</em></h2>
              <div className="mode-grid">
                <button className="mode-card featured" onClick={() => beginRace("free")}><span className="mode-number">01 / {map === "offroad" ? "OPEN TRAIL" : map === "village" ? "VILLAGE ROADS" : "CITY STREETS"}</span><b>FREE DRIVE</b><p>{map === "offroad" ? "Explore the highlands, pick a line around boulders and earn distance bonuses." : map === "village" ? "Follow quiet village roads past houses, trees and open fields." : "Cruise the city, dodge traffic and earn distance bonuses."}</p><span className="mode-cta">DRIVE NOW ↗</span></button>
                <button className="mode-card" onClick={() => beginRace("time")}><span className="mode-number">02 / AGAINST THE CLOCK</span><b>ROAD TIME TRIAL</b><p>Take on the 800 metre sprint, navigate traffic and beat your personal best.</p><span className="mode-cta">START TRIAL ↗</span></button>
                <div className="mode-card locked"><span className="mode-number">03 / CAREER</span><b>CAREER SERIES</b><p>More events and routes are planned for a future development stage.</p><span className="mode-cta">COMING IN A LATER STAGE</span></div>
              </div>
            </div>
          )}
          {screen === "route" && (
            <div className="panel-content route-planner">
              <div className="section-label">LONG-DISTANCE DRIVE <span>FIXED GAME ROUTE</span></div>
              <h2>PLAN YOUR <em>JOURNEY.</em></h2>
              <p className="panel-description">Enter any source and destination city. Choose a city or village setting; every planned trip is 10,000 km in-game.</p>
              <form className="route-form" onSubmit={beginPlannedRoute}>
                <div className="route-fields">
                  <label className="route-field">
                    <span>SOURCE CITY</span>
                    <input
                      type="text"
                      maxLength={60}
                      placeholder="Enter any city"
                      value={route.origin}
                      onChange={(event) => setRoute((current) => ({ ...current, origin: event.target.value }))}
                      required
                    />
                  </label>
                  <label className="route-field">
                    <span>DESTINATION CITY</span>
                    <input
                      type="text"
                      maxLength={60}
                      placeholder="Enter any city"
                      value={route.destination}
                      onChange={(event) => setRoute((current) => ({ ...current, destination: event.target.value }))}
                      required
                    />
                  </label>
                  <label className="route-field">
                    <span>DRIVING ENVIRONMENT</span>
                    <select value={map} onChange={(event) => setMap(event.target.value)}>
                      <option value="city">Metro City</option>
                      <option value="village">Village Roads</option>
                      <option value="offroad">Rugged Highlands</option>
                    </select>
                  </label>
                </div>
                <div className="route-distance">
                  <span><small>FIXED IN-GAME TRIP DISTANCE</small><b>10,000 <i>KM</i></b></span>
                  <p>This is a game route length, not real-world road directions or live map data.</p>
                </div>
                <button className="primary-button route-start" type="submit">START 10,000 KM JOURNEY <span className="button-arrow">↗</span></button>
              </form>
            </div>
          )}
          {screen === "collection" && (
            <div className="panel-content simple-panel">
              <div className="section-label">VEHICLE ARCHIVE <span>01 / 15</span></div>
              <h2>THE <em>COLLECTION.</em></h2>
              <div className="collection-card"><div className="collection-car" style={{ "--car-paint": save.paint }}><span>4×4 UTILITY SUV</span></div><div><span className="collection-tag">ALL-TERRAIN · OWNED</span><h3>4×4 Utility SUV</h3><p>A detailed four-wheel-drive SUV with oversized tread tires, high clearance, roof rack and rear-mounted spare.</p><button className="text-button" onClick={() => setScreen("garage")}>CUSTOMIZE IN GARAGE →</button></div></div>
              <p className="muted-note">Drive city streets, village roads or switch to Rugged Highlands in Settings.</p>
            </div>
          )}
          {screen === "daily" && (
            <div className="panel-content simple-panel">
              <div className="section-label">DAILY DROP <span>RESETS AT MIDNIGHT UTC</span></div>
              <h2>SHOW UP.<br /><em>GET PAID.</em></h2>
              <div className="reward-card"><div className="reward-icon">◈</div><div><small>TODAY'S REWARD</small><b>250 CREDITS</b><span>{todayClaimed ? "Claimed for today" : "Available now"}</span></div><button className="primary-button" disabled={todayClaimed} onClick={claimDailyReward}>{todayClaimed ? "CLAIMED ✓" : "CLAIM REWARD"}</button></div>
              <p className="muted-note">Your reward is saved to this browser profile.</p>
            </div>
          )}
          {screen === "records" && (
            <div className="panel-content simple-panel">
              <div className="section-label">PERSONAL BESTS <span>THIS DEVICE</span></div>
              <h2>YOUR <em>RECORDS.</em></h2>
              <div className="records-grid"><div><small>RACES COMPLETED</small><b>{save.races}</b></div><div><small>BEST DISTANCE</small><b>{(save.bestDistance / 1000).toFixed(1)} <i>KM</i></b></div><div><small>TIME TRIAL BEST</small><b>{save.bestTime === null ? "—" : formatTime(save.bestTime)}</b></div><div><small>DRIVER XP</small><b>{save.xp.toLocaleString()}</b></div></div>
              <p className="muted-note">Records are local to this browser; no online leaderboard service is connected.</p>
            </div>
          )}
          {screen === "settings" && (
            <div className="panel-content settings-panel">
              <div className="section-label">TUNE YOUR EXPERIENCE <span>APPLIES INSTANTLY</span></div>
              <h2>GAME <em>SETTINGS.</em></h2>
              <div className="settings-grid">
                <label className="setting-row"><span><b>Graphics quality</b><small>Adjust visual detail and shadow cost</small></span><select value={quality} onChange={(event) => setQuality(event.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
                <label className="setting-row"><span><b>Map</b><small>City, village or off-road trail</small></span><select value={map} onChange={(event) => setMap(event.target.value)}><option value="city">Metro District</option><option value="village">Village Roads</option><option value="offroad">Rugged Highlands</option></select></label>
                <label className="setting-row"><span><b>Time of day</b><small>Change environment lighting</small></span><select value={night ? "night" : "day"} onChange={(event) => setNight(event.target.value === "night")}><option value="day">Day</option><option value="night">Night</option></select></label>
                <label className="setting-row"><span><b>Camera view</b><small>Cycle front, rear, cabin and side views</small></span><select value={cameraMode} onChange={(event) => setCameraMode(event.target.value)}><option value="chase">Rear chase</option><option value="front">Front view</option><option value="inside">Inside cabin</option><option value="left">Left side</option><option value="right">Right side</option><option value="hood">Overhead</option></select></label>
                <label className="setting-row"><span><b>Control sensitivity</b><small>Steering response</small></span><input type="range" min="0.5" max="1.5" step="0.1" value={sensitivity} onChange={(event) => setSensitivity(Number(event.target.value))} /></label>
                <label className="setting-row"><span><b>Engine sound</b><small>Procedural engine volume</small></span><input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /></label>
                <label className="setting-row"><span><b>Music volume</b><small>Ambient synthesized menu tone</small></span><input type="range" min="0" max="0.5" step="0.01" value={musicVolume} onChange={(event) => setMusicVolume(Number(event.target.value))} /></label>
                <div className="setting-row"><span><b>Fullscreen</b><small>Use the full display</small></span><button className="outline-button" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}>TOGGLE FULLSCREEN</button></div>
              </div>
              <p className="muted-note">Settings are currently held for this session. Progress and garage upgrades are saved locally.</p>
            </div>
          )}
          {screen === "profile" && (
            <div className="panel-content simple-panel">
              <div className="section-label">DRIVER PROFILE <span>LOCAL SAVE</span></div>
              <h2>ROADRUNNER <em>#{String(Math.floor(save.xp / 500) + 1).padStart(2, "0")}</em></h2>
              <div className="profile-level"><span>LEVEL {Math.floor(save.xp / 500) + 1}</span><b>{save.xp % 500} / 500 XP</b><i><span style={{ width: `${(save.xp % 500) / 5}%` }} /></i></div>
              <div className="records-grid"><div><small>CREDITS</small><b>{save.coins.toLocaleString()}</b></div><div><small>RACES</small><b>{save.races}</b></div><div><small>TOTAL XP</small><b>{save.xp.toLocaleString()}</b></div><div><small>BEST DISTANCE</small><b>{(save.bestDistance / 1000).toFixed(1)} <i>KM</i></b></div></div>
            </div>
          )}
          {screen === "multiplayer" && (
            <div className="panel-content simple-panel">
              <div className="section-label">ONLINE RACING <span>SERVER REQUIRED</span></div>
              <h2>RACE <em>TOGETHER.</em></h2>
              <div className="server-notice"><span className="server-icon">◎</span><div><b>Multiplayer is not connected</b><p>This build has no racing server configured. Online rooms, invitations and real-time opponents are unavailable; nothing here simulates multiplayer.</p><span className="server-status"><i /> SERVER SETUP REQUIRED</span></div></div>
            </div>
          )}
        </section>
      )}

      {screen === "drive" && (
        <section className="drive-ui">
          <header className="race-header">
            <button className="race-menu-button" onClick={() => setPaused((value) => !value)}>{paused ? "▶ RESUME" : "Ⅱ PAUSE"}</button>
            <div className="race-title">{mode === "time" ? "ROAD TIME TRIAL" : "4×4 FREE DRIVE"} <span>{mode === "time" ? "800 M SPRINT" : route.origin && route.destination ? `${route.origin} → ${route.destination} · 10,000 KM` : "OPEN ROUTE · 10,000 KM"}</span><small>{mapLabel} · {night ? "NIGHT" : "DAY"}</small></div>
            <button className="camera-mode-button" onClick={() => setCameraMode((value) => CAMERA_MODES[(CAMERA_MODES.indexOf(value) + 1) % CAMERA_MODES.length])} aria-label="Cycle camera view">VIEW · {CAMERA_LABELS[cameraMode]}</button>
            <div className="race-coins">◈ {save.coins.toLocaleString()}</div>
          </header>
          <div className="race-progress"><span style={{ width: `${progress}%` }} /></div>
          <div className="race-hud">
            <div className="hud-card speed-card"><span className="hud-label">SPEED <i>MPH</i></span><b className="speed-value">{telemetry.speed}</b><span className="hud-small">4×4 UTILITY SUV <i>·</i> {Math.round(telemetry.damage * 100)}% DAMAGE</span></div>
            <div className="hud-card route-card"><div><span className="hud-label">{mode === "time" ? "TIME TRIAL" : "DISTANCE"}</span><b>{mode === "time" ? formatTime(telemetry.elapsed) : <>{(telemetry.distance / 1000).toFixed(1)} <i>KM</i></>}</b></div><div className="route-divider" /><div><span className="hud-label">ROUTE</span><b>{mode === "time" ? Math.min(TIME_TRIAL_DISTANCE_METERS, Math.floor(telemetry.distance)) : Math.min(10_000, Math.floor(telemetry.distance / 1000)).toLocaleString()}<i> / {mode === "time" ? "800 M" : "10,000 KM"}</i></b></div><div className="mini-map"><span className="map-road" /><span className="map-player" style={{ left: `${50 + telemetry.x * 2.2}%` }} /><span className="map-dot dot-one" /><span className="map-dot dot-two" /></div></div>
            <div className="hud-card gear-card"><span className="hud-label">GEAR <i>· RPM</i></span><b>{telemetry.gear}<small>{String(telemetry.rpm).padStart(4, "0")}</small></b><div className="rpm-meter">{Array.from({ length: 12 }, (_, i) => <i key={i} className={telemetry.rpm / 780 > i ? "lit" : ""} />)}</div><span className="hud-label nitro-label">NITRO</span><div className="nitro-meter"><i style={{ width: `${telemetry.nitro}%` }} /></div></div>
          </div>
          <div className="drive-hints"><span><kbd>W</kbd> ACCELERATE</span><span><kbd>A</kbd><kbd>D</kbd> STEER</span><span><kbd>S</kbd> BRAKE</span><span><kbd>SPACE</kbd> HANDBRAKE</span><span><kbd>N</kbd> NITRO</span><span><kbd>C</kbd> CAMERA</span></div>
          <div className="touch-controls">
            <div className="touch-steer">
              <button onPointerDown={() => setControl("left", true)} onPointerUp={() => setControl("left", false)} onPointerLeave={() => setControl("left", false)} aria-label="Steer left">◀</button>
              <button onPointerDown={() => setControl("right", true)} onPointerUp={() => setControl("right", false)} onPointerLeave={() => setControl("right", false)} aria-label="Steer right">▶</button>
            </div>
            <div className="touch-pedals">
              <button className="touch-nitro" onPointerDown={() => setControl("nitro", true)} onPointerUp={() => setControl("nitro", false)} onPointerLeave={() => setControl("nitro", false)}>N₂O</button>
              <button className="touch-handbrake" onPointerDown={() => setControl("handbrake", true)} onPointerUp={() => setControl("handbrake", false)} onPointerLeave={() => setControl("handbrake", false)}>HB</button>
              <button className="touch-brake" onPointerDown={() => setControl("brake", true)} onPointerUp={() => setControl("brake", false)} onPointerLeave={() => setControl("brake", false)}>BRAKE</button>
              <button className="touch-gas" onPointerDown={() => setControl("accelerate", true)} onPointerUp={() => setControl("accelerate", false)} onPointerLeave={() => setControl("accelerate", false)}>GAS</button>
            </div>
          </div>
          {paused && <div className="pause-overlay"><div className="pause-card"><span className="eyebrow"><span /> RACE PAUSED</span><h2>TAKE A<br /><em>BREATHER.</em></h2><button className="primary-button" onClick={() => setPaused(false)}>RESUME DRIVE</button><button className="secondary-button" onClick={leaveDrive}>EXIT TO MENU</button><p>Progress from this unfinished run won't be counted.</p></div></div>}
          {result && <div className="pause-overlay"><div className="pause-card result-card"><span className="eyebrow"><span /> RUN COMPLETE</span><h2>THAT'S A<br /><em>WRAP.</em></h2><div className="result-stats"><span>DISTANCE <b>{mode === "time" ? `${result.distance} M` : `${(result.distance / 1000).toFixed(1)} KM`}</b></span><span>TIME <b>{formatTime(result.elapsed)}</b></span><span>REWARD <b>◈ {result.reward}</b></span><span>EXPERIENCE <b>+{result.xp} XP</b></span></div><button className="primary-button" onClick={() => beginRace(mode)}>RACE AGAIN</button><button className="secondary-button" onClick={leaveDrive}>BACK TO MENU</button></div></div>}
        </section>
      )}

      {toast && <div className="toast-message">{toast}</div>}
    </main>
  );
}
