import Link from "next/link";
import { Mail, MapPin, MessageCircle, ExternalLink, Lock } from "lucide-react";
import { getPublicSettingsData } from "@/lib/services/publicData";

export async function SiteFooter() {
  const settings = await getPublicSettingsData();

  return (
    <footer data-nav-tone="dark" className="mt-20 border-t border-canopy/15 bg-canopy text-ground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-full bg-timber font-display text-base font-bold text-ink"
              aria-hidden="true"
            >
              DK
            </span>
            <div>
              <p className="font-display text-lg font-bold text-ground">UKM DAKAURI</p>
              <p className="text-xs text-ground/75">
                Dari Kami Untuk Negeri · Universitas Pembangunan Jaya
              </p>
            </div>
          </div>

          {settings.secretariatAddress && (
            <p className="mt-5 flex items-start gap-2.5 text-sm leading-relaxed text-ground/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-timber" aria-hidden="true" />
              <span>{settings.secretariatAddress}</span>
            </p>
          )}
        </div>

        <div className="md:col-span-3">
          <h2 className="font-display text-sm font-bold text-ground">Jelajahi</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-ground/80">
            <li>
              <Link href="/about" className="hover:text-ground hover:underline">
                Tentang Kami &amp; Struktur
              </Link>
            </li>
            <li>
              <Link href="/programs" className="hover:text-ground hover:underline">
                Program &amp; Portofolio Dampak
              </Link>
            </li>
            <li>
              <Link href="/documentation" className="hover:text-ground hover:underline">
                Dokumentasi Lapangan
              </Link>
            </li>
            <li>
              <Link href="/news" className="hover:text-ground hover:underline">
                Berita Kegiatan
              </Link>
            </li>
            <li>
              <Link href="/agendas" className="hover:text-ground hover:underline">
                Agenda Publik
              </Link>
            </li>
            <li>
              <Link href="/join" className="hover:text-ground hover:underline">
                Rekrutmen Relawan
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h2 className="font-display text-sm font-bold text-ground">Kontak &amp; Kanal Resmi</h2>
          <div className="mt-4 space-y-3 text-sm text-ground/85">
            {settings.officialEmail && (
              <a
                href={`mailto:${settings.officialEmail}`}
                className="flex items-center gap-2 hover:text-ground hover:underline"
              >
                <Mail className="h-4 w-4 shrink-0 text-timber" aria-hidden="true" />
                <span>{settings.officialEmail}</span>
              </a>
            )}
            {settings.whatsappUrl && (
              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-light"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Hubungi via WhatsApp</span>
              </a>
            )}
            {settings.socialMediaLinks.length > 0 && (
              <ul className="flex flex-wrap gap-2 pt-2">
                {settings.socialMediaLinks.map((soc, i) => (
                  <li key={`${soc.platform}-${i}`}>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-dark"
                    >
                      <span>
                        {soc.platform}: {soc.label}
                      </span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-ground/12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-ground/75 sm:px-6 lg:px-12">
          <p>
            © {new Date().getFullYear()} UKM DAKAURI Universitas Pembangunan Jaya. Hak cipta dilindungi.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-ground/80 hover:bg-ground/10 hover:text-ground"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Panel Pengurus</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
