import { NextResponse } from "next/server";
import { ProductionStatus, TailoringStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { isSameOriginRequest } from "@/lib/csrf";

export async function PATCH(request: Request, { params }: { params: Promise<{ requestId: string }> }) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    const auth = await requireAdmin();
    if (!auth.authorized) return auth.response;
    const { requestId } = await params;
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ message: "Invalid status update." }, { status: 400 });
    const data = body as Record<string, unknown>;
    if (Object.keys(data).length !== 1) return NextResponse.json({ message: "Update one supported status at a time." }, { status: 400 });
    const update: { tailoringStatus?: TailoringStatus; productionStatus?: ProductionStatus } = {};
    if ("tailoringStatus" in data && typeof data.tailoringStatus === "string" && Object.values(TailoringStatus).includes(data.tailoringStatus as TailoringStatus)) update.tailoringStatus = data.tailoringStatus as TailoringStatus;
    else if ("productionStatus" in data && typeof data.productionStatus === "string" && Object.values(ProductionStatus).includes(data.productionStatus as ProductionStatus)) update.productionStatus = data.productionStatus as ProductionStatus;
    else return NextResponse.json({ message: "Unsupported status." }, { status: 400 });

    const result = await prisma.orderItem.updateMany({
      where: { id: requestId, product: { type: "CUSTOM_TAILORED" } },
      data: update,
    });
    if (!result.count) return NextResponse.json({ message: "Tailoring request not found." }, { status: 404 });
    const item = await prisma.orderItem.findUnique({ where: { id: requestId }, select: { tailoringStatus: true, productionStatus: true } });
    return NextResponse.json({ statuses: item });
  } catch (error) {
    console.error("Admin tailoring status update error:", error);
    return NextResponse.json({ message: "Unable to update the tailoring request." }, { status: 500 });
  }
}
