"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";


type Address = {
  id: string;
  fullName: string;
  phone: string;
  country: string;
  region: string;
  city: string;
  street: string;
  postalCode: string | null;
  isDefault: boolean;
};

type Measurement = {
  id: string;
  name: string;
  unit: string;
  fullHeight: number | string | null;
  neck: number | string | null;
  shoulders: number | string | null;
  chest: number | string | null;
  bust: number | string | null;
  waist: number | string | null;
  hips: number | string | null;
  sleeve: number | string | null;
  inseam: number | string | null;
  outseam: number | string | null;
};

type Order = {
  id: string;
  totalAmount: number | string;
  status: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  shipment: {
    id: string;
    trackingNumber: string | null;
    carrier: string | null;
    shippingCost: number | string;
    status: string | null;
    estimatedDelivery: string | null;
    shippedAt: string | null;
    deliveredAt: string | null;
  } | null;
  payments: {
    id: string;
    amount: number | string;
    status: string;
    method: string;
    createdAt: string;
  }[];
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: number | string;
    selectedSize: string | null;
    selectedColor: string | null;
    tailoringStatus: string;
    productionStatus: string;
  }[];
};

type Profile = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  createdAt: string;
  addresses: Address[];
  measurementProfiles: Measurement[];
};
type Section = "Profile"|"My Addresses"|"My Measurements"|"My Orders"|"My Appointments"|"My Wishlist"|"Settings"|"Security";
const nav: {label:Section; icon:string}[] = [{label:"Profile",icon:"◉"},{label:"My Addresses",icon:"⌖"},{label:"My Measurements",icon:"／"},{label:"My Orders",icon:"▣"},{label:"My Appointments",icon:"▦"},{label:"My Wishlist",icon:"♡"},{label:"Settings",icon:"⚙"},{label:"Security",icon:"⬟"}];
const blankMeasurements = {fullHeight:"",neck:"",shoulders:"",chest:"",bust:"",waist:"",hips:"",sleeve:"",inseam:"",outseam:""};
const blankAddress = {fullName:"",phone:"",country:"",region:"",city:"",street:"",postalCode:""};

function Glyph({children}:{children:string}) { return <span className="dash-glyph" aria-hidden="true">{children}</span>; }

export default function CustomerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [profile,setProfile]=useState<Profile|null>(null), [loading,setLoading]=useState(true), [error,setError]=useState(""), [section,setSection]=useState<Section>("Profile"), [mobileNav,setMobileNav]=useState(false), [accountOpen,setAccountOpen]=useState(false), [editing,setEditing]=useState(false), [saving,setSaving]=useState(false), [notice,setNotice]=useState(""), [name,setName]=useState(""), [phone,setPhone]=useState("");
  const [addresses,setAddresses]=useState<Address[]>([]), [measurements,setMeasurements]=useState<Measurement[]>([]), [unit,setUnit]=useState("CM"), [addressOpen,setAddressOpen]=useState(false), [measurementOpen,setMeasurementOpen]=useState(false), [addressForm,setAddressForm]=useState(blankAddress), [measurementForm,setMeasurementForm]=useState(blankMeasurements), [measurementName,setMeasurementName]=useState("My measurements");
  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/customer/profile", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your profile.");
      }

      const next = data.profile as Profile;

      setProfile(next);
      setName(next.fullName);
      setPhone(next.phone || "");
      setAddresses(next.addresses || []);
      setMeasurements(next.measurementProfiles || []);

      if (next.measurementProfiles?.[0]?.unit) {
        setUnit(next.measurementProfiles[0].unit);
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to load your profile.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);

    try {
      const response = await fetch("/api/customer/orders", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your orders.");
      }

      setOrders(data.orders || []);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to load your orders.",
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      void loadProfile();
      void loadOrders();
    });

    return () => {
      active = false;
    };
  }, [loadProfile, loadOrders]);
  const saveProfile=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError("");try{const response=await fetch("/api/customer/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({fullName:name.trim(),phone:phone.trim()||null})});const data=await response.json();if(!response.ok)throw new Error(data.message||"Unable to update your profile.");await loadProfile();setEditing(false);setNotice("Your profile was updated.");}catch(e){setError(e instanceof Error?e.message:"Unable to update your profile.");}finally{setSaving(false);}};
  const openSection=(label:Section)=>{setSection(label);setMobileNav(false);setNotice("");};
  const saveAddress = async (e: React.FormEvent) => {
  e.preventDefault();
  setError("");
  setNotice("");

  if (
    !addressForm.fullName.trim() ||
    !addressForm.phone.trim() ||
    !addressForm.street.trim() ||
    !addressForm.city.trim() ||
    !addressForm.region.trim() ||
    !addressForm.country.trim()
  ) {
    setError("Complete all required address fields.");
    return;
  }

  try {
    setSaving(true);

    const response = await fetch("/api/customer/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...addressForm,
        isDefault: addresses.length === 0,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save address.");
    }

    await loadProfile();

    setAddressForm(blankAddress);
    setAddressOpen(false);
    setNotice("Address saved successfully to your account.");
  } catch (e) {
    setError(e instanceof Error ? e.message : "Unable to save address.");
  } finally {
    setSaving(false);
  }
};

const saveMeasurements = async (e: React.FormEvent) => {
  e.preventDefault();
  setError("");
  setNotice("");

  const values = {
    fullHeight: measurementForm.fullHeight ? Number(measurementForm.fullHeight) : null,
    neck: measurementForm.neck ? Number(measurementForm.neck) : null,
    shoulders: measurementForm.shoulders ? Number(measurementForm.shoulders) : null,
    chest: measurementForm.chest ? Number(measurementForm.chest) : null,
    bust: measurementForm.bust ? Number(measurementForm.bust) : null,
    waist: measurementForm.waist ? Number(measurementForm.waist) : null,
    hips: measurementForm.hips ? Number(measurementForm.hips) : null,
    sleeve: measurementForm.sleeve ? Number(measurementForm.sleeve) : null,
    inseam: measurementForm.inseam ? Number(measurementForm.inseam) : null,
    outseam: measurementForm.outseam ? Number(measurementForm.outseam) : null,
  };

  if (Object.values(values).every((value) => value === null)) {
    setError("Enter at least one measurement.");
    return;
  }

  try {
    setSaving(true);

    const response = await fetch("/api/customer/measurements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: measurementName.trim() || "My measurements",
        unit,
        ...values,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to save measurements.");
    }

    await loadProfile();

    setMeasurementForm(blankMeasurements);
    setMeasurementOpen(false);
    setNotice("Measurements saved successfully to your account.");
  } catch (e) {
    setError(e instanceof Error ? e.message : "Unable to save measurements.");
  } finally {
    setSaving(false);
  }
};
const removeAddress = async (id: string) => {
  setError("");
  setNotice("");

  try {
    const response = await fetch(
      `/api/customer/addresses/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to remove address.");
    }

    await loadProfile();
    setNotice("Address removed successfully.");
  } catch (e) {
    setError(e instanceof Error ? e.message : "Unable to remove address.");
  }
};
const removeMeasurement = async (id: string) => {
  setError("");
  setNotice("");

  try {
    const response = await fetch(
      `/api/customer/measurements/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to remove measurement profile.");
    }

    await loadProfile();
    setNotice("Measurement profile removed successfully.");
  } catch (e) {
    setError(
      e instanceof Error
        ? e.message
        : "Unable to remove measurement profile."
    );
  }
};
  const display=(value:string|null|undefined)=>value||"Not added";
  const date=(value:string)=>new Intl.DateTimeFormat("en",{month:"long",day:"numeric",year:"numeric"}).format(new Date(value));
  
  const formatMoney = (value: number | string) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XAF",
    maximumFractionDigits: 0,
  }).format(Number(value));

  return <main className="customer-dashboard">
    <header className="dash-topbar"><Link className="dash-brand" href="/"><span className="dash-monogram">M</span><span><b>Mr Fits Culture</b><small>Dress with Confidence</small></span></Link><button className="dash-mobile-toggle" onClick={()=>setMobileNav(!mobileNav)} aria-expanded={mobileNav} aria-label="Toggle account navigation">☰</button><nav className={`dash-mainnav${mobileNav?" open":""}`} aria-label="Store navigation"><Link href="/">⌂ <span>Home</span></Link><Link href="/collection">▦ <span>Collections⌄</span></Link><Link href="/collection">◆ <span>New Drop</span></Link><Link href="/remote-tailoring">▦ <span>Appointments</span></Link><Link href="/account/orders">▣ <span>Track Order</span></Link></nav><div className="dash-topactions"><Link href="/collection" className="dash-search"><span>Search for styles...</span>⌕</Link><Link href="/collection?cart=open" className="dash-cart" aria-label="Shopping cart">♧<i>0</i></Link><button className="dash-account-toggle" onClick={()=>setAccountOpen(!accountOpen)} aria-expanded={accountOpen}><span className="dash-avatar-small">{profile?.fullName?.[0]||"M"}</span>⌄</button>{accountOpen&&<div className="dash-account-menu"><button onClick={()=>{openSection("Profile");setAccountOpen(false);}}>My profile</button><Link href="/account/orders">My orders</Link><LogoutButton /></div>}</div></header>
    <div className="dash-layout"><aside className={`dash-sidebar${mobileNav?" is-open":""}`}><div className="dash-side-heading"><h2>My Account</h2><p>Manage your account and<br/> shop experience</p></div><nav className="dash-side-nav" aria-label="Account navigation">{nav.map(item=><button type="button" key={item.label} className={section===item.label?"active":""} onClick={()=>openSection(item.label)}><Glyph>{item.icon}</Glyph>{item.label}</button>)}<div className="dash-logout"><Glyph>⇥</Glyph><LogoutButton /></div></nav><div className="dash-tailoring"><span>✦</span><strong>Custom Tailoring<br/>Made for You</strong><Link href="/remote-tailoring">Book an Appointment →</Link></div></aside>
    <section className="dash-main"><div className="dash-page-heading"><div><h1>{section=== "Profile"?"My Profile":section}</h1><p>{section==="Profile"?"View and manage your personal information":"Manage your account and shop experience"}</p></div><div className="dash-breadcrumb">⌂ &nbsp;/&nbsp; My Account &nbsp;/&nbsp; <b>{section.replace("My ","")}</b></div></div>
      {notice&&<div className="dash-notice" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss">×</button></div>}{error&&<div className="dash-error" role="alert">{error}<button onClick={()=>setError("")} aria-label="Dismiss">×</button>{!profile&&<button onClick={()=>void loadProfile()}>Retry</button>}</div>}
      {loading?<div className="dash-loading" aria-busy="true"><span className="dash-spinner"/>Loading your profile...</div>:profile&&<>
        {section==="Profile"&&<><section className="dash-profile-card"><div className="dash-avatar-large">{profile.fullName.split(/\s+/).map(x=>x[0]).slice(0,2).join("")}<button title="Profile photo upload is not connected" aria-label="Profile photo upload unavailable">◉</button></div><div className="dash-profile-identity"><div className="dash-name-line"><h2>{profile.fullName}</h2><span className="dash-role">♛ {profile.role==="CUSTOMER"?"Customer":profile.role}</span></div><p>✉ &nbsp;{profile.email}</p><p>☎ &nbsp;{display(profile.phone)}</p><p>▦ &nbsp;Member since: {date(profile.createdAt)}</p></div><div className="dash-welcome"><strong>👋 Welcome back!</strong><p>Manage your profile, addresses,<br/> and preferences easily.</p></div><button className="dash-primary dash-edit-main" onClick={()=>setEditing(true)}>／ &nbsp;Edit Profile</button></section>
          <div className="dash-overview-grid"><section className="dash-card dash-personal"><h2><Glyph>●</Glyph><span>Personal Information<small>Your account details</small></span></h2><dl><div><dt>♟ &nbsp; Full Name:</dt><dd>{profile.fullName}</dd></div><div><dt>✉ &nbsp; Email Address:</dt><dd>{profile.email}</dd></div><div><dt>☎ &nbsp; Phone Number:</dt><dd>{display(profile.phone)}</dd></div><div><dt>♛ &nbsp; Account Role:</dt><dd><span className="dash-role">Customer</span></dd></div><div><dt>▦ &nbsp; Account Created:</dt><dd>{date(profile.createdAt)}</dd></div></dl><button className="dash-text-action" onClick={()=>setEditing(true)}>Edit information →</button></section><section className="dash-card dash-quick"><h2><Glyph>ϟ</Glyph><span>Quick Actions<small>Get things done faster</small></span></h2><div className="dash-quick-grid"><button onClick={()=>{openSection("My Addresses");setAddressOpen(true)}}><Glyph>⌖</Glyph>Add Address<span>›</span></button><button onClick={()=>{openSection("My Measurements");setMeasurementOpen(true)}}><Glyph>／</Glyph>Add Measurements<span>›</span></button><Link href="/remote-tailoring"><Glyph>▦</Glyph>Book Appointment<span>›</span></Link><Link href="/account/orders"><Glyph>▣</Glyph>View Orders<span>›</span></Link></div></section></div>
          <div className="dash-summary-grid"><SummaryCard title="My Addresses" subtitle="Manage your delivery addresses" icon="⌖" count={addresses.length} empty="No saved addresses yet" helper="Add an address for faster checkout." action="Add Address" onClick={()=>{openSection("My Addresses");setAddressOpen(true)}}/><SummaryCard title="My Measurements" subtitle="Your tailoring measurements" icon="／" count={measurements.length} empty="No measurements saved yet" helper="Add your measurements for perfect fit." action="Add Measurements" onClick={()=>{openSection("My Measurements");setMeasurementOpen(true)}}/><SummaryCard title="Recent Orders" subtitle="Your latest orders" icon="▣" count={orders.length} empty="No orders to show here" helper="View your order history and tracking." action="View Orders" onClick={()=>openSection("My Orders")} /></div>
        </>}
        {section==="My Addresses"&&<section className="dash-card dash-section-card"><SectionTitle icon="⌖" title="My Addresses" subtitle="Your delivery addresses" button="+ Add Address" onClick={()=>setAddressOpen(true)}/>{addresses.length? <div className="dash-record-grid">{addresses.map(a=><article className="dash-record" key={a.id}><div className="dash-record-title"><h3>{a.fullName}</h3>{a.isDefault&&<span className="dash-role">Default</span>}</div><p>{a.street}{a.postalCode?`, ${a.postalCode}`:""}</p><p>{a.city}{a.region?`, ${a.region}`:""}, {a.country}</p><p>{a.phone}</p><button className="dash-danger-link" onClick={()=>removeAddress(a.id)}>Remove</button></article>)}</div>:<Empty title="No saved addresses yet" copy="Add a delivery address for a faster checkout experience." action="Add Address" onClick={()=>setAddressOpen(true)}/>}</section>}
        {section==="My Measurements"&&<section className="dash-card dash-section-card"><SectionTitle icon="／" title="My Measurements" subtitle="A considered fit starts with accurate measurements" button="+ Add Measurements" onClick={()=>setMeasurementOpen(true)}/><div className="dash-unit"><span>Preferred unit</span><button className={unit==="CM"?"selected":""} onClick={()=>{setUnit("CM")}}>CM</button><button className={unit==="IN"?"selected":""} onClick={()=>{setUnit("IN")}}>IN</button></div>{measurements.length?<div className="dash-record-grid">{measurements.map(m=><article className="dash-record" key={m.id}><div className="dash-record-title"><h3>{m.name}</h3><span className="dash-role">{m.unit}</span></div>
        <div className="dash-measure-grid">
  {([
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
  ] as const).map((key) => {
    const value = m[key];

    return (
      <div key={key}>
        <small>{key.replace(/([A-Z])/g, " $1")}</small>
        <b>
          {value !== null && value !== undefined && value !== ""
            ? `${value} ${m.unit}`
            : "—"}
        </b>
      </div>
    );
  })}
</div>
        <button className="dash-danger-link" onClick={()=>removeMeasurement(m.id)}>Remove</button></article>)}</div>:<Empty title="No measurements saved yet" copy="Create a measurement profile for made-to-measure styling." action="Add Measurements" onClick={()=>setMeasurementOpen(true)}/>}</section>}
        {section === "My Orders" && (
  <section className="dash-card dash-section-card">
    <SectionTitle
      icon="▣"
      title="My Orders"
      subtitle="Your order history and delivery progress"
    />

    {ordersLoading ? (
      <div className="dash-loading" aria-busy="true">
        <span className="dash-spinner" />
        Loading your orders...
      </div>
    ) : orders.length === 0 ? (
      <Empty
        title="No orders yet"
        copy="Your orders will appear here after you complete a purchase."
        action="Explore Collection"
        href="/collection"
      />
    ) : (
      <div className="dash-record-grid">
        {orders.map((order) => (
          <article className="dash-record dash-order-card" key={order.id}>
            <div className="dash-record-title">
              <div>
                <small>ORDER REFERENCE</small>
                <h3>#{order.id.slice(-8).toUpperCase()}</h3>
              </div>
              <span className="dash-role">{order.status.replace(/_/g, " ")}</span>
            </div>

            <p>Placed: {date(order.createdAt)}</p>

            <div className="dash-order-total">
              <small>Order total</small>
              <strong>{formatMoney(order.totalAmount)}</strong>
            </div>

            <div className="dash-order-block">
              <h4>Items ordered ({order.items.length})</h4>
              {order.items.map((item) => (
                <div className="dash-order-item" key={item.id}>
                  <div>
                    <strong>{item.productName}</strong>
                    <small>
                      Qty: {item.quantity}
                      {item.selectedSize ? ` · Size: ${item.selectedSize}` : ""}
                      {item.selectedColor ? ` · Colour: ${item.selectedColor}` : ""}
                    </small>
                  </div>
                  <strong>{formatMoney(Number(item.unitPrice) * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="dash-order-block">
              <h4>Payment</h4>
              {order.payments.length ? (
                order.payments.map((payment) => (
                  <div className="dash-order-item" key={payment.id}>
                    <div>
                      <strong>{payment.method.replace(/_/g, " ")}</strong>
                      <small>{date(payment.createdAt)}</small>
                    </div>
                    <span className="dash-role">
                      {payment.status.replace(/_/g, " ")}
                    </span>
                  </div>
                ))
              ) : (
                <p>No payment record available.</p>
              )}
            </div>

            <div className="dash-order-block">
              <h4>Shipping</h4>
              {order.shipment ? (
                <>
                  <p>Status: {(order.shipment.status || "PENDING").replace(/_/g, " ")}</p>
                  {order.shipment.carrier && <p>Carrier: {order.shipment.carrier}</p>}
                  {order.shipment.trackingNumber && (
                    <p>Tracking number: {order.shipment.trackingNumber}</p>
                  )}
                  {order.shipment.shippedAt && (
                    <p>Shipped: {date(order.shipment.shippedAt)}</p>
                  )}
                  {order.shipment.deliveredAt && (
                    <p>Delivered: {date(order.shipment.deliveredAt)}</p>
                  )}
                </>
              ) : (
                <p>Shipment details are not available yet.</p>
              )}
            </div>

            <div className="dash-order-block">
              <h4>Production progress</h4>
              {order.items.map((item) => (
                <div key={item.id}>
                  <small>{item.productName}</small>
                  <p>
                    Tailoring: {item.tailoringStatus.replace(/_/g, " ")}
                  </p>
                  <p>
                    Production: {item.productionStatus.replace(/_/g, " ")}
                  </p>
                </div>
              ))}
            </div>

            {order.cancelledAt && (
              <div className="dash-error">
                Cancelled: {date(order.cancelledAt)}
                {order.cancellationReason && (
                  <p>Reason: {order.cancellationReason}</p>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    )}
  </section>
)}
        {section==="My Appointments"&&<section className="dash-card dash-section-card"><SectionTitle icon="▦" title="My Appointments" subtitle="Plan a visit with our tailoring team"/><Empty title="No appointment history available" copy="Appointment requests can be made through our existing booking form." action="Book Appointment" href="/remote-tailoring"/></section>}
        {section==="My Wishlist"&&<section className="dash-card dash-section-card"><SectionTitle icon="♡" title="My Wishlist" subtitle="Pieces you have your eye on"/><Empty title="Your wishlist is waiting" copy="Explore the collection and find a piece worth keeping." action="Explore Collection" href="/collection"/></section>}
        {section==="Settings"&&<section className="dash-card dash-section-card"><SectionTitle icon="⚙" title="Account Preferences" subtitle="Manage your personal preferences"/><div className="dash-setting-row"><div><b>Preferred measurement unit</b><small>Use this unit when creating measurement profiles.</small></div><div className="dash-unit"><button className={unit==="CM"?"selected":""} onClick={()=>{setUnit("CM")}}>CM</button><button className={unit==="IN"?"selected":""} onClick={()=>{setUnit("IN")}}>IN</button></div></div><div className="dash-setting-row"><div><b>Contact information</b><small>{profile.email} · {display(profile.phone)}</small></div><button className="dash-outline" onClick={()=>setEditing(true)}>Edit profile</button></div><div className="dash-setting-row"><div><b>Email notifications</b><small>Notification preferences are not connected yet.</small></div><input type="checkbox" disabled aria-label="Email notifications unavailable"/></div></section>}
        {section==="Security"&&<section className="dash-card dash-section-card"><SectionTitle icon="⬟" title="Security" subtitle="Your account access and sign-in controls"/><div className="dash-setting-row"><div><b>Password</b><small>Password changes are managed through the sign-in system.</small></div><Link className="dash-outline" href="/login">Sign-in page</Link></div><div className="dash-setting-row"><div><b>Account session</b><small>You are signed in to this customer account.</small></div><a className="dash-outline" href="/api/auth/logout">Log out</a></div></section>}
      </>}
      <footer className="dash-footer">© {new Date().getFullYear()} Mr Fits Culture <span>Elegance · Quality · Style</span></footer>
    </section></div>
    {editing&&profile&&<div className="dash-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setEditing(false)}}><form className="dash-modal" onSubmit={saveProfile}><button type="button" className="dash-modal-close" onClick={()=>setEditing(false)} aria-label="Close">×</button><p className="dash-eyebrow">ACCOUNT DETAILS</p><h2>Edit profile</h2><label>Full name<input required minLength={2} maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label>Email address<input type="email" value={profile.email} readOnly/></label><label>Phone number<input type="tel" maxLength={30} value={phone} onChange={e=>setPhone(e.target.value)}/></label>{error&&<p className="dash-form-error">{error}</p>}<div className="dash-modal-actions"><button type="button" className="dash-outline" onClick={()=>{setName(profile.fullName);setPhone(profile.phone||"");setEditing(false);setError("")}}>Cancel</button><button className="dash-primary" disabled={saving}>{saving?"Saving...":"Save changes"}</button></div></form></div>}
    {addressOpen&&<div className="dash-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAddressOpen(false)}}><form className="dash-modal dash-modal-wide" onSubmit={saveAddress}><button type="button" className="dash-modal-close" onClick={()=>setAddressOpen(false)} aria-label="Close">×</button><p className="dash-eyebrow">DELIVERY DETAILS</p><h2>Add address</h2><div className="dash-form-grid">{([["fullName","Recipient name"],["phone","Phone number"],["street","Street address"],["city","City"],["region","State / region"],["postalCode","Postal code"],["country","Country"]] as const).map(([key,label])=><label key={key}>{label}<input required={key !== "postalCode"} value={addressForm[key]} onChange={e=>setAddressForm({...addressForm,[key]:e.target.value})}/></label>)}</div><div className="dash-modal-actions"><button type="button" className="dash-outline" onClick={()=>setAddressOpen(false)}>Cancel</button><button className="dash-primary" disabled={saving}>{saving ? "Saving..." : "Save address"}</button></div></form></div>}
    {measurementOpen&&<div className="dash-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setMeasurementOpen(false)}}><form className="dash-modal dash-modal-wide" onSubmit={saveMeasurements}><button type="button" className="dash-modal-close" onClick={()=>setMeasurementOpen(false)} aria-label="Close">×</button><p className="dash-eyebrow">MADE TO MEASURE</p><h2>Measurement profile</h2><div className="dash-form-grid"><label>Profile name<input value={measurementName} onChange={e=>setMeasurementName(e.target.value)} maxLength={60}/></label><label>Unit<select value={unit} onChange={e=>setUnit(e.target.value)}><option>CM</option><option>IN</option></select></label>{Object.keys(blankMeasurements).map(key=><label key={key}>{key.replace(/([A-Z])/g," $1")} ({unit})<input type="number" min="0.1" max="300" step="0.1" value={measurementForm[key as keyof typeof blankMeasurements]} onChange={e=>setMeasurementForm({...measurementForm,[key]:e.target.value})}/></label>)}</div><div className="dash-modal-actions"><button type="button" className="dash-outline" onClick={()=>setMeasurementOpen(false)}>Cancel</button><button className="dash-primary" disabled={saving}>{saving ? "Saving..." : "Save measurements"}</button></div></form></div>}
  </main>;
}

function SummaryCard({title,subtitle,icon,count,empty,helper,action,onClick}:{title:string;subtitle:string;icon:string;count:number;empty:string;helper:string;action:string;onClick:()=>void}){return <section className="dash-card dash-summary-card"><h2><Glyph>{icon}</Glyph><span>{title}<small>{subtitle}</small></span></h2>{count?<p className="dash-summary-count">{count} saved</p>:<><div className="dash-empty-icon">{icon==="▣"?"🛍":icon==="／"?"📏":"📍"}</div><strong className="dash-mini-empty">{empty}</strong><p className="dash-mini-copy">{helper}</p></>}<button className="dash-primary dash-summary-action" onClick={onClick}>{count?"View "+title:action}</button></section>}
function SectionTitle({icon,title,subtitle,button,onClick}:{icon:string;title:string;subtitle:string;button?:string;onClick?:()=>void}){return <div className="dash-section-title"><h2><Glyph>{icon}</Glyph><span>{title}<small>{subtitle}</small></span></h2>{button&&<button className="dash-primary" onClick={onClick}>{button}</button>}</div>}
function Empty({title,copy,action,onClick,href}:{title:string;copy:string;action:string;onClick?:()=>void;href?:string}){return <div className="dash-empty-state"><div className="dash-empty-icon">✦</div><h3>{title}</h3><p>{copy}</p>{href?<Link className="dash-primary" href={href}>{action} →</Link>:<button className="dash-primary" onClick={onClick}>{action}</button>}</div>}
