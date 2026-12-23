import React from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { resolveAdminSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await resolveAdminSession({ touch: false });
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={session.admin} csrfToken={session.csrfToken}>
      {children}
    </AdminShell>
  );
}
