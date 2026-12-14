import { notFound, redirect } from "next/navigation";
import AdminDashboard from "@/components/AdminDashboard";
import { getCurrentUser } from "@/lib/auth";

const adminSections = new Set([
  "products",
  "orders",
  "customers",
  "tailoring-requests",
  "appointments",
  "addresses",
  "measurements",
  "promotions",
  "analytics",
  "settings",
  "security",
]);

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/account");

  const { section } = await params;
  if (!adminSections.has(section)) notFound();

  return <AdminDashboard adminName={user.fullName} adminEmail={user.email} section={section} />;
}
