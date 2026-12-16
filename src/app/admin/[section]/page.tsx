import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import AdminDashboard from "@/components/AdminDashboard";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { AdminOrder } from "@/components/OrderManagement";
import type { AdminCustomer } from "@/components/CustomerManagement";

const adminSections = new Set([
  "products",
  "orders",
  "customers",
  "tailoring-requests",
  "appointments",
  "addresses",
  "measurements",
  "promotions",
  "analytics",
  "settings",
  "security",
]);

export default function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<main className="admin-app"><div className="admin-content" aria-busy="true">Loading admin section…</div></main>}><AuthenticatedAdminSection params={params} /></Suspense>;
}

async function AuthenticatedAdminSection({ params }: { params: Promise<{ section: string }> }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/account");

  const { section } = await params;
  if (!adminSections.has(section)) notFound();

  const products = section === "products"
    ? await prisma.product.findMany({
        include: { variants: { select: { id: true, size: true, color: true, stock: true, reservedStock: true } } },
        orderBy: { updatedAt: "desc" },
      })
    : undefined;
  const orders = section === "orders"
    ? await prisma.order.findMany({
        include: {
          user: { select: { fullName: true, email: true, phone: true } },
          items: { include: { product: { select: { image: true } } } },
          payments: { include: { refunds: { select: { id: true, amount: true, status: true, reason: true, createdAt: true } } } },
          shipment: true,
          shippingAddress: { select: { fullName: true, phone: true, country: true, region: true, city: true, street: true, postalCode: true } },
        },
        orderBy: { createdAt: "desc" },
      })
    : undefined;

  const orderData: AdminOrder[] | undefined = orders?.map((order) => ({
    id: order.id,
    totalAmount: Number(order.totalAmount),
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    user: order.user,
    items: order.items.map((item) => ({ id: item.id, productName: item.productName, quantity: item.quantity, unitPrice: Number(item.unitPrice), selectedSize: item.selectedSize, selectedColor: item.selectedColor, image: item.product.image })),
    payments: order.payments.map((payment) => ({ id: payment.id, amount: Number(payment.amount), currency: payment.currency, status: payment.status, method: payment.method, createdAt: payment.createdAt.toISOString(), refunds: payment.refunds.map((refund) => ({ id: refund.id, amount: Number(refund.amount), status: refund.status, reason: refund.reason, createdAt: refund.createdAt.toISOString() })) })),
    shipment: order.shipment ? { trackingNumber: order.shipment.trackingNumber, carrier: order.shipment.carrier, status: order.shipment.status, shippedAt: order.shipment.shippedAt?.toISOString() ?? null, deliveredAt: order.shipment.deliveredAt?.toISOString() ?? null } : null,
    shippingAddress: order.shippingAddress,
  }));

  const customerRecords = section === "customers"
    ? await prisma.user.findMany({
        where: { role: "CUSTOMER" },
        select: {
          id: true, fullName: true, email: true, phone: true, role: true, createdAt: true,
          orders: {
            orderBy: { createdAt: "desc" },
            select: {
              id: true, status: true, totalAmount: true, createdAt: true,
              items: { select: { id: true, productName: true, quantity: true } },
              payments: { select: { id: true, amount: true, currency: true, status: true, method: true, refunds: { select: { id: true, amount: true, status: true, reason: true } } } },
            },
          },
          addresses: { orderBy: { createdAt: "desc" }, select: { id: true, fullName: true, phone: true, country: true, region: true, city: true, street: true, postalCode: true, isDefault: true } },
        },
        orderBy: { createdAt: "desc" },
      })
    : undefined;
  const customerData: AdminCustomer[] | undefined = customerRecords?.map((customer) => {
    const orders = customer.orders.map((order) => ({
      id: order.id, status: order.status, totalAmount: Number(order.totalAmount), createdAt: order.createdAt.toISOString(),
      items: order.items,
      payments: order.payments.map((payment) => ({ id: payment.id, amount: Number(payment.amount), currency: payment.currency, status: payment.status, method: payment.method, refunds: payment.refunds.map((refund) => ({ id: refund.id, amount: Number(refund.amount), status: refund.status, reason: refund.reason })) })),
    }));
    const successfulPayments = orders.flatMap((order) => order.payments).filter((payment) => payment.currency === "XAF" && payment.status === "SUCCEEDED");
    const gross = successfulPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const refunds = successfulPayments.flatMap((payment) => payment.refunds).filter((refund) => refund.status === "SUCCEEDED").reduce((sum, refund) => sum + refund.amount, 0);
    return { id: customer.id, fullName: customer.fullName, email: customer.email, phone: customer.phone, role: customer.role, createdAt: customer.createdAt.toISOString(), orders, addresses: customer.addresses, totalSpentXaf: Math.max(0, gross - refunds) };
  });

  const measurementRecords = section === "measurements"
    ? await prisma.measurementProfile.findMany({
        include: { user: { select: { id: true, fullName: true, email: true } } },
        orderBy: { updatedAt: "desc" },
      })
    : undefined;
  const measurementData = measurementRecords?.map((profile) => ({
    id: profile.id,
    name: profile.name,
    unit: profile.unit,
    updatedAt: profile.updatedAt.toISOString(),
    customer: profile.user,
    values: {
      fullHeight: profile.fullHeight === null ? null : Number(profile.fullHeight),
      neck: profile.neck === null ? null : Number(profile.neck),
      shoulders: profile.shoulders === null ? null : Number(profile.shoulders),
      chest: profile.chest === null ? null : Number(profile.chest),
      bust: profile.bust === null ? null : Number(profile.bust),
      waist: profile.waist === null ? null : Number(profile.waist),
      hips: profile.hips === null ? null : Number(profile.hips),
      sleeve: profile.sleeve === null ? null : Number(profile.sleeve),
      inseam: profile.inseam === null ? null : Number(profile.inseam),
      outseam: profile.outseam === null ? null : Number(profile.outseam),
    },
  }));

  if (section === "tailoring-requests") {
    const records = await prisma.orderItem.findMany({
      where: { product: { type: "CUSTOM_TAILORED" } },
      include: {
        order: { include: { user: { select: { fullName: true, email: true, phone: true } } } },
        product: { select: { category: true } },
        measurementProfile: { include: { photos: true } },
        referencePhotos: true,
      },
      orderBy: { order: { createdAt: "desc" } },
    });
    const requests = records.map((item) => ({
      id: item.id, orderId: item.orderId, requestDate: item.order.createdAt.toISOString(),
      customer: item.order.user, productName: item.productName, serviceType: item.product.category,
      selectedSize: item.selectedSize, selectedColor: item.selectedColor, tailoringNotes: item.tailoringNotes,
      tailoringStatus: item.tailoringStatus, productionStatus: item.productionStatus,
      orderStatus: item.order.status, profile: item.measurementProfile ? {
        id: item.measurementProfile.id, name: item.measurementProfile.name, unit: item.measurementProfile.unit,
        updatedAt: item.measurementProfile.updatedAt.toISOString(),
        measurements: Object.fromEntries(Object.entries({
          fullHeight: item.measurementProfile.fullHeight, neck: item.measurementProfile.neck,
          shoulders: item.measurementProfile.shoulders, chest: item.measurementProfile.chest,
          bust: item.measurementProfile.bust, waist: item.measurementProfile.waist,
          hips: item.measurementProfile.hips, sleeve: item.measurementProfile.sleeve,
          inseam: item.measurementProfile.inseam, outseam: item.measurementProfile.outseam,
        }).filter(([, value]) => value !== null).map(([key, value]) => [key, Number(value)])),
        photos: item.measurementProfile.photos.map((photo) => ({ id: photo.id, imageUrl: photo.imageUrl, description: photo.description })),
      } : null,
      referencePhotos: item.referencePhotos.map((photo) => ({ id: photo.id, imageUrl: photo.imageUrl, description: photo.description })),
    }));
    return <AdminDashboard adminName={user.fullName} adminEmail={user.email} section={section} tailoringRequests={requests} />;
  }

  return <AdminDashboard adminName={user.fullName} adminEmail={user.email} section={section} customers={customerData} orders={orderData} measurementProfiles={measurementData} products={products?.map((product) => ({
    id: product.id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    image: product.image,
    category: product.category,
    isActive: product.isActive,
    type: product.type,
    updatedAt: product.updatedAt.toISOString(),
    variants: product.variants,
  }))} />;
}
