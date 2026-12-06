import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/csrf";

type Context = {
  params: Promise<{ addressId: string }>;
};

export async function PATCH(request: Request, { params }: Context) {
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

    const { addressId } = await params;
    const existing = await prisma.address.findFirst({
      where: { id: addressId, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ message: "Address not found." }, { status: 404 });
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

    if (
      Object.keys(data).length === 0 ||
      Object.keys(data).some((key) => !allowed.includes(key))
    ) {
      return NextResponse.json({ message: "Invalid address fields." }, { status: 400 });
    }

    const updateData: Record<string, string | boolean | null> = {};

    for (const field of ["fullName", "phone", "country", "region", "city", "street"]) {
      if (field in data) {
        if (typeof data[field] !== "string" || !(data[field] as string).trim()) {
          return NextResponse.json({ message: `${field} is required.` }, { status: 400 });
        }
        updateData[field] = (data[field] as string).trim();
      }
    }

    if ("postalCode" in data) {
      if (data.postalCode !== null && typeof data.postalCode !== "string") {
        return NextResponse.json({ message: "Invalid postal code." }, { status: 400 });
      }
      updateData.postalCode =
        typeof data.postalCode === "string" ? data.postalCode.trim() || null : null;
    }

    if ("isDefault" in data) {
      if (typeof data.isDefault !== "boolean") {
        return NextResponse.json({ message: "Invalid default address value." }, { status: 400 });
      }
      updateData.isDefault = data.isDefault;
    }

    const address = await prisma.$transaction(async (tx) => {
      if (data.isDefault === true) {
        await tx.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id: addressId },
        data: updateData,
      });
    });

    return NextResponse.json({ message: "Address updated.", address });
  } catch (error) {
    console.error("Address PATCH error:", error);
    return NextResponse.json({ message: "Unable to update address." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    if (!isSameOriginRequest(_request)) {
      return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    }

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Not signed in." }, { status: 401 });
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json({ message: "Customer access only." }, { status: 403 });
    }

    const { addressId } = await params;

    const address = await prisma.address.findFirst({
      where: { id: addressId, userId: user.id },
    });

    if (!address) {
      return NextResponse.json({ message: "Address not found." }, { status: 404 });
    }

    await prisma.address.delete({
      where: { id: addressId },
    });

    return NextResponse.json({ message: "Address deleted successfully." });
  } catch (error) {
    console.error("Address DELETE error:", error);
    return NextResponse.json({ message: "Unable to delete address." }, { status: 500 });
  }
}