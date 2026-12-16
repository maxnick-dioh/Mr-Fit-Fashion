import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { isSameOriginRequest } from "@/lib/csrf";

export async function PATCH(request: Request, { params }: { params: Promise<{ customerId: string }> }) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    const auth = await requireAdmin();
    if (!auth.authorized) return auth.response;
    const { customerId } = await params;
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ message: "Invalid customer details." }, { status: 400 });
    const data = body as Record<string, unknown>;
    const allowed = ["fullName", "phone"];
    if (Object.keys(data).some((key) => !allowed.includes(key)) || !Object.keys(data).length) return NextResponse.json({ message: "Only customer name and phone can be updated." }, { status: 400 });
    const updateData: { fullName?: string; phone?: string | null } = {};
    if ("fullName" in data) {
      if (typeof data.fullName !== "string") return NextResponse.json({ message: "Full name must be text." }, { status: 400 });
      const fullName = data.fullName.trim();
      if (fullName.length < 2 || fullName.length > 100) return NextResponse.json({ message: "Full name must be between 2 and 100 characters." }, { status: 400 });
      updateData.fullName = fullName;
    }
    if ("phone" in data) {
      if (data.phone !== null && typeof data.phone !== "string") return NextResponse.json({ message: "Phone must be text or null." }, { status: 400 });
      const phone = typeof data.phone === "string" ? data.phone.trim() : "";
      if (phone.length > 30) return NextResponse.json({ message: "Phone number must be 30 characters or fewer." }, { status: 400 });
      updateData.phone = phone || null;
    }
    const existing = await prisma.user.findUnique({ where: { id: customerId }, select: { id: true, role: true } });
    if (!existing || existing.role !== "CUSTOMER") return NextResponse.json({ message: "Customer not found." }, { status: 404 });
    const customer = await prisma.user.update({ where: { id: existing.id }, data: updateData, select: { id: true, fullName: true, email: true, phone: true, role: true, createdAt: true } });
    return NextResponse.json({ customer });
  } catch (error) {
    console.error("Admin customer update error:", error);
    return NextResponse.json({ message: "Unable to update customer details." }, { status: 500 });
  }
}
