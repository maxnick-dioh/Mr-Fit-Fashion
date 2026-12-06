import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/csrf";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Not signed in." }, { status: 401 });
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json({ message: "Customer access only." }, { status: 403 });
    }

    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ addresses });
  } catch (error) {
    console.error("Address GET error:", error);
    return NextResponse.json(
      { message: "Unable to retrieve addresses." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    }

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Not signed in." }, { status: 401 });
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json({ message: "Customer access only." }, { status: 403 });
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Invalid request data." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const allowed = [
      "fullName", "phone", "country", "region",
      "city", "street", "postalCode", "isDefault",
    ];

    if (Object.keys(data).some((key) => !allowed.includes(key))) {
      return NextResponse.json({ message: "Unexpected address fields." }, { status: 400 });
    }

    const required = ["fullName", "phone", "country", "region", "city", "street"];

    for (const field of required) {
      if (typeof data[field] !== "string" || !(data[field] as string).trim()) {
        return NextResponse.json(
          { message: `${field} is required.` },
          { status: 400 },
        );
      }
    }

    if (
      data.postalCode !== undefined &&
      data.postalCode !== null &&
      typeof data.postalCode !== "string"
    ) {
      return NextResponse.json({ message: "Invalid postal code." }, { status: 400 });
    }

    if (data.isDefault !== undefined && typeof data.isDefault !== "boolean") {
      return NextResponse.json({ message: "Invalid default address value." }, { status: 400 });
    }

    const addressData = {
      fullName: (data.fullName as string).trim(),
      phone: (data.phone as string).trim(),
      country: (data.country as string).trim(),
      region: (data.region as string).trim(),
      city: (data.city as string).trim(),
      street: (data.street as string).trim(),
      postalCode:
        typeof data.postalCode === "string"
          ? data.postalCode.trim() || null
          : null,
    };

    const address = await prisma.$transaction(async (tx) => {
      const count = await tx.address.count({
        where: { userId: user.id },
      });

      const makeDefault = data.isDefault === true || count === 0;

      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          ...addressData,
          userId: user.id,
          isDefault: makeDefault,
        },
      });
    });

    return NextResponse.json(
      { message: "Address saved successfully.", address },
      { status: 201 },
    );
  } catch (error) {
    console.error("Address POST error:", error);
    return NextResponse.json(
      { message: "Unable to save address." },
      { status: 500 },
    );
  }
}