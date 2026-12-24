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
  stage = false,
}: {
  art: Section3DArt;
  intro: ReactNode;
  action?: string;
  children: ReactNode;
  detail?: boolean;
  /** The content brings its own full-width dark stage, as on Tentang kami. */
  stage?: boolean;
}) {
  const dark = stage || art === "kamera";
  return (
    <PageMotion>
      <div className="public-page" data-art={art} data-detail={detail} data-stage={stage}>
        <div className="page-stage">
          <Landscape ground={dark ? "#032d22" : "#ffffff"} />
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
        <div className="page-content" id="isi" tabIndex={-1}>
          {children}
        </div>
      </div>
    </PageMotion>
  );
}
