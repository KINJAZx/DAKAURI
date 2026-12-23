"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ThreeErrorBoundary } from "./ThreeErrorBoundary";

const Village = dynamic(() => import("./HeroVillageCanvas"), { ssr: false });

const STEP_RAD = Math.PI / 6; // 30 degrees per click for silky 360° orbit
const MAX_PITCH = 0.36; // ±20.6° vertical tilt

export function HeroVillageShell({ reduced }: { reduced: boolean }) {
  const island = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    yaw: number;
    pitch: number;
    posterStep: number;
  } | null>(null);

  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [posterStep, setPosterStep] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interactive, setInteractive] = useState(false);

  const onFailure = useCallback(() => setFailed(true), []);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    setInteractive(true);
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    if (island.current) observer.observe(island.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (reduced || failed) {
      setReady(false);
      setLoaded(false);
      return;
    }
    if (loaded || !visible) return;
    const timer = window.setTimeout(() => {
      try {
        const test = document.createElement("canvas").getContext("webgl2");
        if (!test) return;
        test.getExtension("WEBGL_lose_context")?.loseContext();
        setLoaded(true);
      } catch {
        setFailed(true);
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [reduced, failed, loaded, visible]);

  const live = loaded && !reduced && !failed;

  const rotateBy = (dir: -1 | 1) => {
    if (live && ready) {
      setYaw((prev) => prev + dir * STEP_RAD);
    } else {
      setPosterStep((prev) => {
        const next = Math.min(4, Math.max(-4, prev + dir));
        setYaw((-next * Math.PI) / 24);
        return next;
      });
    }
  };

  const resetView = () => {
    setYaw(0);
    setPitch(0);
    setPosterStep(0);
  };

  // Keep lake mirror reflection synced with angle even during live 360° orbit
  const mirrorStep = live
    ? Math.max(-4, Math.min(4, Math.round((-yaw / Math.PI) * 12) % 5))
    : posterStep;
  const posterAngle = live ? 0 : posterStep;
  const view = `/3d/desa${posterAngle || ""}.webp`;
  const mirrorView = `/3d/desa${mirrorStep || ""}.webp`;

  const poster = {
    src: view,
    srcSet: posterAngle === 0 ? "/3d/desa-small.webp 640w, /3d/desa.webp 1120w" : undefined,
    sizes: "(max-width: 660px) 76vw, (max-width: 960px) 68vw, 51vw",
  };

  return (
    <>
      <div className="lake" data-nav-tone="dark" aria-hidden="true">
        <div className="mirror">
          <img src={mirrorView} alt="" />
        </div>
        <div className="ripple" />
      </div>
      <div
        className="island"
        ref={island}
        data-dragging={dragging}
        tabIndex={interactive ? 0 : undefined}
        role={interactive ? "region" : undefined}
        aria-label="Model 3D interaktif desa binaan DAKAURI — seret atau gunakan tombol panah untuk memutar 360 derajat"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            rotateBy(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            rotateBy(1);
          } else if (event.key === "ArrowUp" && live) {
            event.preventDefault();
            setPitch((p) => Math.max(-MAX_PITCH, p - 0.12));
          } else if (event.key === "ArrowDown" && live) {
            event.preventDefault();
            setPitch((p) => Math.min(MAX_PITCH, p + 0.12));
          } else if (event.key === "r" || event.key === "R") {
            resetView();
          }
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            yaw,
            pitch,
            posterStep,
          };
          setDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.isPrimary) return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          if (live && ready) {
            const width = Math.max(220, event.currentTarget.clientWidth);
            setYaw(drag.current.yaw + (dx / width) * Math.PI * 1.9);
            setPitch(
              Math.max(-MAX_PITCH, Math.min(MAX_PITCH, drag.current.pitch + (dy / width) * 1.1)),
            );
          } else {
            const step = Math.min(48, event.currentTarget.clientWidth / 9);
            const nextStep = Math.min(
              4,
              Math.max(-4, drag.current.posterStep + Math.round(dx / step)),
            );
            setPosterStep(nextStep);
            setYaw((-nextStep * Math.PI) / 24);
          }
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
          setDragging(false);
        }}
      >
        <div className="flying">
          <div className="float-model">
            <img
              className="poster"
              {...poster}
              fetchPriority="high"
              width="1120"
              height="900"
              draggable={false}
              alt="Diorama desa dengan pendopo dan saluran air di atas teras hijau."
            />
            {live && (
              <ThreeErrorBoundary fallback={null}>
                <div className="village-live" data-ready={ready} aria-hidden="true">
                  <Village
                    yaw={yaw}
                    pitch={pitch}
                    dragging={dragging}
                    paused={!visible}
                    onReady={onReady}
                    onFailure={onFailure}
                  />
                </div>
              </ThreeErrorBoundary>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
