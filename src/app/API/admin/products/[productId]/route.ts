import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { isSameOriginRequest } from "@/lib/csrf";

type VariantInput = { id?: string; size: string; color?: string; stock: number };

export async function PATCH(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    const auth = await requireAdmin(); if (!auth.authorized) return auth.response;
    const { productId } = await params;
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ message: "Invalid product details." }, { status: 400 });
    const data = body as Record<string, unknown>;
    if (Object.keys(data).length === 1 && typeof data.isActive === "boolean") {
      const updated = await prisma.product.update({ where: { id: productId }, data: { isActive: data.isActive }, include: { variants: { select: { id: true, size: true, color: true, stock: true, reservedStock: true } } } });
      return NextResponse.json({ product: { ...updated, price: Number(updated.price), updatedAt: updated.updatedAt.toISOString() } });
    }
    const allowed = ["name", "description", "price", "image", "category", "isActive", "type", "variants"];
    if (Object.keys(data).some((key) => !allowed.includes(key)) || typeof data.name !== "string" || !data.name.trim() || data.name.length > 120 || typeof data.category !== "string" || !data.category.trim() || data.category.length > 60 || typeof data.price !== "number" || !Number.isFinite(data.price) || data.price < 0 || data.price > 9999999999 || !Array.isArray(data.variants) || data.variants.length < 1 || data.variants.length > 80 || (data.description !== undefined && (typeof data.description !== "string" || data.description.length > 1500)) || (data.image !== undefined && (typeof data.image !== "string" || data.image.length > 1000)) || (data.isActive !== undefined && typeof data.isActive !== "boolean") || (data.type !== undefined && data.type !== "READY_MADE" && data.type !== "CUSTOM_TAILORED")) {
      return NextResponse.json({ message: "Check the product details and variant stock." }, { status: 400 });
    }
    const variants: VariantInput[] = [];
    const keys = new Set<string>();
    for (const candidate of data.variants) {
      if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return NextResponse.json({ message: "Invalid product variant." }, { status: 400 });
      const item = candidate as Record<string, unknown>;
      if (Object.keys(item).some((key) => !["id", "size", "color", "stock"].includes(key)) || (item.id !== undefined && (typeof item.id !== "string" || !item.id)) || typeof item.size !== "string" || !item.size.trim() || item.size.length > 40 || (item.color !== undefined && typeof item.color !== "string") || (typeof item.color === "string" && item.color.length > 40) || typeof item.stock !== "number" || !Number.isInteger(item.stock) || item.stock < 0 || item.stock > 1000000) return NextResponse.json({ message: "Check the size, colour and stock for each variant." }, { status: 400 });
      const normalized = `${item.size.trim().toLowerCase()}|${typeof item.color === "string" ? item.color.trim().toLowerCase() : ""}`;
      if (keys.has(normalized)) return NextResponse.json({ message: "Each size and colour combination must be unique." }, { status: 400 });
      keys.add(normalized);
      variants.push({ id: item.id as string | undefined, size: item.size.trim(), color: typeof item.color === "string" ? item.color.trim() : "", stock: item.stock });
    }
    const current = await prisma.product.findUnique({ where: { id: productId }, include: { variants: { select: { id: true, stock: true, reservedStock: true, size: true, color: true } } } });
    if (!current) return NextResponse.json({ message: "Product not found." }, { status: 404 });
    const currentIds = new Set(current.variants.map((variant) => variant.id));
    if (variants.some((variant) => variant.id && !currentIds.has(variant.id))) return NextResponse.json({ message: "A variant does not belong to this product." }, { status: 400 });
    if (variants.some((variant) => !variant.id && current.variants.some((existing) => `${existing.size.trim().toLowerCase()}|${(existing.color ?? "").trim().toLowerCase()}` === `${variant.size.toLowerCase()}|${variant.color?.toLowerCase() ?? ""}`))) return NextResponse.json({ message: "This size and colour variant already exists." }, { status: 409 });
    const updated = await prisma.$transaction(async (tx) => {
      for (const variant of variants) {
        if (!variant.id) {
          await tx.productVariant.create({ data: { productId, size: variant.size, color: variant.color || null, stock: variant.stock } });
          continue;
        }
        const existing = current.variants.find((item) => item.id === variant.id)!;
        if (variant.stock < existing.reservedStock) throw new Error("Stock cannot be set below the quantity reserved for orders.");
        const identityChanged = existing.size !== variant.size || existing.color !== (variant.color || null);
        if (identityChanged && current.variants.some((item) => item.id !== existing.id && item.size === variant.size && item.color === (variant.color || null))) throw new Error("This size and colour variant already exists.");
        const delta = variant.stock - existing.stock;
        if (delta !== 0) {
          const changed = await tx.$executeRaw`UPDATE "ProductVariant" SET "stock" = ${variant.stock} WHERE "id" = ${existing.id} AND "productId" = ${productId} AND "stock" = ${existing.stock} AND "reservedStock" <= ${variant.stock}`;
          if (changed !== 1) throw new Error("Stock changed while editing. Refresh and try again.");
        }
        await tx.productVariant.update({ where: { id: existing.id }, data: { size: variant.size, color: variant.color || null } });
        if (delta !== 0) await tx.stockMovement.create({ data: { variantId: existing.id, type: "ADJUSTMENT", quantity: Math.abs(delta), reason: `Admin stock adjustment (${delta > 0 ? "+" : ""}${delta})` } });
      }
      return tx.product.update({ where: { id: productId }, data: { name: (data.name as string).trim(), description: typeof data.description === "string" ? data.description.trim() || null : null, price: data.price as number, image: typeof data.image === "string" ? data.image.trim() || null : null, category: (data.category as string).trim(), isActive: data.isActive !== false, type: data.type === "CUSTOM_TAILORED" ? "CUSTOM_TAILORED" : "READY_MADE" }, include: { variants: { select: { id: true, size: true, color: true, stock: true, reservedStock: true } } } });
    });
    return NextResponse.json({ product: { ...updated, price: Number(updated.price), updatedAt: updated.updatedAt.toISOString() } });
  } catch (error) {
    if (error instanceof Error && error.message === "Stock cannot be set below the quantity reserved for orders.") return NextResponse.json({ message: error.message }, { status: 409 });
    if (error instanceof Error && error.message === "This size and colour variant already exists.") return NextResponse.json({ message: error.message }, { status: 409 });
    if (error instanceof Error && error.message === "Stock changed while editing. Refresh and try again.") return NextResponse.json({ message: error.message }, { status: 409 });
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") return NextResponse.json({ message: "Product not found." }, { status: 404 });
    console.error("Admin product update error:", error);
    return NextResponse.json({ message: "Unable to update the product." }, { status: 500 });
  }
}
