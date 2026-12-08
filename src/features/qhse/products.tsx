import { useState, type FormEvent } from "react";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import {
  Search,
  MapPin,
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  Layers,
  AlertTriangle,
  FlaskConical,
  Save,
  ExternalLink,
  Info,
  X,
  ChevronDown,
  ChevronUp,
  Printer,
  FileDown,
  ArrowLeftRight,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { chemicalSchema, hazardLabels, type Chemical } from "./data";
import { PageHeading, Modal, Hazard } from "./common";
import { useLanguage, type Lang } from "./i18n";

type HazardKey =
  | "corrosive"
  | "flame"
  | "toxic"
  | "health"
  | "warning"
  | "oxidizer"
  | "environment";

const guideCopy: Record<
  Lang,
  {
    toggleTitle: string;
    toggleSub: string;
    reflexPrefix: string;
    items: Record<HazardKey, { code: string; name: string; meaning: string; reflex: string }>;
  }
> = {
  fr: {
    toggleTitle: "Guide des pictogrammes de danger (SGH / CLP)",
    toggleSub: "Cliquez sur un symbole pour filtrer les produits et voir les EPI obligatoires",
    reflexPrefix: "Réflexe & EPI :",
    items: {
      corrosive: {
        code: "SGH05",
        name: "Corrosif",
        meaning: "Provoque de graves brûlures de la peau, des lésions oculaires et attaque les métaux.",
        reflex: "Blouse coton, lunettes étanches, gants chimiques et manipulation sous hotte.",
      },
      flame: {
        code: "SGH02",
        name: "Inflammable",
        meaning: "S’enflamme facilement au contact d’une flamme, d’une étincelle ou de la chaleur.",
        reflex: "Éloigner toute source d’ignition et stocker en armoire ventilée.",
      },
      toxic: {
        code: "SGH06",
        name: "Toxicité aiguë",
        meaning: "Mortel ou très toxique par inhalation, ingestion ou contact cutané.",
        reflex: "Travail sous sorbonne obligatoire, gants adaptés et ne jamais manipuler seul.",
      },
      health: {
        code: "SGH08",
        name: "Danger grave pour la santé",
        meaning: "Peut provoquer des effets graves à long terme (respiratoires, cancérogènes, organes).",
        reflex: "Éviter toute inhalation de vapeurs/poussières et consulter la FDS avant usage.",
      },
      warning: {
        code: "SGH07",
        name: "Irritant / Nocif",
        meaning: "Peut irriter les yeux, la peau ou les voies respiratoires, ou causer des vertiges.",
        reflex: "Porter gants et lunettes de protection, bien ventiler la salle.",
      },
      oxidizer: {
        code: "SGH03",
        name: "Comburant",
        meaning: "Peut provoquer ou aggraver un incendie au contact de produits inflammables.",
        reflex: "Séparer strictement des solvants, acides et matières combustibles.",
      },
      environment: {
        code: "SGH09",
        name: "Danger pour l’environnement",
        meaning: "Toxique pour les organismes aquatiques et les nappes phréatiques.",
        reflex: "Ne jamais rejeter à l’évier : collecter dans les bidons de déchets chimiques.",
      },
    },
  },
  en: {
    toggleTitle: "Hazard Pictograms Guide (GHS / CLP)",
    toggleSub: "Click a symbol to filter chemicals and view required PPE",
    reflexPrefix: "Safety & PPE:",
    items: {
      corrosive: {
        code: "GHS05",
        name: "Corrosive",
        meaning: "Causes severe skin burns, eye damage, and corrodes metals.",
        reflex: "Cotton lab coat, sealed goggles, chemical-resistant gloves, fume hood.",
      },
      flame: {
        code: "GHS02",
        name: "Flammable",
        meaning: "Catches fire easily near flames, sparks, or heat sources.",
        reflex: "Keep away from ignition sources and store in a flammable cabinet.",
      },
      toxic: {
        code: "GHS06",
        name: "Acute Toxicity",
        meaning: "Fatal or toxic if inhaled, swallowed, or in contact with skin.",
        reflex: "Mandatory fume hood use, compatible gloves, never work alone.",
      },
      health: {
        code: "GHS08",
        name: "Serious Health Hazard",
        meaning: "May cause serious long-term organ, respiratory, or carcinogenic effects.",
        reflex: "Avoid breathing vapors/dust and check the SDS before handling.",
      },
      warning: {
        code: "GHS07",
        name: "Irritant / Harmful",
        meaning: "May irritate eyes, skin, or respiratory tract, or cause drowsiness.",
        reflex: "Wear protective gloves and safety glasses; ensure good ventilation.",
      },
      oxidizer: {
        code: "GHS03",
        name: "Oxidizer",
        meaning: "May cause or intensify fire when in contact with flammable materials.",
        reflex: "Store strictly away from solvents, acids, and combustibles.",
      },
      environment: {
        code: "GHS09",
        name: "Environmental Hazard",
        meaning: "Toxic to aquatic life with long-lasting effects.",
        reflex: "Never pour down the sink; dispose of in designated chemical waste drums.",
      },
    },
  },
  ar: {
    toggleTitle: "دليل رموز الخطر الكيميائي (SGH / CLP)",
    toggleSub: "انقر على الرمز لتصفية المواد ومعرفة معدات الوقاية الإلزامية",
    reflexPrefix: "الوقاية والتصرف:",
    items: {
      corrosive: {
        code: "SGH05",
        name: "مادة أكّالة (حارقة)",
        meaning: "تسبب حروقاً جلدية خطيرة وتلفاً للعينين وتؤدي إلى تآكل المعادن.",
        reflex: "مئزر قطني، نظارات واقية محكمة، قفازات كيميائية والعمل تحت الساحبة.",
      },
      flame: {
        code: "SGH02",
        name: "قابل للاشتعال",
        meaning: "يشتعل بسهولة عند ملامسة اللهب أو الشرارات أو مصادر الحرارة.",
        reflex: "إبعاد جميع مصادر الاشتعال والتخزين في خزانة مخصصة للمواد القابلة للاشتعال.",
      },
      toxic: {
        code: "SGH06",
        name: "سمّية حادة",
        meaning: "قاتل أو شديد السمّية عند الاستنشاق أو البلع أو ملامسة الجلد.",
        reflex: "العمل الإلزامي تحت الساحبة، ارتداء قفازات مناسبة وعدم العمل بمفردك.",
      },
      health: {
        code: "SGH08",
        name: "خطر جسيم على الصحة",
        meaning: "قد يسبب أضراراً خطيرة على المدى الطويل (الجهاز التنفسي أو الأعضاء).",
        reflex: "تجنب استنشاق الأبخرة والاطلاع على بطاقة السلامة (FDS) قبل الاستعمال.",
      },
      warning: {
        code: "SGH07",
        name: "مادة مهيّجة / ضارة",
        meaning: "قد تسبب تهيج العينين أو الجلد أو الجهاز التنفسي أو الدوار.",
        reflex: "ارتداء القفازات والنظارات الواقية مع تهوية القاعة جيداً.",
      },
      oxidizer: {
        code: "SGH03",
        name: "مادة مؤكسدة",
        meaning: "قد تسبب حريقاً أو تزيد من اشتعاله عند ملامسة المواد القابلة للاشتعال.",
        reflex: "تخزينها بشكل منفصل تماماً عن المذيبات والأحماض والمواد القابلة للاحتراق.",
      },
      environment: {
        code: "SGH09",
        name: "خطر على البيئة",
        meaning: "سام للكائنات المائية ويلوث المياه الجوفية.",
        reflex: "يُمنع سكبه في المغسلة؛ يُجمع في حاويات النفايات الكيميائية المخصصة.",
      },
    },
  },
};

function DiamondSymbol({ kind }: { kind: HazardKey }) {
  return (
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" style={{ flexShrink: 0 }}>
      <polygon
        points="32,4 60,32 32,60 4,32"
        fill="#ffffff"
        stroke="#dc2626"
        strokeWidth="4.5"
      />
      {kind === "corrosive" && (
        <g fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round">
          <path d="M 22 22 L 28 18 L 30 21 L 24 25 Z" />
          <path d="M 42 22 L 36 18 L 34 21 L 40 25 Z" />
          <line x1="18" y1="36" x2="29" y2="36" strokeWidth="3" />
          <path d="M 35 37 C 38 35, 43 35, 46 37" strokeWidth="3" />
          <circle cx="25" cy="30" r="1" fill="#0f172a" />
          <circle cx="39" cy="30" r="1" fill="#0f172a" />
        </g>
      )}
      {kind === "flame" && (
        <path
          d="M 32 18 C 36 24, 41 28, 41 35 C 41 41, 37 45, 32 45 C 27 45, 23 41, 23 35 C 23 31, 26 28, 28 26 C 28 29, 30 30, 31 28 C 30 24, 31 21, 32 18 Z"
          fill="#0f172a"
        />
      )}
      {kind === "toxic" && (
        <g fill="#0f172a">
          <circle cx="32" cy="26" r="7" />
          <rect x="28" y="31" width="8" height="4" rx="1" />
          <circle cx="29.5" cy="25.5" r="1.5" fill="#ffffff" />
          <circle cx="34.5" cy="25.5" r="1.5" fill="#ffffff" />
          <line x1="21" y1="42" x2="43" y2="36" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="21" y1="36" x2="43" y2="42" stroke="#0f172a" strokeWidth="2.5" />
        </g>
      )}
      {kind === "health" && (
        <g fill="#0f172a">
          <circle cx="32" cy="21" r="4" />
          <path d="M 24 27 Q 32 25 40 27 L 38 43 L 26 43 Z" />
          <polygon
            points="32,28 34,32 38,32 35,35 36,39 32,36 28,39 29,35 26,32 30,32"
            fill="#ffffff"
          />
        </g>
      )}
      {kind === "warning" && (
        <g fill="#0f172a">
          <rect x="30" y="20" width="4" height="15" rx="2" />
          <circle cx="32" cy="41" r="2.4" />
        </g>
      )}
      {kind === "oxidizer" && (
        <g>
          <circle cx="32" cy="36" r="6" fill="none" stroke="#0f172a" strokeWidth="2.4" />
          <path d="M 32 17 C 35 21, 38 24, 37 29 L 27 29 C 26 24, 29 21, 32 17 Z" fill="#0f172a" />
        </g>
      )}
      {kind === "environment" && (
        <g fill="#0f172a">
          <line x1="25" y1="22" x2="25" y2="37" stroke="#0f172a" strokeWidth="2.4" />
          <line x1="25" y1="27" x2="20" y2="23" stroke="#0f172a" strokeWidth="2" />
          <line x1="25" y1="29" x2="30" y2="24" stroke="#0f172a" strokeWidth="2" />
          <ellipse cx="37" cy="39" rx="6" ry="3" />
          <polygon points="42,39 46,36 46,42" />
        </g>
      )}
    </svg>
  );
}

function HazardGuideSection({
  selectedHazard,
  onSelectHazard,
}: {
  selectedHazard: HazardKey | null;
  onSelectHazard: (h: HazardKey | null) => void;
}) {
  const { lang } = useLanguage();
  const copy = guideCopy[lang];
  const [open, setOpen] = useState(false);
  const keys = Object.keys(copy.items) as HazardKey[];

  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "8px",
        padding: "14px 18px",
        marginBottom: "14px",
      }}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          background: "transparent",
          border: 0,
          padding: 0,
          cursor: "pointer",
          textAlign: "start",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div className="module-icon tone-danger">
            <Info size={18} />
          </div>
          <div>
            <strong style={{ fontSize: "14px", display: "block" }}>{copy.toggleTitle}</strong>
            <span style={{ fontSize: "12px", color: "var(--muted-foreground)" }}>
              {copy.toggleSub}
            </span>
          </div>
        </div>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "12px",
            marginTop: "16px",
          }}
        >
          {keys.map((key) => {
            const item = copy.items[key];
            const isSelected = selectedHazard === key;
            return (
              <div
                key={key}
                onClick={() => onSelectHazard(isSelected ? null : key)}
                style={{
                  display: "flex",
                  gap: "12px",
                  padding: "12px",
                  borderRadius: "6px",
                  border: `1px solid ${isSelected ? "#dc2626" : "var(--border)"}`,
                  background: isSelected ? "var(--danger-soft)" : "var(--background)",
                  cursor: "pointer",
                }}
              >
                <DiamondSymbol kind={key} />
                <div style={{ fontSize: "12px", lineHeight: 1.55 }}>
                  <div style={{ fontWeight: 800, marginBottom: "3px" }}>
                    {item.name}{" "}
                    <span style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>
                      ({item.code})
                    </span>
                  </div>
                  <p style={{ margin: "0 0 6px", color: "var(--ink-soft)" }}>{item.meaning}</p>
                  <div style={{ fontSize: "11px", color: "#15803d", fontWeight: 600 }}>
                    {copy.reflexPrefix} {item.reflex}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   MATRICE D'INCOMPATIBILITÉ CHIMIQUE RAPIDE
   ============================================================================ */

type CompatibilityLevel = "danger" | "caution" | "safe" | "same";

interface CompatibilityVerdict {
  level: CompatibilityLevel;
  title: string;
  detail: string;
  action: string;
}

const matrixCopy: Record<
  Lang,
  {
    toggleTitle: string;
    toggleSub: string;
    productALabel: string;
    productBLabel: string;
    selectPlaceholder: string;
    presetsLabel: string;
    presetAcidBase: string;
    presetOxidizerSolvent: string;
    sameTitle: string;
    sameDetail: string;
    sameAction: string;
    dangerAcidBaseTitle: string;
    dangerAcidBaseDetail: string;
    dangerAcidBaseAction: string;
    dangerOxFlamTitle: string;
    dangerOxFlamDetail: string;
    dangerOxFlamAction: string;
    dangerAcidToxTitle: string;
    dangerAcidToxDetail: string;
    dangerAcidToxAction: string;
    dangerOxCorrTitle: string;
    dangerOxCorrDetail: string;
    dangerOxCorrAction: string;
    dangerTextTitle: string;
    dangerTextDetail: string;
    dangerTextAction: string;
    cautionFlamTitle: string;
    cautionFlamDetail: string;
    cautionFlamAction: string;
    safeTitle: string;
    safeDetail: string;
    safeAction: string;
    notesTitle: string;
  }
> = {
  fr: {
    toggleTitle: "Matrice d’incompatibilité rapide (Stockage & Manipulation)",
    toggleSub: "Sélectionnez 2 produits pour vérifier immédiatement le risque de réaction dangereuse",
    productALabel: "Produit A",
    productBLabel: "Produit B",
    selectPlaceholder: "Choisir un produit…",
    presetsLabel: "Tests rapides :",
    presetAcidBase: "Acide + Base",
    presetOxidizerSolvent: "Comburant + Solvant",
    sameTitle: "Même produit sélectionné",
    sameDetail: "Vous avez sélectionné deux fois la même substance chimique.",
    sameAction: "Choisissez un second produit différent pour évaluer leur compatibilité.",
    dangerAcidBaseTitle: "INCOMPATIBLE — Réaction acido-basique violente et exothermique",
    dangerAcidBaseDetail:
      "Le mélange d’un acide fort et d’une base forte libère une chaleur intense provoquant ébullition soudaine, projections corrosives et dégagement de vapeurs toxiques.",
    dangerAcidBaseAction:
      "Stockage strictement séparé (bacs de rétention distincts). Ne jamais mélanger sans protocole dilué sous hotte.",
    dangerOxFlamTitle: "DANGER CRITIQUE — Risque d’incendie spontané ou d’explosion",
    dangerOxFlamDetail:
      "Un agent comburant (oxydant) au contact d’un solvant ou liquide inflammable peut déclencher une inflammation spontanée ou une explosion violente.",
    dangerOxFlamAction:
      "Séparation physique obligatoire : armoire ventilée anti-feu pour inflammables, armoire dédiée pour comburants.",
    dangerAcidToxTitle: "DANGER CRITIQUE — Dégagement possible de gaz toxiques ou mortels",
    dangerAcidToxDetail:
      "Le contact entre un acide corrosif et cette substance toxique/réactive peut libérer instantanément des gaz mortels ou irritants (chlore, vapeurs acides).",
    dangerAcidToxAction:
      "Interdiction absolue de stockage conjoint ou de mélange dans le même évier/bidon de déchets.",
    dangerOxCorrTitle: "INCOMPATIBLE — Décomposition violente et vapeurs corrosives",
    dangerOxCorrDetail:
      "La mise en contact d’un comburant et d’un produit corrosif entraîne une instabilité chimique avec dégagement de chaleur et de vapeurs dangereuses.",
    dangerOxCorrAction:
      "Isoler dans des compartiments séparés avec rétention indépendante.",
    dangerTextTitle: "INCOMPATIBLE — Alerte croisée sur les fiches de sécurité",
    dangerTextDetail:
      "Les restrictions de stockage de l’un de ces produits mentionnent explicitement la famille chimique ou la formule de l’autre.",
    dangerTextAction:
      "Ne pas stocker côte à côte ; vérifier les rubriques 7 et 10 des FDS fournisseurs avant toute manipulation.",
    cautionFlamTitle: "PRÉCAUTION — Deux produits inflammables",
    cautionFlamDetail:
      "Les deux substances présentent un risque d’inflammation élevé et génèrent des vapeurs combustibles.",
    cautionFlamAction:
      "Stockage conjoint autorisé uniquement en armoire ventilée anti-feu (coupe-feu 90 min), loin de toute étincelle.",
    safeTitle: "COMPATIBLE (Sous réserve de vérification des FDS)",
    safeDetail:
      "Aucune incompatibilité majeure SGH détectée entre ces deux familles chimiques selon les données enregistrées.",
    safeAction:
      "Maintenir les flacons fermés, étiquetés et consulter les FDS en cas de changement de concentration.",
    notesTitle: "Rappel des incompatibilités enregistrées :",
  },
  en: {
    toggleTitle: "Quick Chemical Incompatibility Matrix (Storage & Handling)",
    toggleSub: "Select 2 chemicals to immediately check for hazardous reaction risks",
    productALabel: "Chemical A",
    productBLabel: "Chemical B",
    selectPlaceholder: "Select a chemical…",
    presetsLabel: "Quick presets:",
    presetAcidBase: "Acid + Base",
    presetOxidizerSolvent: "Oxidizer + Solvent",
    sameTitle: "Same chemical selected",
    sameDetail: "You selected the exact same substance twice.",
    sameAction: "Select a different second chemical to check compatibility.",
    dangerAcidBaseTitle: "INCOMPATIBLE — Violent exothermic acid-base reaction",
    dangerAcidBaseDetail:
      "Mixing a strong acid and a strong base releases intense heat causing sudden boiling, corrosive splashes, and hazardous fumes.",
    dangerAcidBaseAction:
      "Store in strictly separate secondary containment trays. Never mix undiluted outside a fume hood.",
    dangerOxFlamTitle: "CRITICAL HAZARD — Spontaneous fire or explosion risk",
    dangerOxFlamDetail:
      "An oxidizer in contact with a flammable solvent can trigger spontaneous ignition or a violent explosion.",
    dangerOxFlamAction:
      "Mandatory physical separation: flammable safety cabinet vs. dedicated oxidizer storage.",
    dangerAcidToxTitle: "CRITICAL HAZARD — Potential release of toxic/lethal gases",
    dangerAcidToxDetail:
      "Contact between a corrosive acid and this toxic/reactive product can immediately release lethal or toxic gases.",
    dangerAcidToxAction:
      "Strictly prohibit co-storage or mixing in the same sink or chemical waste drum.",
    dangerOxCorrTitle: "INCOMPATIBLE — Violent decomposition & corrosive vapors",
    dangerOxCorrDetail:
      "Combining an oxidizer with a corrosive chemical causes chemical instability, heat, and hazardous vapors.",
    dangerOxCorrAction:
      "Isolate in separate compartments with independent containment.",
    dangerTextTitle: "INCOMPATIBLE — Cross-alert in safety sheets",
    dangerTextDetail:
      "The storage restrictions of one chemical explicitly warn against the chemical family or formula of the other.",
    dangerTextAction:
      "Do not store side by side; review Sections 7 and 10 of the supplier SDS before handling.",
    cautionFlamTitle: "CAUTION — Both chemicals are flammable",
    cautionFlamDetail:
      "Both substances carry a high fire risk and emit combustible vapors.",
    cautionFlamAction:
      "Co-storage allowed only inside a ventilated fire-rated safety cabinet away from ignition sources.",
    safeTitle: "COMPATIBLE (Subject to SDS verification)",
    safeDetail:
      "No major GHS incompatibility detected between these two chemical classes based on stored records.",
    safeAction:
      "Keep containers tightly closed, labeled, and check supplier SDS for concentration-specific rules.",
    notesTitle: "Recorded incompatibility notes:",
  },
  ar: {
    toggleTitle: "مصفوفة عدم التوافق الكيميائي السريعة (التخزين والمناولة)",
    toggleSub: "اختر مادتين كيميائيتين للتحقق فوراً من خطر حدوث تفاعل خطير",
    productALabel: "المادة الأولى (أ)",
    productBLabel: "المادة الثانية (ب)",
    selectPlaceholder: "اختر مادة كيميائية…",
    presetsLabel: "اختبارات سريعة:",
    presetAcidBase: "حمض + قاعدة",
    presetOxidizerSolvent: "مؤكسد + مذيب",
    sameTitle: "تم اختيار نفس المادة مرتين",
    sameDetail: "لقد اخترت نفس المادة الكيميائية في الخانتين.",
    sameAction: "يرجى اختيار مادة ثانية مختلفة لتقييم التوافق بينهما.",
    dangerAcidBaseTitle: "غير متوافق — تفاعل حمضي-قاعدي عنيف وناشر للحرارة",
    dangerAcidBaseDetail:
      "يؤدي خلط حمض قوي مع قاعدة قوية إلى انبعاث حرارة شديدة تسبب غلياناً مفاجئاً وتطاير رذاذ حارق وأبخرة خطيرة.",
    dangerAcidBaseAction:
      "تخزين منفصل تماماً في أحواض احتواء مستقلة. يُمنع الخلط المباشر خارج الساحبة.",
    dangerOxFlamTitle: "خطر جسيم — احتمال اشتعال تلقائي أو انفجار",
    dangerOxFlamDetail:
      "ملامسة مادة مؤكسدة لمذيب أو سائل قابل للاشتعال قد يؤدي إلى اشتعال تلقائي أو انفجار عنيف.",
    dangerOxFlamAction:
      "فصل فيزيائي إلزامي: خزانة مقاومة للحريق للمواد القابلة للاشتعال وخزانة مستقلة للمؤكسدات.",
    dangerAcidToxTitle: "خطر جسيم — انبعاث غازات سامة أو قاتلة",
    dangerAcidToxDetail:
      "تفاعل حمض أكّال مع هذه المادة السامة قد يطلق فوراً غازات قاتلة أو خانقة.",
    dangerAcidToxAction:
      "يُمنع منعاً باتاً تخزينهما معاً أو سكبهما في نفس المغسلة أو حاوية النفايات.",
    dangerOxCorrTitle: "غير متوافق — تفكك عنيف وأبخرة أكّالة",
    dangerOxCorrDetail:
      "اجتماع مادة مؤكسدة مع مادة أكّالة يسبب عدم استقرار كيميائي وانبعاث حرارة وأبخرة خطيرة.",
    dangerOxCorrAction:
      "عزلهما في خزائن منفصلة مع أحواض احتواء مستقلة.",
    dangerTextTitle: "غير متوافق — تنبيه مسجل في بطاقات السلامة",
    dangerTextDetail:
      "تذكر قيود التخزين الخاصة بإحدى المادتين صراحةً العائلة الكيميائية أو صيغة المادة الأخرى.",
    dangerTextAction:
      "عدم التخزين جنباً إلى جنب ومراجعة بطاقة السلامة (FDS) قبل أي مناولة.",
    cautionFlamTitle: "تنبيه — المادتان قابلتان للاشتعال",
    cautionFlamDetail:
      "كلتا المادتين سريعتا الاشتعال وتطلقان أبخرة قابلة للالتهاب.",
    cautionFlamAction:
      "يُسمح بتخزينهما معاً فقط داخل خزانة أمان مهوّاة ومقاومة للحريق بعيداً عن مصادر الشرر.",
    safeTitle: "متوافق (مع ضرورة مراجعة بطاقة السلامة FDS)",
    safeDetail:
      "لا يوجد تعارض خطير مسجل بين فئتي هاتين المادتين وفق البيانات المتوفرة.",
    safeAction:
      "إبقاء العبوات محكمة الإغلاق وملصقة بوضوح ومراجعة بطاقة المورّد.",
    notesTitle: "تذكير بموانع التخزين المسجلة:",
  },
};

function normalizeText(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function isAcid(c: Chemical) {
  const txt = normalizeText(`${c.name} ${c.formula}`);
  return (
    txt.includes("acide") ||
    txt.includes("acid") ||
    txt.includes("h2so4") ||
    txt.includes("hcl") ||
    txt.includes("hno3") ||
    txt.includes("ch3cooh")
  );
}

function isBase(c: Chemical) {
  const txt = normalizeText(`${c.name} ${c.formula}`);
  return (
    txt.includes("hydroxyde") ||
    txt.includes("hydroxide") ||
    txt.includes("soude") ||
    txt.includes("potasse") ||
    txt.includes("ammonia") ||
    txt.includes("base") ||
    txt.includes("naoh") ||
    txt.includes("koh") ||
    txt.includes("nh3") ||
    txt.includes("nh4oh")
  );
}

function evaluateCompatibility(a: Chemical, b: Chemical, lang: Lang): CompatibilityVerdict {
  const t = matrixCopy[lang];
  if (a.id === b.id) {
    return { level: "same", title: t.sameTitle, detail: t.sameDetail, action: t.sameAction };
  }

  const hazA = new Set(a.hazards);
  const hazB = new Set(b.hazards);

  // 1. Acide + Base
  if ((isAcid(a) && isBase(b)) || (isBase(a) && isAcid(b))) {
    return {
      level: "danger",
      title: t.dangerAcidBaseTitle,
      detail: t.dangerAcidBaseDetail,
      action: t.dangerAcidBaseAction,
    };
  }

  // 2. Comburant (Oxidizer) + Inflammable (Flammable)
  const aOx = hazA.has("oxidizer") || normalizeText(a.name).includes("permanganate");
  const bOx = hazB.has("oxidizer") || normalizeText(b.name).includes("permanganate");
  const aFlam = hazA.has("flame");
  const bFlam = hazB.has("flame");

  if ((aOx && bFlam) || (bOx && aFlam)) {
    return {
      level: "danger",
      title: t.dangerOxFlamTitle,
      detail: t.dangerOxFlamDetail,
      action: t.dangerOxFlamAction,
    };
  }

  // 3. Acide / Corrosif + Toxique (ou Javel / Hypochlorite)
  const aBleach = normalizeText(a.name).includes("javel") || normalizeText(a.formula).includes("naclo");
  const bBleach = normalizeText(b.name).includes("javel") || normalizeText(b.formula).includes("naclo");
  if (
    (isAcid(a) && (hazB.has("toxic") || bBleach)) ||
    (isAcid(b) && (hazA.has("toxic") || aBleach))
  ) {
    return {
      level: "danger",
      title: t.dangerAcidToxTitle,
      detail: t.dangerAcidToxDetail,
      action: t.dangerAcidToxAction,
    };
  }

  // 4. Comburant + Corrosif
  if ((aOx && hazB.has("corrosive")) || (bOx && hazA.has("corrosive"))) {
    return {
      level: "danger",
      title: t.dangerOxCorrTitle,
      detail: t.dangerOxCorrDetail,
      action: t.dangerOxCorrAction,
    };
  }

  // 5. Détection textuelle croisée dans les champs incompatibility
  const incA = normalizeText(a.incompatibility);
  const incB = normalizeText(b.incompatibility);
  const tokensA = normalizeText(`${a.name} ${a.formula}`)
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const tokensB = normalizeText(`${b.name} ${b.formula}`)
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const directMention =
    tokensB.some((tok) => incA.includes(tok)) ||
    tokensA.some((tok) => incB.includes(tok)) ||
    (incA.includes("base") && isBase(b)) ||
    (incB.includes("base") && isBase(a)) ||
    (incA.includes("acide") && isAcid(b)) ||
    (incB.includes("acide") && isAcid(a)) ||
    ((incA.includes("solvant") || incA.includes("inflammable") || incA.includes("organique")) && bFlam) ||
    ((incB.includes("solvant") || incB.includes("inflammable") || incB.includes("organique")) && aFlam) ||
    ((incA.includes("comburant") || incA.includes("oxydant")) && bOx) ||
    ((incB.includes("comburant") || incB.includes("oxydant")) && aOx);

  if (directMention) {
    return {
      level: "danger",
      title: t.dangerTextTitle,
      detail: t.dangerTextDetail,
      action: t.dangerTextAction,
    };
  }

  // 6. Deux inflammables
  if (aFlam && bFlam) {
    return {
      level: "caution",
      title: t.cautionFlamTitle,
      detail: t.cautionFlamDetail,
      action: t.cautionFlamAction,
    };
  }

  // 7. Compatible
  return {
    level: "safe",
    title: t.safeTitle,
    detail: t.safeDetail,
    action: t.safeAction,
  };
}

function CompatibilityMatrixSection({ chemicals }: { chemicals: Chemical[] }) {
  const { lang } = useLanguage();
  const t = matrixCopy[lang];
  const [open, setOpen] = useState(true);
  const [idA, setIdA] = useState<string>(() => chemicals[0]?.id ?? "");
  const [idB, setIdB] = useState<string>(() => chemicals[1]?.id ?? chemicals[0]?.id ?? "");

  const chemA = chemicals.find((c) => c.id === idA) ?? chemicals[0];
  const chemB = chemicals.find((c) => c.id === idB) ?? chemicals[1] ?? chemicals[0];

  function applyAcidBasePreset() {
    const acid = chemicals.find((c) => isAcid(c));
    const base = chemicals.find((c) => isBase(c));
    if (acid) setIdA(acid.id);
    if (base) setIdB(base.id);
  }

  function applyOxSolventPreset() {
    const ox = chemicals.find(
      (c) => c.hazards.includes("oxidizer") || normalizeText(c.name).includes("permanganate"),
    );
    const flam = chemicals.find((c) => c.hazards.includes("flame"));
    if (ox) setIdA(ox.id);
    if (flam) setIdB(flam.id);
  }

  const verdict = chemA && chemB ? evaluateCompatibility(chemA, chemB, lang) : null;

  const palette =
    verdict?.level === "danger"
      ? { bg: "#fef2f2", border: "#dc2626", text: "#991b1b" }
      : verdict?.level === "caution"
        ? { bg: "#fffbeb", border: "#d97706", text: "#92400e" }
        : verdict?.level === "safe"
          ? { bg: "#f0fdf4", border: "#15803d", text: "#166534" }
          : { bg: "var(--background)", border: "var(--border)", text: "var(--foreground)" };

  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "8px",
        padding: "14px 18px",
        marginBottom: "22px",
      }}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          background: "transparent",
          border: 0,
          padding: 0,
          cursor: "pointer",
          textAlign: "start",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            className="module-icon"
            style={{ background: "#eff6ff", color: "#003399" }}
          >
            <ArrowLeftRight size={18} />
          </div>
          <div>
            <strong style={{ fontSize: "14px", display: "block" }}>{t.toggleTitle}</strong>
            <span style={{ fontSize: "12px", color: "var(--muted-foreground)" }}>
              {t.toggleSub}
            </span>
          </div>
        </div>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && chemicals.length >= 2 && (
        <div style={{ marginTop: "16px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
              marginBottom: "12px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted-foreground)" }}>
              {t.presetsLabel}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={applyAcidBasePreset}>
              {t.presetAcidBase}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={applyOxSolventPreset}>
              {t.presetOxidizerSolvent}
            </Button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: "12px",
              marginBottom: "14px",
            }}
          >
            <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 700 }}>
              {t.productALabel}
              <select
                aria-label={t.productALabel}
                value={chemA?.id ?? ""}
                onChange={(e) => setIdA(e.target.value)}
                style={{
                  padding: "8px 10px",
                  borderRadius: "6px",
                  border: "1px solid var(--border)",
                  background: "var(--background)",
                  fontSize: "13px",
                  fontWeight: 500,
                }}
              >
                {chemicals.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.formula})
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px", fontWeight: 700 }}>
              {t.productBLabel}
              <select
                aria-label={t.productBLabel}
                value={chemB?.id ?? ""}
                onChange={(e) => setIdB(e.target.value)}
                style={{
                  padding: "8px 10px",
                  borderRadius: "6px",
                  border: "1px solid var(--border)",
                  background: "var(--background)",
                  fontSize: "13px",
                  fontWeight: 500,
                }}
              >
                {chemicals.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.formula})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {verdict && chemA && chemB && (
            <div
              style={{
                padding: "14px 16px",
                borderRadius: "8px",
                background: palette.bg,
                border: `1.5px solid ${palette.border}`,
                color: palette.text,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "14px", marginBottom: "6px" }}>
                {verdict.level === "danger" && <ShieldAlert size={20} />}
                {verdict.level === "caution" && <AlertTriangle size={20} />}
                {verdict.level === "safe" && <CheckCircle2 size={20} />}
                {verdict.level === "same" && <Info size={20} />}
                <span>{verdict.title}</span>
              </div>
              <p style={{ margin: "0 0 8px", fontSize: "13px", lineHeight: 1.5, color: "#1e293b" }}>
                {verdict.detail}
              </p>
              <p style={{ margin: "0 0 10px", fontSize: "12.5px", fontWeight: 700 }}>
                {verdict.action}
              </p>
              <div
                style={{
                  borderTop: `1px dashed ${palette.border}`,
                  paddingTop: "8px",
                  fontSize: "11.5px",
                  color: "#334155",
                  display: "grid",
                  gap: "4px",
                }}
              >
                <strong>{t.notesTitle}</strong>
                <div>
                  • <strong>{chemA.name} :</strong> {chemA.incompatibility}
                </div>
                {chemA.id !== chemB.id && (
                  <div>
                    • <strong>{chemB.name} :</strong> {chemB.incompatibility}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   OUTILS D'IMPRESSION & EXPORT (FICHE POSTE DE TRAVAIL & REGISTRE)
   ============================================================================ */

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function printSingleChemicalSheet(
  chem: Chemical,
  getLabel: (k: string, fallback: string) => string,
) {
  const win = window.open("", "_blank", "width=900,height=750");
  if (!win) return;
  const dateStr = new Date().toLocaleDateString("fr-FR");
  const hazardsBadges = chem.hazards
    .map(
      (h) =>
        `<span style="display:inline-block;padding:4px 10px;border:2px solid #dc2626;border-radius:4px;font-weight:700;color:#991b1b;background:#fef2f2;margin-right:6px;">${escapeHtml(
          getLabel(h, hazardLabels[h] ?? h),
        )}</span>`,
    )
    .join("");

  win.document.write(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Fiche Sécurité - ${escapeHtml(chem.name)}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 28px; line-height: 1.5; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #003399; padding-bottom: 12px; margin-bottom: 18px; }
    .brand { color: #003399; font-weight: 800; font-size: 16px; letter-spacing: 0.4px; }
    .sub { color: #15803d; font-weight: 700; font-size: 12px; }
    .title-box { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 6px solid #003399; padding: 14px 18px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; }
    .formula { font-size: 22px; font-weight: 800; color: #15803d; background: #dcfce7; padding: 6px 14px; border-radius: 6px; }
    .section { border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px 16px; margin-bottom: 14px; }
    .section h3 { margin: 0 0 6px; font-size: 14px; text-transform: uppercase; color: #003399; }
    .section.danger { border-color: #fca5a5; background: #fef2f2; }
    .section.danger h3 { color: #b91c1c; }
    .footer { margin-top: 24px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 11px; color: #475569; display: flex; justify-content: space-between; }
    @media print { body { margin: 12mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">SMART QHSE — ENPA</div>
      <div class="sub">FICHE DE SÉCURITÉ SIMPLIFIÉE · POSTE DE TRAVAIL / LABORATOIRE</div>
    </div>
    <div style="text-align:right;font-size:12px;">Éditée le : <strong>${dateStr}</strong></div>
  </div>
  <div class="title-box">
    <div>
      <h1 style="margin:0 0 4px;font-size:22px;">${escapeHtml(chem.name)}</h1>
      <div style="font-size:13px;color:#334155;">Zone de stockage : <strong>${escapeHtml(chem.zone)}</strong></div>
    </div>
    <div class="formula">${escapeHtml(chem.formula)}</div>
  </div>
  <div class="section">
    <h3>Dangers SGH / CLP identifiés</h3>
    <div>${hazardsBadges || "Aucun pictogramme renseigné"}</div>
  </div>
  <div class="section">
    <h3>Équipements de Protection Individuelle (EPI obligatoires)</h3>
    <p style="margin:0;">${escapeHtml(chem.ppe)}</p>
  </div>
  <div class="section">
    <h3>Incompatibilités de stockage</h3>
    <p style="margin:0;">${escapeHtml(chem.incompatibility)}</p>
  </div>
  <div class="section danger">
    <h3>Conduite d'urgence en cas d'accident</h3>
    <p style="margin:0;font-weight:600;">${escapeHtml(chem.accident)}</p>
  </div>
  <div class="footer">
    <span>Document de synthèse QHSE — Consulter la FDS fournisseur complète avant toute manipulation inhabituelle.</span>
    <span>Urgences internes ENPA</span>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}

function printFilteredRegistry(
  chemicals: Chemical[],
  zoneLabel: string,
  getLabel: (k: string, fallback: string) => string,
) {
  const win = window.open("", "_blank", "width=1050,height=780");
  if (!win) return;
  const dateStr = new Date().toLocaleDateString("fr-FR");
  const rows = chemicals
    .map(
      (c) => `<tr>
        <td><strong>${escapeHtml(c.name)}</strong><br/><span style="color:#15803d;font-weight:700;">${escapeHtml(c.formula)}</span></td>
        <td>${escapeHtml(c.zone)}</td>
        <td>${escapeHtml(c.hazards.map((h) => getLabel(h, hazardLabels[h] ?? h)).join(", "))}</td>
        <td>${escapeHtml(c.ppe)}</td>
        <td>${escapeHtml(c.incompatibility)}</td>
      </tr>`,
    )
    .join("");

  win.document.write(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>Inventaire Produits Chimiques - ENPA</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 20px; font-size: 12px; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #003399; padding-bottom: 10px; margin-bottom: 14px; }
    .brand { color: #003399; font-weight: 800; font-size: 16px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #003399; color: #ffffff; text-align: left; padding: 8px; font-size: 11px; }
    td { border: 1px solid #cbd5e1; padding: 7px 8px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
    @media print { body { margin: 8mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">SMART QHSE — ENPA · REGISTRE DES PRODUITS CHIMIQUES</div>
      <div style="color:#15803d;font-weight:700;">Périmètre affiché : ${escapeHtml(zoneLabel)} (${chemicals.length} produit${chemicals.length > 1 ? "s" : ""})</div>
    </div>
    <div>Date d'édition : <strong>${dateStr}</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:18%;">Produit & Formule</th>
        <th style="width:15%;">Zone</th>
        <th style="width:17%;">Dangers SGH</th>
        <th style="width:25%;">EPI requis</th>
        <th style="width:25%;">Incompatibilités</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}

function exportChemicalsCsv(
  chemicals: Chemical[],
  getLabel: (k: string, fallback: string) => string,
) {
  const headers = [
    "Nom",
    "Formule",
    "Zone",
    "Dangers SGH",
    "EPI requis",
    "Incompatibilites",
    "Conduite accident",
  ];
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    headers.map(esc).join(";"),
    ...chemicals.map((c) =>
      [
        c.name,
        c.formula,
        c.zone,
        c.hazards.map((h) => getLabel(h, hazardLabels[h] ?? h)).join(" / "),
        c.ppe,
        c.incompatibility,
        c.accident,
      ]
        .map(esc)
        .join(";"),
    ),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inventaire-chimique-enpa-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* ============================================================================
   COMPOSANT PRINCIPAL PRODUCTS
   ============================================================================ */

const blank: Chemical = {
  id: "",
  name: "",
  formula: "",
  zone: "Laboratoire de chimie",
  hazards: [],
  ppe: "",
  incompatibility: "",
  accident: "",
  fds: "",
};

const emptyToolSchema = { type: "object", properties: {}, additionalProperties: false } as const;
const filterToolSchema = {
  type: "object",
  properties: {
    query: {
      type: "string",
      description: "Nom ou formule à rechercher ; chaîne vide pour tout afficher.",
    },
    zone: { type: "string", description: "Zone exacte à afficher, ou « Toutes les zones »." },
  },
  additionalProperties: false,
} as const;

const productsCopy: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    description: string;
    addBtn: string;
    printListBtn: string;
    exportCsvBtn: string;
    printSheetBtn: string;
    localNote: string;
    searchPlaceholder: string;
    searchAria: string;
    zoneAria: string;
    allZones: string;
    activeHazardFilter: (label: string) => string;
    resultsCount: (n: number) => string;
    viewSheetBtn: string;
    editAria: (name: string) => string;
    deleteAria: (name: string) => string;
    emptyTitle: string;
    emptyDesc: string;
    resetFiltersBtn: string;
    sheetFallbackTitle: string;
    ppeTitle: string;
    incompTitle: string;
    accidentTitle: string;
    openSdsBtn: string;
    noSdsNote: string;
    modalEditTitle: string;
    modalAddTitle: string;
    fieldName: string;
    fieldFormula: string;
    fieldZone: string;
    fieldHazards: string;
    fieldPpe: string;
    fieldIncomp: string;
    fieldAccident: string;
    fieldSds: string;
    saveBtn: string;
    errHttps: string;
    errFields: string;
    deleteModalTitle: string;
    deleteModalDesc: (name: string) => string;
    confirmDeleteBtn: string;
    hazards: Record<string, string>;
  }
> = {
  fr: {
    eyebrow: "LABORATOIRES & MAGASIN",
    title: "Produits chimiques & FDS",
    description: "Identifiez les dangers et retrouvez les précautions essentielles avant toute manipulation.",
    addBtn: "Ajouter un produit",
    printListBtn: "Imprimer la liste",
    exportCsvBtn: "Exporter CSV",
    printSheetBtn: "Imprimer fiche poste",
    localNote:
      "Fiches de synthèse de démonstration, et non FDS officielles. La classification dépend de la concentration et du fournisseur. Consultez toujours la FDS à jour ; les pictogrammes ci-dessous sont indicatifs.",
    searchPlaceholder: "Rechercher un produit ou une formule…",
    searchAria: "Rechercher un produit",
    zoneAria: "Filtrer par zone",
    allZones: "Toutes les zones",
    activeHazardFilter: (label) => `Filtre danger : ${label}`,
    resultsCount: (n) => `${n} produit${n > 1 ? "s" : ""} trouvé${n > 1 ? "s" : ""}`,
    viewSheetBtn: "Consulter la fiche",
    editAria: (name) => `Modifier ${name}`,
    deleteAria: (name) => `Supprimer ${name}`,
    emptyTitle: "Aucun produit trouvé",
    emptyDesc: "Essayez un autre nom, une autre zone ou réinitialisez le filtre de danger.",
    resetFiltersBtn: "Réinitialiser les filtres",
    sheetFallbackTitle: "Fiche produit",
    ppeTitle: "EPI requis",
    incompTitle: "Incompatibilités de stockage",
    accidentTitle: "En cas d’accident",
    openSdsBtn: "Ouvrir la FDS fournisseur",
    noSdsNote: "FDS fournisseur non jointe. Demandez-la au responsable du laboratoire.",
    modalEditTitle: "Modifier le produit",
    modalAddTitle: "Ajouter un produit",
    fieldName: "Nom",
    fieldFormula: "Formule chimique",
    fieldZone: "Zone de stockage",
    fieldHazards: "Dangers SGH / CLP",
    fieldPpe: "EPI obligatoires",
    fieldIncomp: "Incompatibilités de stockage",
    fieldAccident: "Conduite à tenir en cas d’accident",
    fieldSds: "Lien FDS fournisseur (HTTPS)",
    saveBtn: "Enregistrer le produit",
    errHttps: "La FDS doit être une adresse HTTPS.",
    errFields: "Vérifiez les champs du produit.",
    deleteModalTitle: "Supprimer le produit ?",
    deleteModalDesc: (name) => `La fiche « ${name} » sera supprimée de ce navigateur.`,
    confirmDeleteBtn: "Confirmer la suppression",
    hazards: {
      corrosive: "Corrosif",
      flame: "Inflammable",
      toxic: "Toxique",
      warning: "Irritant",
      oxidizer: "Comburant",
      health: "Danger santé",
      environment: "Environnement",
    },
  },
  en: {
    eyebrow: "LABORATORIES & STORAGE",
    title: "Chemicals & SDS",
    description: "Identify chemical hazards and review essential safety precautions before handling.",
    addBtn: "Add chemical",
    printListBtn: "Print registry",
    exportCsvBtn: "Export CSV",
    printSheetBtn: "Print workstation sheet",
    localNote:
      "Demonstration summary sheets, not official Safety Data Sheets (SDS). Classification depends on concentration and supplier. Always consult the up-to-date SDS; pictograms below are indicative.",
    searchPlaceholder: "Search a chemical name or formula…",
    searchAria: "Search a chemical",
    zoneAria: "Filter by zone",
    allZones: "All zones",
    activeHazardFilter: (label) => `Hazard filter: ${label}`,
    resultsCount: (n) => `${n} chemical${n > 1 ? "s" : ""} found`,
    viewSheetBtn: "View safety sheet",
    editAria: (name) => `Edit ${name}`,
    deleteAria: (name) => `Delete ${name}`,
    emptyTitle: "No chemicals found",
    emptyDesc: "Try another name, select a different zone, or clear the hazard filter.",
    resetFiltersBtn: "Reset filters",
    sheetFallbackTitle: "Chemical safety sheet",
    ppeTitle: "Required PPE",
    incompTitle: "Storage incompatibilities",
    accidentTitle: "In case of accident",
    openSdsBtn: "Open supplier SDS",
    noSdsNote: "Supplier SDS not attached. Request it from the laboratory supervisor.",
    modalEditTitle: "Edit chemical",
    modalAddTitle: "Add chemical",
    fieldName: "Name",
    fieldFormula: "Chemical formula",
    fieldZone: "Storage zone",
    fieldHazards: "GHS / CLP Hazards",
    fieldPpe: "Mandatory PPE",
    fieldIncomp: "Storage incompatibilities",
    fieldAccident: "Emergency response procedure",
    fieldSds: "Supplier SDS URL (HTTPS)",
    saveBtn: "Save chemical",
    errHttps: "The SDS link must be an HTTPS URL.",
    errFields: "Please check the chemical fields.",
    deleteModalTitle: "Delete chemical?",
    deleteModalDesc: (name) => `The safety sheet "${name}" will be removed from this browser.`,
    confirmDeleteBtn: "Confirm deletion",
    hazards: {
      corrosive: "Corrosive",
      flame: "Flammable",
      toxic: "Toxic",
      warning: "Irritant",
      oxidizer: "Oxidizer",
      health: "Health hazard",
      environment: "Environment",
    },
  },
  ar: {
    eyebrow: "المخابر ومخزن المواد",
    title: "المواد الكيميائية وبطاقات السلامة (FDS)",
    description: "تعرّف على المخاطر الكيميائية والاحتياطات الأساسية قبل أي عملية مناولة.",
    addBtn: "إضافة مادة كيميائية",
    printListBtn: "طباعة القائمة",
    exportCsvBtn: "تصدير CSV",
    printSheetBtn: "طباعة بطاقة العمل",
    localNote:
      "بطاقات ملخصة تجريبية وليست بطاقات سلامة رسمية. يعتمد التصنيف على التركيز والمورّد. راجع دائماً بطاقة السلامة المحدّثة؛ الرموز أدناه استرشادية.",
    searchPlaceholder: "ابحث عن اسم المادة أو الصيغة الكيميائية…",
    searchAria: "البحث عن مادة",
    zoneAria: "تصفية حسب المنطقة",
    allZones: "جميع المناطق",
    activeHazardFilter: (label) => `تصفية الخطر: ${label}`,
    resultsCount: (n) => `تم العثور على ${n} مادة`,
    viewSheetBtn: "الاطلاع على البطاقة",
    editAria: (name) => `تعديل ${name}`,
    deleteAria: (name) => `حذف ${name}`,
    emptyTitle: "لم يتم العثور على أي مادة",
    emptyDesc: "جرّب اسماً آخر أو منطقة مختلفة أو ألغِ تصفية الخطر.",
    resetFiltersBtn: "إعادة ضبط البحث",
    sheetFallbackTitle: "بطاقة المادة الكيميائية",
    ppeTitle: "معدات الحماية الفردية (EPI)",
    incompTitle: "موانع التخزين المشترك",
    accidentTitle: "التصرف في حالة وقوع حادث",
    openSdsBtn: "فتح بطاقة سلامة المورّد",
    noSdsNote: "بطاقة سلامة المورّد غير مرفقة. اطلبها من مسؤول المخبر.",
    modalEditTitle: "تعديل المادة",
    modalAddTitle: "إضافة مادة كيميائية",
    fieldName: "اسم المادة",
    fieldFormula: "الصيغة الكيميائية",
    fieldZone: "منطقة التخزين",
    fieldHazards: "تصنيف المخاطر (GHS / CLP)",
    fieldPpe: "معدات الحماية الإلزامية",
    fieldIncomp: "موانع التخزين المشترك",
    fieldAccident: "الإجراءات الواجب اتخاذها عند الحادث",
    fieldSds: "رابط بطاقة السلامة (HTTPS)",
    saveBtn: "حفظ المادة",
    errHttps: "يجب أن يبدأ رابط بطاقة السلامة بـ HTTPS.",
    errFields: "يرجى التحقق من بيانات المادة.",
    deleteModalTitle: "حذف المادة الكيميائية؟",
    deleteModalDesc: (name) => `سيتم حذف بطاقة « ${name} » من هذا المتصفح.`,
    confirmDeleteBtn: "تأكيد الحذف",
    hazards: {
      corrosive: "مادة أكّالة",
      flame: "قابل للاشتعال",
      toxic: "سام",
      warning: "مهيّج / ضار",
      oxidizer: "مؤكسد",
      health: "خطر على الصحة",
      environment: "خطر على البيئة",
    },
  },
};

export function Products() {
  const { data, update, admin, ready } = useQhse();
  const { lang } = useLanguage();
  const copy = productsCopy[lang];
  const getHazardLabel = (key: string, fallback: string) => copy.hazards[key] ?? fallback;

  const search = useSearch({ from: "/produits" });
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [selectedHazard, setSelectedHazard] = useState<HazardKey | null>(null);
  const zone = search.zone ?? "Toutes les zones";
  const selected = data.chemicals.find((c) => c.id === search.produit) ?? null;
  const [editing, setEditing] = useState<Chemical | null>(null);
  const [deleting, setDeleting] = useState<Chemical | null>(null);
  const [error, setError] = useState("");

  const normalized = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const filtered = data.chemicals.filter(
    (c) =>
      (zone === "Toutes les zones" || c.zone === zone) &&
      (!selectedHazard || c.hazards.includes(selectedHazard)) &&
      (c.name + " " + c.formula)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(normalized),
  );

  function changeQuery(value: string) {
    if (typeof value !== "string") throw new Error("La recherche doit être une chaîne de texte.");
    setQuery(value);
  }

  function changeZone(value: string) {
    if (typeof value !== "string") throw new Error("La zone doit être une chaîne de texte.");
    if (value !== "Toutes les zones" && !data.chemicals.some((c) => c.zone === value)) {
      throw new Error("Zone inconnue ; utilisez « Toutes les zones » ou une zone affichée.");
    }
    void navigate({ to: "/produits", search: { zone: value } });
  }

  useWebMCP({
    name: "list_products",
    description: "Liste les fiches produits actuellement visibles avec leurs identifiants.",
    inputSchema: emptyToolSchema,
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () =>
      runWebMCPTool("list_products", () => {
        if (!ready) return "Chargement des fiches produits.";
        if (!filtered.length) return "Aucun produit ne correspond aux filtres affichés.";
        return filtered.map((c) => `${c.id}: ${c.name} (${c.formula}) — ${c.zone}`).join("\n");
      }),
  });

  useWebMCP({
    name: "filter_products",
    description: "Recherche un produit ou change la zone affichée sur la page Produits.",
    inputSchema: filterToolSchema,
    execute: ({ query, zone: nextZone }: { query?: unknown; zone?: unknown }) =>
      runWebMCPTool("filter_products", () => {
        if (query !== undefined && typeof query !== "string") {
          throw new Error("La recherche doit être une chaîne de texte.");
        }
        if (nextZone !== undefined && typeof nextZone !== "string") {
          throw new Error("La zone doit être une chaîne de texte.");
        }
        if (nextZone !== undefined) changeZone(nextZone);
        if (query !== undefined) changeQuery(query);
        return "Filtres de produits appliqués.";
      }),
  });

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!admin || !editing) return;
    const f = new FormData(e.currentTarget);
    const fds = String(f.get("fds")).trim();
    if (fds && !/^https:\/\//.test(fds)) {
      setError(copy.errHttps);
      return;
    }
    const parsed = chemicalSchema.safeParse({
      id: editing.id || crypto.randomUUID(),
      name: String(f.get("name")),
      formula: String(f.get("formula")),
      zone: String(f.get("zone")),
      hazards: f.getAll("hazard"),
      ppe: String(f.get("ppe")),
      incompatibility: String(f.get("incompatibility")),
      accident: String(f.get("accident")),
      fds,
    });
    if (!parsed.success) {
      setError(copy.errFields);
      return;
    }
    const next = parsed.data;
    update((d) => ({ ...d, chemicals: [...d.chemicals.filter((c) => c.id !== next.id), next] }));
    setEditing(null);
    setError("");
  }

  function close() {
    void navigate({ to: "/produits", search: { ...(search.zone ? { zone: search.zone } : {}) } });
  }

  return (
    <>
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        action={
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => printFilteredRegistry(filtered, zone, getHazardLabel)}
              disabled={!filtered.length}
            >
              <Printer size={16} />
              {copy.printListBtn}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => exportChemicalsCsv(filtered, getHazardLabel)}
              disabled={!filtered.length}
            >
              <FileDown size={16} />
              {copy.exportCsvBtn}
            </Button>
            {admin && (
              <Button
                onClick={() => {
                  setEditing({ ...blank });
                  setError("");
                }}
              >
                <Plus />
                {copy.addBtn}
              </Button>
            )}
          </div>
        }
      />
      <div className="local-note">
        <Info size={16} />
        <span>{copy.localNote}</span>
      </div>

      <HazardGuideSection selectedHazard={selectedHazard} onSelectHazard={setSelectedHazard} />

      <CompatibilityMatrixSection chemicals={data.chemicals} />

      <div className="toolbar">
        <div className="search-field">
          <Search />
          <input
            aria-label={copy.searchAria}
            placeholder={copy.searchPlaceholder}
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
          />
        </div>
        <select
          aria-label={copy.zoneAria}
          value={zone}
          onChange={(e) => changeZone(e.target.value)}
        >
          <option value="Toutes les zones">{copy.allZones}</option>
          {[
            ...new Set(data.chemicals.map((c) => c.zone)),
            ...(search.zone && !data.chemicals.some((c) => c.zone === search.zone)
              ? [search.zone]
              : []),
          ].map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>
        {selectedHazard && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedHazard(null)}
            style={{ borderColor: "#dc2626", color: "#dc2626" }}
          >
            {copy.activeHazardFilter(
              getHazardLabel(selectedHazard, hazardLabels[selectedHazard] ?? selectedHazard),
            )}
            <X size={14} />
          </Button>
        )}
      </div>
      <p className="results-count">{copy.resultsCount(filtered.length)}</p>
      <div className="chemical-grid">
        {filtered.map((c) => (
          <article key={c.id} className="chemical-card">
           <div
              className="chemical-card-top"
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <div
                className="formula"
                style={{
                  maxWidth: "48%",
                  overflowWrap: "anywhere",
                }}
              >
                {c.formula}
              </div>
              <div
                className="hazards"
                style={{
                  display: "flex",
                  flexWrap: "nowrap",
                  alignItems: "flex-start",
                  justifyContent: "flex-end",
                  gap: "6px",
                  flexShrink: 0,
                }}
              >
                {c.hazards.slice(0, 3).map((h) => {
                  const label = getHazardLabel(h, hazardLabels[h] ?? h);
                  return (
                    <div
                      key={h}
                      title={label}
                      style={{
                        width: "56px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                        gap: "4px",
                      }}
                    >
                      <div
                        style={{
                          height: "34px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Hazard kind={h} />
                      </div>
                      <span
                        style={{
                          width: "100%",
                          fontSize: "9.5px",
                          fontWeight: 700,
                          color: "#991b1b",
                          background: "#fef2f2",
                          border: "1px solid #fecaca",
                          borderRadius: "4px",
                          padding: "1px 3px",
                          lineHeight: 1.2,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <h3>{c.name}</h3>
            <div className="chemical-location">
              <MapPin />
              {c.zone}
            </div>
            <p>{c.ppe}</p>
            <div className="chemical-card-actions">
              <Button
                variant="safety"
                size="sm"
                onClick={() =>
                  void navigate({ to: "/produits", search: { ...search, produit: c.id } })
                }
              >
                {copy.viewSheetBtn}
                <ArrowRight />
              </Button>
              {admin && (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={copy.editAria(c.name)}
                    onClick={() => {
                      setEditing(c);
                      setError("");
                    }}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={copy.deleteAria(c.name)}
                    onClick={() => setDeleting(c)}
                  >
                    <Trash2 />
                  </Button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <FlaskConical />
          <h3>{copy.emptyTitle}</h3>
          <p>{copy.emptyDesc}</p>
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              setSelectedHazard(null);
              void navigate({ to: "/produits", search: {} });
            }}
          >
            {copy.resetFiltersBtn}
          </Button>
        </div>
      )}
      <Modal
        title={selected ? `${selected.name} · ${selected.formula}` : copy.sheetFallbackTitle}
        open={Boolean(selected)}
        onClose={close}
      >
        {selected && (
          <div className="detail-facts">
            <div>
              <div className="chemical-location">
                <MapPin />
                {selected.zone}
              </div>
              <div className="hazards">
                {selected.hazards.map((h) => (
                  <div key={h} className="flex items-center gap-2">
                    <Hazard kind={h} />
                    <small>{getHazardLabel(h, hazardLabels[h])}</small>
                  </div>
                ))}
              </div>
            </div>
            <section>
              <h3>
                <ShieldCheck size={18} className="text-primary" />
                {copy.ppeTitle}
              </h3>
              <p>{selected.ppe}</p>
            </section>
            <section>
              <h3>
                <Layers size={18} />
                {copy.incompTitle}
              </h3>
              <p>{selected.incompatibility}</p>
            </section>
            <section>
              <h3>
                <AlertTriangle size={18} className="text-destructive" />
                {copy.accidentTitle}
              </h3>
              <p>{selected.accident}</p>
            </section>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
              <Button
                type="button"
                variant="safety"
                onClick={() => printSingleChemicalSheet(selected, getHazardLabel)}
              >
                <Printer size={16} />
                {copy.printSheetBtn}
              </Button>
              {selected.fds ? (
                <Button asChild variant="outline">
                  <a href={selected.fds} target="_blank" rel="noopener noreferrer">
                    <ExternalLink />
                    {copy.openSdsBtn}
                  </a>
                </Button>
              ) : (
                <p className="muted-note" style={{ margin: 0 }}>{copy.noSdsNote}</p>
              )}
            </div>
          </div>
        )}
      </Modal>
      <Modal
        title={editing?.id ? copy.modalEditTitle : copy.modalAddTitle}
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form className="form-stack" onSubmit={save}>
            <div className="form-grid">
              <label>
                {copy.fieldName}
                <input name="name" required defaultValue={editing.name} />
              </label>
              <label>
                {copy.fieldFormula}
                <input name="formula" required defaultValue={editing.formula} />
              </label>
            </div>
            <label>
              {copy.fieldZone}
              <input name="zone" required defaultValue={editing.zone} />
            </label>
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">{copy.fieldHazards}</legend>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(hazardLabels).map(([key, label]) => (
                  <label key={key} className="flex-row items-center font-normal">
                    <input
                      type="checkbox"
                      name="hazard"
                      value={key}
                      className="w-4"
                      defaultChecked={editing.hazards.some((h) => h === key)}
                    />
                    {getHazardLabel(key, label)}
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              {copy.fieldPpe}
              <textarea name="ppe" required defaultValue={editing.ppe} />
            </label>
            <label>
              {copy.fieldIncomp}
              <textarea name="incompatibility" required defaultValue={editing.incompatibility} />
            </label>
            <label>
              {copy.fieldAccident}
              <textarea name="accident" required defaultValue={editing.accident} />
            </label>
            <label>
              {copy.fieldSds}
              <input name="fds" type="url" defaultValue={editing.fds} placeholder="https://…" />
            </label>
            {error && <p className="error-message">{error}</p>}
            <Button type="submit">
              <Save />
              {copy.saveBtn}
            </Button>
          </form>
        )}
      </Modal>
      <Modal
        title={copy.deleteModalTitle}
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
      >
        <p>{copy.deleteModalDesc(deleting?.name ?? "")}</p>
        <Button
          variant="destructive"
          onClick={() => {
            if (!deleting || !admin) return;
            update((d) => ({ ...d, chemicals: d.chemicals.filter((c) => c.id !== deleting.id) }));
            setDeleting(null);
          }}
        >
          <Trash2 />
          {copy.confirmDeleteBtn}
        </Button>
      </Modal>
    </>
  );
}
