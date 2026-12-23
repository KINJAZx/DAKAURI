"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function RotatingPrism({ paused }: { paused: boolean }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (paused) return;
    if (outerRef.current) {
      outerRef.current.rotation.y += delta * 0.35;
      outerRef.current.rotation.x += delta * 0.14;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.45;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 5, 4]} intensity={1.4} color="#FFF6E5" />
      <mesh ref={outerRef}>
        <octahedronGeometry args={[1.25, 0]} />
        <meshStandardMaterial color="#147A58" wireframe transparent opacity={0.55} />
      </mesh>
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial color="#C87A19" roughness={0.35} metalness={0.2} />
      </mesh>
    </group>
  );
}

export default function ImpactPrismCanvas({ paused }: { paused: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={paused ? "demand" : "always"}
      camera={{ position: [0, 0, 3.6], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <RotatingPrism paused={paused} />
    </Canvas>
  );
}
