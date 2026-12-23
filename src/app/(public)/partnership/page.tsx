import { PublicPage } from "@/components/public/PublicPage";
import type { Metadata } from "next";
import { Download, ExternalLink, Mail, MapPin, MessageCircle } from "lucide-react";
import { PartnershipForm } from "@/components/public/PartnershipForm";
import { getPublicSettingsData, recordAnonymousVisit } from "@/lib/services/publicData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kemitraan dan Kontak",
  description:
    "Hubungi UKM DAKAURI UPJ untuk sponsorship, CSR, kolaborasi, media, kritik dan saran, tautan WhatsApp resmi, serta unduh profil organisasi PDF.",
};

function formatFileSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1_000_000).toFixed(2)} MB`;
}

export default async function PartnershipPage() {
  await recordAnonymousVisit("/partnership");
  const settings = await getPublicSettingsData();

  return (
    <PublicPage
      art="mitra"
      action="Hubungi kami"
      intro={
        <>
          <h1>Kemitraan &amp; kontak</h1>
          <p>
            Ajak kami bekerja sama dalam program desa, dukungan CSR, atau liputan media. Kami juga
            menerima saran dan masukan.
          </p>
        </>
      }
    >
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-5">
          {/* Company Profile PDF Download Card */}
          <section className="depth-card rounded-3xl bg-canopy p-6 text-ground">
            <h2 className="font-display text-xl font-bold text-ground">Profil Organisasi (PDF)</h2>
            <p className="mt-2 text-sm leading-relaxed text-ground/80">
              Unduh ringkasan profil resmi, rekam jejak program, dan skema dukungan kemitraan UKM DAKAURI
              UPJ.
            </p>
            <div className="mt-5">
              {settings.hasCompanyProfile ? (
                <a href="/api/v1/public/company-profile" className="btn btn-light">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Unduh PDF ({formatFileSize(settings.companyProfileSizeBytes)})</span>
                </a>
              ) : (
                <button type="button" disabled className="btn btn-dark">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Dokumen PDF Belum Tersedia</span>
                </button>
              )}
            </div>
          </section>

          {/* Direct Channels */}
          <section className="depth-card rounded-3xl border border-canopy/12 bg-surface/65 p-6">
            <h2 className="font-display text-xl font-bold text-canopy">Kanal Resmi</h2>

            <div className="mt-4 space-y-4 text-sm">
              {settings.whatsappUrl && (
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chat WhatsApp Resmi</span>
                </a>
              )}

              {settings.officialEmail && (
                <p className="flex items-center gap-2.5 text-ink">
                  <Mail className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                  <a href={`mailto:${settings.officialEmail}`} className="hover:underline">
                    {settings.officialEmail}
                  </a>
                </p>
              )}

              {settings.secretariatAddress && (
                <p className="flex items-start gap-2.5 text-ink-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-timber" aria-hidden="true" />
                  <span>{settings.secretariatAddress}</span>
                </p>
              )}

              {settings.socialMediaLinks.length > 0 && (
                <div className="border-t border-canopy/10 pt-4">
                  <p className="text-xs font-semibold text-canopy">Media Sosial</p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {settings.socialMediaLinks.map((s, idx) => (
                      <li key={idx}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-subtle"
                        >
                          <span>
                            {s.platform}: {s.label}
                          </span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <PartnershipForm />
        </div>
      </div>
    </PublicPage>
  );
}
