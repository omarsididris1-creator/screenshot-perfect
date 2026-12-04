import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Map,
  FlaskConical,
  Siren,
  Flame,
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { Admin } from "./admin";
import { Chatbot } from "./chatbot";
import { Modal } from "./common";

export const navItems = [
  { to: "/" as const, label: "Accueil", icon: LayoutDashboard },
  { to: "/plans" as const, label: "Plans d’évacuation", icon: Map },
  { to: "/produits" as const, label: "Produits chimiques & FDS", icon: FlaskConical },
  { to: "/extincteurs" as const, label: "Extincteurs & Secours", icon: Flame },
  { to: "/simulateur" as const, label: "Simulateur d’urgence", icon: Siren },
  { to: "/signalements" as const, label: "Signalements", icon: ClipboardList },
  { to: "/qr-codes" as const, label: "Générateur de QR codes", icon: QrCode },
];

export function EmergencyContacts({ compact = false }: { compact?: boolean }) {
  const { data } = useQhse();
  return (
    <div className={compact ? "emergency-compact" : "emergency-contacts"}>
      {[
        { label: "Protection Civile", number: data.phones.civil, icon: Phone, primary: true },
        {
          label: "Infirmerie ENPA",
          number: data.phones.infirmary,
          icon: HeartPulse,
          primary: false,
        },
        { label: "Sécurité du campus", number: data.phones.security, icon: Shield, primary: false },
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
                <small>À renseigner</small>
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
            Smart QHSE<small>ENPA · CAMPUS SÉCURISÉ</small>
          </span>
        </Link>
        <div className="nav-label">ESPACE PRÉVENTION</div>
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
                <span>{item.label}</span>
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
            <strong>La sécurité, notre priorité.</strong>
            <p>Un campus plus sûr commence par chacun de nous.</p>
            <div className="campus-tag">
              <span />
              École Nationale Polytechnique d’Alger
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
            {admin ? "Administration" : "Mode Admin"}
            <ChevronRight size={15} />
          </Button>
          {admin && (
            <Button variant="ghost" size="sm" onClick={() => setAdmin(false)}>
              <LogOut />
              Quitter le mode Admin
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
            <span>Plateforme QHSE – ENPA</span>
            <ChevronRight size={14} />
            <strong>{current?.label ?? "Accueil"}</strong>
          </div>
          <div className="topbar-right">
            <span className="campus-status">
              <span />
              Campus ENPA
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
          <span>Prévenir. Protéger. Agir.</span>
          <span>École Nationale Polytechnique d’Alger · QHSE-GRI</span>
        </footer>
      </div>
      <Admin open={adminOpen} onClose={() => setAdminOpen(false)} />
      <Chatbot />
      <Modal title="Notifications" open={alerts} onClose={() => setAlerts(false)}>
        <p>
          {pending
            ? `${pending} signalement(s) en attente de traitement sur ce navigateur.`
            : "Aucun signalement en attente."}
        </p>
        <Link to="/signalements" onClick={() => setAlerts(false)} className="text-primary">
          Voir les signalements →
        </Link>
        <p className="muted-note">
          Les plans et consignes de démonstration doivent être validés avant un usage sur le campus.
        </p>
      </Modal>
    </div>
  );
}
