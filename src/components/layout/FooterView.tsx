import Link from "next/link";
import { ExternalLink, Lock, Mail, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { FooterNav } from "@/components/layout/FooterNav";
import { TerraceEdge } from "@/components/public/Motif";
import type { getPublicSettingsData } from "@/lib/services/publicData";

export type FooterSettings = Pick<
  Awaited<ReturnType<typeof getPublicSettingsData>>,
  "officialEmail" | "whatsappUrl" | "socialMediaLinks" | "secretariatAddress"
>;

/** Every page ends back at the village from the Home opening. */
export function FooterView({ settings }: { settings: FooterSettings }) {
  const { officialEmail, whatsappUrl, socialMediaLinks, secretariatAddress } = settings;
  const hasContact = Boolean(officialEmail || whatsappUrl || socialMediaLinks.length);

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
            {whatsappUrl && (
              <a className="btn foot-chat" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Hubungi via WhatsApp
              </a>
            )}
            {socialMediaLinks.length > 0 && (
              <ul>
                {socialMediaLinks.map((soc, i) => (
                  <li key={`${soc.platform}-${i}`}>
                    <a className="foot-social" href={soc.url} target="_blank" rel="noopener noreferrer">
                      <b>{soc.platform}</b> <span>{soc.label}</span>
                      <ExternalLink aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {!hasContact && (
              <Link className="btn foot-chat" href="/partnership">
                Isi formulir kemitraan
              </Link>
            )}
          </div>
        </div>

        <div className="foot-end">
          <p>© {new Date().getFullYear()} UKM DAKAURI Universitas Pembangunan Jaya. Hak cipta dilindungi.</p>
          <Link href="/admin/login">
            <Lock aria-hidden="true" />
            Panel Pengurus
          </Link>
        </div>
      </div>
    </footer>
  );
}
