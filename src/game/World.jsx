import React from "react";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const ROAD_LENGTH = 920;
const ROAD_WIDTH = 24;
const RACE_DISTANCE = 800;
const TREE_COLORS = ["#34483a", "#425641", "#596744"];
const ROCK_COLORS = ["#686256", "#777064", "#4d4c43"];

const trailCenter = (z) => Math.sin(-z * 0.0065) * 8 + Math.sin(-z * 0.015) * 1.8;
const trailHeight = (z) => 0.45 + Math.sin(-z * 0.045) * 0.42 + Math.sin(-z * 0.013 + 1) * 0.34;
const trailHeading = (z) => {
  const slope = (trailCenter(z + 0.1) - trailCenter(z - 0.1)) / 0.2;
  return -Math.atan(slope);
};

function Car({ color, carRef, wheelRefs, brake, steer }) {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({
    color,
    metalness: 0.28,
    roughness: 0.48,
  }), [color]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#182b31",
    metalness: 0.32,
    roughness: 0.3,
  }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#151716",
    roughness: 0.92,
  }), []);
  const rim = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#aeb5b0",
    metalness: 0.72,
    roughness: 0.36,
  }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#252a29", roughness: 0.82 }), []);

  return (
    <group ref={carRef} position={[0, 0, 0]}>
      <mesh position={[0, 0.82, 0]} material={paint} castShadow>
        <boxGeometry args={[2.24, 0.76, 4.38]} />
      </mesh>
      <mesh position={[0, 1.28, -1.1]} material={paint} castShadow>
        <boxGeometry args={[2.18, 0.35, 1.48]} />
      </mesh>
      <mesh position={[0, 1.67, -0.2]} material={paint} castShadow>
        <boxGeometry args={[1.95, 1.02, 2.16]} />
      </mesh>
      <mesh position={[0, 2.22, -0.2]} material={paint} castShadow>
        <boxGeometry args={[2.08, 0.2, 2.32]} />
      </mesh>
      <mesh position={[0, 1.78, -1.31]} rotation={[-0.22, 0, 0]} material={glass}>
        <boxGeometry args={[1.67, 0.68, 0.06]} />
      </mesh>
      <mesh position={[0, 1.63, 0.91]} material={glass}>
        <boxGeometry args={[1.55, 0.68, 0.06]} />
      </mesh>
      {[-1, 1].map((side) => (
        [-0.82, 0.45].map((z) => (
          <mesh key={`${side}-${z}`} position={[side * 0.992, 1.67, z]} material={glass}>
            <boxGeometry args={[0.035, 0.55, 0.76]} />
          </mesh>
        ))
      ))}
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 2.38, -0.2]} material={trim}>
          <boxGeometry args={[0.08, 0.08, 2.5]} />
        </mesh>
      ))}
      {[-0.85, 0.85].map((x) => (
        [-1.46, 1.46].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.78, z]} material={trim}>
            <boxGeometry args={[0.2, 0.67, 0.9]} />
          </mesh>
        ))
      ))}
      <mesh position={[0, 0.56, -2.26]} material={trim}>
        <boxGeometry args={[2.58, 0.24, 0.34]} />
      </mesh>
      <mesh position={[0, 0.95, -2.22]} material={trim}>
        <boxGeometry args={[1.12, 0.5, 0.08]} />
      </mesh>
      {[-0.88, 0.88].map((x) => (
        <mesh key={`head-${x}`} position={[x, 1.04, -2.25]}>
          <boxGeometry args={[0.38, 0.34, 0.08]} />
          <meshStandardMaterial color="#e5e8d5" emissive="#d4d8bf" emissiveIntensity={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 0.63, 2.24]} material={trim}>
        <boxGeometry args={[2.58, 0.24, 0.34]} />
      </mesh>
      <mesh position={[0, 1.36, 2.27]} rotation={[Math.PI / 2, 0, 0]} material={tire}>
        <cylinderGeometry args={[0.53, 0.53, 0.34, 20]} />
      </mesh>
      <mesh position={[0, 1.36, 2.46]} rotation={[Math.PI / 2, 0, 0]} material={rim}>
        <cylinderGeometry args={[0.27, 0.27, 0.36, 12]} />
      </mesh>
      {[-0.88, 0.88].map((x) => (
        <mesh key={`tail-${x}`} position={[x, 0.98, 2.23]}>
          <boxGeometry args={[0.34, 0.24, 0.08]} />
          <meshBasicMaterial color={brake ? "#ff342f" : "#751f1c"} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        [-1.43, 1.43].map((z, index) => {
          const wheelIndex = (side === -1 ? 0 : 1) + index * 2;
          const front = index === 0;
          return (
            <group
              key={`${side}-${z}`}
              ref={(node) => { wheelRefs.current[wheelIndex] = node; }}
              position={[side * 1.14, 0.56, z]}
            >
              <mesh rotation={[0, 0, Math.PI / 2]} material={tire} castShadow>
                <cylinderGeometry args={[0.54, 0.54, 0.39, 18]} />
              </mesh>
              <mesh position={[side * 0.146, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={rim}>
                <cylinderGeometry args={[0.29, 0.29, 0.045, 12]} />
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

function createTrailGeometry(width, offset = 0, heightOffset = 0) {
  const rows = 241;
  const columns = 8;
  const positions = [];
  const indices = [];

  for (let row = 0; row < rows; row += 1) {
    const z = 40 - row * 4;
    for (let column = 0; column <= columns; column += 1) {
      const lateral = (column / columns - 0.5) * width + offset;
      positions.push(
        trailCenter(z) + lateral,
        trailHeight(z) + heightOffset,
        z,
      );
    }
  }

  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + 1;
      const c = a + columns + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function OffroadTrack() {
  const shoulder = useMemo(() => createTrailGeometry(22, 0, 0), []);
  const road = useMemo(() => createTrailGeometry(15, 0, 0.035), []);
  const tireMarks = useMemo(() => [
    createTrailGeometry(0.42, -2.35, 0.06),
    createTrailGeometry(0.42, 2.35, 0.06),
  ], []);

  return (
    <group>
      <mesh position={[0, -3.2, -440]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[520, 1320]} />
        <meshStandardMaterial color="#59624a" roughness={1} />
      </mesh>
      <mesh geometry={shoulder} receiveShadow>
        <meshStandardMaterial color="#8c7655" roughness={1} />
      </mesh>
      <mesh geometry={road} receiveShadow castShadow>
        <meshStandardMaterial color="#6e5238" roughness={1} />
      </mesh>
      {tireMarks.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshBasicMaterial color="#493a2d" />
        </mesh>
      ))}
    </group>
  );
}

function OffroadScenery() {
  const scenery = useMemo(() => {
    const trees = [];
    const rocks = [];
    let seed = 907;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let index = 0; index < 47; index += 1) {
      const z = -24 - index * 18;
      for (const side of [-1, 1]) {
        trees.push({
          x: side * (13 + rand() * 28),
          z: z - rand() * 12,
          size: 0.75 + rand() * 1.15,
          shade: Math.floor(rand() * 3),
        });
      }
    }

    for (let index = 0; index < 72; index += 1) {
      const z = -18 - rand() * 870;
      const side = rand() > 0.5 ? 1 : -1;
      rocks.push({
        x: side * (9 + rand() * 34),
        z,
        size: 0.35 + rand() * 1.4,
        shade: Math.floor(rand() * 3),
      });
    }

    return { trees, rocks };
  }, []);

  const trunkRef = useRef(null);
  const foliageRefs = useRef([]);
  const rockRef = useRef(null);
  const trunkGeometry = useMemo(() => new THREE.CylinderGeometry(0.16, 0.24, 2.5, 6), []);
  const trunkMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#514432", roughness: 1 }), []);
  const foliageGeometry = useMemo(
    () => [0, 1, 2].map((layer) => new THREE.ConeGeometry(1.15 - layer * 0.22, 2.2, 7)),
    [],
  );
  const foliageMaterial = useMemo(
    () => [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ roughness: 1 })),
    [],
  );
  const rockGeometry = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const rockMaterial = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 1 }), []);
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const setInstance = (mesh, index, position, scale, rotation, color) => {
      if (!mesh) return;
      dummy.position.set(...position);
      dummy.scale.set(...scale);
      dummy.rotation.set(...rotation);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      if (color) mesh.setColorAt(index, new THREE.Color(color));
    };

    scenery.trees.forEach((tree, index) => {
      const x = trailCenter(tree.z) + tree.x;
      const y = trailHeight(tree.z) - 0.25;
      const scale = tree.size;
      setInstance(trunkRef.current, index, [x, y + 1.25 * scale, tree.z], [scale, scale, scale], [0, 0, 0]);
      foliageRefs.current.forEach((mesh, layer) => {
        const height = 2 + [0, 0.8, 1.5][layer];
        setInstance(
          mesh,
          index,
          [x, y + height * scale, tree.z],
          [scale, scale, scale],
          [0, 0, 0],
          TREE_COLORS[(tree.shade + layer) % TREE_COLORS.length],
        );
      });
    });

    scenery.rocks.forEach((rock, index) => {
      const scale = rock.size;
      setInstance(
        rockRef.current,
        index,
        [trailCenter(rock.z) + rock.x, trailHeight(rock.z) + scale * 0.32, rock.z],
        [scale * 1.2, scale * 0.7, scale],
        [scale * 0.2, index * 0.73, scale * 0.12],
        ROCK_COLORS[rock.shade],
      );
    });

    [trunkRef.current, rockRef.current, ...foliageRefs.current].forEach((mesh) => {
      if (!mesh) return;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [scenery]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[trunkGeometry, trunkMaterial, scenery.trees.length]} frustumCulled={false} />
      {foliageGeometry.map((geometry, index) => (
        <instancedMesh
          key={index}
          ref={(mesh) => { foliageRefs.current[index] = mesh; }}
          args={[geometry, foliageMaterial[index], scenery.trees.length]}
          frustumCulled={false}
        />
      ))}
      <instancedMesh ref={rockRef} args={[rockGeometry, rockMaterial, scenery.rocks.length]} frustumCulled={false} />
      {[-1, 1].map((side) => (
        <group key={`ridge-${side}`}>
          {Array.from({ length: 8 }, (_, index) => {
            const z = -36 - index * 88;
            const x = side * (70 + (index % 3) * 24);
            return (
              <mesh key={index} position={[x, 13 + (index % 4) * 2, z]} rotation={[0, side * 0.3, 0]}>
                <coneGeometry args={[24 + (index % 3) * 6, 40 + (index % 4) * 8, 5]} />
                <meshStandardMaterial color={index % 2 ? "#3d504a" : "#52615a"} roughness={1} flatShading />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

function TrailHazards() {
  const hazards = [
    { x: 2.8, z: -145 },
    { x: -3.2, z: -304 },
    { x: 1.8, z: -486 },
    { x: -2.5, z: -674 },
  ];

  return hazards.map((hazard, index) => (
    <mesh
      key={index}
      position={[trailCenter(hazard.z) + hazard.x, trailHeight(hazard.z) + 0.42, hazard.z]}
      scale={[1.05, 0.84, 1.15]}
      rotation={[0.14, index * 0.8, 0.1]}
      castShadow
    >
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#706957" roughness={1} />
    </mesh>
  ));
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
  map,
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
    const offroad = map === "offroad";
    const roadLimit = offroad ? 7.5 : 10.1;
    const maxSpeed = offroad ? 42 : 68;
    const input = controls.current;
    const throttle = active && input.accelerate ? 1 : 0;
    const braking = active && input.brake ? 1 : 0;
    const handbrake = active && input.handbrake ? 1 : 0;
    const steering = active ? Number(input.right) - Number(input.left) : 0;
    const nitro = active && input.nitro && p.nitro > 0;

    if (active) {
      const boost = nitro ? 1.55 : 1;
      p.speed += throttle * ((offroad ? 13 : 20) + 1.8 * (1 - p.damage)) * dt;
      p.speed -= braking * 40 * dt;
      p.speed -= ((offroad ? 1.15 : 0.72) + (handbrake ? 12 : 0) + p.speed * (offroad ? 0.025 : 0.015)) * dt;
      if (nitro) {
        p.speed += 16 * dt;
        p.nitro = Math.max(0, p.nitro - 24 * dt);
      } else {
        p.nitro = Math.min(100, p.nitro + 5.2 * dt);
      }
      p.speed = THREE.MathUtils.clamp(p.speed, -9, maxSpeed * boost);
      p.collisionCooldown = Math.max(0, p.collisionCooldown - dt);
      const speedRatio = THREE.MathUtils.clamp(Math.abs(p.speed) / 18, 0.18, 1);
      p.yaw += steering * (input.sensitivity || 1) * (offroad ? 0.75 : 1) * (0.5 + speedRatio * 0.9) * dt * Math.sign(p.speed || 1);
      p.yaw *= Math.max(0, 1 - dt * (handbrake ? 0.35 : 0.8));
      p.x += Math.sin(p.yaw) * p.speed * dt;
      p.z -= Math.cos(p.yaw) * p.speed * dt;
      if (offroad && Math.abs(p.x) > roadLimit) {
        p.speed *= 1 - dt * 0.18;
        p.damage = Math.min(1, p.damage + dt * 0.008);
        p.x = THREE.MathUtils.clamp(p.x, -27, 27);
      } else if (!offroad && Math.abs(p.x) > roadLimit) {
        p.x = THREE.MathUtils.clamp(p.x, -roadLimit, roadLimit);
        p.speed *= 0.88;
        p.damage = Math.min(1, p.damage + dt * 0.035);
      }

      if (offroad) {
        for (const hazard of [[2.8, -145], [-3.2, -304], [1.8, -486], [-2.5, -674]]) {
          const close = Math.abs(p.x - hazard[0]) < 1.9 && Math.abs(p.z - hazard[1]) < 2.5;
          if (close && Math.abs(p.speed) > 3 && p.collisionCooldown === 0) {
            p.speed *= 0.52;
            p.damage = Math.min(1, p.damage + 0.2);
            p.x += p.x < hazard[0] ? -0.8 : 0.8;
            p.collisionCooldown = 1.2;
          }
        }
      } else {
        for (const traffic of [[-3.8, -64], [3.8, -117], [-3.8, -191], [3.8, -263], [-3.8, -349]]) {
          const close = Math.abs(p.x - traffic[0]) < 2.6 && Math.abs(p.z - traffic[1]) < 4.2;
          if (close && Math.abs(p.speed) > 3 && p.collisionCooldown === 0) {
            p.speed *= 0.48;
            p.damage = Math.min(1, p.damage + 0.24);
            p.x += p.x < traffic[0] ? -0.65 : 0.65;
            p.collisionCooldown = 1.2;
          }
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
      const worldX = offroad ? trailCenter(p.z) + p.x : p.x;
      const groundY = offroad ? trailHeight(p.z) : 0;
      const bounce = offroad && active ? Math.sin(state.clock.elapsedTime * 13) * Math.min(Math.abs(p.speed) / 420, 0.12) : 0;
      carRef.current.position.set(worldX, groundY + bounce, p.z);
      carRef.current.rotation.y = p.yaw + (offroad ? trailHeading(p.z) : 0);
      carRef.current.rotation.z = active ? -steering * Math.min(Math.abs(p.speed) / 40, 0.045) : 0;
      wheelRefs.current.forEach((wheel, index) => {
        if (!wheel) return;
        wheel.rotation.x = (wheel.rotation.x || 0) + p.speed * dt * 2.4;
        if (index === 0 || index === 2) wheel.rotation.y = steering * 0.27;
      });
    }

    const vehicleX = offroad ? trailCenter(p.z) + p.x : p.x;
    const vehicleY = offroad ? trailHeight(p.z) : 0;
    if (cameraMode === "chase") {
      cameraPosition.current.set(vehicleX, vehicleY + 5.8, p.z + 10.8);
      cameraTarget.current.set(vehicleX, vehicleY + 1.4, p.z - 7.5);
    } else {
      cameraPosition.current.set(vehicleX, vehicleY + 16, p.z + 0.8);
      cameraTarget.current.set(vehicleX, vehicleY, p.z - 15);
    }
    state.camera.position.lerp(cameraPosition.current, 1 - Math.exp(-dt * 3.5));
    state.camera.lookAt(cameraTarget.current);

    if (state.clock.elapsedTime - lastTelemetry.current > 0.12) {
      lastTelemetry.current = state.clock.elapsedTime;
      onTelemetry?.({
        speed: Math.round(Math.abs(p.speed) * 2.237),
        rpm: Math.round(850 + Math.min(Math.abs(p.speed) / maxSpeed, 1) * 6900),
        gear: p.gear,
        nitro: p.nitro,
        distance: p.distance,
        elapsed: p.elapsed,
        damage: p.damage,
        x: p.x,
      });
    }
  });

  const offroad = map === "offroad";
  return (
    <>
      <color attach="background" args={[offroad ? (night ? "#111716" : "#b3c5a6") : (night ? "#090e18" : "#a8c1d0")]} />
      <fog attach="fog" args={[offroad ? (night ? "#1a211b" : "#9da98b") : (night ? "#101725" : "#9aafbb"), 90, 360]} />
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
      {offroad ? (
        <>
          <OffroadTrack />
          <OffroadScenery />
          <TrailHazards />
        </>
      ) : (
        <>
          <Track />
          <City />
          <Traffic />
        </>
      )}
      <Car
        color={carColor}
        carRef={carRef}
        wheelRefs={wheelRefs}
        brake={Boolean(controls.current.brake)}
        steer={controls.current}
      />
      {!offroad && (
        <mesh position={[0, -1, 0]}>
          <boxGeometry args={[1000, 1, 1000]} />
          <meshBasicMaterial color={night ? "#0e151d" : "#12191f"} />
        </mesh>
      )}
    </>
  );
}
