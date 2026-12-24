import { splitDivisionName } from "@/lib/divisionName";
import type { AssistantKnowledge } from "@/lib/assistant/types";
import { formatDateId, formatNumberId } from "@/lib/labels";
import {
  getPublicAgendasData,
  getPublicAlbumsData,
  getPublicNewsData,
  getPublicOrganizationData,
  getPublicProgramsData,
  getPublicRecruitmentData,
  getPublicSettingsData,
} from "@/lib/services/publicData";

/** Sample text and reserved test addresses must never reach a visitor as a fact. */
const isSample = (value: string) => /\(contoh|\.invalid\b/i.test(value);
const real = (value: string | null | undefined) => (value?.trim() && !isSample(value) ? value.trim() : null);
const lines = (value: string) =>
  value
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(\d+[.)]|[-*•])\s*/, "").trim())
    .filter((l) => l && !isSample(l));

/** Published data the assistant may repeat. It leaves out officer names, drafts and form links. */
export async function getAssistantKnowledge(): Promise<AssistantKnowledge> {
  const [organization, programs, agendas, news, albums, recruitment, settings] = await Promise.all([
    getPublicOrganizationData(),
    getPublicProgramsData(),
    getPublicAgendasData(false),
    getPublicNewsData(1),
    getPublicAlbumsData(),
    getPublicRecruitmentData(),
    getPublicSettingsData(),
  ]);
  const profile = organization.data?.profile ?? null;
  const divisions = organization.data?.divisions ?? [];

  return {
    about: {
      history: real(profile?.history),
      vision: real(profile?.vision),
      mission: (profile?.mission ?? []).filter((m) => !isSample(m)),
      values: (profile?.values ?? []).filter((v) => !isSample(v)),
    },
    divisions: divisions.map((d) => {
      const { short, full } = splitDivisionName(d.name);
      return { short: short ?? full, full, task: d.description };
    }),
    programs: programs.items
      .filter((p) => !isSample(p.title))
      .map((p) => ({
        title: p.title,
        slug: p.slug,
        year: p.year,
        status: p.status,
        location: real(p.location),
        summary: p.description,
        featured: p.isFeatured,
        metrics: p.topMetrics.map((m) => ({ name: m.metricName, value: formatNumberId(m.value), unit: m.unit })),
      })),
    agendas: agendas.items
      .filter((a) => !isSample(a.title))
      .slice(0, 5)
      .map((a) => ({ title: a.title, startsAt: a.eventDateTime, location: a.location })),
    news: news.items.slice(0, 3).map((n) => ({ title: n.title, slug: n.slug, date: formatDateId(n.publishDate) })),
    albums: albums.slice(0, 6).map((a) => ({ id: a.albumId, title: a.activityName, date: a.activityDate, photos: a.photoCount })),
    recruitment: {
      open: recruitment.status === "Open",
      period: real(recruitment.period) ?? "",
      requirements: lines(recruitment.requirements),
      steps: lines(recruitment.selectionFlow),
    },
    contact: {
      email: real(settings.officialEmail),
      address: real(settings.secretariatAddress),
      socials: settings.socialMediaLinks
        .filter((s) => !isSample(s.url) && !isSample(s.label))
        .map((s) => ({ platform: s.platform, label: s.label, url: s.url })),
    },
  };
}
