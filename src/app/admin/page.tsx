import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import AdminDashboard from "@/components/AdminDashboard";

export default function AdminDashboardPage() {
  return <Suspense fallback={<main className="admin-app"><div className="admin-content" aria-busy="true">Loading admin dashboard…</div></main>}><AuthenticatedAdminDashboard /></Suspense>;
}

async function AuthenticatedAdminDashboard() {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/account");
  }

  return <AdminDashboard adminName={user.fullName} adminEmail={user.email} />;
}
