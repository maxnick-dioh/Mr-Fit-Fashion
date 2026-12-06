import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import CustomerDashboard from "@/components/CustomerDashboard";
import "./dashboard.css";

export default function AccountPage() {
  return <Suspense fallback={<main className="customer-dashboard"><div className="dash-loading" aria-busy="true"><span className="dash-spinner"/>Loading your account...</div></main>}><AuthenticatedAccount /></Suspense>;
}

async function AuthenticatedAccount() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "CUSTOMER") redirect("/");
  return <CustomerDashboard />;
}
