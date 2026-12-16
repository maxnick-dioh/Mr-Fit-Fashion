"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";

type PromotionStatus = "Active" | "Scheduled" | "Expired" | "Draft" | "Disabled";
type PromotionType = "Seasonal" | "VIP" | "Shipping" | "First Order" | "Flash Sale";
type DiscountKind = "percentage" | "fixed" | "free-shipping";
type Promotion = {
  id: string;
  title: string;
  code: string;
  description: string;
  type: PromotionType;
  discountKind: DiscountKind;
  discountValue: number;
  minimumOrder: number | null;
  maximumDiscount: number | null;
  products: string[];
  categories: string[];
  eligibility: string;
  startDate: string;
  endDate: string;
  usageLimit: number | null;
  perCustomer: number;
  usage: number;
  status: PromotionStatus;
  imageData: string | null;
};
type PromotionDraft = Omit<Promotion, "id" | "usage"> & { id?: string; usage?: number; imageFileName?: string };
type SortKey = "title" | "type" | "discountValue" | "startDate" | "endDate" | "status" | "usage";
type DateFilter = "all" | "30" | "90" | "365";

const typeOptions: PromotionType[] = ["Seasonal", "VIP", "Shipping", "First Order", "Flash Sale"];
const statuses: PromotionStatus[] = ["Active", "Scheduled", "Expired", "Draft", "Disabled"];
const blankDraft = (): PromotionDraft => ({
  title: "",
  code: "",
  description: "",
  type: "Seasonal",
  discountKind: "percentage",
  discountValue: 10,
  minimumOrder: null,
  maximumDiscount: null,
  products: [],
  categories: [],
  eligibility: "all",
  startDate: "",
  endDate: "",
  usageLimit: null,
  perCustomer: 1,
  status: "Draft",
  imageData: null,
  imageFileName: "",
});

const DEMO_REFERENCE_DATE = "2026-12-16";

function daysFromReference(days: number) {
  const date = new Date(`${DEMO_REFERENCE_DATE}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function currentDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createSamplePromotions(): Promotion[] {
  return [
    { id: "sample-black-friday", title: "Black Friday Sale", code: "BLACK50", description: "Up to 50% off on selected items", type: "Seasonal", discountKind: "percentage", discountValue: 50, minimumOrder: null, maximumDiscount: null, products: [], categories: ["Suits", "Shirts"], eligibility: "all", startDate: daysFromReference(-18), endDate: daysFromReference(4), usageLimit: null, perCustomer: 1, usage: 1248, status: "Active", imageData: null },
    { id: "sample-new-year", title: "New Year Special", code: "NEWYEAR30", description: "Start the year in style", type: "Seasonal", discountKind: "percentage", discountValue: 30, minimumOrder: null, maximumDiscount: null, products: [], categories: ["Ready to wear"], eligibility: "all", startDate: daysFromReference(-15), endDate: daysFromReference(16), usageLimit: null, perCustomer: 2, usage: 892, status: "Active", imageData: null },
    { id: "sample-vip", title: "VIP Exclusive Offer", code: "VIP25", description: "For our valued customers", type: "VIP", discountKind: "percentage", discountValue: 25, minimumOrder: null, maximumDiscount: null, products: [], categories: [], eligibility: "vip", startDate: daysFromReference(4), endDate: daysFromReference(15), usageLimit: 250, perCustomer: 1, usage: 0, status: "Scheduled", imageData: null },
    { id: "sample-shipping", title: "Free Shipping", code: "SHIPFREE", description: "Free delivery on orders over 100,000 FCFA", type: "Shipping", discountKind: "free-shipping", discountValue: 0, minimumOrder: 100000, maximumDiscount: null, products: [], categories: [], eligibility: "all", startDate: daysFromReference(-31), endDate: daysFromReference(-1), usageLimit: null, perCustomer: 1, usage: 12450, status: "Expired", imageData: null },
    { id: "sample-welcome", title: "Welcome Discount", code: "WELCOME15", description: "A first-order offer for new customers", type: "First Order", discountKind: "percentage", discountValue: 15, minimumOrder: null, maximumDiscount: null, products: [], categories: [], eligibility: "first-order", startDate: daysFromReference(-45), endDate: daysFromReference(-16), usageLimit: null, perCustomer: 1, usage: 2108, status: "Expired", imageData: null },
    { id: "sample-flash", title: "Flash Deal", code: "FLASH40", description: "Limited time offer", type: "Flash Sale", discountKind: "percentage", discountValue: 40, minimumOrder: null, maximumDiscount: null, products: [], categories: [], eligibility: "all", startDate: daysFromReference(-6), endDate: daysFromReference(2), usageLimit: 1000, perCustomer: 1, usage: 723, status: "Active", imageData: null },
  ];
}

function Glyph({ name, size = 17 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    percent: <><path d="m19 5-14 14" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
    gift: <><rect x="3" y="9" width="18" height="12" rx="1" /><path d="M12 9v12M3 13h18M12 9H7a2.5 2.5 0 1 1 2.5-2.5C9.5 8 12 9 12 9Zm0 0h5a2.5 2.5 0 1 0-2.5-2.5C14.5 8 12 9 12 9Z" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    expired: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 5 5" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    edit: <><path d="m4 16-.8 4.8L8 20l11-11-4-4L4 16Z" /><path d="m13.5 6.5 4 4" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    clear: <><path d="M20 7v5h-5" /><path d="M19 12a7 7 0 1 1-2-5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    arrowLeft: <path d="m15 18-6-6 6-6" />,
    arrowRight: <path d="m9 18 6-6-6-6" />,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    trash: <><path d="M3 6h18m-2 0-1 14H6L5 6m3 0V4h8v2m-6 4v6m4-6v6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    tag: <><path d="M20 13 13 20 3 10V4h6l11 9Z" /><circle cx="7.5" cy="7.5" r="1" /></>,
    filter: <><path d="M4 6h16M7 12h10m-7 6h4" /></>,
    warning: <><path d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.tag}</svg>;
}

function formatDate(value: string) {
  if (!value) return "—";
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function discountLabel(promotion: Promotion | PromotionDraft) {
  if (promotion.discountKind === "free-shipping") return "Free Shipping";
  if (promotion.discountKind === "fixed") return `${promotion.discountValue.toLocaleString()} FCFA OFF`;
  return `${promotion.discountValue}% OFF`;
}

function statusFromDates(startDate: string, endDate: string): PromotionStatus {
  const today = currentDate();
  if (startDate > today) return "Scheduled";
  if (endDate < today) return "Expired";
  return "Active";
}

function dateRangeMatches(promotion: Promotion, range: DateFilter, today: string) {
  if (range === "all") return true;
  const [year, month, day] = today.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day - Number(range)));
  const cutoff = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
  return promotion.startDate <= today && promotion.endDate >= cutoff;
}

function thumbnailClass(type: PromotionType) {
  return `promotion-thumbnail promotion-thumbnail-${type.toLowerCase().replaceAll(" ", "-")}`;
}

function typeClass(type: PromotionType) {
  return `promotion-type promotion-type-${type.toLowerCase().replaceAll(" ", "-")}`;
}

export default function PromotionsManagement() {
  const [promotions, setPromotions] = useState<Promotion[]>(createSamplePromotions);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [today] = useState(currentDate);
  const [sortKey, setSortKey] = useState<SortKey>("startDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draft, setDraft] = useState<PromotionDraft | null>(null);
  const [details, setDetails] = useState<Promotion | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");

  const stats = useMemo(() => ({
    total: promotions.length,
    active: promotions.filter((promotion) => promotion.status === "Active").length,
    scheduled: promotions.filter((promotion) => promotion.status === "Scheduled").length,
    expired: promotions.filter((promotion) => promotion.status === "Expired").length,
  }), [promotions]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return promotions.filter((promotion) => {
      const matchesText = !needle || `${promotion.title} ${promotion.code} ${promotion.description}`.toLowerCase().includes(needle);
      const matchesStatus = statusFilter === "all" || promotion.status.toLowerCase() === statusFilter;
      const matchesType = typeFilter === "all" || promotion.type.toLowerCase().replaceAll(" ", "-") === typeFilter;
      return matchesText && matchesStatus && matchesType && dateRangeMatches(promotion, dateFilter, today);
    }).sort((left, right) => {
      let comparison: number;
      if (sortKey === "discountValue" || sortKey === "usage") comparison = Number(left[sortKey]) - Number(right[sortKey]);
      else comparison = String(left[sortKey]).localeCompare(String(right[sortKey]));
      return comparison * (sortDirection === "asc" ? 1 : -1);
    });
  }, [promotions, query, statusFilter, typeFilter, dateFilter, sortKey, sortDirection, today]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visiblePromotions = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const allVisibleSelected = visiblePromotions.length > 0 && visiblePromotions.every((promotion) => selectedIds.includes(promotion.id));
  const activeCount = promotions.filter((promotion) => promotion.status === "Active").length;
  const scheduledCount = promotions.filter((promotion) => promotion.status === "Scheduled").length;
  const expiredCount = promotions.filter((promotion) => promotion.status === "Expired").length;

  function resetPage() {
    setPage(1);
    setSelectedIds([]);
  }

  function clearFilters() {
    setQuery("");
    setStatusFilter("all");
    setTypeFilter("all");
    setDateFilter("all");
    resetPage();
    setNotice("Filters cleared.");
  }

  function startCreate() {
    setEditingId(null);
    setFormError("");
    setDraft(blankDraft());
  }

  function startEdit(promotion: Promotion) {
    setEditingId(promotion.id);
    setFormError("");
    setDraft({ ...promotion, products: [...promotion.products], categories: [...promotion.categories], imageFileName: "" });
  }

  function closeEditor() {
    setDraft(null);
    setEditingId(null);
    setFormError("");
  }

  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || !draft) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Select an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setFormError("The selected image could not be previewed.");
        return;
      }
      const imageData = reader.result;
      setDraft((current) => current ? { ...current, imageData, imageFileName: file.name } : current);
      setFormError("");
    };
    reader.onerror = () => setFormError("The selected image could not be read.");
    reader.readAsDataURL(file);
  }

  function savePromotion(mode: "draft" | "publish" | "save") {
    if (!draft) return;
    const normalizedCode = draft.code.trim().toUpperCase();
    if (normalizedCode && promotions.some((promotion) => promotion.code.toUpperCase() === normalizedCode && promotion.id !== editingId)) {
      setFormError("That promotion code is already in use.");
      return;
    }
    if (mode !== "draft" && (!draft.title.trim() || !draft.description.trim() || !normalizedCode)) {
      setFormError("Enter a title, description and promotion code.");
      return;
    }
    if (draft.endDate && draft.startDate && draft.endDate < draft.startDate) {
      setFormError("The end date must be on or after the start date.");
      return;
    }
    const status: PromotionStatus = mode === "draft" ? "Draft" : mode === "publish" ? statusFromDates(draft.startDate, draft.endDate) : draft.status;
    const saved: Promotion = {
      ...draft,
      id: editingId ?? `local-${Date.now()}`,
      title: draft.title.trim(),
      code: normalizedCode,
      description: draft.description.trim(),
      discountValue: draft.discountKind === "free-shipping" ? 0 : Number(draft.discountValue),
      minimumOrder: draft.minimumOrder === null ? null : Number(draft.minimumOrder),
      maximumDiscount: draft.maximumDiscount === null ? null : Number(draft.maximumDiscount),
      usageLimit: draft.usageLimit === null ? null : Number(draft.usageLimit),
      perCustomer: Number(draft.perCustomer),
      products: draft.products.map((item) => item.trim()).filter(Boolean),
      categories: draft.categories.map((item) => item.trim()).filter(Boolean),
      status,
      usage: draft.usage ?? 0,
    };

    setPromotions((current) => editingId
      ? current.map((promotion) => promotion.id === editingId ? saved : promotion)
      : [saved, ...current]);
    setDraft(null);
    setEditingId(null);
    setFormError("");
    setNotice(`${saved.title} ${editingId ? "updated" : mode === "draft" ? "saved as a draft" : "created"} in this browser session only. It was not sent to a server.`);
    setPage(1);
    setSelectedIds([]);
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDirection((direction) => direction === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDirection("asc");
    }
  }

  function toggleSelection(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  function toggleVisibleSelection(checked: boolean) {
    const visibleIds = visiblePromotions.map((promotion) => promotion.id);
    setSelectedIds((current) => checked
      ? [...new Set([...current, ...visibleIds])]
      : current.filter((id) => !visibleIds.includes(id)));
  }

  function bulkSetStatus(status: "Active" | "Disabled") {
    if (!selectedIds.length) return;
    setPromotions((current) => current.map((promotion) => selectedIds.includes(promotion.id) ? { ...promotion, status: status === "Active" ? statusFromDates(promotion.startDate, promotion.endDate) : status } : promotion));
    setNotice(`${selectedIds.length} promotion${selectedIds.length === 1 ? "" : "s"} ${status === "Active" ? "enabled" : "disabled"} in this browser session only.`);
    setSelectedIds([]);
  }

  function bulkDelete() {
    if (!selectedIds.length || !window.confirm(`Delete ${selectedIds.length} selected promotion${selectedIds.length === 1 ? "" : "s"} from this page? This cannot be undone in the current session.`)) return;
    setPromotions((current) => current.filter((promotion) => !selectedIds.includes(promotion.id)));
    setNotice(`${selectedIds.length} promotion${selectedIds.length === 1 ? "" : "s"} removed from this browser session.`);
    setSelectedIds([]);
    setPage(1);
  }

  function duplicatePromotion(promotion: Promotion) {
    const codeRoot = promotion.code.slice(0, 28);
    let copyCode = `${codeRoot}-COPY`;
    let suffix = 2;
    while (promotions.some((item) => item.code.toUpperCase() === copyCode.toUpperCase())) {
      copyCode = `${codeRoot}-COPY-${suffix}`;
      suffix += 1;
    }
    const duplicate: Promotion = {
      ...promotion,
      id: `local-${Date.now()}`,
      title: `${promotion.title} (Copy)`,
      code: copyCode,
      status: "Draft",
      usage: 0,
    };
    setPromotions((current) => [duplicate, ...current]);
    setNotice(`${duplicate.title} added as a draft in this browser session.`);
    setPage(1);
    setOpenMenuId(null);
  }

  function setPromotionStatus(promotion: Promotion, status: PromotionStatus) {
    const nextStatus = status === "Active" ? statusFromDates(promotion.startDate, promotion.endDate) : status;
    setPromotions((current) => current.map((item) => item.id === promotion.id ? { ...item, status: nextStatus } : item));
    setNotice(`${promotion.title} set to ${nextStatus.toLowerCase()} in this browser session.`);
    setOpenMenuId(null);
  }

  function deletePromotion(promotion: Promotion) {
    if (!window.confirm(`Delete “${promotion.title}” from this page? This cannot be undone in the current session.`)) return;
    setPromotions((current) => current.filter((item) => item.id !== promotion.id));
    setSelectedIds((current) => current.filter((id) => id !== promotion.id));
    setNotice(`${promotion.title} removed from this browser session.`);
    setOpenMenuId(null);
  }

  function openPromotionDetails(promotion: Promotion) {
    setDetails(promotion);
    setOpenMenuId(null);
  }

  function renderPromotionActions(promotion: Promotion) {
    return <div className="promotion-row-actions">
      <button type="button" aria-label={`View ${promotion.title}`} title="View promotion" onClick={() => openPromotionDetails(promotion)}><Glyph name="eye" size={16} /></button>
      <button type="button" aria-label={`Edit ${promotion.title}`} title="Edit promotion" onClick={() => startEdit(promotion)}><Glyph name="edit" size={15} /></button>
      <div className="promotion-more-wrap">
        <button type="button" aria-label={`More actions for ${promotion.title}`} aria-expanded={openMenuId === promotion.id} title="More actions" onClick={() => setOpenMenuId((current) => current === promotion.id ? null : promotion.id)}><Glyph name="more" size={17} /></button>
        {openMenuId === promotion.id && <div className="promotion-more-menu" role="menu">
          <button type="button" role="menuitem" onClick={() => duplicatePromotion(promotion)}><Glyph name="copy" size={14} />Duplicate</button>
          <button type="button" role="menuitem" onClick={() => setPromotionStatus(promotion, promotion.status === "Disabled" ? "Active" : "Disabled")}><Glyph name="check" size={14} />{promotion.status === "Disabled" ? "Enable" : "Disable"}</button>
          <button type="button" role="menuitem" className="danger" onClick={() => deletePromotion(promotion)}><Glyph name="trash" size={14} />Delete</button>
        </div>}
      </div>
    </div>;
  }

  function renderPromotionSummary(promotion: Promotion) {
    return <div className="promotion-name-cell">
      <span className={thumbnailClass(promotion.type)} aria-hidden="true">{promotion.imageData ? <Image src={promotion.imageData} alt="" width={52} height={52} unoptimized /> : <small>{promotion.type === "First Order" ? "WELCOME" : promotion.type === "Shipping" ? "FREE SHIP" : promotion.type === "Flash Sale" ? "FLASH" : promotion.type === "VIP" ? "VIP" : promotion.title.split(" ").map((word) => word[0]).join("").slice(0, 5).toUpperCase()}</small>}</span>
      <span className="promotion-name-copy"><strong>{promotion.title}</strong><small>{promotion.description}</small><small className="promotion-code">Code: {promotion.code}</small></span>
    </div>;
  }

  const statsCards = [
    { label: "Total Promotions", value: stats.total, icon: "percent", tone: "dark" },
    { label: "Active Promotions", value: stats.active, icon: "gift", tone: "gold" },
    { label: "Scheduled Promotions", value: stats.scheduled, icon: "clock", tone: "dark" },
    { label: "Expired Promotions", value: stats.expired, icon: "expired", tone: "gold" },
  ] as const;

  return <section className="admin-section-page promotions-page">
    <header className="product-banner promotions-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · CAMPAIGNS</p><h1>Promotions Management</h1><p>Create and manage promotions, discounts and special offers.</p></div><span className="product-wordmark">Louiso Culture<small>Style. Quality. You.</small></span></header>
    <p className="promotions-data-note" role="note"><Glyph name="warning" size={14} />Preview dataset only. No promotions API or server-side persistence is available; edits are kept in this page session.</p>

    <div className="promotion-summary" aria-label="Promotion summary">
      {statsCards.map((card, index) => <article className={`promotion-stat ${card.tone}`} key={card.label}>
        <span className="promotion-stat-icon"><Glyph name={card.icon} size={22} /></span>
        <div className="promotion-stat-copy"><small>{card.label}</small><strong>{card.value.toLocaleString()}</strong><span className="promotion-stat-change">{index === 0 ? `${activeCount} active · ${scheduledCount} scheduled · ${expiredCount} expired` : "— · no historical comparison data"}</span></div>
        <svg className="promotion-sparkline" viewBox="0 0 94 42" aria-hidden="true"><path d="M2 35 17 31 27 33 39 22 51 27 61 19 70 21 81 10 92 5" /><circle cx="92" cy="5" r="2" /></svg>
      </article>)}
    </div>

    <section className="admin-panel promotions-panel" aria-label="Promotions list">
      <div className="promotions-toolbar">
        <label className="promotion-search"><Glyph name="search" size={17} /><span className="admin-sr-only">Search promotions</span><input value={query} onChange={(event) => { setQuery(event.target.value); resetPage(); }} placeholder="Search by title, code or description…" /></label>
        <label className="promotion-select"><span className="admin-sr-only">Filter by status</span><select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); resetPage(); }}><option value="all">All Statuses</option>{statuses.map((status) => <option key={status} value={status.toLowerCase()}>{status}</option>)}</select><Glyph name="chevron" size={14} /></label>
        <label className="promotion-select"><span className="admin-sr-only">Filter by promotion type</span><select value={typeFilter} onChange={(event) => { setTypeFilter(event.target.value); resetPage(); }}><option value="all">All Types</option>{typeOptions.map((type) => <option key={type} value={type.toLowerCase().replaceAll(" ", "-")}>{type}</option>)}</select><Glyph name="chevron" size={14} /></label>
        <label className="promotion-select promotion-date-select"><span className="admin-sr-only">Filter by date</span><select value={dateFilter} onChange={(event) => { setDateFilter(event.target.value as DateFilter); resetPage(); }}><option value="all">All Dates</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option><option value="365">Last 12 Months</option></select><Glyph name="chevron" size={14} /></label>
        <button type="button" className="promotion-button secondary clear-filter-button" onClick={clearFilters}><Glyph name="clear" size={15} />Clear Filters</button>
        <button type="button" className="promotion-button primary create-promotion-button" onClick={startCreate}><Glyph name="plus" size={16} />Create Promotion</button>
      </div>

      {notice && <p className="promotion-notice" role="status">{notice}</p>}
      {selectedIds.length > 0 && <div className="promotion-bulk-bar"><strong>{selectedIds.length} selected</strong><div><button type="button" onClick={() => bulkSetStatus("Active")}><Glyph name="check" size={14} />Enable</button><button type="button" onClick={() => bulkSetStatus("Disabled")}><Glyph name="close" size={14} />Disable</button><button type="button" className="danger" onClick={bulkDelete}><Glyph name="trash" size={14} />Delete</button></div></div>}

      <div className="promotions-table-wrap"><table className="promotions-table">
        <thead><tr>
          <th className="promotion-check-column"><input type="checkbox" aria-label="Select all visible promotions" checked={allVisibleSelected} onChange={(event) => toggleVisibleSelection(event.target.checked)} /></th>
          {([["title", "Promotion"], ["type", "Type"], ["discountValue", "Discount"], ["startDate", "Start Date"], ["endDate", "End Date"], ["status", "Status"], ["usage", "Usage"]] as [SortKey, string][]).map(([key, label]) => <th key={key} aria-sort={sortKey === key ? sortDirection === "asc" ? "ascending" : "descending" : "none"}><button type="button" onClick={() => toggleSort(key)}>{label}<span>{sortKey === key ? sortDirection === "asc" ? "↑" : "↓" : "↕"}</span></button></th>)}
          <th>Actions</th>
        </tr></thead>
        <tbody>
          {visiblePromotions.map((promotion) => <tr key={promotion.id}>
            <td className="promotion-check-column"><input type="checkbox" aria-label={`Select ${promotion.title}`} checked={selectedIds.includes(promotion.id)} onChange={() => toggleSelection(promotion.id)} /></td>
            <td>{renderPromotionSummary(promotion)}</td>
            <td><span className={typeClass(promotion.type)}><Glyph name={promotion.type === "VIP" ? "gift" : promotion.type === "Shipping" ? "check" : promotion.type === "Flash Sale" ? "clock" : promotion.type === "First Order" ? "tag" : "calendar"} size={12} />{promotion.type}</span></td>
            <td className="promotion-discount-cell">{discountLabel(promotion)}</td>
            <td className="promotion-date-cell">{formatDate(promotion.startDate)}</td>
            <td className="promotion-date-cell">{formatDate(promotion.endDate)}</td>
            <td><span className={`promotion-status status-${promotion.status.toLowerCase()}`}><i />{promotion.status}</span></td>
            <td className="promotion-usage-cell">{promotion.usage.toLocaleString()} / {promotion.usageLimit === null ? "∞" : promotion.usageLimit.toLocaleString()}</td>
            <td>{renderPromotionActions(promotion)}</td>
          </tr>)}
          {!visiblePromotions.length && <tr><td colSpan={9}><div className="promotions-empty"><span><Glyph name="filter" size={22} /></span><strong>{promotions.length ? "No promotions match these filters" : "No promotions yet"}</strong><p>{promotions.length ? "Try changing the search or filters." : "Create a promotion to start building your campaign list."}</p>{!promotions.length && <button type="button" className="promotion-button primary" onClick={startCreate}><Glyph name="plus" size={15} />Create Promotion</button>}</div></td></tr>}
        </tbody>
      </table></div>

      <div className="promotion-mobile-list">
        {visiblePromotions.map((promotion) => <article className="promotion-mobile-card" key={`mobile-${promotion.id}`}>
          <div className="promotion-mobile-top"><input type="checkbox" aria-label={`Select ${promotion.title}`} checked={selectedIds.includes(promotion.id)} onChange={() => toggleSelection(promotion.id)} />{renderPromotionSummary(promotion)}<span className={`promotion-status status-${promotion.status.toLowerCase()}`}><i />{promotion.status}</span></div>
          <div className="promotion-mobile-meta"><span className={typeClass(promotion.type)}>{promotion.type}</span><strong>{discountLabel(promotion)}</strong><span>{formatDate(promotion.startDate)} – {formatDate(promotion.endDate)}</span><span>Used {promotion.usage.toLocaleString()} / {promotion.usageLimit === null ? "∞" : promotion.usageLimit.toLocaleString()}</span></div>
          <div className="promotion-mobile-actions">{renderPromotionActions(promotion)}</div>
        </article>)}
        {!visiblePromotions.length && <div className="promotions-empty mobile-empty"><strong>{promotions.length ? "No promotions match these filters" : "No promotions yet"}</strong><p>{promotions.length ? "Try changing the search or filters." : "Create a promotion to get started."}</p></div>}
      </div>

      <footer className="promotion-pagination">
        <span>Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length.toLocaleString()} promotions <small>({promotions.length} total)</small></span>
        <div className="promotion-page-size"><label htmlFor="promotion-page-size">Rows</label><select id="promotion-page-size" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}><option value={6}>6</option><option value={12}>12</option><option value={24}>24</option></select></div>
        <div className="promotion-page-controls"><button type="button" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><Glyph name="arrowLeft" size={15} /></button><span>{currentPage} / {pageCount}</span><button type="button" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}><Glyph name="arrowRight" size={15} /></button></div>
      </footer>
    </section>

    {draft && <div className="promotion-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeEditor(); }}>
      <section className="promotion-modal" role="dialog" aria-modal="true" aria-labelledby="promotion-modal-title">
        <header><div><p className="admin-eyebrow">CAMPAIGN DETAILS</p><h2 id="promotion-modal-title">{editingId ? "Edit Promotion" : "Create Promotion"}</h2><p>Changes apply only to this browser session.</p></div><button type="button" className="promotion-modal-close" aria-label="Close promotion form" onClick={closeEditor}><Glyph name="close" size={18} /></button></header>
        <form onSubmit={(event) => { event.preventDefault(); savePromotion(editingId ? "save" : "publish"); }}>
          <div className="promotion-form-grid">
            <label className="promotion-field full">Promotion Title<input required maxLength={100} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label>
            <label className="promotion-field">Promotion Code<input required maxLength={40} pattern="[A-Za-z0-9_-]+" value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })} placeholder="e.g. WELCOME15" /></label>
            <label className="promotion-field">Promotion Type<select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as PromotionType })}>{typeOptions.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label className="promotion-field full">Description<textarea required maxLength={400} rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
            <label className="promotion-field">Discount Type<select value={draft.discountKind} onChange={(event) => setDraft({ ...draft, discountKind: event.target.value as DiscountKind, discountValue: event.target.value === "free-shipping" ? 0 : Math.max(1, draft.discountValue) })}><option value="percentage">Percentage</option><option value="fixed">Fixed amount</option><option value="free-shipping">Free shipping</option></select></label>
            {draft.discountKind !== "free-shipping" && <label className="promotion-field">Discount Value ({draft.discountKind === "percentage" ? "%" : "FCFA"})<input required type="number" min="0.01" max={draft.discountKind === "percentage" ? 100 : undefined} step={draft.discountKind === "percentage" ? "0.01" : "1"} value={draft.discountValue} onChange={(event) => setDraft({ ...draft, discountValue: Number(event.target.value) })} /></label>}
            <label className="promotion-field">Minimum Order (FCFA)<input type="number" min="0" step="1" value={draft.minimumOrder ?? ""} onChange={(event) => setDraft({ ...draft, minimumOrder: event.target.value === "" ? null : Number(event.target.value) })} placeholder="No minimum" /></label>
            <label className="promotion-field">Maximum Discount (FCFA)<input type="number" min="0" step="1" value={draft.maximumDiscount ?? ""} onChange={(event) => setDraft({ ...draft, maximumDiscount: event.target.value === "" ? null : Number(event.target.value) })} placeholder="No maximum" /></label>
            <label className="promotion-field">Applicable Products<input value={draft.products.join(", ")} onChange={(event) => setDraft({ ...draft, products: event.target.value.split(",") })} placeholder="Product names or IDs, comma separated" /><small>Product catalogue data is not available on this route.</small></label>
            <label className="promotion-field">Product Categories<input value={draft.categories.join(", ")} onChange={(event) => setDraft({ ...draft, categories: event.target.value.split(",") })} placeholder="Categories, comma separated" /></label>
            <label className="promotion-field">Customer Eligibility<select value={draft.eligibility} onChange={(event) => setDraft({ ...draft, eligibility: event.target.value })}><option value="all">All customers</option><option value="first-order">First order customers</option><option value="vip">VIP customers</option><option value="returning">Returning customers</option></select></label>
            <label className="promotion-field">Promotion Status<select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as PromotionStatus })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
            <label className="promotion-field">Start Date<input required type="date" value={draft.startDate} onChange={(event) => setDraft({ ...draft, startDate: event.target.value })} /></label>
            <label className="promotion-field">End Date<input required type="date" min={draft.startDate || undefined} value={draft.endDate} onChange={(event) => setDraft({ ...draft, endDate: event.target.value })} /></label>
            <label className="promotion-field">Maximum Usage<input type="number" min="1" step="1" value={draft.usageLimit ?? ""} onChange={(event) => setDraft({ ...draft, usageLimit: event.target.value === "" ? null : Number(event.target.value) })} placeholder="Unlimited" /></label>
            <label className="promotion-field">Usage Per Customer<input required type="number" min="1" step="1" value={draft.perCustomer} onChange={(event) => setDraft({ ...draft, perCustomer: Number(event.target.value) })} /></label>
            <div className="promotion-field full promotion-image-field"><span>Promotion Image</span><label className="promotion-image-select"><Glyph name="image" size={16} />{draft.imageFileName || (draft.imageData ? "Current local image preview" : "Choose an image")}<input type="file" accept="image/*" onChange={handleImageSelection} /></label><small>Local preview only. Image upload is not connected.</small>{draft.imageData && <Image src={draft.imageData} alt="Promotion preview" width={80} height={60} unoptimized />}</div>
          </div>
          {formError && <p className="promotion-form-error" role="alert">{formError}</p>}
          <footer className="promotion-form-actions"><button type="button" className="promotion-button secondary" onClick={closeEditor}>Cancel</button><div>{!editingId && <button type="button" className="promotion-button secondary" onClick={() => savePromotion("draft")}>Save as Draft</button>}<button type="submit" className="promotion-button primary">{editingId ? "Save Changes" : "Publish Promotion"}</button></div></footer>
        </form>
      </section>
    </div>}

    {details && <div className="promotion-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetails(null); }}>
      <section className="promotion-detail-modal" role="dialog" aria-modal="true" aria-labelledby="promotion-detail-title">
        <header><div><p className="admin-eyebrow">PROMOTION DETAILS</p><h2 id="promotion-detail-title">{details.title}</h2><p>{details.code}</p></div><button type="button" className="promotion-modal-close" aria-label="Close promotion details" onClick={() => setDetails(null)}><Glyph name="close" size={18} /></button></header>
        <div className="promotion-detail-body">
          <p className="promotion-detail-description">{details.description || "No description provided."}</p>
          <dl className="promotion-detail-grid">
            <div><dt>Type</dt><dd>{details.type}</dd></div><div><dt>Discount</dt><dd>{discountLabel(details)}</dd></div>
            <div><dt>Status</dt><dd><span className={`promotion-status status-${details.status.toLowerCase()}`}><i />{details.status}</span></dd></div>
            <div><dt>Dates</dt><dd>{formatDate(details.startDate)} – {formatDate(details.endDate)}</dd></div>
            <div><dt>Minimum order</dt><dd>{details.minimumOrder === null ? "None" : `${details.minimumOrder.toLocaleString()} FCFA`}</dd></div>
            <div><dt>Maximum discount</dt><dd>{details.maximumDiscount === null ? "None" : `${details.maximumDiscount.toLocaleString()} FCFA`}</dd></div>
            <div><dt>Usage</dt><dd>{details.usage.toLocaleString()} / {details.usageLimit === null ? "Unlimited" : details.usageLimit.toLocaleString()}</dd></div>
            <div><dt>Usage per customer</dt><dd>{details.perCustomer}</dd></div>
            <div><dt>Eligibility</dt><dd>{details.eligibility.replaceAll("-", " ")}</dd></div>
            <div><dt>Products</dt><dd>{details.products.length ? details.products.join(", ") : "All products"}</dd></div>
            <div><dt>Categories</dt><dd>{details.categories.length ? details.categories.join(", ") : "All categories"}</dd></div>
          </dl>
        </div>
        <footer><button type="button" className="promotion-button secondary" onClick={() => { startEdit(details); setDetails(null); }}>Edit Promotion</button><button type="button" className="promotion-button primary" onClick={() => setDetails(null)}>Done</button></footer>
      </section>
    </div>}
  </section>;
}
