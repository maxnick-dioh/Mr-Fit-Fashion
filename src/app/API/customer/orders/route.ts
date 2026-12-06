import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Not signed in." },
        { status: 401 },
      );
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json(
        { message: "Customer access only." },
        { status: 403 },
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        totalAmount: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        confirmedAt: true,
        cancelledAt: true,
        cancellationReason: true,

        items: {
          select: {
            id: true,
            productName: true,
            quantity: true,
            unitPrice: true,
            selectedSize: true,
            selectedColor: true,
            tailoringStatus: true,
            productionStatus: true,
          },
        },

        shipment: true,
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            method: true,
            createdAt: true,
          },
        },
      },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Customer orders GET error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve your orders." },
      { status: 500 },
    );
  }
}