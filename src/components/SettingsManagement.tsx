"use client";

import Image from "next/image";
import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import packageJson from "../../package.json";

type SettingsTab = "general" | "notifications" | "security" | "business" | "appearance" | "integrations" | "system";
type NotificationKey = "email" | "orders" | "marketing" | "customers" | "appointments" | "tailoring";
type GeneralSettings = { storeName: string; tagline: string; description: string; logoData: string | null };
type NotificationSettings = Record<NotificationKey, boolean>;
type SecuritySettings = { twoFactor: boolean; loginNotifications: boolean; sessionTimeout: string };
type BusinessSettings = { currency: string; shippingThreshold: string; taxRate: string; shippingMethod: string; processingDays: string };
type AppearanceSettings = { theme: "light" | "dark"; accentColor: string; compactSidebar: boolean; animations: boolean };
type SettingsState = {
  general: GeneralSettings;
  notifications: NotificationSettings;
  security: SecuritySettings;
  business: BusinessSettings;
  appearance: AppearanceSettings;
};

const tabs: { id: SettingsTab; label: string; icon: string }[] = [
  { id: "general", label: "General", icon: "settings" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "security", label: "Security", icon: "shield" },
  { id: "business", label: "Business", icon: "briefcase" },
  { id: "appearance", label: "Appearance", icon: "palette" },
  { id: "integrations", label: "Integrations", icon: "puzzle" },
  { id: "system", label: "System Info", icon: "info" },
];

const notificationOptions: { key: NotificationKey; title: string; description: string; icon: string }[] = [
  { key: "email", title: "Email Notifications", description: "Receive important updates via email.", icon: "mail" },
  { key: "orders", title: "Order Notifications", description: "Get notified about new orders.", icon: "cart" },
  { key: "marketing", title: "Marketing Notifications", description: "Receive marketing and promotional updates.", icon: "megaphone" },
  { key: "customers", title: "New Customer Notifications", description: "Know when a new customer joins your store.", icon: "users" },
  { key: "appointments", title: "Appointment Notifications", description: "Get updates about fitting appointments.", icon: "calendar" },
  { key: "tailoring", title: "Tailoring Request Notifications", description: "Stay informed about tailoring requests.", icon: "ruler" },
];

const integrations = [
  { name: "WhatsApp", description: "Customer conversations and order updates.", icon: "chat" },
  { name: "Google Maps", description: "Store location and directions.", icon: "pin" },
  { name: "Email Service", description: "Transactional and customer emails.", icon: "mail" },
  { name: "Payment Services", description: "Online payment processing.", icon: "card" },
  { name: "Social Media", description: "Connect your social channels.", icon: "share" },
];

function createDefaults(): SettingsState {
  return {
    general: {
      storeName: "Louiso Culture",
      tagline: "Dress with Confidence",
      description: "Premium fashion brand for the modern gentleman and lady.",
      logoData: null,
    },
    notifications: { email: true, orders: true, marketing: false, customers: true, appointments: true, tailoring: true },
    security: { twoFactor: true, loginNotifications: true, sessionTimeout: "30" },
    business: { currency: "FCFA", shippingThreshold: "100000", taxRate: "18", shippingMethod: "standard", processingDays: "3" },
    appearance: { theme: "light", accentColor: "#d9ae62", compactSidebar: false, animations: true },
  };
}

function Glyph({ name, size = 17 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V4h8v3M3 12h18m-12 0v2h6v-2" /></>,
    palette: <><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.5 1.5 0 0 1 1.2-2.5H18a3 3 0 0 0 3-3c0-5.1-4-9.2-9-9.2Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="15" cy="8" r="1" /></>,
    puzzle: <><path d="M4 4h6v3a2 2 0 1 0 4 0V4h6v6h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H4v-6h3a2 2 0 1 0 0-4H4V4Z" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    cart: <><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 9H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
    megaphone: <><path d="m3 11 17-6v14L3 13v-2Zm0 2 2 6h5l-2-5" /><path d="M20 9a3 3 0 0 1 0 6" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="9.5" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    ruler: <><path d="m4 16 12-12 4 4L8 20H4v-4Z" /><path d="m13 7 4 4M10 10l2 2M7 13l2 2" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
    login: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    truck: <><path d="M3 6h11v12H3zM14 10h4l3 4v4h-7z" /><circle cx="7.5" cy="19" r="1.5" /><circle cx="17.5" cy="19" r="1.5" /></>,
    percent: <><path d="m19 5-14 14" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
    chat: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20m-16 5h4" /></>,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 10.6 6.8-4.2m-6.8 7 6.8 4.2" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.settings}</svg>;
}

function Panel({ title, description, icon, children, className = "" }: { title: string; description: string; icon: string; children: ReactNode; className?: string }) {
  return <section className={`admin-panel settings-card ${className}`}><header className="settings-card-heading"><span className="settings-heading-icon"><Glyph name={icon} /></span><div><h2>{title}</h2><p>{description}</p></div></header>{children}</section>;
}

function Toggle({ title, description, icon, checked, onChange }: { title: string; description: string; icon: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="settings-toggle-row">
      <span className="settings-toggle-icon"><Glyph name={icon} /></span>
      <div className="settings-toggle-copy"><strong>{title}</strong><p>{description}</p></div>
      <button type="button" className={`settings-switch${checked ? " checked" : ""}`} role="switch" aria-checked={checked} aria-label={title} onClick={() => onChange(!checked)}><span /></button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="settings-field"><span>{label}</span>{children}</label>;
}

export default function SettingsManagement() {
  const defaults = createDefaults();
  const [settings, setSettings] = useState<SettingsState>(defaults);
  const [savedSettings, setSavedSettings] = useState<SettingsState>(defaults);
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [configuringIntegration, setConfiguringIntegration] = useState<string | null>(null);
  const [logoError, setLogoError] = useState("");
  const isDirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  function updateGeneral<K extends keyof GeneralSettings>(key: K, value: GeneralSettings[K]) {
    setSettings((current) => ({ ...current, general: { ...current.general, [key]: value } }));
  }

  function updateSecurity<K extends keyof SecuritySettings>(key: K, value: SecuritySettings[K]) {
    setSettings((current) => ({ ...current, security: { ...current.security, [key]: value } }));
  }

  function updateBusiness<K extends keyof BusinessSettings>(key: K, value: BusinessSettings[K]) {
    setSettings((current) => ({ ...current, business: { ...current.business, [key]: value } }));
  }

  function updateAppearance<K extends keyof AppearanceSettings>(key: K, value: AppearanceSettings[K]) {
    setSettings((current) => ({ ...current, appearance: { ...current.appearance, [key]: value } }));
  }

  function handleLogoSelection(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLogoError("Choose an image file to preview.");
      return;
    }

    setLogoError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setLogoError("The selected image could not be previewed.");
        return;
      }
      updateGeneral("logoData", reader.result);
      setNotice(null);
    };
    reader.onerror = () => setLogoError("The selected image could not be read.");
    reader.readAsDataURL(file);
  }

  function saveVisibleSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeTab === "general") setSavedSettings(settings);
    else if (activeTab === "notifications") setSavedSettings((current) => ({ ...current, notifications: settings.notifications }));
    else if (activeTab === "security") setSavedSettings((current) => ({ ...current, security: settings.security }));
    else if (activeTab === "business") setSavedSettings((current) => ({ ...current, business: settings.business }));
    else if (activeTab === "appearance") setSavedSettings((current) => ({ ...current, appearance: settings.appearance }));
    setNotice({ tone: "success", message: "Changes saved in this page's current browser session only. Nothing was sent to the server." });
  }

  function resetSettings() {
    const initial = createDefaults();
    setSettings(initial);
    setSavedSettings(initial);
    setLogoError("");
    setNotice({ tone: "success", message: "Default frontend values restored. No server settings were changed." });
  }

  function renderGeneralPanel() {
    return (
      <Panel title="General Settings" description="Basic store information and preferences." icon="settings" className="settings-general-card">
        <div className="settings-general-content">
          <div className="settings-logo-column">
            <div className="settings-logo-preview" role="img" aria-label="Store logo preview">
              {settings.general.logoData ? <Image src={settings.general.logoData} alt="Selected store logo preview" width={135} height={91} unoptimized /> : <><strong>LC</strong><span>Louiso Culture</span><small>Dress with Confidence</small></>}
            </div>
            <label className="settings-secondary-button settings-logo-button"><Glyph name="share" size={14} /> Change Logo<input type="file" accept="image/*" onChange={handleLogoSelection} /></label>
            {logoError && <p className="settings-field-error" role="alert">{logoError}</p>}
            <small className="settings-logo-note">Preview only; the image is not uploaded.</small>
          </div>
          <div className="settings-general-fields">
            <Field label="Store Name"><input required maxLength={80} value={settings.general.storeName} onChange={(event) => updateGeneral("storeName", event.target.value)} /></Field>
            <Field label="Store Tagline"><input required maxLength={120} value={settings.general.tagline} onChange={(event) => updateGeneral("tagline", event.target.value)} /></Field>
            <Field label="Store Description"><textarea required maxLength={500} rows={3} value={settings.general.description} onChange={(event) => updateGeneral("description", event.target.value)} /></Field>
          </div>
        </div>
      </Panel>
    );
  }

  function renderNotificationsPanel() {
    return (
      <Panel title="Notification Settings" description="Manage email and system notifications." icon="bell">
        <div className="settings-toggle-list">
          {notificationOptions.map((option) => <Toggle key={option.key} title={option.title} description={option.description} icon={option.icon} checked={settings.notifications[option.key]} onChange={(value) => setSettings((current) => ({ ...current, notifications: { ...current.notifications, [option.key]: value } }))} />)}
        </div>
      </Panel>
    );
  }

  function renderSecurityPanel() {
    return (
      <Panel title="Security Settings" description="Enhance your account and store security." icon="shield">
        <div className="settings-toggle-list">
          <Toggle title="Two-Factor Authentication" description="Add an extra layer of security. This preference does not change sign-in security." icon="lock" checked={settings.security.twoFactor} onChange={(value) => updateSecurity("twoFactor", value)} />
          <Toggle title="Login Notifications" description="Get notified of new logins. This is a local display preference only." icon="login" checked={settings.security.loginNotifications} onChange={(value) => updateSecurity("loginNotifications", value)} />
        </div>
        <div className="settings-select-row"><span className="settings-toggle-icon"><Glyph name="clock" /></span><div className="settings-toggle-copy"><strong>Session Timeout</strong><p>Choose a preferred inactivity timeout; this does not change your active session.</p></div><Field label="Session timeout"><select aria-label="Session timeout" value={settings.security.sessionTimeout} onChange={(event) => updateSecurity("sessionTimeout", event.target.value)}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">1 hour</option><option value="120">2 hours</option></select></Field></div>
      </Panel>
    );
  }

  function renderBusinessPanel() {
    return (
      <Panel title="Business Settings" description="Configure business operations and policies." icon="briefcase">
        <div className="settings-business-fields">
          <Field label="Store Currency"><select value={settings.business.currency} onChange={(event) => updateBusiness("currency", event.target.value)}><option>FCFA</option><option>USD</option><option>EUR</option><option>GBP</option></select></Field>
          <Field label="Free Shipping Threshold"><span className="settings-input-suffix"><input aria-label="Free shipping threshold" type="number" min="0" step="1" required value={settings.business.shippingThreshold} onChange={(event) => updateBusiness("shippingThreshold", event.target.value)} /><span>{settings.business.currency}</span></span></Field>
          <Field label="Default Tax Rate"><span className="settings-input-suffix"><input aria-label="Default tax rate" type="number" min="0" max="100" step="0.01" required value={settings.business.taxRate} onChange={(event) => updateBusiness("taxRate", event.target.value)} /><span>%</span></span></Field>
          <Field label="Default Shipping Method"><select value={settings.business.shippingMethod} onChange={(event) => updateBusiness("shippingMethod", event.target.value)}><option value="standard">Standard Delivery</option><option value="express">Express Delivery</option><option value="pickup">Store Pickup</option></select></Field>
          <Field label="Order Processing Time (days)"><input aria-label="Order processing time in days" type="number" min="1" max="365" step="1" required value={settings.business.processingDays} onChange={(event) => updateBusiness("processingDays", event.target.value)} /></Field>
        </div>
      </Panel>
    );
  }

  function renderAppearancePanel() {
    return (
      <Panel title="Appearance Settings" description="Preview display preferences for your admin workspace." icon="palette">
        <div className="settings-theme-options" role="group" aria-label="Theme preview">
          {(["light", "dark"] as const).map((theme) => <button key={theme} type="button" className={`settings-theme-choice${settings.appearance.theme === theme ? " selected" : ""}`} aria-pressed={settings.appearance.theme === theme} onClick={() => updateAppearance("theme", theme)}><span className={`settings-theme-swatch ${theme}`} /><span>{theme === "light" ? "Light Theme" : "Dark Theme"}</span></button>)}
          <label className="settings-color-choice"><span>Gold Accent Color</span><input aria-label="Gold accent color" type="color" value={settings.appearance.accentColor} onChange={(event) => updateAppearance("accentColor", event.target.value)} /></label>
        </div>
        <div className="settings-preview" style={{ backgroundColor: settings.appearance.theme === "dark" ? "#211f1c" : "#faf9f6", borderColor: settings.appearance.accentColor, color: settings.appearance.theme === "dark" ? "#fffaf0" : "#211f1c" }}>
          <div><span className="settings-preview-dot" style={{ backgroundColor: settings.appearance.accentColor }} /><strong>Store dashboard preview</strong><small>{settings.appearance.theme === "dark" ? "Dark" : "Light"} theme · Gold accent</small></div>
          <button type="button" style={{ backgroundColor: settings.appearance.accentColor }}>Preview</button>
        </div>
        <div className="settings-toggle-list settings-appearance-toggles">
          <Toggle title="Compact Sidebar" description="Save space with a condensed navigation sidebar. Preference preview only." icon="settings" checked={settings.appearance.compactSidebar} onChange={(value) => updateAppearance("compactSidebar", value)} />
          <Toggle title="Show Dashboard Animations" description="Allow subtle animations in the dashboard. This does not change the app globally." icon="palette" checked={settings.appearance.animations} onChange={(value) => updateAppearance("animations", value)} />
        </div>
      </Panel>
    );
  }

  function renderIntegrationsPanel() {
    return (
      <Panel title="Integrations" description="Review available connections. No integrations are configured." icon="puzzle">
        <div className="settings-integrations-grid">
          {integrations.map((integration) => <article className="settings-integration-card" key={integration.name}><span className="settings-integration-icon"><Glyph name={integration.icon} size={21} /></span><div className="settings-integration-copy"><h3>{integration.name}</h3><p>{integration.description}</p><span className="settings-status"><i />Not configured</span></div><button type="button" className="settings-secondary-button" onClick={() => setConfiguringIntegration(integration.name)}>Configure</button></article>)}
        </div>
        {configuringIntegration && <div className="settings-integration-notice" role="status"><p><strong>{configuringIntegration}</strong> cannot be configured here because no integration endpoint or connection status is available. No credentials were requested.</p><button type="button" className="settings-secondary-button" onClick={() => setConfiguringIntegration(null)}>Close</button></div>}
      </Panel>
    );
  }

  function renderSystemPanel() {
    const environment = process.env.NODE_ENV;
    const version = packageJson.version || "Not available";
    const framework = packageJson.dependencies.next || "Not available";
    return (
      <Panel title="System Information" description="Project details available to this frontend." icon="info">
        <dl className="settings-system-list">
          <div><dt>Application Name</dt><dd>Louiso Culture</dd></div>
          <div><dt>Environment</dt><dd>{environment === "production" ? "Production" : environment === "development" ? "Development" : "Not available"}</dd></div>
          <div><dt>Application Version</dt><dd>{version}</dd></div>
          <div><dt>Framework</dt><dd>Next.js {framework}</dd></div>
          <div><dt>Last updated</dt><dd>Not available</dd></div>
        </dl>
        <p className="settings-local-note">Only non-secret build metadata is shown. No environment variables or credentials are displayed.</p>
      </Panel>
    );
  }

  function renderActivePanel() {
    switch (activeTab) {
      case "general":
        return <div className="settings-overview-grid">{renderGeneralPanel()}{renderNotificationsPanel()}{renderSecurityPanel()}{renderBusinessPanel()}</div>;
      case "notifications": return renderNotificationsPanel();
      case "security": return renderSecurityPanel();
      case "business": return renderBusinessPanel();
      case "appearance": return renderAppearancePanel();
      case "integrations": return renderIntegrationsPanel();
      case "system": return renderSystemPanel();
    }
  }

  return (
    <section className="settings-page" aria-labelledby="settings-page-title">
      <header className="admin-welcome settings-welcome">
        <div><p className="admin-eyebrow">STORE MANAGEMENT</p><h1 id="settings-page-title">Settings Management</h1><p>Configure your store settings and preferences.</p></div>
        <span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span>
      </header>
      <nav className="settings-tabs" role="tablist" aria-label="Settings sections">
        {tabs.map((tab) => <button key={tab.id} type="button" role="tab" id={`settings-tab-${tab.id}`} aria-selected={activeTab === tab.id} aria-controls="settings-tabpanel" className={activeTab === tab.id ? "active" : ""} onClick={() => { setActiveTab(tab.id); setNotice(null); }}><Glyph name={tab.icon} size={16} /><span>{tab.label}</span></button>)}
      </nav>
      <form className="settings-form" onSubmit={saveVisibleSettings}>
        <div id="settings-tabpanel" role="tabpanel" aria-labelledby={`settings-tab-${activeTab}`} className="settings-tabpanel">
          {renderActivePanel()}
        </div>
        <div className="settings-actions">
          <div className="settings-save-status" aria-live="polite">
            <span className={isDirty ? "settings-unsaved-dot" : "settings-saved-dot"} />
            <span>{isDirty ? "Unsaved changes" : "No unsaved changes"}</span>
          </div>
          <div className="settings-action-buttons">
            <button type="button" className="settings-secondary-button" onClick={resetSettings}>Reset to Default</button>
            <button type="submit" className="settings-save-button">Save Changes</button>
          </div>
        </div>
        {notice && <p className={`settings-notice ${notice.tone}`} role="status">{notice.message}</p>}
        <p className="settings-local-note">Settings are frontend preferences only and are not connected to persistent server storage.</p>
      </form>
    </section>
  );
}
