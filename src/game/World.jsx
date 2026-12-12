import React from "react";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const ROAD_LENGTH = 920;
const ROAD_WIDTH = 24;
const RACE_DISTANCE = 800;

function Car({ color, carRef, wheelRefs, brake, steer }) {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({
    color,
    metalness: 0.72,
    roughness: 0.24,
  }), [color]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#172635",
    metalness: 0.56,
    roughness: 0.18,
  }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#101318",
    roughness: 0.84,
  }), []);
  const rim = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#c5d0dc",
    metalness: 0.88,
    roughness: 0.2,
  }), []);

  return (
    <group ref={carRef} position={[0, 0, 0]}>
      <mesh position={[0, 0.63, 0]} material={paint} castShadow>
        <boxGeometry args={[2.06, 0.56, 4.25]} />
      </mesh>
      <mesh position={[0, 1.13, -0.28]} material={paint} castShadow>
        <boxGeometry args={[1.62, 0.63, 2.03]} />
      </mesh>
      <mesh position={[0, 1.18, -0.27]} material={glass}>
        <boxGeometry args={[1.55, 0.47, 1.94]} />
      </mesh>
      <mesh position={[0, 0.82, -1.94]} material={paint}>
        <boxGeometry args={[1.85, 0.13, 0.31]} />
      </mesh>
      <mesh position={[0, 0.86, 2.05]} material={paint}>
        <boxGeometry args={[1.94, 0.1, 0.38]} />
      </mesh>
      <mesh position={[0, 1.34, 1.57]} material={tire}>
        <boxGeometry args={[1.95, 0.07, 0.12]} />
      </mesh>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.71, -2.135]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.42, 0.17, 0.035]} />
          <meshBasicMaterial color="#d9f3ff" />
        </mesh>
      ))}
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.72, 2.145]}>
          <boxGeometry args={[0.42, 0.15, 0.035]} />
          <meshBasicMaterial color={brake ? "#ff1e27" : "#721b21"} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        [-1.34, 1.34].map((z, index) => {
          const wheelIndex = (side === -1 ? 0 : 1) + index * 2;
          const front = index === 0;
          return (
            <group
              key={`${side}-${z}`}
              ref={(node) => { wheelRefs.current[wheelIndex] = node; }}
              position={[side * 1.02, 0.48, z]}
            >
              <mesh rotation={[0, 0, Math.PI / 2]} material={tire} castShadow>
                <cylinderGeometry args={[0.42, 0.42, 0.28, 20]} />
              </mesh>
              <mesh position={[side * 0.146, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={rim}>
                <cylinderGeometry args={[0.24, 0.24, 0.035, 16]} />
              </mesh>
              {front && <group userData={{ steeringWheel: true }} />}
            </group>
          );
        })
      ))}
      <pointLight position={[-0.7, 0.8, -2.2]} color="#b9e8ff" intensity={1.6} distance={7} />
      <pointLight position={[0.7, 0.8, -2.2]} color="#b9e8ff" intensity={1.6} distance={7} />
      <group userData={{ steering: steer }} />
    </group>
  );
}

function City() {
  const buildings = useMemo(() => {
    const result = [];
    let seed = 41;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 38; i += 1) {
      const z = -14 - i * 23;
      for (const side of [-1, 1]) {
        const height = 10 + rand() * 34;
        const width = 8 + rand() * 12;
        const depth = 11 + rand() * 12;
        const x = side * (21 + rand() * 25);
        result.push({
          x, y: height / 2 - 0.5, z, width, height, depth,
          color: ["#182330", "#202a36", "#222f3d", "#17212d"][Math.floor(rand() * 4)],
          windows: rand() > 0.45,
        });
      }
    }
    return result;
  }, []);

  return (
    <group>
      {buildings.map((building, index) => (
        <group key={index} position={[building.x, building.y, building.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[building.width, building.height, building.depth]} />
            <meshStandardMaterial color={building.color} roughness={0.88} />
          </mesh>
          {building.windows && Array.from({ length: 4 }, (_, row) => (
            <mesh key={row} position={[0, -building.height * 0.38 + row * 2.7, building.depth / 2 + 0.012]}>
              <boxGeometry args={[building.width * 0.72, 0.16, 0.025]} />
              <meshBasicMaterial color={row % 2 ? "#496073" : "#d0a768"} />
            </mesh>
          ))}
          <mesh position={[0, building.height / 2 + 0.04, 0]}>
            <boxGeometry args={[building.width + 0.3, 0.12, building.depth + 0.3]} />
            <meshStandardMaterial color="#394957" roughness={0.7} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const z = -18 - i * 38;
        return [-1, 1].map((side) => (
          <group key={`${i}-${side}`} position={[side * 13.3, 0, z]}>
            <mesh position={[0, 4.2, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.12, 8.4, 8]} />
              <meshStandardMaterial color="#59616b" metalness={0.6} roughness={0.5} />
            </mesh>
            <mesh position={[-side * 0.52, 8.35, 0]}>
              <boxGeometry args={[1.3, 0.1, 0.28]} />
              <meshBasicMaterial color="#e9c88b" />
            </mesh>
            <mesh position={[-side * 0.52, 8.1, 0]}>
              <sphereGeometry args={[0.14, 8, 8]} />
              <meshBasicMaterial color="#ffd497" />
            </mesh>
          </group>
        ));
      })}
    </group>
  );
}

function Track() {
  const markings = useMemo(() => Array.from({ length: 116 }, (_, i) => -i * 8), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, -ROAD_LENGTH / 2 + 60]} receiveShadow>
        <planeGeometry args={[340, ROAD_LENGTH + 220]} />
        <meshStandardMaterial color="#171c22" roughness={1} />
      </mesh>
      <mesh position={[0, -0.08, -ROAD_LENGTH / 2 + 60]} receiveShadow>
        <boxGeometry args={[ROAD_WIDTH, 0.2, ROAD_LENGTH + 160]} />
        <meshStandardMaterial color="#292e34" roughness={0.94} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (ROAD_WIDTH / 2 - 0.24), 0.04, -ROAD_LENGTH / 2 + 60]}>
            <boxGeometry args={[0.42, 0.11, ROAD_LENGTH + 160]} />
            <meshStandardMaterial color="#d4d7d2" roughness={0.75} />
          </mesh>
          <mesh position={[side * (ROAD_WIDTH / 2 + 0.45), 0.14, -ROAD_LENGTH / 2 + 60]}>
            <boxGeometry args={[0.5, 0.3, ROAD_LENGTH + 160]} />
            <meshStandardMaterial color="#454c54" roughness={0.86} />
          </mesh>
        </group>
      ))}
      {markings.map((z) => (
        <mesh key={z} position={[0, 0.035, z]}>
          <boxGeometry args={[0.15, 0.035, 3.25]} />
          <meshBasicMaterial color="#b8bec0" />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={`stripe-${side}`} position={[side * 4, 0.035, -ROAD_LENGTH / 2 + 60]}>
          <boxGeometry args={[0.075, 0.025, ROAD_LENGTH + 160]} />
          <meshBasicMaterial color="#555d62" />
        </mesh>
      ))}
    </group>
  );
}

function Traffic() {
  const cars = useMemo(() => [
    { x: -3.8, z: -64, color: "#347986" },
    { x: 3.8, z: -117, color: "#c39a4e" },
    { x: -3.8, z: -191, color: "#8a5260" },
    { x: 3.8, z: -263, color: "#627b56" },
    { x: -3.8, z: -349, color: "#506a9a" },
  ], []);
  return cars.map((car, index) => (
    <group key={index} position={[car.x, 0, car.z]}>
      <mesh position={[0, 0.59, 0]} castShadow>
        <boxGeometry args={[1.8, 0.55, 3.8]} />
        <meshStandardMaterial color={car.color} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.02, 0.12]}>
        <boxGeometry args={[1.42, 0.44, 1.65]} />
        <meshStandardMaterial color="#25323c" metalness={0.35} roughness={0.25} />
      </mesh>
    </group>
  ));
}

export default function World({
  controls,
  carColor,
  isDriving,
  paused,
  cameraMode,
  night,
  quality,
  onTelemetry,
  onFinish,
  runId,
}) {
  const carRef = useRef();
  const wheelRefs = useRef([]);
  const cameraTarget = useRef(new THREE.Vector3());
  const cameraPosition = useRef(new THREE.Vector3());
  const physics = useRef({
    x: 0,
    z: 0,
    speed: 0,
    yaw: 0,
    distance: 0,
    elapsed: 0,
    nitro: 100,
    damage: 0,
    gear: 1,
    collisionCooldown: 0,
  });
  const lastTelemetry = useRef(0);
  const timeTrialNotified = useRef(false);

  useEffect(() => {
    physics.current = {
      x: 0, z: 0, speed: 0, yaw: 0, distance: 0, elapsed: 0,
      nitro: 100, damage: 0, gear: 1, collisionCooldown: 0,
    };
    timeTrialNotified.current = false;
  }, [runId]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.04);
    const p = physics.current;
    const active = isDriving && !paused;
    const input = controls.current;
    const throttle = active && input.accelerate ? 1 : 0;
    const braking = active && input.brake ? 1 : 0;
    const handbrake = active && input.handbrake ? 1 : 0;
    const steering = active ? Number(input.right) - Number(input.left) : 0;
    const nitro = active && input.nitro && p.nitro > 0;

    if (active) {
      const boost = nitro ? 1.55 : 1;
      p.speed += throttle * (20 + 1.8 * (1 - p.damage)) * dt;
      p.speed -= braking * 40 * dt;
      p.speed -= (0.72 + (handbrake ? 12 : 0) + p.speed * 0.015) * dt;
      if (nitro) {
        p.speed += 16 * dt;
        p.nitro = Math.max(0, p.nitro - 24 * dt);
      } else {
        p.nitro = Math.min(100, p.nitro + 5.2 * dt);
      }
      p.speed = THREE.MathUtils.clamp(p.speed, -9, 68 * boost);
      p.collisionCooldown = Math.max(0, p.collisionCooldown - dt);
      const speedRatio = THREE.MathUtils.clamp(Math.abs(p.speed) / 18, 0.18, 1);
      p.yaw += steering * (input.sensitivity || 1) * (0.5 + speedRatio * 0.9) * dt * Math.sign(p.speed || 1);
      p.yaw *= Math.max(0, 1 - dt * (handbrake ? 0.35 : 0.8));
      p.x += Math.sin(p.yaw) * p.speed * dt;
      p.z -= Math.cos(p.yaw) * p.speed * dt;
      const edge = Math.abs(p.x) > 10.1;
      if (edge) {
        p.x = THREE.MathUtils.clamp(p.x, -10.1, 10.1);
        p.speed *= 0.88;
        p.damage = Math.min(1, p.damage + dt * 0.035);
      }

      for (const traffic of [[-3.8, -64], [3.8, -117], [-3.8, -191], [3.8, -263], [-3.8, -349]]) {
        const close = Math.abs(p.x - traffic[0]) < 2.6 && Math.abs(p.z - traffic[1]) < 4.2;
        if (close && Math.abs(p.speed) > 3 && p.collisionCooldown === 0) {
          p.speed *= 0.48;
          p.damage = Math.min(1, p.damage + 0.24);
          p.x += p.x < traffic[0] ? -0.65 : 0.65;
          p.collisionCooldown = 1.2;
        }
      }
      p.distance = Math.max(p.distance, Math.max(0, -p.z));
      p.elapsed += dt;
      p.gear = p.speed < 0 ? "R" : Math.max(1, Math.min(6, Math.floor(Math.max(0, p.speed) / 11) + 1));
      if (p.distance >= RACE_DISTANCE && !timeTrialNotified.current) {
        timeTrialNotified.current = true;
        onFinish?.(p.distance, p.elapsed);
      }
    }

    if (carRef.current) {
      carRef.current.position.set(p.x, 0, p.z);
      carRef.current.rotation.y = p.yaw;
      carRef.current.rotation.z = active ? -steering * Math.min(Math.abs(p.speed) / 40, 0.045) : 0;
      wheelRefs.current.forEach((wheel, index) => {
        if (!wheel) return;
        wheel.rotation.x = (wheel.rotation.x || 0) + p.speed * dt * 2.4;
        if (index === 0 || index === 2) wheel.rotation.y = steering * 0.27;
      });
    }

    if (cameraMode === "chase") {
      cameraPosition.current.set(p.x, 5.3, p.z + 10.8);
      cameraTarget.current.set(p.x, 1.1, p.z - 7.5);
    } else {
      cameraPosition.current.set(p.x, 14, p.z + 0.8);
      cameraTarget.current.set(p.x, 0, p.z - 15);
    }
    state.camera.position.lerp(cameraPosition.current, 1 - Math.exp(-dt * 3.5));
    state.camera.lookAt(cameraTarget.current);

    if (state.clock.elapsedTime - lastTelemetry.current > 0.12) {
      lastTelemetry.current = state.clock.elapsedTime;
      onTelemetry?.({
        speed: Math.round(Math.abs(p.speed) * 2.237),
        rpm: Math.round(850 + Math.min(Math.abs(p.speed) / 68, 1) * 6900),
        gear: p.gear,
        nitro: p.nitro,
        distance: p.distance,
        elapsed: p.elapsed,
        damage: p.damage,
        x: p.x,
      });
    }
  });

  return (
    <>
      <color attach="background" args={[night ? "#090e18" : "#a8c1d0"]} />
      <fog attach="fog" args={[night ? "#101725" : "#9aafbb", 90, 360]} />
      <ambientLight intensity={night ? 0.33 : 0.8} />
      <hemisphereLight args={["#b8d5f0", "#20232a", night ? 0.55 : 0.8]} />
      <directionalLight
        position={[-28, 55, 30]}
        intensity={night ? 0.55 : 2}
        color={night ? "#7d9bc4" : "#fff0d6"}
        castShadow={quality !== "low"}
        shadow-mapSize-width={quality === "high" ? 2048 : 1024}
        shadow-mapSize-height={quality === "high" ? 2048 : 1024}
      />
      <Track />
      <City />
      <Traffic />
      <Car
        color={carColor}
        carRef={carRef}
        wheelRefs={wheelRefs}
        brake={Boolean(controls.current.brake)}
        steer={controls.current}
      />
      <mesh position={[0, -1, 0]}>
        <boxGeometry args={[1000, 1, 1000]} />
        <meshBasicMaterial color={night ? "#0e151d" : "#12191f"} />
      </mesh>
    </>
  );
}
