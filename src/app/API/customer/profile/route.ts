import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isSameOriginRequest } from "@/lib/csrf";

// GET: Retrieve the authenticated customer's profile.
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

    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        updatedAt: true,

        addresses: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            fullName: true,
            phone: true,
            country: true,
            region: true,
            city: true,
            street: true,
            postalCode: true,
            isDefault: true,
          },
        },

        measurementProfiles: {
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
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { message: "Customer profile not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Customer profile GET error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve customer profile." },
      { status: 500 },
    );
  }
}

// PATCH: Update the customer's name and phone number.
export async function PATCH(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { message: "Invalid request origin." },
        { status: 403 },
      );
    }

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

    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { message: "Invalid request data." },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;
    const allowedFields = ["fullName", "phone"];

    if (
      Object.keys(data).some((key) => !allowedFields.includes(key)) ||
      !allowedFields.some((key) => key in data)
    ) {
      return NextResponse.json(
        { message: "Only fullName and phone can be updated." },
        { status: 400 },
      );
    }

    const updateData: {
      fullName?: string;
      phone?: string | null;
    } = {};

    if ("fullName" in data) {
      if (typeof data.fullName !== "string") {
        return NextResponse.json(
          { message: "Full name must be text." },
          { status: 400 },
        );
      }

      const fullName = data.fullName.trim();

      if (fullName.length < 2 || fullName.length > 100) {
        return NextResponse.json(
          { message: "Full name must be between 2 and 100 characters." },
          { status: 400 },
        );
      }

      updateData.fullName = fullName;
    }

    if ("phone" in data) {
      if (
        data.phone !== null &&
        typeof data.phone !== "string"
      ) {
        return NextResponse.json(
          { message: "Phone number must be text or null." },
          { status: 400 },
        );
      }

      const phone =
        typeof data.phone === "string" ? data.phone.trim() : "";

      if (phone.length > 30) {
        return NextResponse.json(
          { message: "Phone number is too long." },
          { status: 400 },
        );
      }

      updateData.phone = phone || null;
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      message: "Customer profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Customer profile PATCH error:", error);

    return NextResponse.json(
      { message: "Unable to update customer profile." },
      { status: 500 },
    );
  }
}