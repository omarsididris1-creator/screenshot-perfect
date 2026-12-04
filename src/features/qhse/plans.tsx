import { useState, useRef, type FormEvent } from "react";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import {
  MapPin,
  LogOut,
  Users,
  Flame,
  ShowerHead,
  AlertTriangle,
  Plus,
  Minus,
  Maximize,
  Upload,
  Save,
  Trash2,
  Info,
  MousePointer2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { buildings, defaultMarkers, markerKinds, readImage, type Marker } from "./data";
import { PageHeading, Modal, Status } from "./common";
import { FloorPlan } from "./floor-plan";
import { useLanguage, type Lang } from "./i18n";

const builtInPlans: Record<string, { image: string; markers: Marker[] }> = {
  "Bloc Pédagogique": {
    image: "/bloc-td-rdc.jpg",
    markers: [
      {
        id: "td-rdc-exit-ouest",
        x: 10.5,
        y: 55,
        kind: "Issue de secours",
        status: "Issue principale Ouest",
        instruction:
          "Sortie de secours côté Escalier Ouest / Bureau. Suivre le balisage et rejoindre le point de rassemblement.",
      },
      {
        id: "td-rdc-exit-est",
        x: 87.5,
        y: 55,
        kind: "Issue de secours",
        status: "Issue principale Est",
        instruction:
          "Sortie principale côté Escalier Est / Classe 01. Garder les marches libres et évacuer vers l’extérieur.",
      },
      {
        id: "td-rdc-eau",
        x: 21.5,
        y: 48.5,
        kind: "Extincteur Eau",
        status: "Couloir Ouest (Classes 03 & 06)",
        instruction:
          "Extincteur à eau pulvérisée + additif (6 L) pour feux solides (papier, bois, mobilier de salle). Ne pas utiliser sur tableau électrique.",
      },
      {
        id: "td-rdc-abc",
        x: 45,
        y: 48.5,
        kind: "Extincteur Poudre ABC",
        status: "Dégagement central (Sanitaires / Classe 05)",
        instruction:
          "Extincteur polyvalent ABC (6 kg). Percuter la goupille et viser la base des flammes en gardant une sortie derrière soi.",
      },
      {
        id: "td-rdc-co2",
        x: 71,
        y: 48.5,
        kind: "Extincteur CO₂",
        status: "Couloir Est (Classes 01 & 04)",
        instruction:
          "Extincteur CO₂ recommandé pour les équipements électriques et tableaux. Tenir uniquement la poignée isolante.",
      },
      {
        id: "td-rdc-congestion",
        x: 55,
        y: 48.5,
        kind: "Zone de congestion",
        status: "Dégagement central",
        instruction:
          "Couloir principal de circulation des 6 salles de TD. Ne pas encombrer le passage lors de l’évacuation.",
      },
      {
        id: "td-rdc-rassemblement",
        x: 88,
        y: 82,
        kind: "Point de rassemblement",
        status: "Parvis extérieur Est",
        instruction:
          "Rejoindre cette zone extérieure dégagée après avoir descendu les marches, puis attendre le recensement.",
      },
    ],
  },
  "Bloc Pédagogique — 1er étage": {
    image: "/bloc-td-etage1.jpg",
    markers: [
      {
        id: "td-e1-exit-ouest",
        x: 9.5,
        y: 36,
        kind: "Issue de secours",
        status: "Escalier d’évacuation Ouest",
        instruction:
          "Descendre par l’escalier Ouest en tenant la main courante, sans courir, jusqu’à la sortie du RDC.",
      },
      {
        id: "td-e1-exit-est",
        x: 87.5,
        y: 36,
        kind: "Issue de secours",
        status: "Escalier d’évacuation Est",
        instruction:
          "Descendre par l’escalier Est vers la sortie principale du RDC et rejoindre le point de rassemblement.",
      },
      {
        id: "td-e1-eau",
        x: 21.5,
        y: 48.5,
        kind: "Extincteur Eau",
        status: "Couloir Ouest (Classes 09 & 12)",
        instruction:
          "Extincteur à eau pulvérisée + additif (6 L) pour feux de matériaux solides (papier, bois, mobilier).",
      },
      {
        id: "td-e1-abc",
        x: 45,
        y: 48.5,
        kind: "Extincteur Poudre ABC",
        status: "Dégagement central (Sanitaires / Classe 11)",
        instruction:
          "Extincteur polyvalent ABC (6 kg). Utiliser uniquement sur un départ de feu avec voie de repli dégagée.",
      },
      {
        id: "td-e1-co2",
        x: 71,
        y: 48.5,
        kind: "Extincteur CO₂",
        status: "Couloir Est (Classes 07 & 10)",
        instruction:
          "Extincteur CO₂ pour équipements électriques / vidéoprojecteurs. Ne pas toucher le tromblon froid.",
      },
      {
        id: "td-e1-congestion",
        x: 55,
        y: 48.5,
        kind: "Zone de congestion",
        status: "Dégagement central 1er étage",
        instruction:
          "Répartir le flux des étudiants vers les deux escaliers (Est et Ouest) pour éviter tout blocage.",
      },
    ],
  },
};

function EvacuationFlowOverlay({ floor }: { floor: string }) {
  const isGround = floor === "Rez-de-chaussée";
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <defs>
        <marker
          id="evac-arrow-green"
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="3.2"
          markerHeight="3.2"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#15803d" />
        </marker>
      </defs>

      {/* Flux depuis les salles Nord (Classes 06/12, 05/11, 04/10) vers le dégagement */}
      <path
        d="M 21 36 L 29 36 L 29 48.5 L 13 48.5"
        fill="none"
        stroke="#15803d"
        strokeWidth="0.55"
        strokeDasharray="1.4 0.9"
        markerEnd="url(#evac-arrow-green)"
      />
      <path
        d="M 52 36 L 60 36 L 60 48.5 L 85 48.5"
        fill="none"
        stroke="#15803d"
        strokeWidth="0.55"
        strokeDasharray="1.4 0.9"
        markerEnd="url(#evac-arrow-green)"
      />
      <path
        d="M 73 36 L 81 36 L 81 48.5 L 86 48.5"
        fill="none"
        stroke="#15803d"
        strokeWidth="0.55"
        strokeDasharray="1.4 0.9"
      />

      {/* Flux depuis le Bureau et les salles Sud (Classes 03/09, 02/08, 01/07) */}
      <path
        d="M 18 60 L 20 60 L 20 48.5 L 13 48.5"
        fill="none"
        stroke="#15803d"
        strokeWidth="0.55"
        strokeDasharray="1.4 0.9"
      />
      <path
        d="M 33 60 L 27 60 L 27 48.5 L 13 48.5"
        fill="none"
        stroke="#15803d"
        strokeWidth="0.55"
        strokeDasharray="1.4 0.9"
      />
      <path
        d="M 52 60 L 48 60 L 48 48.5 L 85 48.5"
        fill="none"
        stroke="#15803d"
        strokeWidth="0.55"
        strokeDasharray="1.4 0.9"
      />
      <path
        d="M 73 60 L 68 60 L 68 48.5 L 85 48.5"
        fill="none"
        stroke="#15803d"
        strokeWidth="0.55"
        strokeDasharray="1.4 0.9"
      />

      {isGround ? (
        <>
          {/* Sortie Ouest vers extérieur */}
          <path
            d="M 10.5 48.5 L 10.5 64"
            fill="none"
            stroke="#15803d"
            strokeWidth="0.6"
            strokeDasharray="1.4 0.9"
            markerEnd="url(#evac-arrow-green)"
          />
          {/* Sortie Est vers point de rassemblement vert */}
          <path
            d="M 87.5 48.5 L 87.5 76"
            fill="none"
            stroke="#15803d"
            strokeWidth="0.6"
            strokeDasharray="1.4 0.9"
            markerEnd="url(#evac-arrow-green)"
          />
        </>
      ) : (
        <>
          {/* Montée/descente vers escaliers d'évacuation Ouest et Est */}
          <path
            d="M 9.5 48.5 L 9.5 40"
            fill="none"
            stroke="#15803d"
            strokeWidth="0.6"
            strokeDasharray="1.4 0.9"
            markerEnd="url(#evac-arrow-green)"
          />
          <path
            d="M 87.5 48.5 L 87.5 40"
            fill="none"
            stroke="#15803d"
            strokeWidth="0.6"
            strokeDasharray="1.4 0.9"
            markerEnd="url(#evac-arrow-green)"
          />
        </>
      )}
    </svg>
  );
}

export function markerIcon(kind: string) {
  return kind.includes("Issue")
    ? LogOut
    : kind.includes("rassemblement")
      ? Users
      : kind.includes("Douche")
        ? ShowerHead
        : kind.includes("congestion")
          ? AlertTriangle
          : Flame;
}

export function markerTone(kind: string) {
  return kind.includes("Extincteur")
    ? "danger"
    : kind.includes("congestion")
      ? "warn"
      : kind.includes("Douche")
        ? "info"
        : "safe";
}

const emptyToolSchema = { type: "object", properties: {}, additionalProperties: false } as const;
const markerToolSchema = {
  type: "object",
  properties: {
    id: {
      type: "string",
      description: "Identifiant du repère visible, fourni par list_plan_markers.",
    },
  },
  required: ["id"],
  additionalProperties: false,
} as const;

const plansCopy: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    description: string;
    importPlanBtn: string;
    demoBadge: string;
    officialBadge: string;
    buildingLabel: string;
    markersCount: (n: number) => string;
    cancelPlace: string;
    addMarker: string;
    placeHint: string;
    floorLabel: string;
    groundFloor: string;
    firstFloor: string;
    zoomIn: string;
    zoomOut: string;
    resetView: string;
    footerImported: string;
    footerDemo: string;
    legendTitle: string;
    evacFlowLabel: string;
    legendNote: string;
    closeBtn: string;
    editBtn: string;
    deleteBtn: string;
    confirmDelete: string;
    modalImportTitle: string;
    modalImportDesc: (b: string, f: string) => string;
    chooseImageBtn: string;
    modalMarkerTitle: string;
    fieldType: string;
    fieldStatus: string;
    fieldInstruction: string;
    saveMarkerBtn: string;
    kinds: Record<string, string>;
  }
> = {
  fr: {
    eyebrow: "SE REPÉRER & ÉVACUER",
    title: "Plans d’évacuation",
    description: "Repérez les équipements de sécurité et les voies de sortie de chaque bâtiment.",
    importPlanBtn: "Importer un plan",
    demoBadge: "Plans de démonstration",
    officialBadge: "Plan architectural ENPA",
    buildingLabel: "Bâtiment",
    markersCount: (n) => `${n} repères de sécurité`,
    cancelPlace: "Annuler le placement",
    addMarker: "Ajouter un marqueur",
    placeHint: "Cliquez sur le plan à l’emplacement du nouvel équipement.",
    floorLabel: "Étage",
    groundFloor: "Rez-de-chaussée",
    firstFloor: "1er étage",
    zoomIn: "Zoom avant",
    zoomOut: "Zoom arrière",
    resetView: "Recentrer le plan",
    footerImported: "Plan de masse intégré — cliquez sur chaque symbole pour voir la consigne.",
    footerDemo: "Schéma fictif. Ne pas utiliser pour une évacuation réelle.",
    legendTitle: "Légende du plan",
    evacFlowLabel: "Flux d’évacuation",
    legendNote:
      "En situation réelle, suivez le balisage sur place et les consignes des responsables d’évacuation. Cliquez sur un symbole du plan pour afficher son détail.",
    closeBtn: "Fermer",
    editBtn: "Modifier",
    deleteBtn: "Supprimer",
    confirmDelete: "Supprimer ce marqueur ?",
    modalImportTitle: "Importer un plan réel",
    modalImportDesc: (b, f) =>
      `Le plan et les marqueurs de ${b} (${f}) seront remplacés. L’image reste sur ce navigateur. PNG, JPG ou WebP · 2 Mo maximum.`,
    chooseImageBtn: "Choisir l’image",
    modalMarkerTitle: "Équipement de sécurité",
    fieldType: "Type d’équipement",
    fieldStatus: "État / dernière vérification",
    fieldInstruction: "Consigne d’utilisation",
    saveMarkerBtn: "Enregistrer le marqueur",
    kinds: {},
  },
  en: {
    eyebrow: "LOCATE & EVACUATE",
    title: "Evacuation Plans",
    description: "Locate safety equipment and emergency exit routes in each building.",
    importPlanBtn: "Import a floor plan",
    demoBadge: "Demonstration plans",
    officialBadge: "ENPA Architectural Plan",
    buildingLabel: "Building",
    markersCount: (n) => `${n} safety markers`,
    cancelPlace: "Cancel placement",
    addMarker: "Add marker",
    placeHint: "Click on the plan where the new safety equipment is located.",
    floorLabel: "Floor",
    groundFloor: "Ground floor",
    firstFloor: "1st floor",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetView: "Reset view",
    footerImported: "Building floor plan loaded — click any symbol for safety instructions.",
    footerDemo: "Sample diagram. Do not use for a real evacuation.",
    legendTitle: "Plan Legend",
    evacFlowLabel: "Evacuation flow",
    legendNote:
      "In a real emergency, follow on-site signage and evacuation wardens' instructions. Click any symbol on the plan to view details.",
    closeBtn: "Close",
    editBtn: "Edit",
    deleteBtn: "Delete",
    confirmDelete: "Delete this marker?",
    modalImportTitle: "Import an official floor plan",
    modalImportDesc: (b, f) =>
      `The floor plan and markers for ${b} (${f}) will be replaced. The image stays in this browser. PNG, JPG, or WebP · 2 MB max.`,
    chooseImageBtn: "Choose image",
    modalMarkerTitle: "Safety Equipment",
    fieldType: "Equipment type",
    fieldStatus: "Status / last inspection",
    fieldInstruction: "Usage instruction",
    saveMarkerBtn: "Save marker",
    kinds: {
      "Issue de secours": "Emergency exit",
      "Extincteur CO₂": "CO₂ Extinguisher",
      "Extincteur Poudre ABC": "ABC Powder Extinguisher",
      "Extincteur Eau": "Water Extinguisher",
      "Point de rassemblement": "Assembly point",
      "Zone de congestion": "Congestion zone",
    },
  },
  ar: {
    eyebrow: "تحديد الموقع والإخلاء",
    title: "مخططات الإخلاء",
    description: "تعرّف على تجهيزات السلامة ومسارات الخروج في كل مبنى.",
    importPlanBtn: "استيراد مخطط",
    demoBadge: "مخططات تجريبية",
    officialBadge: "مخطط المدرسة ENPA",
    buildingLabel: "المبنى",
    markersCount: (n) => `${n} نقاط سلامة`,
    cancelPlace: "إلغاء التحديد",
    addMarker: "إضافة علامة",
    placeHint: "انقر على المخطط في مكان وجود التجهيز الجديد.",
    floorLabel: "الطابق",
    groundFloor: "الطابق الأرضي",
    firstFloor: "الطابق الأول",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
    resetView: "إعادة توسيط المخطط",
    footerImported: "مخطط المبنى مدمج — انقر على أي رمز لعرض تعليمات السلامة.",
    footerDemo: "مخطط توضيحي. لا يُستخدم للإخلاء الفعلي.",
    legendTitle: "مفتاح المخطط",
    evacFlowLabel: "مسار الإخلاء",
    legendNote:
      "في الحالات الحقيقية، اتبع لافتات التوجيه في الموقع وتعليمات مسؤولي الإخلاء. انقر على أي رمز في المخطط لعرض التفاصيل.",
    closeBtn: "إغلاق",
    editBtn: "تعديل",
    deleteBtn: "حذف",
    confirmDelete: "هل تريد حذف هذه العلامة؟",
    modalImportTitle: "استيراد مخطط حقيقي",
    modalImportDesc: (b, f) =>
      `سيتم استبدال مخطط وعلامات ${b} (${f}). تبقى الصورة محفوظة في هذا المتصفح. PNG أو JPG أو WebP · 2 ميغابايت كحد أقصى.`,
    chooseImageBtn: "اختر الصورة",
    modalMarkerTitle: "تجهيز السلامة",
    fieldType: "نوع التجهيز",
    fieldStatus: "الحالة / آخر فحص",
    fieldInstruction: "تعليمات الاستخدام",
    saveMarkerBtn: "حفظ العلامة",
    kinds: {
      "Issue de secours": "مخرج طوارئ",
      "Extincteur CO₂": "مطفأة ثاني أكسيد الكربون CO₂",
      "Extincteur Poudre ABC": "مطفأة البودرة الجافة ABC",
      "Extincteur Eau": "مطفأة الماء",
      "Point de rassemblement": "نقطة التجمع",
      "Zone de congestion": "منطقة ازدحام",
    },
  },
};

export function Plans() {
  const { data, update, admin, setNotice, ready } = useQhse();
  const { lang } = useLanguage();
  const copy = plansCopy[lang];
  const translateKind = (k: string) => copy.kinds[k] ?? k;

  const search = useSearch({ from: "/plans" });
  const navigate = useNavigate();
  const building = buildings.find((b) => b === search.batiment) ?? buildings[0];
  const [floor, setFloor] = useState("Rez-de-chaussée");
  const key = floor === "Rez-de-chaussée" ? building : `${building} — ${floor}`;

  const storedPlan = data.plans[key];
  const builtIn = builtInPlans[key];
  const rawPlan =
    storedPlan && storedPlan.image
      ? storedPlan
      : builtIn
        ? builtIn
        : (storedPlan ?? { image: "", markers: defaultMarkers });

  const plan = {
    ...rawPlan,
    markers: rawPlan.markers.filter((m) => m.kind !== "Douche de sécurité"),
  };

  const visibleLegendKinds = markerKinds.filter((k) => k !== "Douche de sécurité");

  const [selected, setSelected] = useState<Marker | null>(null);
  const [placing, setPlacing] = useState(false);
  const [draft, setDraft] = useState<Marker | null>(null);
  const [confirm, setConfirm] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  function openMarker(id: unknown) {
    if (typeof id !== "string") throw new Error("L’identifiant du repère doit être une chaîne.");
    const marker = plan.markers.find((m) => m.id === id);
    if (!marker) throw new Error("Ce repère n’est pas visible sur le plan affiché.");
    setSelected(marker);
    return marker;
  }

  useWebMCP({
    name: "list_plan_markers",
    description: "Liste les repères du bâtiment et de l’étage actuellement affichés.",
    inputSchema: emptyToolSchema,
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () =>
      runWebMCPTool("list_plan_markers", () => {
        if (!ready) return "Chargement du plan.";
        if (!plan.markers.length) return "Aucun repère sur le plan affiché.";
        return plan.markers.map((m) => `${m.id}: ${m.kind} — ${m.status}`).join("\n");
      }),
  });

  useWebMCP({
    name: "show_plan_marker",
    description: "Ouvre la consigne d’un repère visible à partir de son identifiant.",
    inputSchema: markerToolSchema,
    annotations: { untrustedContentHint: true },
    execute: ({ id }: { id: unknown }) =>
      runWebMCPTool("show_plan_marker", () => {
        const marker = openMarker(id);
        return `${marker.kind} — ${marker.instruction}`;
      }),
  });

  function saveMarker(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft || !admin) return;
    const f = new FormData(e.currentTarget);
    const kind = visibleLegendKinds.find((k) => k === f.get("kind")) ?? visibleLegendKinds[0];
    const next = {
      ...draft,
      kind,
      status: String(f.get("status")),
      instruction: String(f.get("instruction")),
    };
    update((d) => ({
      ...d,
      plans: {
        ...d.plans,
        [key]: { ...plan, markers: [...plan.markers.filter((m) => m.id !== next.id), next] },
      },
    }));
    setSelected(next);
    setDraft(null);
    setPlacing(false);
  }

  async function upload(f: File | undefined) {
    if (!f || !admin) return;
    try {
      const image = await readImage(f);
      update((d) => ({ ...d, plans: { ...d.plans, [key]: { image, markers: [] } } }));
      setSelected(null);
      setNotice("Plan importé. Ajoutez les emplacements réels avec « Ajouter un marqueur ».");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Import impossible.");
    }
    if (file.current) file.current.value = "";
  }

  const displayedFloor = floor === "Rez-de-chaussée" ? copy.groundFloor : copy.firstFloor;

  return (
    <>
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        action={
          admin ? (
            <Button variant="outline" onClick={() => setConfirm(true)}>
              <Upload />
              {copy.importPlanBtn}
            </Button>
          ) : (
            <Status tone={plan.image ? "safe" : "warn"}>
              {plan.image ? copy.officialBadge : copy.demoBadge}
            </Status>
          )
        }
      />
      <div className="toolbar">
        <label className="sr-only" htmlFor="building">
          {copy.buildingLabel}
        </label>
        <select
          id="building"
          value={building}
          onChange={(e) => {
            void navigate({ to: "/plans", search: { batiment: e.target.value } });
            setSelected(null);
            setFloor("Rez-de-chaussée");
            setPlacing(false);
          }}
        >
          {buildings.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <Status tone="neutral">
          <MapPin size={12} />
          {copy.markersCount(plan.markers.length)}
        </Status>
        {admin && (
          <Button variant={placing ? "default" : "outline"} onClick={() => setPlacing(!placing)}>
            <Plus />
            {placing ? copy.cancelPlace : copy.addMarker}
          </Button>
        )}
      </div>
      {placing && (
        <div className="local-note">
          <MousePointer2 size={16} />
          {copy.placeHint}
        </div>
      )}
      <div className="plan-layout">
        <div className="plan-workspace">
          <TransformWrapper
            initialScale={1}
            minScale={0.8}
            maxScale={4}
            panning={{ disabled: placing }}
            doubleClick={{ disabled: true }}
          >
            {({ zoomIn, zoomOut, resetTransform }) => (
              <>
                <div className="plan-toolbar">
                  <strong>{building}</strong>
                  <select
                    aria-label={copy.floorLabel}
                    value={floor}
                    onChange={(e) => {
                      setFloor(e.target.value);
                      setSelected(null);
                      setPlacing(false);
                      resetTransform();
                    }}
                  >
                    <option value="Rez-de-chaussée">{copy.groundFloor}</option>
                    <option value="1er étage">{copy.firstFloor}</option>
                  </select>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={copy.zoomIn}
                    title={copy.zoomIn}
                    onClick={() => zoomIn()}
                  >
                    <Plus />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={copy.zoomOut}
                    title={copy.zoomOut}
                    onClick={() => zoomOut()}
                  >
                    <Minus />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={copy.resetView}
                    title={copy.resetView}
                    onClick={() => resetTransform()}
                  >
                    <Maximize />
                  </Button>
                </div>
                <div className="plan-surface">
                  <TransformComponent>
                    <div
                      className={`plan-image ${placing ? "placing" : ""}`}
                      onClick={(e) => {
                        if (!placing || !admin) return;
                        const r = e.currentTarget.getBoundingClientRect();
                        setDraft({
                          id: crypto.randomUUID(),
                          x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)),
                          y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)),
                          kind: "Issue de secours",
                          status: "À vérifier sur site",
                          instruction: "",
                        });
                      }}
                    >
                      {plan.image ? (
                        <>
                          <img
                            src={plan.image}
                            alt={`${building} — ${displayedFloor}`}
                            style={{ width: "100%", height: "auto", display: "block" }}
                          />
                          {building === "Bloc Pédagogique" && (
                            <EvacuationFlowOverlay floor={floor} />
                          )}
                        </>
                      ) : (
                        <FloorPlan building={building} floor={floor} />
                      )}
                      <div>
                        {plan.markers.map((m) => {
                          const Icon = markerIcon(m.kind);
                          const label = translateKind(m.kind);
                          const isAssembly = m.kind.includes("rassemblement");
                          return (
                            <Button
                              key={m.id}
                              className={`plan-pin tone-${markerTone(m.kind)}`}
                              variant="ghost"
                              aria-label={label}
                              title={label}
                              style={
                                isAssembly
                                  ? {
                                      left: `${m.x}%`,
                                      top: `${m.y}%`,
                                      backgroundColor: "#15803d",
                                      color: "#ffffff",
                                      borderColor: "#15803d",
                                    }
                                  : { left: `${m.x}%`, top: `${m.y}%` }
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!placing) openMarker(m.id);
                              }}
                            >
                              <Icon />
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  </TransformComponent>
                </div>
              </>
            )}
          </TransformWrapper>
          <div className="plan-footer">
            <Info size={13} />
            {plan.image ? copy.footerImported : copy.footerDemo}
          </div>
        </div>
        <aside>
          <div className="legend">
            <h3>{copy.legendTitle}</h3>
            {visibleLegendKinds.map((k) => {
              const Icon = markerIcon(k);
              const isAssembly = k.includes("rassemblement");
              return (
                <div className="legend-row" key={k}>
                  <span
                    className={`module-icon tone-${markerTone(k)}`}
                    style={
                      isAssembly
                        ? { backgroundColor: "#dcfce7", color: "#15803d" }
                        : undefined
                    }
                  >
                    <Icon size={13} />
                  </span>
                  {translateKind(k)}
                </div>
              );
            })}
            <div className="legend-row">
              <span
                className="module-icon"
                style={{ backgroundColor: "#dcfce7", color: "#15803d" }}
              >
                <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
                  <path
                    d="M1 5H13M13 5L10 2M13 5L10 8"
                    stroke="#15803d"
                    strokeWidth="1.8"
                    strokeDasharray="2.5 1.5"
                  />
                </svg>
              </span>
              {copy.evacFlowLabel}
            </div>
            <p className="legend-note">{copy.legendNote}</p>
          </div>
        </aside>
      </div>
      {selected && (
        <section className="marker-detail">
          <div className="flex items-center justify-between gap-3">
            <h3>{translateKind(selected.kind)}</h3>
            <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
              {copy.closeBtn}
            </Button>
          </div>
          <Status tone="warn">{selected.status}</Status>
          <p>{selected.instruction}</p>
          {admin && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setDraft(selected)}>
                <Save />
                {copy.editBtn}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (!window.confirm(copy.confirmDelete)) return;
                  update((d) => ({
                    ...d,
                    plans: {
                      ...d.plans,
                      [key]: { ...plan, markers: plan.markers.filter((m) => m.id !== selected.id) },
                    },
                  }));
                  setSelected(null);
                }}
              >
                <Trash2 />
                {copy.deleteBtn}
              </Button>
            </div>
          )}
        </section>
      )}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        ref={file}
        hidden
        onChange={(e) => void upload(e.target.files?.[0])}
      />
      <Modal title={copy.modalImportTitle} open={confirm} onClose={() => setConfirm(false)}>
        <p className="muted-note">{copy.modalImportDesc(building, displayedFloor)}</p>
        <Button
          onClick={() => {
            setConfirm(false);
            file.current?.click();
          }}
        >
          <Upload />
          {copy.chooseImageBtn}
        </Button>
      </Modal>
      <Modal title={copy.modalMarkerTitle} open={Boolean(draft)} onClose={() => setDraft(null)}>
        {draft && (
          <form className="form-stack" onSubmit={saveMarker}>
            <label>
              {copy.fieldType}
              <select name="kind" defaultValue={draft.kind}>
                {visibleLegendKinds.map((k) => (
                  <option key={k} value={k}>
                    {translateKind(k)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {copy.fieldStatus}
              <input name="status" defaultValue={draft.status} required />
            </label>
            <label>
              {copy.fieldInstruction}
              <textarea name="instruction" rows={4} defaultValue={draft.instruction} required />
            </label>
            <Button type="submit">
              <Save />
              {copy.saveMarkerBtn}
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
