"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ACESFilmicToneMapping, MathUtils, type Group } from "three";
import { StudioEnvironment, getOptimalDpr } from "./StudioEnvironment";

export interface HeroVillageCanvasProps {
  yaw: number;
  pitch: number;
  dragging: boolean;
  paused: boolean;
  onReady: () => void;
  onFailure: () => void;
}

function Village({
  yaw,
  pitch,
  dragging,
  paused,
  onReady,
}: Pick<HeroVillageCanvasProps, "yaw" | "pitch" | "dragging" | "paused" | "onReady">) {
  const { scene } = useLoader(GLTFLoader, "/3d/village.glb", (loader) =>
    loader.setMeshoptDecoder(MeshoptDecoder),
  );
  const { camera, size, invalidate } = useThree();

  useEffect(() => {
    camera.zoom = Math.min(size.width / 7.36, size.height / 5.92);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);

  useEffect(() => {
    invalidate();
  }, [yaw, pitch, paused, invalidate]);

  const group = useRef<Group>(null);
  const first = useRef(true);

  useFrame(({ pointer, clock }, dt) => {
    if (!group.current) return;
    const clampedDt = Math.min(dt, 0.05);
    const hoverX = dragging || paused ? 0 : pointer.x * 0.14;
    const hoverY = dragging || paused ? 0 : -pointer.y * 0.08;
    const idleBreath = paused || dragging ? 0 : Math.sin(clock.elapsedTime * 1.15) * 0.045;
    const targetY = yaw + hoverX;
    const targetX = pitch + hoverY;

    if (first.current || paused) {
      group.current.rotation.y = targetY;
      group.current.rotation.x = targetX;
      group.current.position.y = idleBreath;
    } else {
      group.current.rotation.y = MathUtils.damp(group.current.rotation.y, targetY, 9, clampedDt);
      group.current.rotation.x = MathUtils.damp(group.current.rotation.x, targetX, 9, clampedDt);
      group.current.position.y = MathUtils.damp(group.current.position.y, idleBreath, 5, clampedDt);
    }

    if (first.current) {
      first.current = false;
      onReady();
    }
  });

  return (
    <group ref={group}>
      <primitive object={scene} position={[0, -0.62, 0]} />
    </group>
  );
}

export default function HeroVillageCanvas({
  paused,
  onFailure,
  ...village
}: HeroVillageCanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const dpr = useMemo(() => getOptimalDpr(), []);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    node.addEventListener("webglcontextlost", handleLost);
    return () => node.removeEventListener("webglcontextlost", handleLost);
  }, [onFailure]);

  return (
    <Canvas
      ref={canvas}
      orthographic
      camera={{ position: [5, 5.5, 16], zoom: 75 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      dpr={dpr}
      frameloop={paused ? "demand" : "always"}
      resize={{ scroll: false }}
    >
      <StudioEnvironment intensity={0.58} />
      <hemisphereLight intensity={0.95} color="#ffffff" groundColor="#94d8b3" />
      <directionalLight position={[-4.5, 8.5, 6.5]} intensity={2.1} color="#fff3cf" />
      <directionalLight position={[3.5, 5.5, -5.5]} intensity={2.25} color="#e2fff0" />
      <directionalLight position={[0, -3, 6]} intensity={0.38} color="#bbf5d6" />
      <Suspense fallback={null}>
        <Village paused={paused} {...village} />
      </Suspense>
    </Canvas>
  );
}
