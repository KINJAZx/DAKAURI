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
            .to(".page-stage .terraces", { yPercent: 14 }, 0)
            .to(".stage-copy", { yPercent: -8 }, 0);
        }

        // Tentang kami: the value cards rise onto their stair and each division object settles onto its card.
        // Phones use a swipe row, which must not move vertically
        const deck = el.querySelector(".value-deck");
        if (deck && matchMedia("(min-width: 600px)").matches) {
          gsap.from(el.querySelectorAll(".value-card"), {
            y: 78,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: { trigger: deck, start: "top bottom", end: "top 38%", scrub: 0.55 },
          });
        }
        for (const art of el.querySelectorAll<HTMLElement>(".division-art")) {
          gsap.from(art, {
            y: 44,
            ease: "none",
            scrollTrigger: { trigger: art.closest(".division-band"), start: "top 98%", end: "top 62%", scrub: 0.5 },
          });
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
