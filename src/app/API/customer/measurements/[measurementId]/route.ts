import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/csrf";

const measurementFields = [
  "fullHeight",
  "neck",
  "shoulders",
  "chest",
  "bust",
  "waist",
  "hips",
  "sleeve",
  "inseam",
  "outseam",
] as const;

type Context = {
  params: Promise<{ measurementId: string }>;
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

    const { measurementId } = await params;

   const existing = await prisma.measurementProfile.findFirst({
      where: { id: measurementId, userId: user.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ message: "Measurement profile not found." }, { status: 404 });
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Invalid request data." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const allowed = ["name", "unit", ...measurementFields];

    if (
      Object.keys(data).length === 0 ||
      Object.keys(data).some((key) => !allowed.includes(key))
    ) {
      return NextResponse.json({ message: "Invalid measurement fields." }, { status: 400 });
    }

    const updateData: Record<string, string | number | null> = {};

    if ("name" in data) {
      if (typeof data.name !== "string" || data.name.trim().length < 2 || data.name.trim().length > 80) {
        return NextResponse.json({ message: "Measurement name must be between 2 and 80 characters." }, { status: 400 });
      }
      updateData.name = data.name.trim();
    }

    if ("unit" in data) {
      if (data.unit !== "CM" && data.unit !== "IN") {
        return NextResponse.json({ message: "Unit must be CM or IN." }, { status: 400 });
      }
      updateData.unit = data.unit;
    }

    for (const field of measurementFields) {
      if (!(field in data)) continue;

      const value = data[field];

      if (value === null || value === "") {
        updateData[field] = null;
        continue;
      }

      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value <= 0 ||
        value > 500
      ) {
        return NextResponse.json(
          { message: `${field} must be a number greater than 0 and no more than 500.` },
          { status: 400 },
        );
      }

      updateData[field] = value;
    }

    const measurement = await prisma.measurementProfile.update({
      where: { id: measurementId },
      data: updateData,
      select: {
        id: true,
        name: true,
        unit: true,
        fullHeight: true,
        neck: true,
        shoulders: true,
        chest: true,
        bust: true,
        waist: true,
        hips: true,
        sleeve: true,
        inseam: true,
        outseam: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      message: "Measurements updated successfully.",
      measurement,
    });
  } catch (error) {
    console.error("Measurements PATCH error:", error);
    return NextResponse.json(
      { message: "Unable to update measurements." },
      { status: 500 },
    );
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

    const { measurementId } = await params;

    const existing = await prisma.measurementProfile.findFirst({
      where: { id: measurementId, userId: user.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ message: "Measurement profile not found." }, { status: 404 });
    }

    await prisma.measurementProfile.delete({
      where: { id: measurementId },
      select: {id: true},
    });

    return NextResponse.json({ message: "Measurement profile deleted successfully." });
  } catch (error) {
    console.error("Measurements DELETE error:", error);
    return NextResponse.json(
      { message: "Unable to delete measurements." },
      { status: 500 },
    );
  }
}