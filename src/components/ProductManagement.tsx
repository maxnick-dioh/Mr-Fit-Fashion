"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";

export type AdminProduct = {
  id: string; name: string; description: string | null; price: number; image: string | null;
  category: string; isActive: boolean; type: "READY_MADE" | "CUSTOM_TAILORED"; updatedAt: string;
  variants: { id: string; size: string; color: string | null; stock: number; reservedStock: number }[];
};
type VariantDraft = { id?: string; size: string; color: string; stock: number };
type Draft = { name: string; description: string; price: string; image: string; category: string; isActive: boolean; type: "READY_MADE" | "CUSTOM_TAILORED"; variants: VariantDraft[] };
const blankDraft = (): Draft => ({ name: "", description: "", price: "", image: "", category: "", isActive: true, type: "READY_MADE", variants: [{ size: "One size", color: "", stock: 0 }] });
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "XAF", maximumFractionDigits: 0 });
const stockFor = (product: AdminProduct) => product.variants.reduce((total, variant) => total + Math.max(0, variant.stock - variant.reservedStock), 0);

function Glyph({ name }: { name: "plus" | "search" | "download" | "edit" | "archive" | "close" | "box" | "eye" }) {
  const paths = {
    plus: <path d="M12 5v14M5 12h14" />, search: <><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 5 5" /></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 20h16" /></>, edit: <><path d="m4 16-.8 4.8L8 20l11-11-4-4L4 16Z" /><path d="m13.5 6.5 4 4" /></>,
    archive: <><path d="M4 7h16l-1 14H5L4 7Z" /><path d="M3 3h18v4H3zM10 11h4" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />, box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  };
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function ProductManagement({ products: initialProducts }: { products: AdminProduct[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const pageSize = 8;
  const categories = useMemo(() => [...new Set(products.map((product) => product.category))].sort(), [products]);
  const filtered = useMemo(() => products.filter((product) => {
    const textMatch = `${product.name} ${product.category} ${product.description ?? ""}`.toLowerCase().includes(query.trim().toLowerCase());
    const statusMatch = status === "all" || (status === "active" ? product.isActive : status === "draft" ? !product.isActive : stockFor(product) === 0);
    return textMatch && statusMatch && (category === "all" || product.category === category);
  }).sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "price-low" ? a.price - b.price : sort === "stock-low" ? stockFor(a) - stockFor(b) : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()), [products, query, status, category, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const shown = filtered.slice((page - 1) * pageSize, page * pageSize);
  const activeCount = products.filter((product) => product.isActive).length;
  const lowStockCount = products.filter((product) => stockFor(product) > 0 && stockFor(product) <= 5).length;
  const units = products.reduce((sum, product) => sum + stockFor(product), 0);

  function startNew() { setEditingId(null); setDraft(blankDraft()); }
  function startEdit(product: AdminProduct) {
    setEditingId(product.id);
    setDraft({ name: product.name, description: product.description ?? "", price: String(product.price), image: product.image ?? "", category: product.category, isActive: product.isActive, type: product.type, variants: product.variants.map(({ id, size, color, stock }) => ({ id, size, color: color ?? "", stock })) });
  }
  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!draft) return; setSaving(true); setNotice("");
    try {
      const response = await fetch(editingId ? `/api/admin/products/${editingId}` : "/api/admin/products", { method: editingId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...draft, price: Number(draft.price) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? "Could not save the product.");
      const saved = result.product as AdminProduct;
      setProducts((current) => editingId ? current.map((product) => product.id === saved.id ? saved : product) : [saved, ...current]);
      setDraft(null); setNotice(editingId ? "Product updated." : "Product added."); setPage(1);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not save the product."); }
    finally { setSaving(false); }
  }
  async function toggleVisibility(product: AdminProduct) {
    setNotice("");
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !product.isActive }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.message ?? "Could not update visibility.");
      setProducts((current) => current.map((item) => item.id === product.id ? result.product : item)); setNotice(product.isActive ? "Product moved to hidden products." : "Product is visible in the store.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update visibility."); }
  }
  function exportCsv() {
    const fields = ["Name", "Category", "Price XAF", "Available stock", "Status", "Type"];
    const rows = filtered.map((product) => [product.name, product.category, product.price, stockFor(product), product.isActive ? "Active" : "Hidden", product.type]);
    const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const blob = new Blob([[fields, ...rows].map((row) => row.map(escape).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "louiso-culture-products.csv"; link.click(); URL.revokeObjectURL(url);
  }

  return <section className="admin-section-page product-page">
    <header className="product-banner"><div><p className="admin-eyebrow">LOUISO CULTURE · CATALOGUE</p><h1>Products Management</h1><p>Manage your fashion catalogue, pricing and inventory.</p></div><span className="product-wordmark">Louiso Culture<small>Style. Quality. You.</small></span></header>
    <div className="product-summary" aria-label="Product summary">
      <article className="product-stat dark"><span className="product-stat-icon"><Glyph name="box" /></span><div><small>Total products</small><strong>{products.length}</strong><span>Across your catalogue</span></div></article>
      <article className="product-stat gold"><span className="product-stat-icon"><Glyph name="eye" /></span><div><small>Visible products</small><strong>{activeCount}</strong><span>Currently active in store</span></div></article>
      <article className="product-stat dark"><span className="product-stat-icon">↗</span><div><small>Available units</small><strong>{units}</strong><span>After reserved stock</span></div></article>
      <article className="product-stat gold"><span className="product-stat-icon">!</span><div><small>Low stock</small><strong>{lowStockCount}</strong><span>Five units or fewer</span></div></article>
    </div>
    <section className="admin-panel products-panel">
      <div className="products-toolbar"><div className="product-tabs" aria-label="Filter products by status">{[["all", "All", products.length], ["active", "Active", activeCount], ["draft", "Hidden", products.length - activeCount], ["out", "Out of stock", products.filter((product) => stockFor(product) === 0).length]].map(([value, label, count]) => <button type="button" key={value} className={status === value ? "selected" : ""} onClick={() => { setStatus(String(value)); setPage(1); }}>{label}<span>{count}</span></button>)}</div>
        <div className="product-tools"><label className="product-search"><Glyph name="search" /><span className="admin-sr-only">Search products</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search catalogue" /></label><label className="product-select"><span className="admin-sr-only">Filter by category</span><select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="all">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="product-select"><span className="admin-sr-only">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Recently updated</option><option value="name">Name A–Z</option><option value="price-low">Price: low to high</option><option value="stock-low">Stock: low to high</option></select></label><button type="button" className="product-button secondary" onClick={exportCsv}><Glyph name="download" />Export</button><button type="button" className="product-button primary" onClick={startNew}><Glyph name="plus" />Add new product</button></div>
      </div>
      {notice && <p className="product-notice" role="status">{notice}</p>}
      <div className="products-table-wrap"><table className="products-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Available</th><th>Status</th><th>Type</th><th><span className="admin-sr-only">Actions</span></th></tr></thead><tbody>
        {shown.map((product) => <tr key={product.id}><td><div className="product-cell">{product.image ? <img src={product.image} alt="" /> : <span className="product-image-fallback"><Glyph name="box" /></span>}<div><strong>{product.name}</strong><small>{product.variants.length} {product.variants.length === 1 ? "variant" : "variants"}{product.description ? ` · ${product.description}` : ""}</small></div></div></td><td><span className="category-chip">{product.category}</span></td><td className="price-cell">{currency.format(product.price)}</td><td><strong>{stockFor(product)}</strong><small className="reserved-note">{product.variants.reduce((sum, variant) => sum + variant.reservedStock, 0)} reserved</small></td><td><span className={`product-status ${product.isActive ? "active" : "hidden"}`}><i />{product.isActive ? "Active" : "Hidden"}</span></td><td className="type-cell">{product.type === "CUSTOM_TAILORED" ? "Made to measure" : "Ready to wear"}</td><td><div className="product-row-actions"><button type="button" aria-label={`Edit ${product.name}`} title="Edit product" onClick={() => startEdit(product)}><Glyph name="edit" /></button><button type="button" aria-label={`${product.isActive ? "Hide" : "Show"} ${product.name}`} title={product.isActive ? "Hide from store" : "Show in store"} onClick={() => void toggleVisibility(product)}><Glyph name="archive" /></button></div></td></tr>)}
        {!shown.length && <tr><td colSpan={7}><div className="products-empty"><span><Glyph name="box" /></span><strong>{products.length ? "No products match these filters" : "Your catalogue is ready for its first product"}</strong><p>{products.length ? "Try another search or category." : "Add a product to start managing your catalogue and stock."}</p>{!products.length && <button type="button" className="product-button primary" onClick={startNew}><Glyph name="plus" />Add new product</button>}</div></td></tr>}
      </tbody></table></div>
      <footer className="products-pagination"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} products</span><div><button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>‹</button><span>{page} / {totalPages}</span><button type="button" aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>›</button></div></footer>
    </section>
    {draft && <div className="product-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setDraft(null); }}><section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title"><header><div><p className="admin-eyebrow">CATALOGUE DETAILS</p><h2 id="product-modal-title">{editingId ? "Edit product" : "Add a product"}</h2></div><button type="button" aria-label="Close" disabled={saving} onClick={() => setDraft(null)}><Glyph name="close" /></button></header><form onSubmit={saveProduct}><div className="product-form-grid"><label className="product-field full">Product name<input required maxLength={120} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label className="product-field">Category<input required maxLength={60} value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} placeholder="e.g. Suits" /></label><label className="product-field">Price (XAF)<input required type="number" min="0" step="1" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} /></label><label className="product-field full">Image URL<input type="url" maxLength={1000} value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="https://…" /></label><label className="product-field full">Description<textarea rows={3} maxLength={1500} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label><label className="product-field">Product type<select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as Draft["type"] })}><option value="READY_MADE">Ready to wear</option><option value="CUSTOM_TAILORED">Made to measure</option></select></label><label className="product-check"><input type="checkbox" checked={draft.isActive} onChange={(event) => setDraft({ ...draft, isActive: event.target.checked })} />Visible in store</label></div>
      <div className="variant-editor"><div className="variant-editor-heading"><div><strong>Size and colour stock</strong><small>Available stock excludes units reserved for orders.</small></div><button type="button" onClick={() => setDraft({ ...draft, variants: [...draft.variants, { size: "", color: "", stock: 0 }] })}><Glyph name="plus" />Add variant</button></div>{draft.variants.map((variant, index) => <div className="variant-draft" key={variant.id ?? `new-${index}`}><label>Size<input required maxLength={40} value={variant.size} onChange={(event) => setDraft({ ...draft, variants: draft.variants.map((item, itemIndex) => itemIndex === index ? { ...item, size: event.target.value } : item) })} /></label><label>Colour<input maxLength={40} value={variant.color} onChange={(event) => setDraft({ ...draft, variants: draft.variants.map((item, itemIndex) => itemIndex === index ? { ...item, color: event.target.value } : item) })} placeholder="Optional" /></label><label>Stock<input required type="number" min={variant.id ? (products.find((product) => product.id === editingId)?.variants.find((item) => item.id === variant.id)?.reservedStock ?? 0) : 0} step="1" value={variant.stock} onChange={(event) => setDraft({ ...draft, variants: draft.variants.map((item, itemIndex) => itemIndex === index ? { ...item, stock: Number(event.target.value) } : item) })} /></label>{!variant.id && draft.variants.length > 1 && <button type="button" className="variant-remove" aria-label="Remove variant" onClick={() => setDraft({ ...draft, variants: draft.variants.filter((_, itemIndex) => itemIndex !== index) })}><Glyph name="close" /></button>}</div>)}</div>
      <footer><button type="button" className="product-button secondary" disabled={saving} onClick={() => setDraft(null)}>Cancel</button><button type="submit" className="product-button primary" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Add product"}</button></footer></form></section></div>}
  </section>;
}
