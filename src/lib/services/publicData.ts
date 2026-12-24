import { and, asc, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  agenda,
  album,
  division,
  downloadFile,
  impactMetric,
  mediaAsset,
  news,
  officer,
  pageVisitDaily,
  period,
  photo,
  profile,
  program,
  progressNote,
  recruitment,
  siteSettings,
  teamPhoto,
} from "@/db/schema";
import { buildWhatsappUrl } from "@/lib/labels";

export interface PublicMediaInfo {
  assetId: number;
  url: string;
  alt: string;
  width: number;
  height: number;
}

export function publicMediaUrl(assetId: number): string {
  return `/api/v1/public/media/${assetId}`;
}

export async function recordAnonymousVisit(routeTemplate: string): Promise<void> {
  try {
    const today = new Date().toISOString().slice(0, 10);
    await db
      .insert(pageVisitDaily)
      .values({ routeTemplate, visitDate: today, visitCount: 1 })
      .onConflictDoUpdate({
        target: [pageVisitDaily.routeTemplate, pageVisitDaily.visitDate],
        set: { visitCount: sql`${pageVisitDaily.visitCount} + 1` },
      });
  } catch {
    // Non-blocking anonymous counter; never break public rendering
  }
}

/**
 * Checks whether an approved Image asset currently has AT LEAST ONE eligible public usage
 * (approved officer portrait or team photo, published program cover, published news image, or approved photo in published album).
 */
export async function getPubliclyServableImageAsset(assetId: number) {
  const [asset] = await db
    .select()
    .from(mediaAsset)
    .where(
      and(
        eq(mediaAsset.assetId, assetId),
        eq(mediaAsset.kind, "Image"),
        eq(mediaAsset.state, "Ready"),
        eq(mediaAsset.publicationConsent, true)
      )
    )
    .limit(1);

  if (!asset) return null;

  const [usedByOfficer] = await db
    .select({ id: officer.officerId })
    .from(officer)
    .where(
      and(
        eq(officer.photoId, assetId),
        eq(officer.photoConsent, true),
        sql`length(trim(coalesce(${officer.photoAlt}, ''))) > 0`
      )
    )
    .limit(1);
  if (usedByOfficer) return asset;

  const [usedByTeam] = await db
    .select({ id: teamPhoto.teamPhotoId })
    .from(teamPhoto)
    .where(
      and(
        eq(teamPhoto.photoId, assetId),
        eq(teamPhoto.photoConsent, true),
        sql`length(trim(${teamPhoto.photoAlt})) > 0`
      )
    )
    .limit(1);
  if (usedByTeam) return asset;

  const [usedByProgram] = await db
    .select({ id: program.contentId })
    .from(program)
    .where(
      and(
        eq(program.coverImageId, assetId),
        eq(program.publishStatus, "Published"),
        sql`length(trim(coalesce(${program.coverAlt}, ''))) > 0`
      )
    )
    .limit(1);
  if (usedByProgram) return asset;

  const [usedByNews] = await db
    .select({ id: news.contentId })
    .from(news)
    .where(
      and(
        eq(news.featuredImageId, assetId),
        eq(news.publishStatus, "Published"),
        sql`length(trim(coalesce(${news.featuredAlt}, ''))) > 0`
      )
    )
    .limit(1);
  if (usedByNews) return asset;

  const [usedByPhoto] = await db
    .select({ id: photo.photoId })
    .from(photo)
    .innerJoin(album, eq(photo.albumId, album.albumId))
    .where(
      and(
        eq(photo.assetId, assetId),
        eq(photo.publicationConsent, true),
        sql`length(trim(${photo.altText})) > 0`,
        eq(album.publishStatus, "Published")
      )
    )
    .limit(1);
  if (usedByPhoto) return asset;

  return null;
}

export async function getPublicHomeData(now = new Date()) {
  const [profileRow] = await db.select().from(profile).where(eq(profile.id, 1)).limit(1);

  const featuredPrograms = await db
    .select({
      contentId: program.contentId,
      title: program.title,
      slug: program.slug,
      year: program.year,
      location: program.location,
      status: program.status,
      description: program.description,
      problemStatement: program.problemStatement,
      activities: program.activities,
      coverImageId: program.coverImageId,
      coverAlt: program.coverAlt,
      divisionId: program.divisionId,
      divisionName: division.name,
    })
    .from(program)
    .innerJoin(division, eq(program.divisionId, division.divisionId))
    .where(and(eq(program.publishStatus, "Published"), eq(program.isFeatured, true)))
    .orderBy(desc(program.year), desc(program.contentId));

  const featuredIds = featuredPrograms.map((p) => p.contentId);
  const metricsRows =
    featuredIds.length > 0
      ? await db
          .select({
            metricId: impactMetric.metricId,
            programId: impactMetric.programId,
            metricName: impactMetric.metricName,
            value: impactMetric.value,
            unit: impactMetric.unit,
            year: impactMetric.year,
            dataSource: impactMetric.dataSource,
          })
          .from(impactMetric)
          .where(inArray(impactMetric.programId, featuredIds))
          .orderBy(asc(impactMetric.metricId))
      : [];

  // Per TRD-02: until an aggregated formula is approved, show individual sourced metrics ordered by program year DESC, programId DESC, metricId ASC
  const featuredMap = new Map(featuredPrograms.map((p) => [p.contentId, p]));
  const impactSummary = metricsRows
    .map((m) => {
      const parent = featuredMap.get(m.programId)!;
      return {
        metricId: m.metricId,
        programId: m.programId,
        programTitle: parent.title,
        programSlug: parent.slug,
        programYear: parent.year,
        metricName: m.metricName,
        value: m.value,
        unit: m.unit,
        year: m.year,
        dataSource: m.dataSource,
      };
    })
    .sort((a, b) => {
      if (b.programYear !== a.programYear) return b.programYear - a.programYear;
      if (b.programId !== a.programId) return b.programId - a.programId;
      return a.metricId - b.metricId;
    });

  // Resolve permitted covers for featured programs (either permitted cover or first permitted linked album photo)
  const featuredWithMedia = await Promise.all(
    featuredPrograms.map(async (fp) => {
      const cover = await resolveProgramCover(fp.contentId, fp.coverImageId, fp.coverAlt);
      const progMetrics = metricsRows.filter((m) => m.programId === fp.contentId);
      return {
        contentId: fp.contentId,
        title: fp.title,
        slug: fp.slug,
        year: fp.year,
        location: fp.location,
        status: fp.status,
        divisionName: fp.divisionName,
        description: fp.description,
        problemStatement: fp.problemStatement,
        activities: fp.activities,
        cover,
        metrics: progMetrics,
      };
    })
  );

  const latestNewsRows = await db
    .select({
      contentId: news.contentId,
      title: news.title,
      slug: news.slug,
      category: news.category,
      author: news.author,
      publishDate: news.publishDate,
      featuredImageId: news.featuredImageId,
      featuredAlt: news.featuredAlt,
      body: news.body,
      assetState: mediaAsset.state,
      assetConsent: mediaAsset.publicationConsent,
      assetWidth: mediaAsset.width,
      assetHeight: mediaAsset.height,
    })
    .from(news)
    .leftJoin(mediaAsset, eq(news.featuredImageId, mediaAsset.assetId))
    .where(eq(news.publishStatus, "Published"))
    .orderBy(desc(news.publishDate), desc(news.contentId))
    .limit(3);

  const latestNews = latestNewsRows.map((n) => ({
    contentId: n.contentId,
    title: n.title,
    slug: n.slug,
    category: n.category,
    author: n.author,
    publishDate: n.publishDate,
    excerpt: n.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160),
    featuredImage:
      n.featuredImageId &&
      n.featuredAlt?.trim() &&
      n.assetState === "Ready" &&
      n.assetConsent &&
      n.assetWidth &&
      n.assetHeight
        ? {
            assetId: n.featuredImageId,
            url: publicMediaUrl(n.featuredImageId),
            alt: n.featuredAlt.trim(),
            width: n.assetWidth,
            height: n.assetHeight,
          }
        : null,
  }));

  const [nextAgenda] = await db
    .select({
      contentId: agenda.contentId,
      title: agenda.title,
      slug: agenda.slug,
      divisionId: agenda.divisionId,
      divisionName: division.name,
      eventDateTime: agenda.eventDateTime,
      location: agenda.location,
      link: agenda.link,
    })
    .from(agenda)
    .innerJoin(division, eq(agenda.divisionId, division.divisionId))
    .where(and(eq(agenda.publishStatus, "Published"), gte(agenda.eventDateTime, now)))
    .orderBy(asc(agenda.eventDateTime), asc(agenda.contentId))
    .limit(1);

  return {
    profile: profileRow
      ? {
          organizationName: profileRow.organizationName,
          slogan: profileRow.slogan,
          history: profileRow.history,
          vision: profileRow.vision,
          mission: profileRow.mission,
          values: profileRow.values,
        }
      : null,
    impactSummary,
    featuredPrograms: featuredWithMedia,
    latestNews,
    upcomingAgenda: nextAgenda
      ? {
          contentId: nextAgenda.contentId,
          title: nextAgenda.title,
          slug: nextAgenda.slug,
          divisionName: nextAgenda.divisionName,
          eventDateTime: nextAgenda.eventDateTime.toISOString(),
          location: nextAgenda.location,
          link: nextAgenda.link,
        }
      : null,
  };
}

/** The newest featured programs, oldest first, for the history frames on Tentang kami. */
export async function getPublicMilestones(limit = 3) {
  const rows = await db
    .select({ contentId: program.contentId, title: program.title, slug: program.slug, year: program.year })
    .from(program)
    .where(and(eq(program.publishStatus, "Published"), eq(program.isFeatured, true)))
    .orderBy(desc(program.year), desc(program.contentId))
    .limit(limit);
  return rows.reverse().map((r) => {
    const cut = r.title.indexOf(": ");
    const label = cut > 0 ? r.title.slice(0, cut).replace(String(r.year), "").trim() : "";
    return {
      contentId: r.contentId,
      slug: r.slug,
      year: r.year,
      label: label || "DAKAURI",
      name: cut > 0 ? r.title.slice(cut + 2) : r.title,
    };
  });
}

export async function getPublicOrganizationData(requestedPeriodId?: number | null) {
  const [profileRow] = await db.select().from(profile).where(eq(profile.id, 1)).limit(1);
  const divisionsRows = await db
    .select({
      divisionId: division.divisionId,
      name: division.name,
      description: division.description,
      displayOrder: division.displayOrder,
    })
    .from(division)
    .orderBy(asc(division.displayOrder), asc(division.divisionId));

  const periodsRows = await db
    .select({
      periodId: period.periodId,
      startYear: period.startYear,
      endYear: period.endYear,
      isActive: period.isActive,
    })
    .from(period)
    .orderBy(desc(period.startYear), desc(period.periodId));

  let selectedPeriodId: number | null = null;
  if (requestedPeriodId !== undefined && requestedPeriodId !== null) {
    const found = periodsRows.find((p) => p.periodId === requestedPeriodId);
    if (!found) {
      return { notFoundPeriod: true as const };
    }
    selectedPeriodId = found.periodId;
  } else if (periodsRows.length > 0) {
    const active = periodsRows.find((p) => p.isActive);
    if (active) {
      selectedPeriodId = active.periodId;
    } else {
      // Fallback: highest startYear then highest periodId (already sorted DESC)
      console.warn("[organization] No active period set; falling back to latest startYear.");
      selectedPeriodId = periodsRows[0].periodId;
    }
  }

  const officerRows =
    selectedPeriodId !== null
      ? await db
          .select({
            officerId: officer.officerId,
            periodId: officer.periodId,
            divisionId: officer.divisionId,
            divisionName: division.name,
            name: officer.name,
            position: officer.position,
            photoId: officer.photoId,
            photoAlt: officer.photoAlt,
            photoConsent: officer.photoConsent,
            assetState: mediaAsset.state,
            assetConsent: mediaAsset.publicationConsent,
            assetWidth: mediaAsset.width,
            assetHeight: mediaAsset.height,
          })
          .from(officer)
          .innerJoin(division, eq(officer.divisionId, division.divisionId))
          .leftJoin(mediaAsset, eq(officer.photoId, mediaAsset.assetId))
          .where(eq(officer.periodId, selectedPeriodId))
          .orderBy(asc(division.displayOrder), asc(officer.officerId))
      : [];

  // Strict server-side photo consent filter (FR-01, NFR-06): omit photo fields entirely when unconsented
  const officers = officerRows.map((o) => {
    const allowed =
      o.photoConsent &&
      o.photoId !== null &&
      Boolean(o.photoAlt?.trim()) &&
      o.assetState === "Ready" &&
      o.assetConsent &&
      Boolean(o.assetWidth) &&
      Boolean(o.assetHeight);

    const base = {
      officerId: o.officerId,
      periodId: o.periodId,
      divisionId: o.divisionId,
      divisionName: o.divisionName,
      name: o.name,
      position: o.position,
    };

    if (!allowed) {
      return base;
    }
    return {
      ...base,
      photo: {
        assetId: o.photoId!,
        url: publicMediaUrl(o.photoId!),
        alt: o.photoAlt!.trim(),
        width: o.assetWidth!,
        height: o.assetHeight!,
      },
    };
  });

  // The same consent rule for team photos, applied in SQL: a refused photo never reaches the page or the API
  const teamRows =
    selectedPeriodId !== null
      ? await db
          .select({
            teamPhotoId: teamPhoto.teamPhotoId,
            divisionId: teamPhoto.divisionId,
            position: teamPhoto.position,
            isCutout: teamPhoto.isCutout,
            widthPct: teamPhoto.widthPct,
            offsetX: teamPhoto.offsetX,
            offsetY: teamPhoto.offsetY,
            assetId: mediaAsset.assetId,
            alt: teamPhoto.photoAlt,
            width: mediaAsset.width,
            height: mediaAsset.height,
          })
          .from(teamPhoto)
          .innerJoin(mediaAsset, eq(teamPhoto.photoId, mediaAsset.assetId))
          .where(
            and(
              eq(teamPhoto.periodId, selectedPeriodId),
              eq(teamPhoto.photoConsent, true),
              sql`length(trim(${teamPhoto.photoAlt})) > 0`,
              eq(mediaAsset.kind, "Image"),
              eq(mediaAsset.state, "Ready"),
              eq(mediaAsset.publicationConsent, true)
            )
          )
          .orderBy(asc(teamPhoto.teamPhotoId))
      : [];
  const teamPhotos = teamRows.flatMap(({ assetId, alt, width, height, ...place }) =>
    width && height
      ? [{ ...place, photo: { assetId, url: publicMediaUrl(assetId), alt: alt.trim(), width, height } }]
      : []
  );

  return {
    notFoundPeriod: false as const,
    data: {
      profile: profileRow
        ? {
            organizationName: profileRow.organizationName,
            slogan: profileRow.slogan,
            history: profileRow.history,
            vision: profileRow.vision,
            mission: profileRow.mission,
            values: profileRow.values,
          }
        : null,
      divisions: divisionsRows,
      availablePeriods: periodsRows,
      selectedPeriodId,
      officers,
      teamPhotos,
    },
  };
}

async function resolveProgramCover(
  programId: number,
  coverImageId: number | null,
  coverAlt: string | null
): Promise<PublicMediaInfo | null> {
  if (coverImageId && coverAlt?.trim()) {
    const [asset] = await db
      .select()
      .from(mediaAsset)
      .where(
        and(
          eq(mediaAsset.assetId, coverImageId),
          eq(mediaAsset.kind, "Image"),
          eq(mediaAsset.state, "Ready"),
          eq(mediaAsset.publicationConsent, true)
        )
      )
      .limit(1);

    if (asset && asset.width && asset.height) {
      return {
        assetId: asset.assetId,
        url: publicMediaUrl(asset.assetId),
        alt: coverAlt.trim(),
        width: asset.width,
        height: asset.height,
      };
    }
  }

  // Fallback to first eligible photo in a linked published album
  const [linked] = await db
    .select({
      assetId: photo.assetId,
      altText: photo.altText,
      width: mediaAsset.width,
      height: mediaAsset.height,
    })
    .from(photo)
    .innerJoin(album, eq(photo.albumId, album.albumId))
    .innerJoin(mediaAsset, eq(photo.assetId, mediaAsset.assetId))
    .where(
      and(
        eq(album.programId, programId),
        eq(album.publishStatus, "Published"),
        eq(photo.publicationConsent, true),
        sql`length(trim(${photo.altText})) > 0`,
        eq(mediaAsset.state, "Ready"),
        eq(mediaAsset.publicationConsent, true)
      )
    )
    .orderBy(asc(album.albumId), asc(photo.photoId))
    .limit(1);

  if (linked && linked.width && linked.height) {
    return {
      assetId: linked.assetId,
      url: publicMediaUrl(linked.assetId),
      alt: linked.altText.trim(),
      width: linked.width,
      height: linked.height,
    };
  }

  return null;
}

export async function getPublicProgramsData(filters?: {
  divisionId?: number;
  year?: number;
  status?: "Planned" | "In Progress" | "Completed";
  isFeatured?: boolean;
}) {
  const conditions = [eq(program.publishStatus, "Published")];
  if (filters?.divisionId !== undefined) {
    conditions.push(eq(program.divisionId, filters.divisionId));
  }
  if (filters?.year !== undefined) {
    conditions.push(eq(program.year, filters.year));
  }
  if (filters?.status !== undefined) {
    conditions.push(eq(program.status, filters.status));
  }
  if (filters?.isFeatured !== undefined) {
    conditions.push(eq(program.isFeatured, filters.isFeatured));
  }

  const rows = await db
    .select({
      contentId: program.contentId,
      title: program.title,
      slug: program.slug,
      divisionId: program.divisionId,
      divisionName: division.name,
      year: program.year,
      location: program.location,
      startDate: program.startDate,
      endDate: program.endDate,
      status: program.status,
      isFeatured: program.isFeatured,
      coverImageId: program.coverImageId,
      coverAlt: program.coverAlt,
      description: program.description,
    })
    .from(program)
    .innerJoin(division, eq(program.divisionId, division.divisionId))
    .where(and(...conditions))
    .orderBy(desc(program.year), desc(program.contentId));

  const ids = rows.map((r) => r.contentId);
  const metrics =
    ids.length > 0
      ? await db
          .select()
          .from(impactMetric)
          .where(inArray(impactMetric.programId, ids))
          .orderBy(asc(impactMetric.metricId))
      : [];

  const items = await Promise.all(
    rows.map(async (r) => ({
      contentId: r.contentId,
      title: r.title,
      slug: r.slug,
      divisionId: r.divisionId,
      divisionName: r.divisionName,
      year: r.year,
      location: r.location,
      startDate: r.startDate,
      endDate: r.endDate,
      status: r.status,
      isFeatured: r.isFeatured,
      description: r.description,
      cover: await resolveProgramCover(r.contentId, r.coverImageId, r.coverAlt),
      metricsCount: metrics.filter((m) => m.programId === r.contentId).length,
      topMetrics: metrics
        .filter((m) => m.programId === r.contentId)
        .slice(0, 3)
        .map((m) => ({
          metricId: m.metricId,
          metricName: m.metricName,
          value: m.value,
          unit: m.unit,
          year: m.year,
          dataSource: m.dataSource,
        })),
    }))
  );

  // Filter metadata for dropdowns
  const [divisions, yearsRows] = await Promise.all([
    db
      .select({ divisionId: division.divisionId, name: division.name })
      .from(division)
      .orderBy(asc(division.displayOrder), asc(division.divisionId)),
    db
      .selectDistinct({ year: program.year })
      .from(program)
      .where(eq(program.publishStatus, "Published"))
      .orderBy(desc(program.year)),
  ]);

  return {
    items,
    availableDivisions: divisions,
    availableYears: yearsRows.map((y) => y.year),
  };
}

export async function getPublicProgramBySlug(slug: string) {
  const [row] = await db
    .select({
      contentId: program.contentId,
      title: program.title,
      slug: program.slug,
      divisionId: program.divisionId,
      divisionName: division.name,
      year: program.year,
      location: program.location,
      startDate: program.startDate,
      endDate: program.endDate,
      status: program.status,
      isFeatured: program.isFeatured,
      coverImageId: program.coverImageId,
      coverAlt: program.coverAlt,
      description: program.description,
      problemStatement: program.problemStatement,
      activities: program.activities,
      updatedAt: program.updatedAt,
    })
    .from(program)
    .innerJoin(division, eq(program.divisionId, division.divisionId))
    .where(and(eq(program.slug, slug), eq(program.publishStatus, "Published")))
    .limit(1);

  if (!row) return null;

  const [notes, metrics, albumsList, cover] = await Promise.all([
    db
      .select({
        noteId: progressNote.noteId,
        date: progressNote.date,
        body: progressNote.body,
      })
      .from(progressNote)
      .where(eq(progressNote.programId, row.contentId))
      .orderBy(desc(progressNote.date), desc(progressNote.noteId)),
    db
      .select({
        metricId: impactMetric.metricId,
        metricName: impactMetric.metricName,
        value: impactMetric.value,
        unit: impactMetric.unit,
        year: impactMetric.year,
        dataSource: impactMetric.dataSource,
      })
      .from(impactMetric)
      .where(eq(impactMetric.programId, row.contentId))
      .orderBy(asc(impactMetric.metricId)),
    getPublicAlbumsData(row.contentId),
    resolveProgramCover(row.contentId, row.coverImageId, row.coverAlt),
  ]);

  return {
    contentId: row.contentId,
    title: row.title,
    slug: row.slug,
    divisionId: row.divisionId,
    divisionName: row.divisionName,
    year: row.year,
    location: row.location,
    startDate: row.startDate,
    endDate: row.endDate,
    status: row.status,
    isFeatured: row.isFeatured,
    description: row.description,
    problemStatement: row.problemStatement,
    activities: row.activities,
    cover,
    updatedAt: row.updatedAt.toISOString(),
    progressNotes: notes,
    impactMetrics: metrics,
    albums: albumsList,
  };
}

export async function getPublicAlbumsData(programIdFilter?: number) {
  const conditions = [eq(album.publishStatus, "Published")];
  if (programIdFilter !== undefined) {
    conditions.push(eq(album.programId, programIdFilter));
  }

  const albumRows = await db
    .select({
      albumId: album.albumId,
      programId: album.programId,
      activityName: album.activityName,
      activityDate: album.activityDate,
      programTitle: program.title,
      programSlug: program.slug,
      programPublishStatus: program.publishStatus,
    })
    .from(album)
    .leftJoin(program, eq(album.programId, program.contentId))
    .where(and(...conditions))
    .orderBy(desc(album.activityDate), desc(album.albumId));

  if (albumRows.length === 0) return [];

  const albumIds = albumRows.map((a) => a.albumId);
  const eligiblePhotos = await db
    .select({
      photoId: photo.photoId,
      albumId: photo.albumId,
      assetId: photo.assetId,
      altText: photo.altText,
      width: mediaAsset.width,
      height: mediaAsset.height,
    })
    .from(photo)
    .innerJoin(mediaAsset, eq(photo.assetId, mediaAsset.assetId))
    .where(
      and(
        inArray(photo.albumId, albumIds),
        eq(photo.publicationConsent, true),
        sql`length(trim(${photo.altText})) > 0`,
        eq(mediaAsset.kind, "Image"),
        eq(mediaAsset.state, "Ready"),
        eq(mediaAsset.publicationConsent, true)
      )
    )
    .orderBy(asc(photo.photoId));

  const photosByAlbum = new Map<number, typeof eligiblePhotos>();
  for (const p of eligiblePhotos) {
    const arr = photosByAlbum.get(p.albumId) ?? [];
    arr.push(p);
    photosByAlbum.set(p.albumId, arr);
  }

  // Hide empty albums (0 eligible photos) per TRD-03
  return albumRows
    .filter((a) => (photosByAlbum.get(a.albumId)?.length ?? 0) > 0)
    .map((a) => {
      const list = photosByAlbum.get(a.albumId)!;
      const first = list[0];
      return {
        albumId: a.albumId,
        activityName: a.activityName,
        activityDate: a.activityDate,
        photoCount: list.length,
        cover: {
          assetId: first.assetId,
          url: publicMediaUrl(first.assetId),
          alt: first.altText.trim(),
          width: first.width!,
          height: first.height!,
        },
        program:
          a.programId && a.programPublishStatus === "Published" && a.programTitle && a.programSlug
            ? {
                contentId: a.programId,
                title: a.programTitle,
                slug: a.programSlug,
              }
            : null,
      };
    });
}

export async function getPublicAlbumById(albumId: number) {
  const [alb] = await db
    .select({
      albumId: album.albumId,
      programId: album.programId,
      activityName: album.activityName,
      activityDate: album.activityDate,
      programTitle: program.title,
      programSlug: program.slug,
      programPublishStatus: program.publishStatus,
    })
    .from(album)
    .leftJoin(program, eq(album.programId, program.contentId))
    .where(and(eq(album.albumId, albumId), eq(album.publishStatus, "Published")))
    .limit(1);

  if (!alb) return null;

  const photos = await db
    .select({
      photoId: photo.photoId,
      assetId: photo.assetId,
      caption: photo.caption,
      altText: photo.altText,
      width: mediaAsset.width,
      height: mediaAsset.height,
    })
    .from(photo)
    .innerJoin(mediaAsset, eq(photo.assetId, mediaAsset.assetId))
    .where(
      and(
        eq(photo.albumId, albumId),
        eq(photo.publicationConsent, true),
        sql`length(trim(${photo.altText})) > 0`,
        eq(mediaAsset.kind, "Image"),
        eq(mediaAsset.state, "Ready"),
        eq(mediaAsset.publicationConsent, true)
      )
    )
    .orderBy(asc(photo.photoId));

  if (photos.length === 0) return null;

  return {
    albumId: alb.albumId,
    activityName: alb.activityName,
    activityDate: alb.activityDate,
    program:
      alb.programId && alb.programPublishStatus === "Published" && alb.programTitle && alb.programSlug
        ? { contentId: alb.programId, title: alb.programTitle, slug: alb.programSlug }
        : null,
    photos: photos.map((p) => ({
      photoId: p.photoId,
      assetId: p.assetId,
      url: publicMediaUrl(p.assetId),
      caption: p.caption,
      alt: p.altText.trim(),
      width: p.width!,
      height: p.height!,
    })),
  };
}

export const NEWS_PAGE_SIZE = 9;

export async function getPublicNewsData(pageInput = 1) {
  const page = Number.isInteger(pageInput) && pageInput >= 1 ? pageInput : 1;

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(news)
    .where(eq(news.publishStatus, "Published"));

  const totalItems = countRow?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / NEWS_PAGE_SIZE));
  const offset = (page - 1) * NEWS_PAGE_SIZE;

  const rows = await db
    .select({
      contentId: news.contentId,
      title: news.title,
      slug: news.slug,
      category: news.category,
      author: news.author,
      publishDate: news.publishDate,
      body: news.body,
      featuredImageId: news.featuredImageId,
      featuredAlt: news.featuredAlt,
      assetState: mediaAsset.state,
      assetConsent: mediaAsset.publicationConsent,
      assetWidth: mediaAsset.width,
      assetHeight: mediaAsset.height,
    })
    .from(news)
    .leftJoin(mediaAsset, eq(news.featuredImageId, mediaAsset.assetId))
    .where(eq(news.publishStatus, "Published"))
    .orderBy(desc(news.publishDate), desc(news.contentId))
    .limit(NEWS_PAGE_SIZE)
    .offset(offset);

  return {
    items: rows.map((n) => ({
      contentId: n.contentId,
      title: n.title,
      slug: n.slug,
      category: n.category,
      author: n.author,
      publishDate: n.publishDate,
      excerpt: n.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 175),
      featuredImage:
        n.featuredImageId &&
        n.featuredAlt?.trim() &&
        n.assetState === "Ready" &&
        n.assetConsent &&
        n.assetWidth &&
        n.assetHeight
          ? {
              assetId: n.featuredImageId,
              url: publicMediaUrl(n.featuredImageId),
              alt: n.featuredAlt.trim(),
              width: n.assetWidth,
              height: n.assetHeight,
            }
          : null,
    })),
    page,
    pageSize: NEWS_PAGE_SIZE,
    totalItems,
    totalPages: totalItems === 0 ? 0 : totalPages,
  };
}

export async function getPublicNewsBySlug(slug: string) {
  const [n] = await db
    .select({
      contentId: news.contentId,
      title: news.title,
      slug: news.slug,
      category: news.category,
      author: news.author,
      publishDate: news.publishDate,
      body: news.body,
      updatedAt: news.updatedAt,
      featuredImageId: news.featuredImageId,
      featuredAlt: news.featuredAlt,
      assetState: mediaAsset.state,
      assetConsent: mediaAsset.publicationConsent,
      assetWidth: mediaAsset.width,
      assetHeight: mediaAsset.height,
    })
    .from(news)
    .leftJoin(mediaAsset, eq(news.featuredImageId, mediaAsset.assetId))
    .where(and(eq(news.slug, slug), eq(news.publishStatus, "Published")))
    .limit(1);

  if (!n) return null;

  return {
    contentId: n.contentId,
    title: n.title,
    slug: n.slug,
    category: n.category,
    author: n.author,
    publishDate: n.publishDate,
    body: n.body,
    updatedAt: n.updatedAt.toISOString(),
    featuredImage:
      n.featuredImageId &&
      n.featuredAlt?.trim() &&
      n.assetState === "Ready" &&
      n.assetConsent &&
      n.assetWidth &&
      n.assetHeight
        ? {
            assetId: n.featuredImageId,
            url: publicMediaUrl(n.featuredImageId),
            alt: n.featuredAlt.trim(),
            width: n.assetWidth,
            height: n.assetHeight,
          }
        : null,
  };
}

export async function getPublicAgendasData(archived: boolean, now = new Date()) {
  // Single instant comparison: eventDateTime >= now => upcoming; eventDateTime < now => archived
  const rows = await db
    .select({
      contentId: agenda.contentId,
      title: agenda.title,
      slug: agenda.slug,
      divisionId: agenda.divisionId,
      divisionName: division.name,
      eventDateTime: agenda.eventDateTime,
      location: agenda.location,
      link: agenda.link,
    })
    .from(agenda)
    .innerJoin(division, eq(agenda.divisionId, division.divisionId))
    .where(
      and(
        eq(agenda.publishStatus, "Published"),
        archived ? lt(agenda.eventDateTime, now) : gte(agenda.eventDateTime, now)
      )
    )
    .orderBy(
      archived ? desc(agenda.eventDateTime) : asc(agenda.eventDateTime),
      archived ? desc(agenda.contentId) : asc(agenda.contentId)
    );

  return {
    archived,
    items: rows.map((r) => ({
      contentId: r.contentId,
      title: r.title,
      slug: r.slug,
      divisionId: r.divisionId,
      divisionName: r.divisionName,
      eventDateTime: r.eventDateTime.toISOString(),
      location: r.location,
      link: r.link,
    })),
  };
}

export async function getPublicRecruitmentData() {
  const [row] = await db.select().from(recruitment).where(eq(recruitment.id, 1)).limit(1);
  if (!row) {
    return {
      status: "Closed" as const,
      period: "",
      requirements: "",
      selectionFlow: "",
    };
  }
  const base = {
    status: row.status,
    period: row.period,
    requirements: row.requirements,
    selectionFlow: row.selectionFlow,
  };
  if (row.status === "Open" && row.formUrl) {
    return { ...base, formUrl: row.formUrl };
  }
  return base;
}

export async function getPublicSettingsData() {
  const [settings] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  const [pdf] = await db
    .select({
      id: downloadFile.id,
      fileName: downloadFile.fileName,
      sizeBytes: downloadFile.sizeBytes,
      assetState: mediaAsset.state,
    })
    .from(downloadFile)
    .innerJoin(mediaAsset, eq(downloadFile.assetId, mediaAsset.assetId))
    .where(and(eq(downloadFile.id, 1), eq(mediaAsset.state, "Ready")))
    .limit(1);

  return {
    whatsappNumber: settings?.whatsappNumber ?? null,
    messageTemplate: settings?.messageTemplate ?? null,
    whatsappUrl: buildWhatsappUrl(settings?.whatsappNumber, settings?.messageTemplate),
    officialEmail: settings?.officialEmail ?? null,
    socialMediaLinks: settings?.socialMediaLinks ?? [],
    secretariatAddress: settings?.secretariatAddress ?? null,
    hasCompanyProfile: Boolean(pdf),
    companyProfileName: pdf?.fileName ?? null,
    companyProfileSizeBytes: pdf?.sizeBytes ?? null,
  };
}
