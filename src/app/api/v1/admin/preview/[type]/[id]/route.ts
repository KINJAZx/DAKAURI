import { NextRequest } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { agenda, album, division, impactMetric, news, photo, program, progressNote } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { jsonError, jsonOk, parsePositiveInt } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const guard = await requireAdminApi(req, { requireCsrf: false });
  if (!guard.ok) return guard.response;

  const { type, id } = await context.params;
  const numId = parsePositiveInt(id);
  if (!numId) {
    return jsonError(404, "NOT_FOUND", "ID pratinjau tidak valid.");
  }

  if (type === "programs") {
    const [row] = await db
      .select({ program, divisionName: division.name })
      .from(program)
      .innerJoin(division, eq(program.divisionId, division.divisionId))
      .where(eq(program.contentId, numId))
      .limit(1);
    if (!row) return jsonError(404, "PROGRAM_NOT_FOUND", "Program tidak ditemukan.");
    const [notes, metrics] = await Promise.all([
      db
        .select()
        .from(progressNote)
        .where(eq(progressNote.programId, numId))
        .orderBy(desc(progressNote.date), desc(progressNote.noteId)),
      db
        .select()
        .from(impactMetric)
        .where(eq(impactMetric.programId, numId))
        .orderBy(asc(impactMetric.metricId)),
    ]);
    return jsonOk({
      type,
      item: { ...row.program, divisionName: row.divisionName },
      progressNotes: notes,
      impactMetrics: metrics,
    });
  }

  if (type === "news") {
    const [row] = await db.select().from(news).where(eq(news.contentId, numId)).limit(1);
    if (!row) return jsonError(404, "NEWS_NOT_FOUND", "Berita tidak ditemukan.");
    return jsonOk({ type, item: row });
  }

  if (type === "agendas") {
    const [row] = await db
      .select({ agenda, divisionName: division.name })
      .from(agenda)
      .innerJoin(division, eq(agenda.divisionId, division.divisionId))
      .where(eq(agenda.contentId, numId))
      .limit(1);
    if (!row) return jsonError(404, "NOT_FOUND", "Agenda tidak ditemukan.");
    return jsonOk({ type, item: { ...row.agenda, divisionName: row.divisionName } });
  }

  if (type === "albums") {
    const [row] = await db.select().from(album).where(eq(album.albumId, numId)).limit(1);
    if (!row) return jsonError(404, "ALBUM_NOT_FOUND", "Album tidak ditemukan.");
    const photos = await db
      .select()
      .from(photo)
      .where(eq(photo.albumId, numId))
      .orderBy(asc(photo.photoId));
    return jsonOk({ type, item: row, photos });
  }

  return jsonError(404, "UNKNOWN_CONTENT_TYPE", "Pratinjau hanya mendukung programs, news, agendas, dan albums.");
}
