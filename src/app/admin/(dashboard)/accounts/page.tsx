import Link from "next/link";
import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { admin } from "@/db/schema";
import { AccountsClient } from "@/components/admin/AccountsClient";
import { resolveAdminSession } from "@/lib/auth/session";
import { ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminAccountsPage() {
  const session = await resolveAdminSession({ touch: false });
  if (!session) redirect("/admin/login");

  if (session.admin.role !== "SuperAdmin") {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-700" aria-hidden="true" />
        <h1 className="mt-4 font-display text-2xl font-bold text-red-900">
          Akses Ditolak (403)
        </h1>
        <p className="mt-2 text-sm text-red-800">
          Halaman Manajemen Akun hanya dapat diakses oleh pengurus dengan peran SuperAdmin.
        </p>
        <Link
          href="/admin"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-canopy px-5 text-sm font-semibold text-ground"
        >
          Kembali ke Dasbor
        </Link>
      </div>
    );
  }

  const now = new Date();
  const rows = await db.select().from(admin).orderBy(asc(admin.adminId));

  return (
    <AccountsClient
      initialAccounts={rows.map((r) => ({
        adminId: r.adminId,
        name: r.name,
        email: r.email,
        role: r.role,
        isActive: r.isActive,
        isPendingInvite: !r.isActive && r.activatedAt === null,
        isLocked: Boolean(r.lockedUntil && r.lockedUntil > now),
      }))}
      currentAdminId={session.admin.adminId}
      csrfToken={session.csrfToken}
    />
  );
}
