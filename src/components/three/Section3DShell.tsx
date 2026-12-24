"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { whenReadyFor3D } from "./whenReadyFor3D";
import { ThreeErrorBoundary } from "./ThreeErrorBoundary";
import { objectImage } from "@/components/public/objectImage";
import type { Section3DArt } from "./Section3DCanvas";

const LiveModel = dynamic(() => import("./Section3DCanvas"), { ssr: false });

const ART_LABELS: Record<Section3DArt, string> = {
  desa: "Diorama 3D desa binaan DAKAURI",
  buku: "Model 3D buku dan pendopo program kerja",
  air: "Model 3D tetes air bersih program PHP2D",
  usaha: "Model 3D gerai UMKM digital DAMBADES",
  kamera: "Model 3D kamera dokumentasi lapangan",
  agenda: "Model 3D kalender agenda kegiatan",
  kabar: "Model 3D pengeras suara berita lapangan",
  relawan: "Model 3D ransel relawan DAKAURI",
  mitra: "Model 3D cincin kolaborasi kemitraan",
};

const STEP_RAD = Math.PI / 5; // 36° per button click
const MAX_PITCH = 0.52; // ±30° vertical tilt

export function Section3DShell({
  art,
  detail = false,
}: {
  art: Section3DArt;
  detail?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(0);

  const onFailure = useCallback(() => setFailed(true), []);
  const onReady = useCallback(() => setReady(true), []);

  // Reset state cleanly if the art prop changes across route updates
  useEffect(() => {
    setYaw(0);
    setPitch(0);
    setReady(false);
  }, [art]);

  useEffect(() => {
    setInteractive(true);
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const syncReduced = () => setReduced(query.matches);
    syncReduced();
    query.addEventListener("change", syncReduced);

    let inView = false;
    const updateVis = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        updateVis();
      },
      { rootMargin: "120px" },
    );
    if (host.current) observer.observe(host.current);
    document.addEventListener("visibilitychange", updateVis);

    return () => {
      query.removeEventListener("change", syncReduced);
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVis);
    };
  }, []);

  useEffect(() => {
    if (reduced || failed) {
      setReady(false);
      setLoaded(false);
      return;
    }
    if (loaded || !visible) return;
    return whenReadyFor3D(host.current, 300, () => {
      try {
        const test = document.createElement("canvas").getContext("webgl2");
        if (!test) return;
        test.getExtension("WEBGL_lose_context")?.loseContext();
        setLoaded(true);
      } catch {
        setFailed(true);
      }
    });
  }, [reduced, failed, loaded, visible]);

  const live = loaded && !reduced && !failed;
  const isTurned = Math.abs(yaw) > 0.04 || Math.abs(pitch) > 0.04;
  const label = ART_LABELS[art];

  const rotateBy = (dir: -1 | 1) => {
    setYaw((prev) => prev + dir * STEP_RAD);
  };

  const resetView = () => {
    setYaw(0);
    setPitch(0);
  };

  // Fallback CSS rotation when live WebGL is unavailable or still warming up
  const fallbackStyle =
    !ready && isTurned
      ? ({
          "--turn": `${Math.max(-32, Math.min(32, (yaw * 180) / Math.PI))}deg`,
          "--pitch": `${Math.max(-18, Math.min(18, (-pitch * 180) / Math.PI))}deg`,
        } as React.CSSProperties)
      : undefined;

  return (
    <div className="stage-orbit" data-live={live && ready} data-detail={detail}>
      <div
        ref={host}
        className="stage-model"
        style={fallbackStyle}
        data-dragging={dragging}
        tabIndex={interactive ? 0 : undefined}
        role={interactive ? "region" : undefined}
        aria-label={`${label} — seret atau gunakan tombol panah untuk memutar 360 derajat`}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            rotateBy(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            rotateBy(1);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setPitch((p) => Math.max(-MAX_PITCH, p - 0.16));
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            setPitch((p) => Math.min(MAX_PITCH, p + 0.16));
          } else if (event.key === "r" || event.key === "R") {
            resetView();
          }
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          drag.current = { x: event.clientX, y: event.clientY, yaw, pitch };
          setDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.isPrimary) return;
          const width = Math.max(180, event.currentTarget.clientWidth);
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          setYaw(drag.current.yaw + (dx / width) * Math.PI * 2.1);
          setPitch(
            Math.max(-MAX_PITCH, Math.min(MAX_PITCH, drag.current.pitch + (dy / width) * 1.45)),
          );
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
        <img
          className="stage-poster"
          alt={label}
          width={1440}
          height={1240}
          fetchPriority="high"
          draggable={false}
          srcSet={art === "desa" ? objectImage(art).srcSet : undefined}
          sizes="(max-width: 800px) 84vw, 45vw"
          src={`/3d/${art}.webp`}
        />
        {live && (
          <ThreeErrorBoundary fallback={null}>
            <div className="stage-live" data-ready={ready} aria-hidden="true">
              <LiveModel
                art={art}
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
  );
}
