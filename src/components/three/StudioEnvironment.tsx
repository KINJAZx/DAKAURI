"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import {
  BackSide,
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
} from "three";

/**
 * Procedural zero-network studio environment map tailored to DAKAURI's sunlit
 * emerald-and-porcelain palette. Generates crisp specular highlights on
 * ceramic, glass, water, and brass surfaces without any external HDR fetch.
 */
export function StudioEnvironment({ intensity = 0.9 }: { intensity?: number }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new Scene();
    envScene.background = new Color("#dff5ea");

    // Soft studio dome gradient base
    const domeGeo = new SphereGeometry(24, 24, 16);
    const domeMat = new MeshBasicMaterial({ color: "#cdeee0", side: BackSide });
    envScene.add(new Mesh(domeGeo, domeMat));

    const panelGeo = new PlaneGeometry(1, 1);
    const panels: Array<{
      pos: [number, number, number];
      scale: [number, number, number];
      color: string;
    }> = [
      // Overhead warm sunlight softbox
      { pos: [-7, 10, 8], scale: [14, 10, 1], color: "#fff8e1" },
      // Top-right crisp white specular key strip
      { pos: [9, 8, 5], scale: [10, 9, 1], color: "#ffffff" },
      // Back-right emerald halo rim panel
      { pos: [6, 5, -10], scale: [14, 8, 1], color: "#b8f7d6" },
      // Front-left cool mist fill card
      { pos: [-10, 2, 4], scale: [10, 8, 1], color: "#e8fff5" },
      // Soft sage-emerald ground bounce card
      { pos: [0, -9, 0], scale: [22, 22, 1], color: "#2b7a58" },
    ];

    const materials: MeshBasicMaterial[] = [domeMat];
    for (const p of panels) {
      const mat = new MeshBasicMaterial({ color: p.color });
      materials.push(mat);
      const mesh = new Mesh(panelGeo, mat);
      mesh.position.set(...p.pos);
      mesh.scale.set(...p.scale);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    }

    const rt = pmrem.fromScene(envScene, 0.035);
    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;
    scene.environment = rt.texture;
    scene.environmentIntensity = intensity;

    return () => {
      scene.environment = prevEnv;
      scene.environmentIntensity = prevIntensity;
      rt.dispose();
      pmrem.dispose();
      domeGeo.dispose();
      panelGeo.dispose();
      for (const m of materials) m.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
}

/**
 * Returns optimal crisp HD DPR range ([1, 2] on standard/Retina hardware,
 * capped to [1, 1.5] on memory-constrained devices to preserve smooth 60fps).
 */
export function getOptimalDpr(): [number, number] {
  if (typeof navigator === "undefined") return [1, 2];
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency ?? 4;
  if ((typeof mem === "number" && mem <= 4) || cores <= 4) {
    return [1, 1.5];
  }
  return [1, 2];
}
