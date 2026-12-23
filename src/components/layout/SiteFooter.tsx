import Link from "next/link";
import { Mail, MapPin, MessageCircle, ExternalLink, Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { getPublicSettingsData } from "@/lib/services/publicData";

export async function SiteFooter() {
  const settings = await getPublicSettingsData();

  return (
    <footer data-nav-tone="dark">
      <div className="footer-roof genteng" aria-hidden="true" />
      <div className="grid gap-12 px-(--edge) py-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="md:col-span-2 lg:col-span-5">
          <BrandLogo surface="dark" className="mb-6 h-28 w-auto" />
          <p className="poster-type text-5xl lg:text-6xl">Dari Kami Untuk Negeri</p>
          <p className="mt-5 text-sm text-ground/80">UKM DAKAURI, Universitas Pembangunan Jaya</p>

          {settings.secretariatAddress && (
            <p className="mt-5 flex items-start gap-2.5 text-sm leading-relaxed text-ground/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ground" aria-hidden="true" />
              <span>{settings.secretariatAddress}</span>
            </p>
          )}
        </div>

        <div className="lg:col-span-3">
          <h2 className="poster-type text-2xl text-ground">Jelajahi</h2>
          <ul className="mt-3 text-sm text-ground/80">
            <li>
              <Link href="/about" className="inline-block py-1.5 hover:text-ground hover:underline">
                Tentang Kami &amp; Struktur
              </Link>
            </li>
            <li>
              <Link href="/programs" className="inline-block py-1.5 hover:text-ground hover:underline">
                Program &amp; Portofolio Dampak
              </Link>
            </li>
            <li>
              <Link href="/documentation" className="inline-block py-1.5 hover:text-ground hover:underline">
                Dokumentasi Lapangan
              </Link>
            </li>
            <li>
              <Link href="/news" className="inline-block py-1.5 hover:text-ground hover:underline">
                Berita Kegiatan
              </Link>
            </li>
            <li>
              <Link href="/agendas" className="inline-block py-1.5 hover:text-ground hover:underline">
                Agenda Publik
              </Link>
            </li>
            <li>
              <Link href="/join" className="inline-block py-1.5 hover:text-ground hover:underline">
                Rekrutmen Relawan
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h2 className="poster-type text-2xl text-ground">Kontak &amp; Kanal Resmi</h2>
          <div className="mt-4 space-y-3 text-sm text-ground/85">
            {settings.officialEmail && (
              <a
                href={`mailto:${settings.officialEmail}`}
                className="flex min-h-11 items-center gap-2 hover:text-ground hover:underline"
              >
                <Mail className="h-4 w-4 shrink-0 text-ground" aria-hidden="true" />
                <span className="min-w-0 break-words">{settings.officialEmail}</span>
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
        <div className="flex flex-wrap items-center justify-between gap-4 px-(--edge) py-5 text-xs text-ground/75">
          <p>
            © {new Date().getFullYear()} UKM DAKAURI Universitas Pembangunan Jaya. Hak cipta dilindungi.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-ground/80 hover:bg-ground/10 hover:text-ground"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Panel Pengurus</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
