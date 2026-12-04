import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Flame,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  PlayCircle,
  MapPin,
  Info,
  ArrowRight,
  AlertTriangle,
  Zap,
  FlaskConical,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type FireCaseId = "electrique" | "chimique" | "solide" | "gaz";

const fireCases: Record<
  FireCaseId,
  {
    label: string;
    examples: string;
    recommended: string;
    forbidden: string;
    reason: string;
    distance: string;
  }
> = {
  electrique: {
    label: "Équipement électrique / Informatique",
    examples: "Ordinateurs, serveurs, armoires électriques, vidéoprojecteurs",
    recommended: "Extincteur CO₂ (Dioxyde de carbone)",
    forbidden: "Eau pulvérisée (risque d’électrocution) et Poudre (endommage les circuits)",
    reason: "Le CO₂ étouffe le feu sans conduire l’électricité et ne laisse aucun résidu sur les appareils.",
    distance: "1 mètre minimum (tenir uniquement la poignée isolante, jamais le tromblon).",
  },
  chimique: {
    label: "Liquides inflammables / Solvants (Labos)",
    examples: "Éthanol, acétone, hydrocarbures, huiles, solvants de laboratoire",
    recommended: "Extincteur Poudre ABC ou CO₂ (petit foyer)",
    forbidden: "Jet d’eau plein (propage le liquide enflammé)",
    reason: "La poudre ABC isole rapidement les vapeurs inflammables et stoppe la réaction chimique.",
    distance: "2 à 3 mètres de la base des flammes.",
  },
  solide: {
    label: "Matériaux solides (Classe A)",
    examples: "Papier, carton, bois, mobilier de salle de cours, tissus",
    recommended: "Extincteur Eau pulvérisée avec additif (ou Poudre ABC)",
    forbidden: "CO₂ seul sur foyer profond (risque de reprise des braises)",
    reason: "L’eau avec additif refroidit les braises en profondeur et empêche le feu de repartir.",
    distance: "2 à 3 mètres en balayant la base du foyer.",
  },
  gaz: {
    label: "Feu de gaz (Classe C)",
    examples: "Becs Bunsen, bouteilles de gaz en laboratoire, chaufferie",
    recommended: "Extincteur Poudre ABC (uniquement après avoir coupé l’arrivée de gaz)",
    forbidden: "Eau pulvérisée",
    reason: "Ne jamais éteindre une fuite de gaz enflammée sans pouvoir fermer la vanne, sinon le gaz s’accumule et risque d’exploser.",
    distance: "3 mètres minimum après coupure de la vanne.",
  },
};

const extinguishers = [
  {
    name: "Extincteur CO₂ (Dioxyde de carbone)",
    classes: "Classe B & Électrique",
    badgeClass: "status-safe",
    tone: "tone-info",
    locations: "Salles informatiques, salles serveurs, laboratoires d’électronique, tableaux électriques",
    usage: "Idéal pour les appareils sous tension et les petits feux de liquides. Ne laisse aucune trace après utilisation.",
    caution: "Attention au froid extrême (-78 °C) à la sortie du diffuseur : risque de brûlure par le froid si on touche le tromblon.",
  },
  {
    name: "Extincteur à Poudre ABC",
    classes: "Classes A, B et C",
    badgeClass: "status-warn",
    tone: "tone-danger",
    locations: "Couloirs principaux, laboratoires de chimie, ateliers mécaniques, chaufferie",
    usage: "Extincteur polyvalent le plus rapide sur les feux de liquides inflammables, gaz et solides.",
    caution: "Réduit fortement la visibilité en espace clos et la poudre est corrosive pour les cartes électroniques.",
  },
  {
    name: "Extincteur à Eau pulvérisée + Additif",
    classes: "Classes A et B",
    badgeClass: "status-safe",
    tone: "tone-safe",
    locations: "Amphithéâtres, salles de cours, bibliothèque, administration",
    usage: "Refroidit durablement les matériaux solides (papier, bois, mobilier) et forme un film étanche sur certains liquides.",
    caution: "Ne pas utiliser sur des installations électriques au-delà de 1000 V ni sur des produits réagissant avec l’eau.",
  },
];

const passSteps = [
  {
    letter: "P",
    title: "Percuter / Retirer la goupille",
    detail: "Tirez fermement sur l’anneau métallique pour briser le scellé de sécurité.",
  },
  {
    letter: "A",
    title: "Ajuster et viser la base",
    detail: "Dirigez la lance ou le tromblon vers la base des flammes (et non le haut de la fumée).",
  },
  {
    letter: "S",
    title: "Serrer la poignée",
    detail: "Appuyez à fond sur la poignée supérieure en gardant le dos vers une sortie dégagée.",
  },
  {
    letter: "S",
    title: "Secouer / Balayer",
    detail: "Effectuez un mouvement lent de balayage de gauche à droite jusqu’à extinction complète.",
  },
];

const campusInventory = [
  { zone: "Bloc Pédagogique A (RDC & Étages)", type: "Eau pulvérisée + Additif (6 L)", count: "8 unités", status: "Opérationnel" },
  { zone: "Laboratoires de Chimie & Génie des Procédés", type: "Poudre ABC (6 kg) + CO₂ (2 kg)", count: "10 unités", status: "Opérationnel" },
  { zone: "Centre de Calcul & Salles Informatiques", type: "CO₂ (2 kg et 5 kg)", count: "6 unités", status: "Opérationnel" },
  { zone: "Amphithéâtres & Bibliothèque", type: "Eau pulvérisée + Additif (6 L)", count: "6 unités", status: "Opérationnel" },
  { zone: "Ateliers & Local Technique", type: "Poudre ABC (9 kg)", count: "4 unités", status: "À vérifier" },
];

export function Extincteurs() {
  const [selectedCase, setSelectedCase] = useState<FireCaseId>("electrique");
  const activeGuide = fireCases[selectedCase];

  return (
    <div>
      <div className="page-heading">
        <div>
          <div className="eyebrow">MOYENS DE PREMIÈRE INTERVENTION · ENPA</div>
          <h1>Extincteurs & Sécurité Incendie</h1>
          <p>
            Identifiez immédiatement l’extincteur adapté au danger, apprenez les gestes réflexes en vidéo et consultez la répartition sur le campus.
          </p>
        </div>
        <Button asChild>
          <Link to="/signalements">
            Signaler un extincteur défectueux
            <ArrowRight size={15} />
          </Link>
        </Button>
      </div>

      {/* Assistant rapide : Quel extincteur choisir ? */}
      <div className="section-title">
        <div>
          <h2>1. Assistant rapide : Quel extincteur utiliser ?</h2>
          <p className="section-subtitle">Sélectionnez l’origine du départ de feu pour afficher la consigne immédiate.</p>
        </div>
      </div>

      <div className="module-grid" style={{ marginBottom: "18px" }}>
        {(
          [
            { id: "electrique", icon: Zap, title: "Électrique / PC" },
            { id: "chimique", icon: FlaskConical, title: "Solvants / Chimie" },
            { id: "solide", icon: FileText, title: "Papier / Bois" },
            { id: "gaz", icon: Flame, title: "Fuite / Feu de gaz" },
          ] as const
        ).map((item) => {
          const isSelected = selectedCase === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedCase(item.id)}
              className="module-card"
              style={{
                minHeight: "auto",
                cursor: "pointer",
                textAlign: "left",
                borderColor: isSelected ? "var(--primary)" : "var(--border)",
                background: isSelected ? "var(--accent)" : "var(--card)",
              }}
            >
              <div className="module-card-header" style={{ marginBottom: "10px" }}>
                <div className={`module-icon ${isSelected ? "tone-safe" : "tone-info"}`}>
                  <item.icon size={20} />
                </div>
                {isSelected && <span className="status status-safe">Sélectionné</span>}
              </div>
              <h3>{item.title}</h3>
              <p>{fireCases[item.id].examples}</p>
            </button>
          );
        })}
      </div>

      <div
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          padding: "22px",
          marginBottom: "28px",
        }}
      >
        <h3 style={{ fontSize: "16px", marginBottom: "14px" }}>{activeGuide.label}</h3>
        <div className="form-grid">
          <div
            style={{
              background: "var(--accent)",
              padding: "15px",
              borderRadius: "6px",
              borderLeft: "4px solid var(--primary)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, color: "var(--primary)", marginBottom: "6px" }}>
              <CheckCircle2 size={17} />
              Extincteur recommandé : {activeGuide.recommended}
            </div>
            <p style={{ fontSize: "12px", lineHeight: 1.7 }}>{activeGuide.reason}</p>
            <p style={{ fontSize: "11px", fontWeight: 700, marginTop: "8px", color: "var(--ink-soft)" }}>
              Distance d’attaque : {activeGuide.distance}
            </p>
          </div>

          <div
            style={{
              background: "var(--danger-soft)",
              padding: "15px",
              borderRadius: "6px",
              borderLeft: "4px solid var(--destructive)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, color: "var(--destructive)", marginBottom: "6px" }}>
              <XCircle size={17} />
              À ne jamais utiliser
            </div>
            <p style={{ fontSize: "12px", lineHeight: 1.7 }}>{activeGuide.forbidden}</p>
            <p style={{ fontSize: "11px", marginTop: "8px", color: "var(--muted-foreground)" }}>
              Si le feu dépasse la taille d’une corbeille ou dégage une fumée toxique : évacuez et déclenchez l’alarme.
            </p>
          </div>
        </div>
      </div>

      {/* Les 3 extincteurs présents à l'ENPA */}
      <div className="section-title">
        <div>
          <h2>2. Les extincteurs disponibles sur le campus ENPA</h2>
          <p className="section-subtitle">Caractéristiques, zones d’implantation et précautions d’emploi.</p>
        </div>
      </div>

      <div className="scenario-grid" style={{ marginTop: "14px", marginBottom: "28px" }}>
        {extinguishers.map((ext) => (
          <div key={ext.name} className="scenario-card">
            <div className="scenario-body">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <div className={`module-icon ${ext.tone}`}>
                  <Flame size={20} />
                </div>
                <span className={`status ${ext.badgeClass}`}>
                  <span />
                  {ext.classes}
                </span>
              </div>
              <h2 style={{ fontSize: "16px", marginBottom: "8px" }}>{ext.name}</h2>
              <p style={{ margin: "0 0 12px" }}>{ext.usage}</p>
              <div style={{ fontSize: "11px", color: "var(--ink-soft)", marginBottom: "10px", display: "flex", gap: "6px" }}>
                <MapPin size={14} style={{ flexShrink: 0, color: "var(--primary)", marginTop: "2px" }} />
                <span>
                  <strong>Où le trouver :</strong> {ext.locations}
                </span>
              </div>
              <div
                style={{
                  marginTop: "auto",
                  padding: "10px",
                  borderRadius: "6px",
                  background: "var(--warning-soft)",
                  fontSize: "11px",
                  lineHeight: 1.6,
                  color: "var(--ink-soft)",
                }}
              >
                <strong>Précaution :</strong> {ext.caution}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Vidéo explicative + Méthode P.A.S.S. */}
      <div className="section-title">
        <div>
          <h2>3. Comment utiliser un extincteur (Vidéo & Méthode P.A.S.S.)</h2>
          <p className="section-subtitle">Les 4 gestes essentiels à maîtriser en moins de 30 secondes.</p>
        </div>
      </div>

      <div className="dashboard-lower" style={{ marginBottom: "28px" }}>
        <div
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          <div style={{ aspectRatio: "16/9", width: "100%", background: "#0f172a" }}>
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/PQV71INDaqY"
              title="Démonstration d'utilisation d'un extincteur"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ border: 0, display: "block" }}
            />
          </div>
          <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: "10px", fontSize: "12px" }}>
            <PlayCircle size={18} style={{ color: "var(--primary)", flexShrink: 0 }} />
            <span>
              <strong>Démonstration pratique :</strong> attaque à la base des flammes et maintien de la distance de sécurité.
            </span>
          </div>
        </div>

        <div className="safety-list">
          {passSteps.map((step) => (
            <div key={step.letter + step.title} className="safety-row">
              <div
                className="module-icon tone-safe"
                style={{ fontWeight: 800, fontSize: "15px" }}
              >
                {step.letter}
              </div>
              <div>
                <strong>{step.title}</strong>
                <p>{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inventaire par bâtiment */}
      <div className="section-title">
        <div>
          <h2>4. Répartition des extincteurs à l’ENPA</h2>
          <p className="section-subtitle">Localisation indicative par zone du campus (à mettre à jour par le service QHSE).</p>
        </div>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Bâtiment / Zone du campus</th>
              <th>Type d’extincteur installé</th>
              <th>Dotation</th>
              <th>État de contrôle</th>
            </tr>
          </thead>
          <tbody>
            {campusInventory.map((row) => (
              <tr key={row.zone}>
                <td>
                  <strong>{row.zone}</strong>
                </td>
                <td>{row.type}</td>
                <td>{row.count}</td>
                <td>
                  <span className={`status ${row.status === "Opérationnel" ? "status-safe" : "status-warn"}`}>
                    <span />
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="local-note">
        <Info size={18} />
        <div>
          <strong>Règle d’or de sécurité ENPA :</strong> N’intervenez jamais seul ou sans avoir prévenu les secours. Si l’extincteur est vidé, dégoupillé ou que son aiguille de pression est dans la zone rouge, déclarez-le immédiatement dans l’onglet{" "}
          <Link to="/signalements" style={{ color: "var(--primary)", fontWeight: 700 }}>
            Signalements
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
