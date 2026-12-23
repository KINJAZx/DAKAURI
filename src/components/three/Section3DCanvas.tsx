"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ACESFilmicToneMapping, MathUtils, type Group } from "three";
import { StudioEnvironment, getOptimalDpr } from "./StudioEnvironment";

export type Section3DArt =
  | "desa"
  | "buku"
  | "air"
  | "usaha"
  | "kamera"
  | "agenda"
  | "kabar"
  | "relawan"
  | "mitra";

interface ArtConfig {
  url: string;
  meshopt?: boolean;
  cameraPos: [number, number, number];
  orthoWidth: number;
  orthoHeight: number;
  offsetY: number;
}

const ART_CONFIG: Record<Section3DArt, ArtConfig> = {
  desa: {
    url: "/3d/village.glb",
    meshopt: true,
    cameraPos: [5, 5.5, 16],
    orthoWidth: 7.36,
    orthoHeight: 6.3,
    offsetY: -0.58,
  },
  kamera: {
    url: "/3d/kamera.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 5.05,
    orthoHeight: 4.35,
    offsetY: -0.04,
  },
  agenda: {
    url: "/3d/agenda.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 5.2,
    orthoHeight: 4.48,
    offsetY: -0.04,
  },
  kabar: {
    url: "/3d/kabar.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 5.15,
    orthoHeight: 4.44,
    offsetY: -0.02,
  },
  relawan: {
    url: "/3d/relawan.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 5.18,
    orthoHeight: 4.46,
    offsetY: -0.04,
  },
  mitra: {
    url: "/3d/mitra.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 4.98,
    orthoHeight: 4.3,
    offsetY: 0,
  },
  air: {
    url: "/3d/air.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 4.55,
    orthoHeight: 3.92,
    offsetY: 0.04,
  },
  usaha: {
    url: "/3d/usaha.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 4.85,
    orthoHeight: 4.18,
    offsetY: -0.02,
  },
  buku: {
    url: "/3d/buku.glb",
    cameraPos: [0, 3.7, 10],
    orthoWidth: 4.95,
    orthoHeight: 4.26,
    offsetY: -0.08,
  },
};

export interface Section3DCanvasProps {
  art: Section3DArt;
  yaw: number;
  pitch: number;
  dragging: boolean;
  paused: boolean;
  onReady: () => void;
  onFailure: () => void;
}

function ModelScene({
  art,
  yaw,
  pitch,
  dragging,
  paused,
  onReady,
}: Pick<Section3DCanvasProps, "art" | "yaw" | "pitch" | "dragging" | "paused" | "onReady">) {
  const cfg = ART_CONFIG[art];
  const gltf = useLoader(GLTFLoader, cfg.url, (loader) => {
    if (cfg.meshopt) loader.setMeshoptDecoder(MeshoptDecoder);
  });

  // Clone scene safely per mount so navigating between two pages with the same motif never conflicts
  const model = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const { camera, size, invalidate } = useThree();

  useEffect(() => {
    camera.position.set(...cfg.cameraPos);
    camera.lookAt(0, 0, 0);
    camera.zoom = Math.min(size.width / cfg.orthoWidth, size.height / cfg.orthoHeight);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, cfg, invalidate]);

  useEffect(() => {
    invalidate();
  }, [yaw, pitch, paused, invalidate]);

  const group = useRef<Group>(null);
  const first = useRef(true);

  useFrame(({ pointer, clock }, dt) => {
    if (!group.current) return;
    const clampedDt = Math.min(dt, 0.05);
    const hoverX = dragging || paused ? 0 : pointer.x * 0.18;
    const hoverY = dragging || paused ? 0 : -pointer.y * 0.11;
    const idleFloat = paused || dragging ? 0 : Math.sin(clock.elapsedTime * 1.45) * 0.08;
    const idleSway = paused || dragging ? 0 : Math.sin(clock.elapsedTime * 0.65) * 0.07;

    const targetY = yaw + hoverX + idleSway;
    const targetX = pitch + hoverY;

    if (first.current || paused) {
      group.current.rotation.y = targetY;
      group.current.rotation.x = targetX;
      group.current.position.y = idleFloat;
    } else {
      group.current.rotation.y = MathUtils.damp(group.current.rotation.y, targetY, 9, clampedDt);
      group.current.rotation.x = MathUtils.damp(group.current.rotation.x, targetX, 9, clampedDt);
      group.current.position.y = MathUtils.damp(group.current.position.y, idleFloat, 5, clampedDt);
    }

    if (first.current) {
      first.current = false;
      onReady();
    }
  });

  return (
    <group ref={group}>
      <primitive object={model} position={[0, cfg.offsetY, 0]} />
    </group>
  );
}

export default function Section3DCanvas({
  art,
  paused,
  onFailure,
  ...rest
}: Section3DCanvasProps) {
  const cfg = ART_CONFIG[art];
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
      camera={{ position: cfg.cameraPos, zoom: 80 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      dpr={dpr}
      frameloop={paused ? "demand" : "always"}
      resize={{ scroll: false }}
    >
      <StudioEnvironment intensity={0.62} />
      <hemisphereLight intensity={0.85} color="#ffffff" groundColor="#8cd6ad" />
      <directionalLight position={[-4.5, 6.5, 5.5]} intensity={2.15} color="#fff4d2" />
      <directionalLight position={[4.2, 4.8, -3.5]} intensity={2.25} color="#e2fff0" />
      <directionalLight position={[1.5, -2.5, 6.0]} intensity={0.45} color="#e0fff0" />
      <Suspense fallback={null}>
        <ModelScene art={art} paused={paused} {...rest} />
      </Suspense>
    </Canvas>
  );
}
