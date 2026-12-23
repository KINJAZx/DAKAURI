import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { adminRoleEnum, tokenPurposeEnum } from "./enums";

export const admin = pgTable(
  "admin",
  {
    adminId: integer("admin_id").primaryKey().generatedByDefaultAsIdentity(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash"),
    role: adminRoleEnum("role").notNull(),
    isActive: boolean("is_active").notNull().default(false),
    invitedAt: timestamp("invited_at", { withTimezone: true }),
    activatedAt: timestamp("activated_at", { withTimezone: true }),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("admin_failed_attempts_nonneg", sql`${t.failedAttempts} >= 0`),
    check(
      "admin_active_requires_password",
      sql`${t.isActive} = false OR (${t.passwordHash} IS NOT NULL AND ${t.activatedAt} IS NOT NULL)`
    ),
  ]
);

export const adminSession = pgTable(
  "admin_session",
  {
    sessionId: integer("session_id").primaryKey().generatedByDefaultAsIdentity(),
    adminId: integer("admin_id")
      .notNull()
      .references(() => admin.adminId, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    csrfSecret: text("csrf_secret").notNull(),
    lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("admin_session_admin_idx").on(t.adminId),
    index("admin_session_expires_idx").on(t.expiresAt),
  ]
);

export const passwordResetToken = pgTable(
  "password_reset_token",
  {
    tokenId: integer("token_id").primaryKey().generatedByDefaultAsIdentity(),
    adminId: integer("admin_id")
      .notNull()
      .references(() => admin.adminId, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    purpose: tokenPurposeEnum("purpose").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
  },
  (t) => [index("password_reset_token_admin_purpose_idx").on(t.adminId, t.purpose)]
);
