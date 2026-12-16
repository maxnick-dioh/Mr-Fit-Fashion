import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { isSameOriginRequest } from "@/lib/csrf";

type VariantInput = { id?: string; size: string; color?: string; stock: number };
type ProductInput = { name: string; description?: string; price: number; image?: string; category: string; isActive?: boolean; type?: "READY_MADE" | "CUSTOM_TAILORED"; variants: VariantInput[] };

function parseInput(value: unknown): ProductInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const allowed = ["name", "description", "price", "image", "category", "isActive", "type", "variants"];
  if (Object.keys(data).some((key) => !allowed.includes(key))) return null;
  if (typeof data.name !== "string" || !data.name.trim() || data.name.length > 120 || typeof data.category !== "string" || !data.category.trim() || data.category.length > 60) return null;
  if (typeof data.price !== "number" || !Number.isFinite(data.price) || data.price < 0 || data.price > 9999999999) return null;
  if (data.description !== undefined && typeof data.description !== "string") return null;
  if (typeof data.description === "string" && data.description.length > 1500) return null;
  if (data.image !== undefined && typeof data.image !== "string") return null;
  if (typeof data.image === "string" && data.image.length > 1000) return null;
  if (data.isActive !== undefined && typeof data.isActive !== "boolean") return null;
  if (data.type !== undefined && data.type !== "READY_MADE" && data.type !== "CUSTOM_TAILORED") return null;
  if (!Array.isArray(data.variants) || data.variants.length < 1 || data.variants.length > 80) return null;
  const variants: VariantInput[] = [];
  const keys = new Set<string>();
  for (const candidate of data.variants) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return null;
    const item = candidate as Record<string, unknown>;
    if (Object.keys(item).some((key) => !["id", "size", "color", "stock"].includes(key))) return null;
    if (item.id !== undefined && (typeof item.id !== "string" || !item.id)) return null;
    if (typeof item.size !== "string" || !item.size.trim() || item.size.length > 40) return null;
    if (item.color !== undefined && typeof item.color !== "string") return null;
    if (typeof item.color === "string" && item.color.length > 40) return null;
    if (typeof item.stock !== "number" || !Number.isInteger(item.stock) || item.stock < 0 || item.stock > 1000000) return null;
    const normalized = `${item.size.trim().toLowerCase()}|${typeof item.color === "string" ? item.color.trim().toLowerCase() : ""}`;
    if (keys.has(normalized)) return null;
    keys.add(normalized);
    variants.push({ id: item.id as string | undefined, size: item.size.trim(), color: typeof item.color === "string" ? item.color.trim() : "", stock: item.stock });
  }
  return { name: data.name.trim(), description: typeof data.description === "string" ? data.description.trim() : "", price: data.price, image: typeof data.image === "string" ? data.image.trim() : "", category: data.category.trim(), isActive: data.isActive !== false, type: data.type === "CUSTOM_TAILORED" ? "CUSTOM_TAILORED" : "READY_MADE", variants };
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    const auth = await requireAdmin(); if (!auth.authorized) return auth.response;
    const input = parseInput(await request.json());
    if (!input) return NextResponse.json({ message: "Check the product details and variant stock." }, { status: 400 });
    if (input.variants.some((variant) => variant.id)) return NextResponse.json({ message: "New products cannot reference existing variants." }, { status: 400 });
    const product = await prisma.product.create({ data: {
      name: input.name, description: input.description || null, price: input.price, image: input.image || null,
      category: input.category, isActive: input.isActive, type: input.type,
      variants: { create: input.variants.map((variant) => ({ size: variant.size, color: variant.color || null, stock: variant.stock })) },
    }, include: { variants: { select: { id: true, size: true, color: true, stock: true, reservedStock: true } } } });
    return NextResponse.json({ product: { ...product, price: Number(product.price), updatedAt: product.updatedAt.toISOString() } }, { status: 201 });
  } catch (error) {
    console.error("Admin product create error:", error);
    return NextResponse.json({ message: "Unable to add the product." }, { status: 500 });
  }
}
