"use client";

import { useState } from "react";
import type { ReactNode } from "react";

function SecurityIcon({ name, size = 17 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    ssl: <><path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5m4-1v5l3 2" /></>,
    password: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9m-4 4 3 3m-6-1 3 3" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" /></>,
    update: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6m-11 5h6m-6 4h6" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.shield}</svg>;
}

function SecurityCard({ title, description, icon, children, className = "" }: { title: string; description: string; icon: string; children: ReactNode; className?: string }) {
  return (
    <section className={`admin-panel security-management-card ${className}`}>
      <header className="security-card-heading">
        <span className="security-card-icon"><SecurityIcon name={icon} size={20} /></span>
        <div><h2>{title}</h2><p>{description}</p></div>
      </header>
      {children}
    </section>
  );
}

function SecuritySwitch({ checked, label, onChange }: { checked: boolean; label: string; onChange: (value: boolean) => void }) {
  return <button type="button" className={`security-switch${checked ? " checked" : ""}`} role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}><span /></button>;
}

const securityTips = [
  { title: "Use a strong and unique password", summary: "Avoid using common passwords.", detail: "Choose a long, unique password and do not reuse it on other services." , icon: "password" },
  { title: "Enable two-factor authentication", summary: "Add an extra layer of protection.", detail: "Two-factor authentication is not connected to sign-in on this page. Contact your administrator for account security options.", icon: "shield" },
  { title: "Be careful with suspicious links", summary: "Don't click on untrusted links or emails.", detail: "Verify unexpected messages and their destinations before opening links or sharing account information.", icon: "link" },
  { title: "Keep your account updated", summary: "Stay updated with the latest security features.", detail: "Use a current browser and review your account details regularly.", icon: "update" },
];

export default function SecurityManagement() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [loginNotificationsEnabled, setLoginNotificationsEnabled] = useState(true);
  const [notice, setNotice] = useState("");

  function resetToDefault() {
    setTwoFactorEnabled(true);
    setLoginNotificationsEnabled(true);
    setNotice("Frontend preferences restored. No account security settings were changed.");
  }

  return (
    <section className="security-management-page" aria-labelledby="security-page-title">
      <header className="admin-welcome security-welcome">
        <div><p className="admin-eyebrow">STORE MANAGEMENT</p><h1 id="security-page-title">Security Management</h1><p>Enhance your account and store security.</p></div>
        <span className="welcome-brand">Louiso Culture<small>Style. Quality. You.</small></span>
      </header>

      <div className="security-management-grid">
        <SecurityCard title="Security Overview" description="Your store security status at a glance." icon="shield" className="security-overview-card">
          <div className="security-overview-content">
            <div className="security-score-wrap">
              <div className="security-score-gauge" role="img" aria-label="Illustrative security score of 98 percent; no live security assessment is connected">
                <svg viewBox="0 0 120 120" aria-hidden="true"><circle className="security-score-track" cx="60" cy="60" r="48" /><circle className="security-score-progress" cx="60" cy="60" r="48" /></svg>
                <div className="security-score-value"><span className="security-score-shield"><SecurityIcon name="shield" size={27} /></span><strong>98%</strong><small>Security Score</small></div>
              </div>
              <span className="security-score-change">↑ +2% <small>Visual reference only</small></span>
            </div>
            <div className="security-status-list">
              <div className="security-status-row"><span className="security-status-icon green"><SecurityIcon name="check" size={13} /></span><span>Two-Factor Authentication</span><strong className={twoFactorEnabled ? "status-enabled" : "status-neutral"}>{twoFactorEnabled ? "Preference on" : "Preference off"}</strong></div>
              <div className="security-status-row"><span className="security-status-icon green"><SecurityIcon name="check" size={13} /></span><span>Login Notifications</span><strong className={loginNotificationsEnabled ? "status-enabled" : "status-neutral"}>{loginNotificationsEnabled ? "Preference on" : "Preference off"}</strong></div>
              <div className="security-status-row"><span className="security-status-icon green"><SecurityIcon name="check" size={13} /></span><span>Secure Session Management</span><strong className="status-enabled">Admin route protected</strong></div>
              <div className="security-status-row"><span className="security-status-icon neutral"><SecurityIcon name="ssl" size={13} /></span><span>SSL Encryption</span><strong className="status-neutral">Not verified</strong></div>
            </div>
          </div>
          <p className="security-disclaimer">The score is illustrative only; these controls do not assess or change account security.</p>
        </SecurityCard>

        <SecurityCard title="Two-Factor Authentication" description="Add an extra layer of security to your account." icon="shield" className="security-two-factor-card">
          <div className="security-two-factor-content">
            <div className="security-device-illustration" aria-hidden="true">
              <div className="security-phone"><span className="security-phone-speaker" /><span className="security-phone-check"><SecurityIcon name="check" size={28} /></span><span className="security-phone-home" /></div>
              <div className="security-lock-illustration"><SecurityIcon name="lock" size={25} /></div>
            </div>
            <div className="security-two-factor-options">
              <div className="security-preference-row"><div><strong>Enable 2FA</strong><p>Require a verification code when logging in.</p></div><SecuritySwitch checked={twoFactorEnabled} label="Enable two-factor authentication preference" onChange={(value) => { setTwoFactorEnabled(value); setNotice("This preference is local to this page and does not change sign-in security."); }} /></div>
              <div className="security-preference-row recovery-row"><div><strong>Recovery Codes</strong><p>Recovery code generation is not available here.</p></div><button type="button" className="security-view-codes" onClick={() => setNotice("Recovery codes are not available because account security is not connected to this frontend.")}><SecurityIcon name="file" size={15} />View Codes</button></div>
            </div>
          </div>
          <p className="security-local-note">Frontend preference only. Two-factor authentication is not enabled or changed on your account.</p>
        </SecurityCard>

        <SecurityCard title="Security Logs" description="Recent security activities on your account." icon="history" className="security-logs-card">
          <div className="security-log-heading"><span>Activity records are unavailable</span><button type="button" onClick={() => setNotice("Security event logs are not connected to this frontend.")}>View All <SecurityIcon name="arrow" size={13} /></button></div>
          <div className="security-log-table-wrap">
            <table className="security-log-table">
              <thead><tr><th>Date &amp; Time</th><th>Activity</th><th>Location</th><th>Status</th></tr></thead>
              <tbody><tr><td colSpan={4}><div className="security-log-empty"><SecurityIcon name="history" size={19} /><span>No security log data is available.</span></div></td></tr></tbody>
            </table>
          </div>
          <p className="security-local-note">No events are shown because a security log source is not connected.</p>
        </SecurityCard>

        <SecurityCard title="Security Tips" description="Follow these tips to keep your account more secure." icon="ssl" className="security-tips-card">
          <div className="security-tips-list">
            {securityTips.map((tip) => <details className="security-tip" key={tip.title}>
              <summary><span className="security-tip-icon"><SecurityIcon name={tip.icon} size={17} /></span><span className="security-tip-copy"><strong>{tip.title}</strong><small>{tip.summary}</small></span><span className="security-tip-chevron">›</span></summary>
              <p>{tip.detail}</p>
            </details>)}
          </div>
        </SecurityCard>
      </div>

      <footer className="security-page-footer">
        <span><SecurityIcon name="clock" size={14} />Last updated: Not available</span>
        <button type="button" className="security-reset-button" onClick={resetToDefault}><SecurityIcon name="history" size={14} />Reset to Default</button>
      </footer>
      {notice && <p className="security-notice" role="status">{notice}</p>}
      <p className="security-local-note security-page-note">Security preferences on this page are local only; account security changes and security logs are not connected.</p>
    </section>
  );
}
