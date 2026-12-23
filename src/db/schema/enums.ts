import { pgEnum } from "drizzle-orm/pg-core";

export const publishStatusEnum = pgEnum("publish_status", ["Draft", "Published"]);

export const programStatusEnum = pgEnum("program_status", [
  "Planned",
  "In Progress",
  "Completed",
]);

export const recruitmentStateEnum = pgEnum("recruitment_state", ["Open", "Closed"]);

export const inquiryTypeEnum = pgEnum("inquiry_type", [
  "Sponsorship",
  "CSR",
  "Collaboration",
  "Media",
  "Feedback",
  "Other",
]);

export const messageStatusEnum = pgEnum("message_status", [
  "New",
  "In Progress",
  "Resolved",
  "Anonymized",
]);

export const actorKindEnum = pgEnum("actor_kind", ["Admin", "System"]);

export const adminRoleEnum = pgEnum("admin_role", ["SuperAdmin", "Editor"]);

export const tokenPurposeEnum = pgEnum("token_purpose", ["Invite", "Reset"]);

export const mediaKindEnum = pgEnum("media_kind", ["Image", "PDF"]);

export const mediaStateEnum = pgEnum("media_state", ["Pending", "Ready", "Revoked"]);
