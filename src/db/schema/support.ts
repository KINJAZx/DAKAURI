import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { admin } from "./auth";
import { actorKindEnum, mediaKindEnum, mediaStateEnum } from "./enums";

export const mediaAsset = pgTable(
  "media_asset",
  {
    assetId: integer("asset_id").primaryKey().generatedByDefaultAsIdentity(),
    storageKey: text("storage_key").notNull().unique(),
    kind: mediaKindEnum("kind").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    width: integer("width"),
    height: integer("height"),
    state: mediaStateEnum("state").notNull().default("Pending"),
    grantExpiresAt: timestamp("grant_expires_at", { withTimezone: true }),
    publicationConsent: boolean("publication_consent").notNull().default(false),
    consentRef: text("consent_ref"),
    ownerAdminId: integer("owner_admin_id")
      .notNull()
      .references(() => admin.adminId, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (t) => [
    index("media_asset_state_created_idx").on(t.state, t.createdAt),
    check("media_asset_size_pos", sql`${t.sizeBytes} > 0`),
    check(
      "media_asset_image_dims",
      sql`${t.kind} <> 'Image' OR ${t.state} <> 'Ready' OR (${t.width} > 0 AND ${t.height} > 0)`
    ),
  ]
);

export const cmsAudit = pgTable(
  "cms_audit",
  {
    auditId: integer("audit_id").primaryKey().generatedByDefaultAsIdentity(),
    adminId: integer("admin_id").references(() => admin.adminId, { onDelete: "restrict" }),
    actorKind: actorKindEnum("actor_kind").notNull().default("Admin"),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("cms_audit_entity_idx").on(t.entityType, t.entityId, t.occurredAt),
    check(
      "cms_audit_actor_match",
      sql`(${t.actorKind} = 'Admin' AND ${t.adminId} IS NOT NULL) OR (${t.actorKind} = 'System' AND ${t.adminId} IS NULL)`
    ),
  ]
);

export const rateLimitBucket = pgTable(
  "rate_limit_bucket",
  {
    scope: text("scope").notNull(),
    subjectHash: text("subject_hash").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    hitCount: integer("hit_count").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.scope, t.subjectHash, t.windowStart] }),
    index("rate_limit_window_idx").on(t.windowStart),
    check("rate_limit_hit_nonneg", sql`${t.hitCount} >= 0`),
  ]
);

export const pageVisitDaily = pgTable(
  "page_visit_daily",
  {
    routeTemplate: text("route_template").notNull(),
    visitDate: date("visit_date", { mode: "string" }).notNull(),
    visitCount: integer("visit_count").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.routeTemplate, t.visitDate] }),
    check("page_visit_nonneg", sql`${t.visitCount} >= 0`),
  ]
);
