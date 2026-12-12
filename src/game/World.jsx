import React from "react";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CITY_TRIP_DISTANCE_METERS, WORLD_LOOP_LENGTH_METERS } from "./constants.js";

const ROAD_LENGTH = 920;
const ROAD_WIDTH = 24;
const TREE_COLORS = ["#34483a", "#425641", "#596744"];
const ROCK_COLORS = ["#686256", "#777064", "#4d4c43"];

const CITY_TRAFFIC = [
  { x: -3.8, z: -64, color: "#347986" },
  { x: 3.8, z: -117, color: "#c39a4e" },
  { x: -3.8, z: -191, color: "#8a5260" },
  { x: 3.8, z: -263, color: "#627b56" },
  { x: -3.8, z: -349, color: "#506a9a" },
];
const VILLAGE_TRAFFIC = [
  { x: -3, z: -85, color: "#6d7950" },
  { x: 3, z: -222, color: "#a7784a" },
  { x: -3, z: -408, color: "#5c7480" },
  { x: 3, z: -618, color: "#8c5c53" },
];
const CAMERA_VIEWS = {
  chase: [[0, 5.8, 10.8], [0, 1.4, -7.5]],
  front: [[0, 3.2, -8.5], [0, 1.25, 0]],
  inside: [[-0.54, 1.76, 0.18], [-0.54, -2.3, -24]],
  left: [[-7.5, 3.6, 0], [0, 1.2, 0]],
  right: [[7.5, 3.6, 0], [0, 1.2, 0]],
  hood: [[0, 16, 0.8], [0, 0, -15]],
};

const trailCenter = (z) => Math.sin((z / WORLD_LOOP_LENGTH_METERS) * Math.PI * 2) * 8
  + Math.sin((z / WORLD_LOOP_LENGTH_METERS) * Math.PI * 6) * 1.8;
const trailHeight = (z) => 0.45
  + Math.sin((z / WORLD_LOOP_LENGTH_METERS) * Math.PI * 16) * 0.42
  + Math.sin((z / WORLD_LOOP_LENGTH_METERS) * Math.PI * 4 + 1) * 0.34;
const trailHeading = (z) => {
  const slope = (trailCenter(z + 0.1) - trailCenter(z - 0.1)) / 0.2;
  return -Math.atan(slope);
};

function Car({ color, carRef, wheelRefs, brake, steer, cameraMode }) {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({
    color,
    metalness: 0.28,
    roughness: 0.48,
  }), [color]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#14252b",
    metalness: 0.28,
    roughness: 0.22,
    transparent: true,
    opacity: 0.46,
    side: THREE.DoubleSide,
  }), []);
  const windshield = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#a8c0c8",
    roughness: 0.25,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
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
  const interior = useMemo(() => new THREE.MeshStandardMaterial({ color: "#181d1e", roughness: 0.86 }), []);
  const chrome = useMemo(() => new THREE.MeshStandardMaterial({ color: "#737b7d", metalness: 0.75, roughness: 0.34 }), []);
  const headlight = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#e8eadc",
    emissive: "#dce6d0",
    emissiveIntensity: 0.7,
    roughness: 0.2,
  }), []);
  const brakeLight = useMemo(() => new THREE.MeshStandardMaterial({
    color: brake ? "#ff342f" : "#7d211d",
    emissive: brake ? "#ff2118" : "#210402",
    emissiveIntensity: brake ? 1.2 : 0.15,
  }), [brake]);
  const bodyGeometry = useMemo(() => new RoundedBoxGeometry(2.28, 0.68, 4.42, 0.14, 3), []);
  const hoodGeometry = useMemo(() => new RoundedBoxGeometry(2.12, 0.4, 1.82, 0.11, 3), []);
  const cabinGeometry = useMemo(() => new RoundedBoxGeometry(2.02, 0.9, 2.18, 0.15, 3), []);
  const roofGeometry = useMemo(() => new RoundedBoxGeometry(2.08, 0.2, 2.4, 0.08, 3), []);
  const fenderGeometry = useMemo(() => new THREE.TorusGeometry(0.65, 0.09, 8, 24, Math.PI), []);
  const bumperGeometry = useMemo(() => new RoundedBoxGeometry(2.58, 0.27, 0.36, 0.09, 3), []);
  const steeringWheelRef = useRef(null);

  useFrame(() => {
    if (steeringWheelRef.current) {
      steeringWheelRef.current.rotation.z = (Number(steer.right) - Number(steer.left)) * -0.65;
    }
  });

  return (
    <group ref={carRef} position={[0, 0, 0]}>
      <group visible={cameraMode !== "inside"}>
      <mesh position={[0, 0.83, 0]} geometry={bodyGeometry} material={paint} castShadow receiveShadow>
      </mesh>
      <mesh position={[0, 1.22, -1.15]} geometry={hoodGeometry} material={paint} castShadow visible={cameraMode !== "inside"}>
      </mesh>
      <mesh position={[0, 1.63, 0.12]} geometry={cabinGeometry} material={paint} castShadow visible={cameraMode !== "inside"}>
      </mesh>
      <mesh position={[0, 2.16, 0.12]} geometry={roofGeometry} material={paint} castShadow>
      </mesh>
      <mesh position={[0, 1.75, -1.08]} rotation={[0.34, 0, 0]} material={glass}>
        <boxGeometry args={[1.72, 0.68, 0.055]} />
      </mesh>
      <mesh position={[0, 1.73, 1.27]} rotation={[-0.3, 0, 0]} material={glass}>
        <boxGeometry args={[1.66, 0.62, 0.055]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`side-${side}`}>
          {[-0.48, 0.52].map((z) => (
            <mesh key={`window-${z}`} position={[side * 1.012, 1.75, z]} material={glass}>
              <boxGeometry args={[0.045, 0.48, 0.78]} />
            </mesh>
          ))}
          {[-0.98, 0.02, 1.04].map((z) => (
            <mesh key={`pillar-${z}`} position={[side * 1.03, 1.75, z]} material={paint}>
              <boxGeometry args={[0.11, 0.72, 0.12]} />
            </mesh>
          ))}
          <mesh position={[side * 1.14, 1.45, 0.48]} material={paint}>
            <boxGeometry args={[0.08, 0.58, 1.02]} />
          </mesh>
          <mesh position={[side * 1.19, 1.52, 0.48]} material={chrome}>
            <boxGeometry args={[0.035, 0.045, 0.2]} />
          </mesh>
          <mesh position={[side * 1.18, 1.9, -0.78]} material={trim}>
            <boxGeometry args={[0.16, 0.12, 0.22]} />
          </mesh>
          <mesh position={[side * 1.26, 1.94, -0.76]} material={glass}>
            <boxGeometry args={[0.19, 0.18, 0.29]} />
          </mesh>
          {[-1.43, 1.43].map((z) => (
            <mesh
              key={`arch-${z}`}
              position={[side * 1.14, 0.58, z]}
              rotation={[0, Math.PI / 2, 0]}
              geometry={fenderGeometry}
              material={trim}
            />
          ))}
          <mesh position={[side * 1.13, 0.69, 0.08]} material={trim}>
            <boxGeometry args={[0.14, 0.13, 1.35]} />
          </mesh>
        </group>
      ))}
      {[-0.84, 0.84].map((x) => (
        <mesh key={`roof-rail-${x}`} position={[x, 2.31, 0.12]} material={trim}>
          <boxGeometry args={[0.08, 0.09, 2.34]} />
        </mesh>
      ))}
      {[-0.72, 0, 0.72].map((z) => (
        <mesh key={`rack-${z}`} position={[0, 2.31, z]} material={trim}>
          <boxGeometry args={[1.78, 0.07, 0.08]} />
        </mesh>
      ))}
      <mesh position={[0, 0.57, -2.27]} geometry={bumperGeometry} material={trim} castShadow>
      </mesh>
      <mesh position={[0, 1.04, -2.22]} material={trim}>
        <boxGeometry args={[1.02, 0.46, 0.1]} />
      </mesh>
      {Array.from({ length: 7 }, (_, index) => (
        <mesh key={`grille-${index}`} position={[-0.39 + index * 0.13, 1.04, -2.28]} material={chrome}>
          <boxGeometry args={[0.045, 0.34, 0.04]} />
        </mesh>
      ))}
      {[-0.86, 0.86].map((x) => (
        <group key={`headlight-${x}`} position={[x, 1.24, -2.27]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={chrome}>
            <cylinderGeometry args={[0.26, 0.26, 0.08, 24]} />
          </mesh>
          <mesh position={[0, -0.05, 0]} material={headlight}>
            <cylinderGeometry args={[0.2, 0.2, 0.035, 24]} />
          </mesh>
        </group>
      ))}
      {[-1.1, 1.1].map((x) => (
        <group key={`tow-hook-${x}`} position={[x, 0.49, -2.34]}>
          <mesh material={chrome}>
            <torusGeometry args={[0.12, 0.035, 8, 12]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.57, 2.27]} geometry={bumperGeometry} material={trim} castShadow>
      </mesh>
      <mesh position={[0, 1.36, 2.27]} rotation={[Math.PI / 2, 0, 0]} material={tire}>
        <cylinderGeometry args={[0.48, 0.48, 0.38, 24]} />
      </mesh>
      <mesh position={[0, 1.36, 2.49]} rotation={[Math.PI / 2, 0, 0]} material={rim}>
        <cylinderGeometry args={[0.24, 0.24, 0.4, 16]} />
      </mesh>
      <mesh position={[0, 1.36, 2.52]} rotation={[Math.PI / 2, 0, 0]} material={trim}>
        <cylinderGeometry args={[0.09, 0.09, 0.42, 12]} />
      </mesh>
      {[-0.88, 0.88].map((x) => (
        <mesh key={`tail-${x}`} position={[x, 1.01, 2.25]} material={brakeLight}>
          <boxGeometry args={[0.32, 0.3, 0.08]} />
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
                <cylinderGeometry args={[0.57, 0.57, 0.43, 24]} />
              </mesh>
              {Array.from({ length: 14 }, (_, treadIndex) => {
                const angle = (treadIndex / 14) * Math.PI * 2;
                return (
                  <mesh
                    key={`tread-${treadIndex}`}
                    position={[0, Math.cos(angle) * 0.54, Math.sin(angle) * 0.54]}
                    rotation={[angle, 0, 0]}
                    material={tire}
                  >
                    <boxGeometry args={[0.45, 0.13, 0.12]} />
                  </mesh>
                );
              })}
              <mesh position={[side * 0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={rim}>
                <cylinderGeometry args={[0.31, 0.31, 0.05, 16]} />
              </mesh>
              <mesh position={[side * 0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={chrome}>
                <cylinderGeometry args={[0.1, 0.1, 0.055, 12]} />
              </mesh>
              {Array.from({ length: 6 }, (_, lugIndex) => {
                const angle = (lugIndex / 6) * Math.PI * 2;
                return (
                  <mesh
                    key={`lug-${lugIndex}`}
                    position={[side * 0.255, Math.cos(angle) * 0.2, Math.sin(angle) * 0.2]}
                    rotation={[0, 0, Math.PI / 2]}
                    material={chrome}
                  >
                    <cylinderGeometry args={[0.025, 0.025, 0.04, 8]} />
                  </mesh>
                );
              })}
              {front && <group userData={{ steeringWheel: true }} />}
            </group>
          );
        })
      ))}
      <pointLight position={[-0.7, 0.8, -2.2]} color="#b9e8ff" intensity={1.6} distance={7} />
      <pointLight position={[0.7, 0.8, -2.2]} color="#b9e8ff" intensity={1.6} distance={7} />
      <group userData={{ steering: steer }} />
      </group>
      <group visible={cameraMode === "inside"}>
        <mesh position={[0, 2.18, 0.02]} material={interior}>
          <boxGeometry args={[1.82, 0.06, 1.5]} />
        </mesh>
        <mesh position={[0, 1.76, -1.02]} rotation={[0.34, 0, 0]} material={windshield}>
          <boxGeometry args={[1.7, 0.68, 0.045]} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={`inside-pillar-${side}`} position={[side * 0.91, 1.75, -0.94]} rotation={[0.2, 0, side * -0.08]} material={interior}>
            <boxGeometry args={[0.1, 0.82, 0.13]} />
          </mesh>
        ))}
        <mesh position={[0, 1.27, -0.52]} material={interior}>
          <boxGeometry args={[1.85, 0.2, 0.48]} />
        </mesh>
        <mesh position={[0, 1.39, -0.69]} material={trim}>
          <boxGeometry args={[1.34, 0.08, 0.16]} />
        </mesh>
        <mesh position={[0, 1.99, -0.78]} material={trim}>
          <boxGeometry args={[0.48, 0.08, 0.13]} />
        </mesh>
        <mesh position={[0, 1.06, -1.52]} geometry={hoodGeometry} material={paint} />
        {[-0.48, 0.48].map((x) => (
          <group key={`inside-seat-${x}`} position={[x, 0.96, 0.48]}>
            <mesh position={[0, 0.22, 0]} material={interior}>
              <boxGeometry args={[0.58, 0.58, 0.56]} />
            </mesh>
            <mesh position={[0, 0.65, 0.2]} material={interior}>
              <boxGeometry args={[0.58, 0.55, 0.18]} />
            </mesh>
          </group>
        ))}
        <group ref={steeringWheelRef} position={[-0.54, 1.52, -0.3]}>
          <mesh material={interior}>
            <torusGeometry args={[0.21, 0.028, 8, 24]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={interior}>
            <cylinderGeometry args={[0.055, 0.055, 0.09, 12]} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={interior}>
            <boxGeometry args={[0.035, 0.2, 0.035]} />
          </mesh>
        </group>
      </group>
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
          color: ["#293641", "#35434c", "#40505a", "#303c46"][Math.floor(rand() * 4)],
          windows: rand() > 0.45,
        });
      }
    }
    return result;
  }, []);
  const streetTrees = useMemo(
    () => Array.from({ length: 20 }, (_, index) => [-1, 1].map((side) => ({
      x: side * 16.1,
      z: -30 - index * 45,
      scale: 0.82 + (index % 4) * 0.08,
    }))).flat(),
    [],
  );
  const trunkRef = useRef(null);
  const canopyRef = useRef(null);
  const trunkGeometry = useMemo(() => new THREE.CylinderGeometry(0.13, 0.19, 3.2, 8), []);
  const canopyGeometry = useMemo(() => new THREE.SphereGeometry(1.35, 9, 7), []);
  const trunkMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5b4634", roughness: 1 }), []);
  const canopyMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#345442", roughness: 1 }), []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    streetTrees.forEach((tree, index) => {
      dummy.position.set(tree.x, 1.6 * tree.scale, tree.z);
      dummy.scale.setScalar(tree.scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.y = 3.8 * tree.scale;
      dummy.scale.set(tree.scale * 1.1, tree.scale * 0.9, tree.scale * 1.1);
      dummy.updateMatrix();
      canopyRef.current?.setMatrixAt(index, dummy.matrix);
    });
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (canopyRef.current) canopyRef.current.instanceMatrix.needsUpdate = true;
  }, [streetTrees]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[trunkGeometry, trunkMaterial, streetTrees.length]} frustumCulled={false} />
      <instancedMesh ref={canopyRef} args={[canopyGeometry, canopyMaterial, streetTrees.length]} frustumCulled={false} />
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

function Village() {
  const houses = useMemo(() => {
    let seed = 113;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    return Array.from({ length: 19 }, (_, index) => [-1, 1].map((side) => ({
      x: side * (21 + rand() * 5),
      z: -30 - index * 47,
      width: 7.5 + rand() * 2.2,
      height: 3.5 + rand() * 0.8,
      depth: 7.5 + rand() * 1.5,
      wall: ["#d9cdb5", "#c5b69d", "#d0d5c8", "#c9b394"][Math.floor(rand() * 4)],
      roof: ["#68463b", "#4d4d47", "#704b3a"][Math.floor(rand() * 3)],
    }))).flat();
  }, []);
  const trees = useMemo(
    () => Array.from({ length: 20 }, (_, index) => [-1, 1].map((side) => ({
      x: side * (13.5 + (index % 2) * 1.4),
      z: -18 - index * 44,
      scale: 0.75 + (index % 4) * 0.1,
    }))).flat(),
    [],
  );
  const trunkRef = useRef(null);
  const canopyRef = useRef(null);
  const trunkGeometry = useMemo(() => new THREE.CylinderGeometry(0.13, 0.2, 3.4, 7), []);
  const canopyGeometry = useMemo(() => new THREE.SphereGeometry(1.7, 8, 7), []);
  const trunkMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#594832", roughness: 1 }), []);
  const canopyMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#466447", roughness: 1 }), []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach((tree, index) => {
      dummy.position.set(tree.x, 1.7 * tree.scale, tree.z);
      dummy.scale.setScalar(tree.scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.y = 3.4 * tree.scale;
      dummy.scale.set(tree.scale, tree.scale * 1.12, tree.scale);
      dummy.updateMatrix();
      canopyRef.current?.setMatrixAt(index, dummy.matrix);
    });
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (canopyRef.current) canopyRef.current.instanceMatrix.needsUpdate = true;
  }, [trees]);

  return (
    <group>
      <mesh position={[0, -0.3, -440]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[420, ROAD_LENGTH + 220]} />
        <meshStandardMaterial color="#526247" roughness={1} />
      </mesh>
      <instancedMesh ref={trunkRef} args={[trunkGeometry, trunkMaterial, trees.length]} frustumCulled={false} />
      <instancedMesh ref={canopyRef} args={[canopyGeometry, canopyMaterial, trees.length]} frustumCulled={false} />
      {houses.map((house, index) => (
        <group key={index} position={[house.x, 0, house.z]}>
          <mesh position={[0, 0.18, 0]} receiveShadow>
            <boxGeometry args={[house.width + 0.45, 0.36, house.depth + 0.45]} />
            <meshStandardMaterial color="#777267" roughness={0.95} />
          </mesh>
          <mesh position={[0, house.height / 2 + 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[house.width, house.height, house.depth]} />
            <meshStandardMaterial color={house.wall} roughness={0.92} />
          </mesh>
          <mesh position={[0, house.height + 1.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[house.width * 0.72, 2.55, 4]} />
            <meshStandardMaterial color={house.roof} roughness={0.94} />
          </mesh>
          <mesh position={[0, 1.28, house.depth / 2 + 0.045]}>
            <boxGeometry args={[0.82, 2.1, 0.07]} />
            <meshStandardMaterial color="#654a37" roughness={0.85} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * house.width * 0.27, 2.15, house.depth / 2 + 0.05]}>
                <boxGeometry args={[1.1, 0.9, 0.07]} />
                <meshStandardMaterial color="#48616a" metalness={0.12} roughness={0.28} />
              </mesh>
              <mesh position={[side * house.width * 0.27, 2.15, house.depth / 2 + 0.095]}>
                <boxGeometry args={[1.18, 0.08, 0.04]} />
                <meshStandardMaterial color="#eee0c6" roughness={0.8} />
              </mesh>
            </group>
          ))}
          <mesh position={[house.width * 0.27, house.height + 1.5, -house.depth * 0.18]}>
            <boxGeometry args={[0.55, 1.4, 0.62]} />
            <meshStandardMaterial color="#65594d" roughness={0.9} />
          </mesh>
        </group>
      ))}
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

function Track({ village }) {
  const roadWidth = village ? 16 : ROAD_WIDTH;
  const markings = useMemo(() => Array.from({ length: 116 }, (_, i) => -i * 8), []);
  const intersections = useMemo(
    () => village ? [] : Array.from({ length: 6 }, (_, index) => -85 - index * 145),
    [village],
  );
  const asphalt = useMemo(() => {
    const size = 128;
    const data = new Uint8Array(size * size * 4);
    let seed = 193;
    for (let index = 0; index < size * size; index += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const shade = 218 + (seed % 32);
      const pixel = index * 4;
      data[pixel] = shade;
      data[pixel + 1] = shade;
      data[pixel + 2] = shade;
      data[pixel + 3] = 255;
    }
    const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 32);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, -ROAD_LENGTH / 2 + 60]} receiveShadow>
        <planeGeometry args={[340, ROAD_LENGTH + 220]} />
        <meshStandardMaterial color={village ? "#526247" : "#171c22"} roughness={1} />
      </mesh>
      <mesh position={[0, -0.08, -ROAD_LENGTH / 2 + 60]} receiveShadow>
        <boxGeometry args={[roadWidth, 0.2, ROAD_LENGTH + 160]} />
        <meshStandardMaterial map={asphalt} color="#303438" roughness={0.96} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (roadWidth / 2 - 0.16), 0.04, -ROAD_LENGTH / 2 + 60]}>
            <boxGeometry args={[0.16, 0.035, ROAD_LENGTH + 160]} />
            <meshBasicMaterial color="#dddcd2" />
          </mesh>
          {village ? (
            <mesh position={[side * (roadWidth / 2 + 5.2), -0.02, -ROAD_LENGTH / 2 + 60]} receiveShadow>
              <boxGeometry args={[10.4, 0.05, ROAD_LENGTH + 160]} />
              <meshStandardMaterial color="#697b50" roughness={1} />
            </mesh>
          ) : (
            <>
              <mesh position={[side * (roadWidth / 2 + 0.2), 0.13, -ROAD_LENGTH / 2 + 60]}>
                <boxGeometry args={[0.34, 0.25, ROAD_LENGTH + 160]} />
                <meshStandardMaterial color="#737976" roughness={0.92} />
              </mesh>
              <mesh position={[side * 15, 0.055, -ROAD_LENGTH / 2 + 60]} receiveShadow>
                <boxGeometry args={[5.2, 0.11, ROAD_LENGTH + 160]} />
                <meshStandardMaterial color="#777a76" roughness={0.96} />
              </mesh>
            </>
          )}
        </group>
      ))}
      {intersections.map((z) => (
        <group key={`crossing-${z}`}>
          {Array.from({ length: 9 }, (_, stripe) => (
            <mesh key={stripe} position={[0, 0.045, z - 4.8 + stripe * 1.2]}>
              <boxGeometry args={[roadWidth - 2.2, 0.025, 0.55]} />
              <meshBasicMaterial color="#d3d4cf" />
            </mesh>
          ))}
          {[-7.7, 7.7].map((x) => (
            <mesh key={`manhole-${x}`} position={[x, 0.045, z + 8]}>
              <cylinderGeometry args={[0.36, 0.36, 0.025, 20]} />
              <meshStandardMaterial color="#555b5d" metalness={0.48} roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {markings.map((z) => (
        <mesh key={z} position={[0, 0.035, z]}>
          <boxGeometry args={[0.15, 0.035, 3.25]} />
          <meshBasicMaterial color={village ? "#ddc35f" : "#b8bec0"} />
        </mesh>
      ))}
      {[-1, 1].map((side) => markings.map((z) => (
        <mesh key={`lane-${side}-${z}`} position={[side * 7.8, 0.035, z]}>
          <boxGeometry args={[0.09, 0.025, 3.25]} />
          <meshBasicMaterial color="#aeb4b4" />
        </mesh>
      )))}
    </group>
  );
}

function Traffic({ village }) {
  const cars = village ? VILLAGE_TRAFFIC : CITY_TRAFFIC;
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

function setCarRelativePosition(target, carX, carY, carZ, yaw, localX, localY, localZ) {
  const cosine = Math.cos(yaw);
  const sine = Math.sin(yaw);
  target.set(
    carX + localX * cosine + localZ * sine,
    carY + localY,
    carZ - localX * sine + localZ * cosine,
  );
}

export default function World({
  controls,
  carColor,
  map,
  isDriving,
  paused,
  cameraMode,
  routeDistance = CITY_TRIP_DISTANCE_METERS,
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
    const village = map === "village";
    const roadLimit = offroad ? 7.5 : village ? 6.7 : 10.1;
    const maxSpeed = offroad ? 42 : village ? 54 : 68;
    const input = controls.current;
    const throttle = active && input.accelerate ? 1 : 0;
    const braking = active && input.brake ? 1 : 0;
    const handbrake = active && input.handbrake ? 1 : 0;
    const steering = active ? Number(input.right) - Number(input.left) : 0;
    const nitro = active && input.nitro && p.nitro > 0;

    if (active) {
      const boost = nitro ? 1.55 : 1;
      p.speed += throttle * ((offroad ? 13 : village ? 16 : 20) + 1.8 * (1 - p.damage)) * dt;
      p.speed -= braking * 40 * dt;
      p.speed -= ((offroad ? 1.15 : village ? 0.95 : 0.72) + (handbrake ? 12 : 0) + p.speed * (offroad ? 0.025 : 0.015)) * dt;
      if (nitro) {
        p.speed += 16 * dt;
        p.nitro = Math.max(0, p.nitro - 24 * dt);
      } else {
        p.nitro = Math.min(100, p.nitro + 5.2 * dt);
      }
      p.speed = THREE.MathUtils.clamp(p.speed, -9, maxSpeed * boost);
      p.collisionCooldown = Math.max(0, p.collisionCooldown - dt);
      const speedRatio = THREE.MathUtils.clamp(Math.abs(p.speed) / 18, 0.18, 1);
      p.yaw += steering * (input.sensitivity || 1) * (offroad ? 0.75 : village ? 0.88 : 1) * (0.5 + speedRatio * 0.9) * dt * Math.sign(p.speed || 1);
      p.yaw *= Math.max(0, 1 - dt * (handbrake ? 0.35 : 0.8));
      p.x += Math.sin(p.yaw) * p.speed * dt;
      p.z -= Math.cos(p.yaw) * p.speed * dt;
      p.distance += Math.max(0, p.speed * Math.cos(p.yaw)) * dt;
      while (p.z < -WORLD_LOOP_LENGTH_METERS) p.z += WORLD_LOOP_LENGTH_METERS;
      while (p.z > 80) p.z -= WORLD_LOOP_LENGTH_METERS;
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
        const trafficCars = village ? VILLAGE_TRAFFIC : CITY_TRAFFIC;
        for (const traffic of trafficCars) {
          const close = Math.abs(p.x - traffic.x) < 2.6 && Math.abs(p.z - traffic.z) < 4.2;
          if (close && Math.abs(p.speed) > 3 && p.collisionCooldown === 0) {
            p.speed *= 0.48;
            p.damage = Math.min(1, p.damage + 0.24);
            p.x += p.x < traffic.x ? -0.65 : 0.65;
            p.collisionCooldown = 1.2;
          }
        }
      }
      p.elapsed += dt;
      p.gear = p.speed < 0 ? "R" : Math.max(1, Math.min(6, Math.floor(Math.max(0, p.speed) / 11) + 1));
      if (p.distance >= routeDistance && !timeTrialNotified.current) {
        timeTrialNotified.current = true;
        onFinish?.(p.distance, p.elapsed);
      }
    }

    if (carRef.current) {
      const worldX = offroad ? trailCenter(p.z) + p.x : p.x;
      const groundY = offroad ? trailHeight(p.z) : 0;
      const bounce = offroad && active
        ? Math.sin(state.clock.elapsedTime * 13) * Math.min(Math.abs(p.speed) / 420, 0.12)
        : village && active ? Math.sin(state.clock.elapsedTime * 8) * Math.min(Math.abs(p.speed) / 1600, 0.025) : 0;
      carRef.current.position.set(worldX, groundY + bounce, p.z);
      carRef.current.rotation.y = p.yaw + (offroad ? trailHeading(p.z) : 0);
      carRef.current.rotation.z = active ? -steering * Math.min(Math.abs(p.speed) / 40, 0.045) : 0;
      carRef.current.rotation.x = active ? (throttle ? -0.018 : braking ? 0.028 : 0) : 0;
      wheelRefs.current.forEach((wheel, index) => {
        if (!wheel) return;
        wheel.rotation.x = (wheel.rotation.x || 0) + p.speed * dt * 2.4;
        if (index < 2) wheel.rotation.y = steering * 0.27;
      });
    }

    const vehicleX = offroad ? trailCenter(p.z) + p.x : p.x;
    const vehicleY = offroad ? trailHeight(p.z) : 0;
    const cameraYaw = p.yaw + (offroad ? trailHeading(p.z) : 0);
    const [cameraOffset, targetOffset] = CAMERA_VIEWS[cameraMode] || CAMERA_VIEWS.chase;
    setCarRelativePosition(cameraPosition.current, vehicleX, vehicleY, p.z, cameraYaw, ...cameraOffset);
    setCarRelativePosition(cameraTarget.current, vehicleX, vehicleY, p.z, cameraYaw, ...targetOffset);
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
  const village = map === "village";
  return (
    <>
      <color attach="background" args={[offroad ? (night ? "#111716" : "#b3c5a6") : village ? (night ? "#18201b" : "#b7c8a4") : (night ? "#090e18" : "#a8c1d0")]} />
      <fog attach="fog" args={[offroad ? (night ? "#1a211b" : "#9da98b") : village ? (night ? "#1d261d" : "#9eaf8a") : (night ? "#101725" : "#9aafbb"), 90, 360]} />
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
          <Track village={village} />
          {village ? <Village /> : <City />}
          <Traffic village={village} />
        </>
      )}
      <Car
        color={carColor}
        carRef={carRef}
        wheelRefs={wheelRefs}
        brake={Boolean(controls.current.brake)}
        steer={controls.current}
        cameraMode={cameraMode}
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
