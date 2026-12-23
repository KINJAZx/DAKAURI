"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function PageMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const el = scope.current!;
        const stage = el.querySelector<HTMLElement>(".page-stage");
        if (stage) {
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: stage,
                start: "top top",
                end: "bottom top",
                scrub: 0.55,
              },
            })
            .to(".stage-model", { yPercent: 22, scale: 1.09 }, 0)
            .to(".stage-track", { rotation: -38, scale: 1.16 }, 0)
            .to(".stage-orb", { yPercent: -125, stagger: 0.14 }, 0)
            .to(".page-stage .mountains", { yPercent: 14 }, 0)
            .to(".stage-copy", { yPercent: -8 }, 0);
        }

        const cards = el.querySelectorAll<HTMLElement>(".depth-card");
        for (const card of cards) {
          gsap.fromTo(
            card,
            { "--lift": "34px", "--lean": "-5.5deg" },
            {
              "--lift": "0px",
              "--lean": "0deg",
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top 98%",
                end: "top 68%",
                scrub: 0.48,
              },
            },
          );
        }

        const reset = () => {
          if (!stage) return;
          for (const key of ["--pitch", "--turn"]) stage.style.removeProperty(key);
        };
        const tilt = (event: PointerEvent) => {
          if (!stage || event.pointerType !== "mouse") return;
          // Only drive CSS poster tilt while live WebGL canvas is not active
          const orbit = stage.querySelector<HTMLElement>(".stage-orbit");
          if (orbit?.dataset.live === "true") return;
          const box = stage.getBoundingClientRect();
          stage.style.setProperty(
            "--turn",
            ((event.clientX - box.left) / box.width - 0.5) * 22 + "deg",
          );
          stage.style.setProperty(
            "--pitch",
            (0.5 - (event.clientY - box.top) / box.height) * 12 + "deg",
          );
        };
        stage?.addEventListener("pointermove", tilt);
        stage?.addEventListener("pointerleave", reset);
        return () => {
          stage?.removeEventListener("pointermove", tilt);
          stage?.removeEventListener("pointerleave", reset);
          reset();
        };
      });
      return () => media.revert();
    },
    { scope, dependencies: [children], revertOnUpdate: true },
  );

  return <div ref={scope}>{children}</div>;
}
