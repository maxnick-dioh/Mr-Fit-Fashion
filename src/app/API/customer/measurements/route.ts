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

type MeasurementField = (typeof measurementFields)[number];

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ message: "Not signed in." }, { status: 401 });
    }

    if (user.role !== "CUSTOMER") {
      return NextResponse.json({ message: "Customer access only." }, { status: 403 });
    }

    const measurements = await prisma.measurementProfile.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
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
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ measurements });
  } catch (error) {
    console.error("Measurements GET error:", error);
    return NextResponse.json(
      { message: "Unable to retrieve measurements." },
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
    const allowed = ["name", "unit", ...measurementFields];

    if (Object.keys(data).some((key) => !allowed.includes(key))) {
      return NextResponse.json({ message: "Unexpected measurement fields." }, { status: 400 });
    }

    const name = data.name === undefined ? "My Measurements" : data.name;
    const unit = data.unit === undefined ? "CM" : data.unit;

    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
      return NextResponse.json({ message: "Measurement name must be between 2 and 80 characters." }, { status: 400 });
    }

    if (unit !== "CM" && unit !== "IN") {
      return NextResponse.json({ message: "Unit must be CM or IN." }, { status: 400 });
    }

    const values: Record<MeasurementField, number | null> = {
      fullHeight: null,
      neck: null,
      shoulders: null,
      chest: null,
      bust: null,
      waist: null,
      hips: null,
      sleeve: null,
      inseam: null,
      outseam: null,
    };

    for (const field of measurementFields) {
      if (data[field] === undefined || data[field] === null || data[field] === "") {
        continue;
      }

      const value = data[field];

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

      values[field] = value;
    }

    const measurement = await prisma.measurementProfile.create({
      data: {
        userId: user.id,
        name: name.trim(),
        unit,
        ...values,
      },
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

    return NextResponse.json(
      { message: "Measurements saved successfully.", measurement },
      { status: 201 },
    );
  } catch (error) {
    console.error("Measurements POST error:", error);
    return NextResponse.json(
      { message: "Unable to save measurements." },
      { status: 500 },
    );
  }
}