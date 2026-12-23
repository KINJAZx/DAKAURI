import { redirect } from "next/navigation";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { inboxMessage } from "@/db/schema";
import { InboxClient } from "@/components/admin/InboxClient";
import { ANONYMIZED_PLACEHOLDER } from "@/jobs/anonymizeMessages";
import { resolveAdminSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminInboxPage() {
  const session = await resolveAdminSession({ touch: false });
  if (!session) redirect("/admin/login");

  const now = new Date();
  const [rows, countRows] = await Promise.all([
    db
      .select()
      .from(inboxMessage)
      .orderBy(desc(inboxMessage.submittedAt), desc(inboxMessage.messageId)),
    db
      .select({
        status: inboxMessage.status,
        count: sql<number>`count(*)::int`,
      })
      .from(inboxMessage)
      .groupBy(inboxMessage.status),
  ]);

  const counts: Record<string, number> = { New: 0, "In Progress": 0, Resolved: 0, Anonymized: 0 };
  for (const c of countRows) counts[c.status] = c.count;

  const initialItems = rows.map((r) => {
    const overdue = r.status === "Anonymized" || r.expiresAt <= now;
    return {
      messageId: r.messageId,
      fullName: overdue ? ANONYMIZED_PLACEHOLDER : r.fullName,
      institution: overdue ? ANONYMIZED_PLACEHOLDER : r.institution,
      email: overdue ? ANONYMIZED_PLACEHOLDER : r.email,
      inquiryType: r.inquiryType,
      status: overdue ? "Anonymized" : r.status,
      submittedAt: r.submittedAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
    };
  });

  return (
    <InboxClient
      initialItems={initialItems}
      initialCounts={counts}
      csrfToken={session.csrfToken}
    />
  );
}
