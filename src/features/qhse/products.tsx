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
  const [open, setOpen] = useState(true);
  const keys = Object.keys(copy.items) as HazardKey[];

  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "8px",
        padding: "16px 18px",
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
          admin ? (
            <Button
              onClick={() => {
                setEditing({ ...blank });
                setError("");
              }}
            >
              <Plus />
              {copy.addBtn}
            </Button>
          ) : undefined
        }
      />
      <div className="local-note">
        <Info size={16} />
        <span>{copy.localNote}</span>
      </div>

      <HazardGuideSection selectedHazard={selectedHazard} onSelectHazard={setSelectedHazard} />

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
            <div className="chemical-card-top">
              <div className="formula">{c.formula}</div>
              <div className="hazards" style={{ alignItems: "flex-start" }}>
                {c.hazards.slice(0, 3).map((h) => {
                  const label = getHazardLabel(h, hazardLabels[h] ?? h);
                  return (
                    <div
                      key={h}
                      title={label}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "3px",
                      }}
                    >
                      <Hazard kind={h} />
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          color: "#991b1b",
                          background: "#fef2f2",
                          border: "1px solid #fecaca",
                          borderRadius: "4px",
                          padding: "1px 5px",
                          lineHeight: 1.2,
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
            {selected.fds ? (
              <Button asChild variant="outline">
                <a href={selected.fds} target="_blank" rel="noopener noreferrer">
                  <ExternalLink />
                  {copy.openSdsBtn}
                </a>
              </Button>
            ) : (
              <p className="muted-note">{copy.noSdsNote}</p>
            )}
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
        <input name="fds" defaultValue={editing.fds} />
      </label>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
          Annuler
        </Button>
        <Button type="submit">
          <Save size={16} />
          {copy.saveBtn}
        </Button>
      </div>
    </form>
  )}
</Modal>
<Modal
  title={copy.deleteModalTitle}
  open={Boolean(deleting)}
  onClose={() => setDeleting(null)}
>
  {deleting && (
    <div className="space-y-4">
      <p className="text-sm">{copy.deleteModalDesc(deleting.name)}</p>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => setDeleting(null)}>
          Annuler
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={() => {
            if (!admin) return;
            const targetId = deleting.id;
            update((d) => ({
              ...d,
              chemicals: d.chemicals.filter((c) => c.id !== targetId),
            }));
            if (search.produit === targetId) {
              void navigate({
                to: "/produits",
                search: { ...(search.zone ? { zone: search.zone } : {}) },
              });
            }
            setDeleting(null);
          }}
        >
          {copy.confirmDeleteBtn}
        </Button>
      </div>
    </div>
  )}
</Modal>
</>
  );
}
