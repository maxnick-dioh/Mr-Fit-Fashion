"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Category = "suits" | "native" | "senator" | "english" | "children" | "streetwear";
type Product = {
  id: number;
  name: string;
  price: number;
  color: string;
  type: "tee" | "hoodie" | "jacket" | "sweater";
  category: Category;
  image: string;
  isNew?: boolean;
  madeToMeasure?: boolean;
  views: string;
  likes: string;
  rating: string;
  reviews: number;
  comments: number;
  videoDuration?: string;
};
type CartItem = { product: Product; size: string; quantity: number };
const CART_STORAGE_KEY = "maxnick_couture_cart_v1";
const categories: { id: "all" | Category | "new"; label: string; icon: string }[] = [
  { id: "all", label: "All", icon: "✦" },
  { id: "suits", label: "Suits", icon: "♙" },
  { id: "native", label: "Native Wear", icon: "♟" },
  { id: "senator", label: "Senator Styles", icon: "✺" },
  { id: "english", label: "English Wear", icon: "♧" },
  { id: "children", label: "Children’s Wear", icon: "♧" },
  { id: "streetwear", label: "Streetwear", icon: "♜" },
  { id: "new", label: "New Arrivals", icon: "☆" },
];

// Temporary catalogue content until collection products are available from the shop backend.
const products: Product[] = [
  { id: 1, name: "Elegant Black Suit", price: 75000, color: "#17253d", type: "jacket", category: "suits", image: "/images/image2.jpg", isNew: true, videoDuration: "00:45", views: "12.5K", likes: "2.3K", rating: "4.9", reviews: 324, comments: 245 },
  { id: 2, name: "Royal Native Wear", price: 60000, color: "#c7c8c5", type: "sweater", category: "native", image: "/images/image7.jpg", views: "28.7K", likes: "4.1K", rating: "4.8", reviews: 218, comments: 189 },
  { id: 3, name: "Senator Style Blue", price: 70000, color: "#292929", type: "jacket", category: "senator", image: "/images/image6.jpg", isNew: true, videoDuration: "00:38", views: "45.2K", likes: "3.7K", rating: "4.9", reviews: 412, comments: 320 },
  { id: 4, name: "Luxury Evening Look", price: 55000, color: "#15583b", type: "sweater", category: "english", image: "/images/image4.jpg", views: "19.6K", likes: "2.9K", rating: "4.7", reviews: 275, comments: 178 },
  { id: 5, name: "Modern Senator Wear", price: 68000, color: "#292929", type: "jacket", category: "senator", image: "/images/image3.jpg", isNew: true, videoDuration: "01:02", views: "37.1K", likes: "3.5K", rating: "4.8", reviews: 301, comments: 210 },
  { id: 6, name: "Children’s Fashion Set", price: 40000, color: "#14243c", type: "jacket", category: "children", image: "/images/image8.jpg", views: "16.3K", likes: "1.8K", rating: "4.8", reviews: 120, comments: 97 },
  { id: 7, name: "Stylish Native Shirt", price: 45000, color: "#e5d9c5", type: "tee", category: "native", image: "/images/image5.jpg", videoDuration: "00:50", views: "22.7K", likes: "2.1K", rating: "4.7", reviews: 189, comments: 141 },
  { id: 8, name: "Premium English Suit", price: 65000, color: "#176443", type: "jacket", category: "english", image: "/images/image11.jpg", views: "13.9K", likes: "2.7K", rating: "4.8", reviews: 167, comments: 123 },
  { id: 9, name: "Elegant Evening Suit", price: 85000, color: "#292929", type: "jacket", category: "suits", image: "/images/image12.jpg", isNew: true, videoDuration: "00:52", views: "29.4K", likes: "4.0K", rating: "4.9", reviews: 342, comments: 275 },
  { id: 10, name: "Heritage Senator Set", price: 72000, color: "#e8dfc9", type: "sweater", category: "senator", image: "/images/image9.jpg", madeToMeasure: true, views: "11.2K", likes: "1.6K", rating: "4.8", reviews: 146, comments: 83 },
  { id: 11, name: "Golden Hour Suit", price: 78000, color: "#b9bec1", type: "jacket", category: "suits", image: "/images/image13.jpg", isNew: true, views: "18.8K", likes: "2.2K", rating: "4.9", reviews: 204, comments: 119 },
  { id: 12, name: "Signature Occasion Look", price: 90000, color: "#17253d", type: "jacket", category: "english", image: "/images/image1.jpg", madeToMeasure: true, views: "31.4K", likes: "3.1K", rating: "5.0", reviews: 356, comments: 201 },
];
const money = (price: number) => `${price.toLocaleString("en-US")} CFA`;

function Icon({ name }: { name: "search" | "user" | "cart" | "grid" | "list" }) {
  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3-7 8-7s8 3 8 7" /></>,
    cart: <><path d="M3 4h2l2.5 12h11L21 8H6" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    list: <><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4" cy="6" r=".6" /><circle cx="4" cy="12" r=".6" /><circle cx="4" cy="18" r=".6" /></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="collection-icon">{paths[name]}</svg>;
}

export default function CollectionPage() {
  const [selected, setSelected] = useState<Product | null>(null);
  const [size, setSize] = useState("M");
  const [view, setView] = useState<"front" | "back">("front");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [activeCategory, setActiveCategory] = useState<"all" | Category | "new">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [listView, setListView] = useState(false);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [readyMade, setReadyMade] = useState(false);
  const [customTailored, setCustomTailored] = useState(false);
  const [priceLimit, setPriceLimit] = useState(100000);
  const [appliedPrice, setAppliedPrice] = useState(100000);
  const [visibleCount, setVisibleCount] = useState(9);
  const [liked, setLiked] = useState<number[]>([]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed: unknown = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted cart state once on mount.
          setCart(parsed as CartItem[]);
        }
      }
    } catch (error) {
      console.error("Could not load saved cart:", error);
    } finally {
      setCartLoaded(true);
    }
  }, []);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("cart") === "open") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- honor the existing cart link from site navigation.
      setCartOpen(true);
    }
  }, []);
  useEffect(() => {
    if (!cartLoaded) return;
    try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)); }
    catch (error) { console.error("Could not save cart:", error); }
  }, [cart, cartLoaded]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const filteredProducts = useMemo(() => {
    const matching = products.filter((product) => {
      const matchesCategory = activeCategory === "all" || (activeCategory === "new" ? product.isNew : product.category === activeCategory);
      const matchesQuery = product.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = (!readyMade && !customTailored) || (readyMade && !product.madeToMeasure) || (customTailored && product.madeToMeasure);
      return matchesCategory && matchesQuery && matchesType && product.price <= appliedPrice;
    });
    if (sort === "low") matching.sort((a, b) => a.price - b.price);
    if (sort === "high") matching.sort((a, b) => b.price - a.price);
    if (sort === "newest") matching.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) || b.id - a.id);
    return matching;
  }, [activeCategory, appliedPrice, customTailored, readyMade, searchQuery, sort]);

  function addToCart() {
    if (!selected) return;
    const productToAdd = selected;
    setCart((previous) => {
      const existing = previous.find((item) => item.product.id === productToAdd.id && item.size === size);
      if (existing) return previous.map((item) => item.product.id === productToAdd.id && item.size === size ? { ...item, quantity: item.quantity + 1 } : item);
      return [...previous, { product: productToAdd, size, quantity: 1 }];
    });
    setMessage(`${productToAdd.name} added to your cart.`);
    setSelected(null);
    setCartOpen(true);
  }
  function updateQuantity(productId: number, itemSize: string, change: number) {
    setCart((previous) => previous.map((item) => item.product.id === productId && item.size === itemSize ? { ...item, quantity: item.quantity + change } : item).filter((item) => item.quantity > 0));
  }
  function removeFromCart(productId: number, itemSize: string) {
    setCart((previous) => previous.filter((item) => !(item.product.id === productId && item.size === itemSize)));
  }

  return (
    <main className="collection-page">
      <div className="top-strip"><span>✦ &nbsp; Tailored with care in Cameroon</span><span>Elegance&nbsp; · &nbsp;Quality&nbsp; · &nbsp;Style</span></div>
      <header className="collection-header">
        <Link href="/" className="brand-mark" aria-label="Maxnick Couture home"><span className="brand-monogram">MC</span><span className="brand-copy"><strong>MAXNICK</strong><small>COUTURE</small></span></Link>
        <nav className="collection-nav" aria-label="Main navigation">
          <Link href="/">Home</Link><Link href="/collection" className="active" aria-current="page">Collections</Link><Link href="/#about">About</Link><Link href="/#services">Services</Link><Link href="/location">Location</Link><Link href="/account/orders">Shipment Tracking</Link><Link href="/#contact">Contact</Link>
        </nav>
        <div className="header-actions">
          <button type="button" aria-label="Search products" onClick={() => document.getElementById("product-search")?.focus()}><Icon name="search" /></button>
          <Link href="/account" aria-label="Account"><Icon name="user" /></Link>
          <button type="button" className="cart-trigger" aria-label={`Shopping cart, ${cartCount} items`} onClick={() => setCartOpen(true)}><Icon name="cart" /><span className="cart-count">{cartCount}</span></button>
        </div>
      </header>

      {cartOpen && <div className="cart-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your shopping cart" onClick={(event) => event.stopPropagation()}>
        <div className="cart-heading"><div><p>YOUR SELECTION</p><h2>Shopping Cart ({cartCount})</h2></div><button type="button" onClick={() => setCartOpen(false)} aria-label="Close shopping cart">×</button></div>
        {cart.length === 0 ? <div className="empty-cart"><p>Your shopping cart is empty.</p><button type="button" onClick={() => setCartOpen(false)}>Continue Shopping</button></div> : <><div className="cart-items">{cart.map((item) => <div className="cart-item" key={`${item.product.id}-${item.size}`}><div className="cart-product-art"><Image src={item.product.image || "/images/image1.jpg"} alt="" fill sizes="75px" /></div><div className="cart-item-details"><h3>{item.product.name}</h3><p>Size: {item.size}</p><p>{money(item.product.price)}</p><div className="cart-quantity"><button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.product.id, item.size, -1)}>−</button><span>{item.quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.product.id, item.size, 1)}>+</button></div><button type="button" className="remove-cart-item" onClick={() => removeFromCart(item.product.id, item.size)}>Remove</button></div><strong>{money(item.product.price * item.quantity)}</strong></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><strong>{money(cartSubtotal)}</strong></div><p>Shipping and taxes are calculated at checkout.</p><button type="button" disabled>Checkout — Coming Soon</button></div></>}
      </aside></div>}

      <section className="collection-hero">
        <div className="hero-shade" />
        <div className="hero-copy"><p className="eyebrow">DISCOVER OUR STYLE <span /></p><h1>Collections</h1><p className="hero-description">Explore our latest designs — where elegance<br className="desktop-break" /> meets modern fashion.</p><a href="#products" className="shop-button">Shop Now <span aria-hidden="true">→</span></a></div>
      </section>

      <nav className="category-bar" aria-label="Shop by category">{categories.map(({ id, label, icon }) => <button type="button" key={id} className={activeCategory === id ? "selected" : ""} onClick={() => { setActiveCategory(id); setVisibleCount(9); }} aria-pressed={activeCategory === id}><span aria-hidden="true">{icon}</span>{label}</button>)}</nav>

      <section className="collection-content" id="products">
        <button type="button" className="mobile-filter-toggle" aria-expanded={mobileFilters} onClick={() => setMobileFilters((open) => !open)}>☷ &nbsp; {mobileFilters ? "Hide filters" : "Search & filters"}</button>
        <aside className={`filter-sidebar${mobileFilters ? " filters-open" : ""}`}>
          <div className="filter-group"><h2>Search Products</h2><label className="search-field"><span className="visually-hidden">Search products</span><input id="product-search" type="search" placeholder="Search for products..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} /><Icon name="search" /></label></div>
          <div className="filter-group"><h2>Categories</h2><div className="sidebar-categories">{categories.map(({ id, label, icon }) => <button type="button" key={id} className={activeCategory === id ? "selected" : ""} onClick={() => { setActiveCategory(id); setVisibleCount(9); }}><span aria-hidden="true">{icon}</span>{label}</button>)}</div></div>
          <fieldset className="filter-group type-filters"><legend>Product Type</legend><label><input type="checkbox" checked={readyMade} onChange={(event) => setReadyMade(event.target.checked)} /> Ready Made</label><label><input type="checkbox" checked={customTailored} onChange={(event) => setCustomTailored(event.target.checked)} /> Custom Tailored</label></fieldset>
          <div className="filter-group price-filter"><h2>Price Range</h2><input aria-label="Maximum price in CFA" type="range" min="0" max="100000" step="5000" value={priceLimit} onChange={(event) => setPriceLimit(Number(event.target.value))} /><div className="price-labels"><span>0 CFA</span><span>{money(priceLimit)}</span></div><button type="button" className="apply-filter" onClick={() => setAppliedPrice(priceLimit)}>Apply Filter</button></div>
        </aside>

        <div className="products-area"><div className="products-toolbar"><p>Showing <strong>{filteredProducts.length ? `1–${Math.min(visibleCount, filteredProducts.length)}` : "0"}</strong> of {filteredProducts.length} items</p><div className="toolbar-controls"><div className="view-controls"><button type="button" aria-label="Grid view" aria-pressed={!listView} className={!listView ? "active" : ""} onClick={() => setListView(false)}><Icon name="grid" /></button><button type="button" aria-label="List view" aria-pressed={listView} className={listView ? "active" : ""} onClick={() => setListView(true)}><Icon name="list" /></button></div><label className="sort-select"><span className="visually-hidden">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest First</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select></label></div></div>
          <div className={`product-grid${listView ? " list-view" : ""}`}>
            {filteredProducts.slice(0, visibleCount).map((product) => <article className="product-card" key={product.id}>
              <button type="button" className="product-image-button" onClick={() => { setSelected(product); setView("front"); setMessage(""); }} aria-label={`View ${product.name}`}><Image src={product.image} alt={product.name} fill sizes="(max-width: 700px) 50vw, (max-width: 1100px) 30vw, 25vw" />{product.videoDuration && <span className="video-duration" aria-label={`Video preview placeholder, ${product.videoDuration}`}>{product.videoDuration} <span aria-hidden="true">▷</span></span>}<span className="image-index">{String(product.id).padStart(2, "0")} <span>·</span> COUTURE</span><span className="image-view-count">◉ {product.views}</span></button>
              <button type="button" className={`like-button${liked.includes(product.id) ? " liked" : ""}`} aria-label={liked.includes(product.id) ? `Unlike ${product.name}` : `Like ${product.name}`} aria-pressed={liked.includes(product.id)} onClick={() => setLiked((previous) => previous.includes(product.id) ? previous.filter((id) => id !== product.id) : [...previous, product.id])}>{liked.includes(product.id) ? "♥" : "♡"}</button>
              <div className="product-details"><p className="product-category-label">{categories.find((item) => item.id === product.category)?.label}</p><button type="button" className="product-name" onClick={() => setSelected(product)}>{product.name}</button><div className="product-meta"><strong>{money(product.price)}</strong><span className="like-meta">♥ {product.likes}</span></div><div className="product-stats"><span className="rating">★ {product.rating} <small>({product.reviews} reviews)</small></span><span>▰ {product.comments}</span></div></div>
            </article>)}
          </div>
          {filteredProducts.length === 0 && <p className="empty-products">No pieces match those filters. Try another search or category.</p>}
          {visibleCount < filteredProducts.length && <button type="button" className="load-more" onClick={() => setVisibleCount((count) => count + 3)}>Load More Products <span aria-hidden="true">↻</span></button>}
          <p className="demo-note">Product ratings, engagement counts and video labels are sample display data.</p>
        </div>
      </section>

      <footer className="collection-footer"><div className="footer-main"><div className="footer-brand"><Link href="/" className="brand-mark"><span className="brand-monogram">MC</span><span className="brand-copy"><strong>MAXNICK</strong><small>COUTURE</small></span></Link><p>Dress with Confidence</p></div><div className="footer-column"><h2>Quick Links</h2><Link href="/">Home</Link><Link href="/collection">Collections</Link><Link href="/#about">About</Link><Link href="/#contact">Contact</Link></div><div className="footer-column"><h2>Customer Support</h2><Link href="/#contact">FAQs</Link><Link href="/#contact">Shipping Policy</Link><Link href="/#contact">Return Policy</Link><Link href="/account">Track Order</Link></div><div className="footer-column"><h2>Get In Touch</h2><Link href="/#contact">Contact our team</Link><Link href="/#services">Custom tailoring</Link><Link href="/account">Your account</Link></div><div className="footer-column newsletter"><h2>Stay Connected</h2><p>Discover new arrivals and signature looks.</p><form onSubmit={(event) => event.preventDefault()}><label className="visually-hidden" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" type="email" placeholder="Enter your email..." /><button type="submit" aria-label="Subscribe">→</button></form></div></div><div className="footer-bottom"><span>© 2026 Maxnick Couture. All rights reserved.</span><span>Elegance&nbsp; · &nbsp;Quality&nbsp; · &nbsp;Style</span></div></footer>

      {message && <div className="cart-message" role="status">{message}</div>}
      {selected && <div className="quick-view-backdrop" onClick={() => setSelected(null)}><section className="quick-view" role="dialog" aria-modal="true" aria-label={`${selected.name} product details`} onClick={(event) => event.stopPropagation()}><button type="button" className="close-view" onClick={() => setSelected(null)} aria-label="Close product view">×</button><div className="quick-image"><Image src={selected.image} alt={selected.name} fill sizes="(max-width: 700px) 100vw, 50vw" /></div><div className="quick-details"><p className="product-category">MAXNICK COUTURE / COLLECTION</p><h2>{selected.name}</h2><p className="quick-price">{money(selected.price)}</p><div className="view-switch"><button type="button" className={view === "front" ? "active" : ""} onClick={() => setView("front")}>Details</button><button type="button" className={view === "back" ? "active" : ""} onClick={() => setView("back")}>Fit & care</button></div><p className="quick-description">{view === "front" ? "A considered silhouette, finished with the attention to detail that defines Maxnick Couture." : "Select your preferred size. For made to measure, contact our tailoring team."}</p><p className="size-label">SELECT SIZE</p><div className="size-options">{["S", "M", "L", "XL", "XXL"].map((item) => <button type="button" key={item} className={size === item ? "selected" : ""} aria-pressed={size === item} onClick={() => setSize(item)}>{item}</button>)}</div><button type="button" className="add-cart" onClick={addToCart}>Add to Cart</button><div className="product-extra"><span>Complimentary styling</span><span>Made with care</span></div></div></section></div>}
    </main>
  );
}
