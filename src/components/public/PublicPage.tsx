import type { ReactNode } from "react";
import { Landscape } from "@/components/home/Landscape";
import { Section3DShell } from "@/components/three/Section3DShell";
import type { Section3DArt } from "@/components/three/Section3DCanvas";
import { PageMotion } from "./PageMotion";
import "./sections.css";

export function PublicPage({
  art,
  intro,
  action,
  children,
  detail = false,
}: {
  art: Section3DArt;
  intro: ReactNode;
  action?: string;
  children: ReactNode;
  detail?: boolean;
}) {
  return (
    <PageMotion>
      <div className="public-page" data-art={art} data-detail={detail}>
        <div className="page-stage" data-nav-tone="light">
          <Landscape ground={art === "kamera" ? "#032d22" : "#ffffff"} />
          <div className="stage-inner">
            <div className="stage-copy">
              {intro}
              {action && (
                <a href="#isi" className="btn btn-primary">
                  {action}
                </a>
              )}
            </div>
            <Section3DShell art={art} detail={detail} />
          </div>
        </div>
        <div
          className="page-content"
          id="isi"
          tabIndex={-1}
          data-nav-tone={art === "kamera" ? "dark" : "light"}
        >
          {children}
        </div>
      </div>
    </PageMotion>
  );
}
