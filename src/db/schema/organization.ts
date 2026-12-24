import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { admin } from "./auth";
import { mediaAsset } from "./support";

export const profile = pgTable(
  "profile",
  {
    id: integer("id").primaryKey(),
    organizationName: text("organization_name").notNull(),
    slogan: text("slogan").notNull(),
    history: text("history").notNull(),
    vision: text("vision").notNull(),
    mission: jsonb("mission").$type<string[]>().notNull(),
    values: jsonb("values").$type<string[]>().notNull(),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [check("profile_singleton_id", sql`${t.id} = 1`)]
);

export const period = pgTable(
  "period",
  {
    periodId: integer("period_id").primaryKey().generatedByDefaultAsIdentity(),
    startYear: integer("start_year").notNull(),
    endYear: integer("end_year").notNull(),
    isActive: boolean("is_active").notNull().default(false),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    uniqueIndex("period_year_pair_unique").on(t.startYear, t.endYear),
    uniqueIndex("period_single_active_unique")
      .on(t.isActive)
      .where(sql`${t.isActive} = true`),
    check("period_year_order", sql`${t.endYear} >= ${t.startYear}`),
  ]
);

export const division = pgTable("division", {
  divisionId: integer("division_id").primaryKey().generatedByDefaultAsIdentity(),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  version: integer("version").notNull().default(1),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
    onDelete: "restrict",
  }),
});

export const officer = pgTable(
  "officer",
  {
    officerId: integer("officer_id").primaryKey().generatedByDefaultAsIdentity(),
    periodId: integer("period_id")
      .notNull()
      .references(() => period.periodId, { onDelete: "restrict" }),
    divisionId: integer("division_id")
      .notNull()
      .references(() => division.divisionId, { onDelete: "restrict" }),
    name: text("name").notNull(),
    position: text("position").notNull(),
    photoId: integer("photo_id").references(() => mediaAsset.assetId, {
      onDelete: "restrict",
    }),
    photoAlt: text("photo_alt"),
    photoConsent: boolean("photo_consent").notNull().default(false),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    index("officer_period_idx").on(t.periodId),
    index("officer_division_idx").on(t.divisionId),
  ]
);

/** One cut-out team photo per period. An empty position is the group photo of the division; BPH has one per position. */
export const teamPhoto = pgTable(
  "team_photo",
  {
    teamPhotoId: integer("team_photo_id").primaryKey().generatedByDefaultAsIdentity(),
    periodId: integer("period_id")
      .notNull()
      .references(() => period.periodId, { onDelete: "restrict" }),
    divisionId: integer("division_id")
      .notNull()
      .references(() => division.divisionId, { onDelete: "restrict" }),
    position: text("position").notNull().default(""),
    photoId: integer("photo_id")
      .notNull()
      .references(() => mediaAsset.assetId, { onDelete: "restrict" }),
    photoAlt: text("photo_alt").notNull(),
    photoConsent: boolean("photo_consent").notNull().default(false),
    isCutout: boolean("is_cutout").notNull().default(true),
    widthPct: integer("width_pct").notNull().default(90),
    offsetX: integer("offset_x").notNull().default(0),
    offsetY: integer("offset_y").notNull().default(0),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    uniqueIndex("team_photo_place_unique").on(t.periodId, t.divisionId, sql`lower(${t.position})`),
    check("team_photo_width_range", sql`${t.widthPct} BETWEEN 30 AND 140`),
    check("team_photo_offset_range", sql`${t.offsetX} BETWEEN -50 AND 50 AND ${t.offsetY} BETWEEN -50 AND 50`),
  ]
);
