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
} from "drizzle-orm/pg-core";
import { admin } from "./auth";
import { actorKindEnum, inquiryTypeEnum, messageStatusEnum } from "./enums";
import { mediaAsset } from "./support";

export interface SocialMediaLink {
  platform: string;
  label: string;
  url: string;
}

export const inboxMessage = pgTable(
  "inbox_message",
  {
    messageId: integer("message_id").primaryKey().generatedByDefaultAsIdentity(),
    fullName: text("full_name").notNull(),
    institution: text("institution").notNull(),
    email: text("email").notNull(),
    whatsappNumber: text("whatsapp_number"),
    inquiryType: inquiryTypeEnum("inquiry_type").notNull(),
    body: text("body").notNull(),
    dataConsent: boolean("data_consent").notNull(),
    submissionKeyHash: text("submission_key_hash").notNull().unique(),
    payloadHash: text("payload_hash").notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    status: messageStatusEnum("status").notNull().default("New"),
  },
  (t) => [
    check("inbox_data_consent_true", sql`${t.dataConsent} IS TRUE`),
    index("inbox_expires_idx").on(t.expiresAt),
    index("inbox_filter_idx").on(t.status, t.inquiryType, t.submittedAt),
  ]
);

export const statusHistory = pgTable(
  "status_history",
  {
    historyId: integer("history_id").primaryKey().generatedByDefaultAsIdentity(),
    messageId: integer("message_id")
      .notNull()
      .references(() => inboxMessage.messageId, { onDelete: "cascade" }),
    actorKind: actorKindEnum("actor_kind").notNull(),
    adminId: integer("admin_id").references(() => admin.adminId, { onDelete: "restrict" }),
    oldStatus: messageStatusEnum("old_status").notNull(),
    newStatus: messageStatusEnum("new_status").notNull(),
    note: text("note"),
    timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "status_history_actor_match",
      sql`(${t.actorKind} = 'Admin' AND ${t.adminId} IS NOT NULL) OR (${t.actorKind} = 'System' AND ${t.adminId} IS NULL)`
    ),
    index("status_history_msg_time_idx").on(t.messageId, t.timestamp, t.historyId),
  ]
);

export const downloadFile = pgTable(
  "download_file",
  {
    id: integer("id").primaryKey(),
    assetId: integer("asset_id")
      .notNull()
      .unique()
      .references(() => mediaAsset.assetId, { onDelete: "restrict" }),
    fileName: text("file_name").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [
    check("download_file_singleton_id", sql`${t.id} = 1`),
    check("download_file_size_range", sql`${t.sizeBytes} >= 1 AND ${t.sizeBytes} <= 10000000`),
  ]
);

export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer("id").primaryKey(),
    whatsappNumber: text("whatsapp_number"),
    messageTemplate: text("message_template"),
    officialEmail: text("official_email"),
    socialMediaLinks: jsonb("social_media_links").$type<SocialMediaLink[]>().notNull().default([]),
    secretariatAddress: text("secretariat_address"),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedByAdminId: integer("updated_by_admin_id").references(() => admin.adminId, {
      onDelete: "restrict",
    }),
  },
  (t) => [check("site_settings_singleton_id", sql`${t.id} = 1`)]
);
