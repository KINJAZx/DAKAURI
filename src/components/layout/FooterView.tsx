import Link from "next/link";
import { Mail } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { FooterNav } from "@/components/layout/FooterNav";
import { TerraceEdge } from "@/components/public/Motif";
import { SocialLinks } from "@/components/public/SocialLinks";
import type { getPublicSettingsData } from "@/lib/services/publicData";

export type FooterSettings = Pick<
  Awaited<ReturnType<typeof getPublicSettingsData>>,
  "officialEmail" | "socialMediaLinks" | "secretariatAddress"
>;

/** Every page ends back at the village from the Home opening. */
export function FooterView({ settings }: { settings: FooterSettings }) {
  const { officialEmail, socialMediaLinks, secretariatAddress } = settings;
  const hasContact = Boolean(officialEmail || socialMediaLinks.length);

  return (
    <footer className="site-foot" data-nav-tone="dark">
      <TerraceEdge fills={["#8fd68a", "#1d935a", "#087749", "#032d22"]} />
      <div className="foot-body">
        <div className="foot-top">
          <div>
            <BrandLogo surface="dark" className="foot-logo" />
            <p className="poster-type foot-slogan">
              Dari Kami <br />
              Untuk Negeri
            </p>
          </div>
          <img
            className="foot-village"
            src="/3d/desa.webp"
            srcSet="/3d/desa-small.webp 640w, /3d/desa.webp 1120w"
            sizes="(max-width: 599px) 80vw, 42vw"
            alt=""
            loading="lazy"
            width="1120"
            height="900"
          />
        </div>

        <div className="foot-info">
          <div className="foot-org">
            <h2>Sekretariat</h2>
            <p>UKM DAKAURI, Universitas Pembangunan Jaya</p>
            {secretariatAddress && <address>{secretariatAddress}</address>}
          </div>
          <FooterNav />
          <div className="foot-contact">
            <h2>Hubungi kami</h2>
            {officialEmail && (
              <a className="foot-mail" href={`mailto:${officialEmail}`}>
                <Mail aria-hidden="true" />
                <span>{officialEmail}</span>
              </a>
            )}
            <SocialLinks links={socialMediaLinks} />
            {!hasContact && (
              <Link className="btn foot-form" href="/partnership">
                Isi formulir kemitraan
              </Link>
            )}
          </div>
        </div>

        <div className="foot-end">
          <p>© {new Date().getFullYear()} UKM DAKAURI Universitas Pembangunan Jaya. Hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
