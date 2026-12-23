import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { admin } from "./auth";
import { programStatusEnum, publishStatusEnum } from "./enums";
import { division } from "./organization";
import { mediaAsset } from "./support";

export const program = pgTable(
  "program",
  {
    contentId: integer("content_id").primaryKey().generatedByDefaultAsIdentity(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    publishStatus: publishStatusEnum("publish_status").notNull().default("Draft"),
    divisionId: integer("division_id")
      .notNull()
      .references(() => division.divisionId, { onDelete: "restrict" }),
    year: integer("year").notNull(),
    location: text("location").notNull(),
    startDate: date("start_date", { mode: "string" }).notNull(),
    endDate: date("end_date", { mode: "string" }),
    status: programStatusEnum("status").notNull().default("Planned"),
    isFeatured: boolean("is_featured").notNull().default(false),
    coverImageId: integer("cover_image_id").references(() => mediaAsset.assetId, {
      onDelete: "restrict",
    }),
    coverAlt: text("cover_alt"),
    description: text("description").notNull(),
    problemStatement: text("problem_statement"),
    activities: text("activities"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    index("program_filter_idx").on(t.publishStatus, t.divisionId, t.year, t.status),
    check(
      "program_date_order",
      sql`${t.endDate} IS NULL OR ${t.endDate} >= ${t.startDate}`
    ),
  ]
);

export const progressNote = pgTable(
  "progress_note",
  {
    noteId: integer("note_id").primaryKey().generatedByDefaultAsIdentity(),
    programId: integer("program_id")
      .notNull()
      .references(() => program.contentId, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    body: text("body").notNull(),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [index("progress_note_program_date_idx").on(t.programId, t.date, t.noteId)]
);

export const impactMetric = pgTable(
  "impact_metric",
  {
    metricId: integer("metric_id").primaryKey().generatedByDefaultAsIdentity(),
    programId: integer("program_id")
      .notNull()
      .references(() => program.contentId, { onDelete: "cascade" }),
    metricName: text("metric_name").notNull(),
    value: numeric("value").notNull(),
    unit: text("unit").notNull(),
    year: integer("year").notNull(),
    dataSource: text("data_source").notNull(),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    index("impact_metric_program_idx").on(t.programId),
    uniqueIndex("impact_metric_unique_key").on(t.programId, t.metricName, t.unit, t.year),
    check("impact_metric_source_nonblank", sql`length(trim(${t.dataSource})) > 0`),
  ]
);
