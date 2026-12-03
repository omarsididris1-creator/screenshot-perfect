import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Map,
  FlaskConical,
  Siren,
  ClipboardList,
  ArrowUpRight,
  ArrowRight,
  Phone,
  CalendarDays,
  CheckCircle2,
  Footprints,
  Flame,
  Hand,
  Info,
  QrCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { PageHeading, SectionTitle, Status } from "./common";
import { EmergencyContacts } from "./shell";
import { CampusMap } from "./floor-plan";
export function Home() {
  const { data } = useQhse();
  const count = data.reports.filter((r) => r.status !== "Résolu").length;
  const modules = [
    {
      to: "/plans" as const,
      title: "Plans d’évacuation",
      text: "Repérez les issues de secours, les équipements et les points de rassemblement.",
      foot: "3 bâtiments disponibles",
      icon: Map,
      tone: "safe",
    },
    {
      to: "/produits" as const,
      title: "Produits chimiques & FDS",
      text: "Consultez les dangers, les EPI et les consignes de stockage des produits.",
      foot: `${data.chemicals.length} produits référencés`,
      icon: FlaskConical,
      tone: "info",
    },
    {
      to: "/simulateur" as const,
      title: "Simulateur d’urgence",
      text: "Testez vos réflexes face à un incident et préparez-vous à agir.",
      foot: "3 scénarios interactifs",
      icon: Siren,
      tone: "warn",
    },
    {
      to: "/signalements" as const,
      title: "Signaler une anomalie",
      text: "Une issue bloquée, un équipement défectueux ? Faites remonter le danger.",
      foot: count ? `${count} signalement(s) à traiter` : "Contribuez à un campus plus sûr",
      icon: ClipboardList,
      tone: "danger",
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="BIENVENUE SUR VOTRE ESPACE SÉCURITÉ"
        title="Ensemble, un campus plus sûr."
        description="Les bons outils et les bons réflexes pour prévenir les risques à l’ENPA."
        action={
          <div className="heading-date">
            <CalendarDays size={14} />
            École Nationale Polytechnique d’Alger
          </div>
        }
      />
      <section className="emergency-band" aria-label="Appels d’urgence">
        <div className="emergency-label">
          <Phone />
          <div>
            <strong>Besoin d’aide urgente ?</strong>
            <small>Chaque seconde compte.</small>
          </div>
        </div>
        <EmergencyContacts />
      </section>
      <section className="welcome-panel">
        <div>
          <div className="welcome-kicker">
            <ShieldCheck size={14} />
            PRÉVENTION & SÉCURITÉ AU QUOTIDIEN
          </div>
          <h2>
            Votre sécurité commence
            <br />
            par les bons réflexes.
          </h2>
          <p>
            Identifiez les risques, préparez vos déplacements et retrouvez les consignes
            essentielles de votre campus.
          </p>
          <div className="welcome-actions">
            <Button asChild>
              <Link to="/plans">
                <Map />
                Consulter les plans
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/simulateur">
                Tester mes réflexes
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <CampusMap />
      </section>
      <SectionTitle
        title="Vos outils de prévention"
        extra={<Status>6 modules à votre disposition</Status>}
      />
      <div className="module-grid">
        {modules.map((m) => (
          <Link key={m.to} to={m.to} className="module-card">
            <div className="module-card-header">
              <div className={`module-icon tone-${m.tone}`}>
                <m.icon size={22} />
              </div>
              <ArrowUpRight />
            </div>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            <div className="module-card-foot">
              <span />
              {m.foot}
            </div>
          </Link>
        ))}
      </div>
      <div className="dashboard-lower">
        <section>
          <SectionTitle
            title="Les consignes qui sauvent"
            extra={<ShieldCheck size={17} className="text-primary" />}
          />
          <div className="safety-list">
            {[
              {
                icon: Footprints,
                tone: "safe",
                title: "Évacuez calmement",
                text: "Suivez le balisage. Ne prenez jamais l’ascenseur.",
              },
              {
                icon: Flame,
                tone: "danger",
                title: "Alertez avant d’intervenir",
                text: "Appelez les secours. Ne vous mettez pas en danger.",
              },
              {
                icon: Hand,
                tone: "info",
                title: "Protégez-vous au laboratoire",
                text: "Portez les EPI adaptés et consultez la FDS.",
              },
            ].map((item) => (
              <div className="safety-row" key={item.title}>
                <div className={`module-icon tone-${item.tone}`}>
                  <item.icon size={17} />
                </div>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
                <CheckCircle2 size={14} />
              </div>
            ))}
          </div>
        </section>
        <section>
          <SectionTitle
            title="Prêts à agir ?"
            extra={<span className="section-subtitle">La préparation fait la différence</span>}
          />
          <div className="prepared-panel">
            <div className="prepared-icon">
              <Siren size={30} />
            </div>
            <div>
              <h3>Le bon réflexe, au bon moment.</h3>
              <p>Acide, incendie ou séisme : mettez-vous en situation et évaluez vos réflexes.</p>
              <Link to="/simulateur">
                Commencer une simulation
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
          <div className="quick-qr">
            <QrCode size={34} />
            <div>
              <strong>La sécurité à portée de scan.</strong>
              <p>Un QR code pour chaque lieu du campus.</p>
            </div>
            <Link to="/qr-codes" aria-label="Créer un QR code">
              <ArrowUpRight size={20} />
            </Link>
          </div>
        </section>
      </div>
      <div className="local-note">
        <Info size={16} />
        <span>
          Espace de démonstration : les plans, emplacements et fiches de synthèse doivent être
          validés par l’ENPA. Les signalements sont conservés sur ce navigateur et ne sont pas
          transmis aux secours.
        </span>
      </div>
    </>
  );
}
