import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Map,
  FlaskConical,
  Flame,
  Siren,
  ClipboardList,
  QrCode,
  ChevronRight,
  Menu,
  X,
  LockKeyhole,
  GraduationCap,
  Bell,
  ArrowUpRight,
  Phone,
  HeartPulse,
  Shield,
  LogOut,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { Admin } from "./admin";
import { Chatbot } from "./chatbot";
import { Modal } from "./common";
import { useLanguage, type Lang } from "./i18n";

export const navItems = [
  { to: "/" as const, key: "navHome" as const, label: "Accueil", icon: LayoutDashboard },
  { to: "/plans" as const, key: "navPlans" as const, label: "Plans d’évacuation", icon: Map },
  { to: "/produits" as const, key: "navProducts" as const, label: "Produits chimiques & FDS", icon: FlaskConical },
  { to: "/extincteurs" as const, key: "navExtinguishers" as const, label: "Extincteurs & Secours", icon: Flame },
  { to: "/simulateur" as const, key: "navSimulator" as const, label: "Simulateur d’urgence", icon: Siren },
  { to: "/signalements" as const, key: "navReports" as const, label: "Signalements", icon: ClipboardList },
  { to: "/qr-codes" as const, key: "navQr" as const, label: "Générateur de QR codes", icon: QrCode },
];

export function EmergencyContacts({ compact = false }: { compact?: boolean }) {
  const { data } = useQhse();
  const { t } = useLanguage();
  return (
    <div className={compact ? "emergency-compact" : "emergency-contacts"}>
      {[
        { label: t("civilProtection"), number: data.phones.civil, icon: Phone, primary: true },
        {
          label: t("infirmary"),
          number: data.phones.infirmary,
          icon: HeartPulse,
          primary: false,
        },
        { label: t("campusSecurity"), number: data.phones.security, icon: Shield, primary: false },
      ].map((c) => (
        <Button
          key={c.label}
          variant={c.primary ? "urgency" : "outline"}
          className="emergency-contact"
          asChild={Boolean(c.number)}
          disabled={!c.number}
        >
          {c.number ? (
            <a href={`tel:${c.number.replace(/[^+\d]/g, "")}`}>
              <c.icon />
              <span>
                <strong>{c.label}</strong>
                <small>{c.number}</small>
              </span>
              <ArrowUpRight className="contact-arrow" />
            </a>
          ) : (
            <>
              <c.icon />
              <span>
                <strong>{c.label}</strong>
                <small>{t("toFill")}</small>
              </span>
            </>
          )}
        </Button>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { data, admin, setAdmin, notice, setNotice } = useQhse();
  const { lang, setLang, t } = useLanguage();
  const [menu, setMenu] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [alerts, setAlerts] = useState(false);
  const current = navItems.find((i) => i.to === path);
  const pending = data.reports.filter((r) => r.status !== "Résolu").length;

  return (
    <div className="app-shell">
      <div className={`sidebar-backdrop ${menu ? "visible" : ""}`} onClick={() => setMenu(false)} />
      <aside className={`sidebar ${menu ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setMenu(false)}>
          <div className="brand-symbol">
            <img
              src="/logo-enpa.png.jpg"
              alt="Logo ENPA"
              className="h-full w-full object-contain"
            />
          </div>
          <span>
            Smart QHSE<small>{t("brandSub")}</small>
          </span>
        </Link>
        <div className="nav-label">{t("navSection")}</div>
        <nav>
          {navItems.map((item) => (
            <Button key={item.to} variant="nav" asChild>
              <Link
                to={item.to}
                activeOptions={{ exact: true }}
                className={path === item.to ? "active" : ""}
                onClick={() => setMenu(false)}
              >
                <item.icon size={19} />
                <span>{t(item.key)}</span>
                {item.to === "/signalements" && pending > 0 && (
                  <span className="nav-count">{pending}</span>
                )}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="campus-card">
            <GraduationCap size={25} />
            <strong>{t("campusTitle")}</strong>
            <p>{t("campusDesc")}</p>
            <div className="campus-tag">
              <span />
              {t("schoolName")}
            </div>
          </div>
          <Button
            variant="ghost"
            className="admin-button"
            onClick={() => {
              setAdminOpen(true);
              setMenu(false);
            }}
          >
            <LockKeyhole size={16} />
            {admin ? t("administration") : t("adminMode")}
            <ChevronRight size={15} />
          </Button>
          {admin && (
            <Button variant="ghost" size="sm" onClick={() => setAdmin(false)}>
              <LogOut />
              {t("exitAdmin")}
            </Button>
          )}
          <small className="sidebar-copyright">© 2026 ENPA · Smart QHSE</small>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Ouvrir le menu"
              onClick={() => setMenu(!menu)}
            >
              <Menu />
            </Button>
            <span>{t("platformTitle")}</span>
            <ChevronRight size={14} />
            <strong>{current ? t(current.key) : t("navHome")}</strong>
          </div>
          <div className="topbar-right">
            <div
              role="group"
              aria-label="Sélecteur de langue"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                background: "var(--muted)",
                padding: "3px",
                borderRadius: "6px",
                border: "1px solid var(--border)",
              }}
            >
              <Globe size={13} style={{ margin: "0 5px", color: "var(--muted-foreground)" }} />
              {(["fr", "en", "ar"] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  style={{
                    border: 0,
                    borderRadius: "4px",
                    padding: "3px 7px",
                    fontSize: "10px",
                    fontWeight: 800,
                    cursor: "pointer",
                    textTransform: "uppercase",
                    background: lang === code ? "var(--primary)" : "transparent",
                    color: lang === code ? "var(--primary-foreground)" : "var(--ink-soft)",
                  }}
                >
                  {code}
                </button>
              ))}
            </div>
            <span className="campus-status">
              <span />
              {t("campusStatus")}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Voir les notifications"
              className="notification-button"
              onClick={() => setAlerts(true)}
            >
              <Bell />
              {pending > 0 && <i />}
            </Button>
            <div className="user-avatar" title="Espace ENPA">
              EN
            </div>
          </div>
        </header>
        {notice && (
          <div className="notice">
            {notice}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Fermer le message"
              onClick={() => setNotice("")}
            >
              <X />
            </Button>
          </div>
        )}
        {admin && (
          <div className="admin-banner">
            <LockKeyhole size={14} />
            Mode administrateur local activé · modifications sur ce navigateur uniquement
          </div>
        )}
        <main className="main-content">{children}</main>
        <footer className="main-footer">
          <span>Smart QHSE – ENPA</span>
          <span>{t("footerSlogan")}</span>
          <span>{t("schoolName")} · QHSE-GRI</span>
        </footer>
      </div>
      <Admin open={adminOpen} onClose={() => setAdminOpen(false)} />
      <Chatbot />
      <Modal title={t("notifications")} open={alerts} onClose={() => setAlerts(false)}>
        <p>
          {pending
            ? `${pending} signalement(s) en attente de traitement sur ce navigateur.`
            : t("noPending")}
        </p>
        <Link to="/signalements" onClick={() => setAlerts(false)} className="text-primary">
          {t("seeReports")}
        </Link>
        <p className="muted-note">
          Les plans et consignes de démonstration doivent être validés avant un usage sur le campus.
        </p>
      </Modal>
    </div>
  );
}
