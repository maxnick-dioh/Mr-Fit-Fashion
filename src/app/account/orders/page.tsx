import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import OrdersTrackingPage from "@/components/OrdersTrackingPage";
import { getCurrentUser } from "@/lib/auth";
import "./orders.css";

export default function Page() {
  return <Suspense fallback={<main className="orders-loading">Loading your orders…</main>}><AuthenticatedOrders /></Suspense>;
}

async function AuthenticatedOrders() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <OrdersTrackingPage customerName={user.fullName} customerEmail={user.email} />;
}
