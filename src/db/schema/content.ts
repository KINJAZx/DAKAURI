import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { admin } from "./auth";
import { publishStatusEnum, recruitmentStateEnum } from "./enums";
import { division } from "./organization";
import { program } from "./programs";
import { mediaAsset } from "./support";

export const album = pgTable(
  "album",
  {
    albumId: integer("album_id").primaryKey().generatedByDefaultAsIdentity(),
    programId: integer("program_id").references(() => program.contentId, {
      onDelete: "set null",
    }),
    activityName: text("activity_name").notNull(),
    activityDate: date("activity_date", { mode: "string" }).notNull(),
    publishStatus: publishStatusEnum("publish_status").notNull().default("Draft"),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [index("album_publish_date_idx").on(t.publishStatus, t.activityDate)]
);

export const photo = pgTable(
  "photo",
  {
    photoId: integer("photo_id").primaryKey().generatedByDefaultAsIdentity(),
    albumId: integer("album_id")
      .notNull()
      .references(() => album.albumId, { onDelete: "cascade" }),
    assetId: integer("asset_id")
      .notNull()
      .references(() => mediaAsset.assetId, { onDelete: "restrict" }),
    caption: text("caption").notNull().default(""),
    altText: text("alt_text").notNull(),
    publicationConsent: boolean("publication_consent").notNull().default(false),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [uniqueIndex("photo_album_asset_unique").on(t.albumId, t.assetId)]
);

export const news = pgTable(
  "news",
  {
    contentId: integer("content_id").primaryKey().generatedByDefaultAsIdentity(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    publishStatus: publishStatusEnum("publish_status").notNull().default("Draft"),
    category: text("category").notNull(),
    author: text("author").notNull(),
    featuredImageId: integer("featured_image_id").references(() => mediaAsset.assetId, {
      onDelete: "restrict",
    }),
    featuredAlt: text("featured_alt"),
    body: text("body").notNull(),
    publishDate: date("publish_date", { mode: "string" }).notNull(),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [index("news_publish_date_idx").on(t.publishStatus, t.publishDate, t.contentId)]
);

export const agenda = pgTable(
  "agenda",
  {
    contentId: integer("content_id").primaryKey().generatedByDefaultAsIdentity(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    publishStatus: publishStatusEnum("publish_status").notNull().default("Draft"),
    divisionId: integer("division_id")
      .notNull()
      .references(() => division.divisionId, { onDelete: "restrict" }),
    eventDateTime: timestamp("event_date_time", { withTimezone: true }).notNull(),
    location: text("location").notNull(),
    link: text("link"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [index("agenda_publish_time_idx").on(t.publishStatus, t.eventDateTime, t.contentId)]
);

export const recruitment = pgTable(
  "recruitment",
  {
    id: integer("id").primaryKey(),
    status: recruitmentStateEnum("status").notNull().default("Closed"),
    period: text("period").notNull(),
    requirements: text("requirements").notNull(),
    selectionFlow: text("selection_flow").notNull(),
    formUrl: text("form_url"),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    check("recruitment_singleton_id", sql`${t.id} = 1`),
    check(
      "recruitment_open_requires_url",
      sql`${t.status} = 'Closed' OR (${t.formUrl} IS NOT NULL AND length(trim(${t.formUrl})) > 0)`
    ),
  ]
);
