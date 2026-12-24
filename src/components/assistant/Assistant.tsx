"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import "./launcher.css";

const loadPanel = () => import("./AssistantPanel");
const AssistantPanel = dynamic(loadPanel, { ssr: false });

/** Chat button on every public page. The panel, its data and its styles load on the first press. */
export function Assistant() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // The button trails the scroll by a few pixels, then settles
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let y = scrollY;
    let lag = 0;
    let frame = 0;
    const settle = () => {
      lag *= 0.86;
      const still = Math.abs(lag) < 0.2;
      button.current?.style.setProperty("--lag", still ? "0px" : `${lag.toFixed(1)}px`);
      frame = still ? 0 : requestAnimationFrame(settle);
    };
    const onScroll = () => {
      if (calm.matches) return;
      lag = Math.max(-10, Math.min(10, lag - (scrollY - y) * 0.12));
      y = scrollY;
      if (!frame) frame = requestAnimationFrame(settle);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const close = useCallback(() => setOpen(false), []);

  // The button is hidden behind the phone sheet, so it can take the focus only after closing
  useEffect(() => {
    if (used && !open) button.current?.focus({ preventScroll: true });
  }, [open, used]);

  return (
    <div className="assistant">
      <button
        ref={button}
        type="button"
        className="assistant-button"
        data-open={open}
        aria-expanded={open}
        aria-controls={used ? "tanya-daka" : undefined}
        aria-label={open ? "Tutup Tanya Daka" : "Tanya Daka, chatbot DAKAURI"}
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
        onClick={() => {
          setUsed(true);
          setOpen(!open);
        }}
      >
        <span className="assistant-label" aria-hidden="true">
          Tanya Daka
        </span>
        <span className="assistant-logo" aria-hidden="true">
          <img src="/brand/dakauri-logo.svg" alt="" width="40" height="40" />
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </span>
      </button>
      {used && <AssistantPanel open={open} onClose={close} />}
    </div>
  );
}
