import { useState } from "react";
import { Info, ChevronDown, ChevronUp } from "lucide-react";
import { useLanguage, type Lang } from "./i18n";

export type HazardKey =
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
    items: Record<
      HazardKey,
      { code: string; name: string; meaning: string; reflex: string }
    >;
  }
> = {
  fr: {
    toggleTitle: "Guide des pictogrammes de danger (SGH / CLP)",
    toggleSub: "Cliquez pour voir la signification de chaque losange rouge et les EPI obligatoires",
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
    toggleSub: "Click to view the meaning of each red diamond and required PPE",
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
    toggleSub: "انقر لمعرفة معنى كل معيّن أحمر ومعدات الوقاية الإلزامية",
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
          <polygon points="32,28 34,32 38,32 35,35 36,39 32,36 28,39 29,35 26,32 30,32" fill="#ffffff" />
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

export function HazardGuide({
  selectedHazard,
  onSelectHazard,
}: {
  selectedHazard?: string | null;
  onSelectHazard?: (h: HazardKey | null) => void;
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
                onClick={() => onSelectHazard?.(isSelected ? null : key)}
                style={{
                  display: "flex",
                  gap: "12px",
                  padding: "12px",
                  borderRadius: "6px",
                  border: `1px solid ${isSelected ? "#dc2626" : "var(--border)"}`,
                  background: isSelected ? "var(--danger-soft)" : "var(--background)",
                  cursor: onSelectHazard ? "pointer" : "default",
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
