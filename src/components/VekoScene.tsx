import { Grid, Html, OrbitControls, Sparkles, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useVekoStore } from "../lib/store";
import type { ModelPartMap, VekoPhase } from "../types";

const PHASE_COLOR: Record<VekoPhase, string> = {
  offline: "#547080",
  idle: "#54e4ff",
  hearing: "#63f7bf",
  listening: "#74ffca",
  thinking: "#b875ff",
  speaking: "#ffd96a",
  acting: "#ff9b54",
  awaiting_approval: "#ffb34d",
  stopped: "#ff5c71",
  error: "#ff385c",
};

function PrototypeEko({ phase }: { phase: VekoPhase }) {
  const group = useRef<THREE.Group>(null);
  const eyeLeft = useRef<THREE.Mesh>(null);
  const eyeRight = useRef<THREE.Mesh>(null);
  const glow = PHASE_COLOR[phase];

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    const targetY = phase === "acting" ? 0.15 + Math.sin(t * 5) * 0.035 : 0.15 + Math.sin(t * 1.5) * 0.018;
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, targetY, 5, delta);
    group.current.rotation.y += phase === "thinking" ? delta * 0.35 : 0;
    group.current.rotation.z = THREE.MathUtils.damp(
      group.current.rotation.z,
      phase === "listening" || phase === "hearing" ? -0.055 : 0,
      5,
      delta,
    );
    for (const eye of [eyeLeft.current, eyeRight.current]) {
      if (!eye) continue;
      eye.position.x = THREE.MathUtils.damp(eye.position.x, eye === eyeLeft.current ? -0.29 + pointer.x * 0.035 : 0.29 + pointer.x * 0.035, 8, delta);
      eye.position.y = THREE.MathUtils.damp(eye.position.y, 1.05 + pointer.y * 0.035, 8, delta);
      const scale = phase === "speaking" ? 1 + Math.sin(t * 10) * 0.08 : 1;
      eye.scale.setScalar(scale);
    }
  });

  const wheelPositions: [number, number, number][] = [
    [-0.58, -0.43, 0.39],
    [0.58, -0.43, 0.39],
    [-0.58, -0.43, -0.39],
    [0.58, -0.43, -0.39],
  ];

  return (
    <group ref={group} position={[0, 0.15, 0]}>
      <mesh castShadow position={[0, 0.15, 0]}>
        <boxGeometry args={[1.12, 0.78, 0.82]} />
        <meshStandardMaterial color="#142634" metalness={0.72} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[0.96, 0.08, 0.7]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.1} />
      </mesh>
      <mesh castShadow position={[0, 0.91, 0]}>
        <boxGeometry args={[1.04, 0.72, 0.72]} />
        <meshStandardMaterial color="#0a1722" metalness={0.55} roughness={0.18} />
      </mesh>
      <mesh position={[0, 1.05, 0.368]} ref={eyeLeft}>
        <sphereGeometry args={[0.135, 32, 24]} />
        <meshStandardMaterial color="#eaffff" emissive={glow} emissiveIntensity={2.4} />
      </mesh>
      <mesh position={[0.29, 1.05, 0.368]} ref={eyeRight}>
        <sphereGeometry args={[0.135, 32, 24]} />
        <meshStandardMaterial color="#eaffff" emissive={glow} emissiveIntensity={2.4} />
      </mesh>
      {wheelPositions.map((position, index) => (
        <mesh key={index} position={position} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.16, 24]} />
          <meshStandardMaterial color={phase === "acting" ? glow : "#1c2830"} metalness={0.4} roughness={0.65} />
        </mesh>
      ))}
      <pointLight color={glow} intensity={phase === "offline" ? 0.4 : 2.5} distance={5} />
      <Html position={[0, 1.58, 0]} center distanceFactor={8}>
        <div className="scene-phase">{phase.replace("_", " ")}</div>
      </Html>
    </group>
  );
}

function partRole(name: string, map: ModelPartMap): keyof ModelPartMap | null {
  return (Object.keys(map) as (keyof ModelPartMap)[]).find((role) => map[role].includes(name)) ?? null;
}

function UploadedEko({ url, phase, onParts }: { url: string; phase: VekoPhase; onParts: (parts: string[]) => void }) {
  const gltf = useGLTF(url);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const partMap = useVekoStore((state) => state.partMap);
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    const parts: string[] = [];
    scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      node.material = Array.isArray(node.material)
        ? node.material.map((material) => material.clone())
        : node.material.clone();
      if (node.name) parts.push(node.name);
    });
    onParts([...new Set(parts)].sort());
  }, [onParts, scene]);

  useEffect(() => {
    const glow = new THREE.Color(PHASE_COLOR[phase]);
    scene.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const role = partRole(node.name, partMap);
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        material.emissive.set(role && (role === "eyes" || role === "screen") ? glow : "#000000");
        material.emissiveIntensity = role === "eyes" ? 2.2 : role === "screen" ? 1.2 : 0;
      }
    });
  }, [partMap, phase, scene]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      Math.sin(clock.getElapsedTime() * 1.4) * 0.018,
      5,
      delta,
    );
  });

  const box = useMemo(() => new THREE.Box3().setFromObject(scene), [scene]);
  const size = useMemo(() => box.getSize(new THREE.Vector3()), [box]);
  const center = useMemo(() => box.getCenter(new THREE.Vector3()), [box]);
  const scale = 1.8 / Math.max(size.x, size.y, size.z, 0.001);

  return (
    <group ref={group} scale={scale} position={[-center.x * scale, -box.min.y * scale - 0.65, -center.z * scale]}>
      <primitive object={scene} />
    </group>
  );
}

function World() {
  const phase = useVekoStore((state) => state.phase);
  const environment = useVekoStore((state) => state.environment);
  const modelUrl = useVekoStore((state) => state.modelUrl);
  const setModelParts = useVekoStore((state) => state.setModelParts);
  const room = useVekoStore((state) => state.environmentConfig);
  const showWalls = room.showWalls || environment !== "lab";
  return (
    <>
      <color attach="background" args={[environment === "real_room" ? "#071017" : "#02070b"]} />
      <fog attach="fog" args={["#02070b", 7, 20]} />
      <ambientLight intensity={0.38} />
      <directionalLight position={[4, 7, 4]} intensity={1.4} color="#b8f6ff" castShadow />
      <Sparkles count={environment === "lab" ? 120 : 45} scale={[12, 7, 12]} size={1.2} speed={0.3} color="#58e5ff" />
      <Grid
        args={[room.width, room.depth]}
        position={[0, -0.66, 0]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#12516a"
        sectionSize={2.5}
        sectionThickness={1.2}
        sectionColor="#28b7d7"
        fadeDistance={14}
        infiniteGrid
      />
      <mesh position={[0, -0.675, 0]} receiveShadow>
        <boxGeometry args={[room.width, 0.03, room.depth]} />
        <meshStandardMaterial color={room.floorColor} roughness={0.78} metalness={0.08} />
      </mesh>
      {showWalls && <>
        <mesh position={[0, room.wallHeight / 2 - 0.65, -room.depth / 2]}><boxGeometry args={[room.width, room.wallHeight, 0.08]} /><meshStandardMaterial color={room.wallColor} transparent opacity={0.42} /></mesh>
        <mesh position={[-room.width / 2, room.wallHeight / 2 - 0.65, 0]}><boxGeometry args={[0.08, room.wallHeight, room.depth]} /><meshStandardMaterial color={room.wallColor} transparent opacity={0.34} /></mesh>
      </>}
      {[2.2, 2.8, 3.4].map((radius) => (
        <mesh key={radius} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.61, 0]}>
          <ringGeometry args={[radius, radius + 0.018, 96]} />
          <meshBasicMaterial color="#34d5ee" transparent opacity={0.35} />
        </mesh>
      ))}
      <Suspense fallback={<Html center><div className="scene-phase">loading model</div></Html>}>
        {modelUrl ? (
          <UploadedEko url={modelUrl} phase={phase} onParts={setModelParts} />
        ) : (
          <PrototypeEko phase={phase} />
        )}
      </Suspense>
      <OrbitControls makeDefault enablePan={false} minDistance={3.1} maxDistance={8} maxPolarAngle={Math.PI / 2.02} />
    </>
  );
}

export function VekoScene() {
  return (
    <div className="scene-shell" aria-label="Interactive VEKO virtual environment">
      <Canvas shadows camera={{ position: [4.4, 2.7, 5.2], fov: 42 }} dpr={[1, 1.75]}>
        <World />
      </Canvas>
      <div className="scan-lines" />
    </div>
  );
}
