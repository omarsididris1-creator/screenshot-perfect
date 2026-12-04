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
    footerImported: "Plan importé localement — validation ENPA nécessaire.",
    footerDemo: "Schéma fictif. Ne pas utiliser pour une évacuation réelle.",
    legendTitle: "Légende du plan",
    legendNote:
      "En situation réelle, suivez le balisage sur place et les consignes des responsables d’évacuation. Les dates de vérification ne sont pas renseignées.",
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
    footerImported: "Locally imported plan — ENPA validation required.",
    footerDemo: "Sample diagram. Do not use for a real evacuation.",
    legendTitle: "Plan Legend",
    legendNote:
      "In a real emergency, follow on-site signage and evacuation wardens' instructions. Inspection dates are not yet recorded.",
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
      Extincteur: "Fire extinguisher",
      "Point de rassemblement": "Assembly point",
      "Douche / Rince-œil": "Safety shower / Eyewash",
      "Zone à risque / congestion": "Hazard / congestion zone",
    },
  },
  ar: {
    eyebrow: "تحديد الموقع والإخلاء",
    title: "مخططات الإخلاء",
    description: "تعرّف على تجهيزات السلامة ومسارات الخروج في كل مبنى.",
    importPlanBtn: "استيراد مخطط",
    demoBadge: "مخططات تجريبية",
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
    footerImported: "مخطط مستورد محلياً — يتطلب مصادقة إدارة المدرسة.",
    footerDemo: "مخطط توضيحي. لا يُستخدم للإخلاء الفعلي.",
    legendTitle: "مفتاح المخطط",
    legendNote:
      "في الحالات الحقيقية، اتبع لافتات التوجيه في الموقع وتعليمات مسؤولي الإخلاء. تواريخ الفحص غير مدرجة حالياً.",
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
      Extincteur: "مطفأة حريق",
      "Point de rassemblement": "نقطة التجمع",
      "Douche / Rince-œil": "دش سلامة / غسول للعين",
      "Zone à risque / congestion": "منطقة خطر / ازدحام",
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
  const plan = data.plans[key] ?? { image: "", markers: defaultMarkers };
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
    const kind = markerKinds.find((k) => k === f.get("kind")) ?? markerKinds[0];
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
            <Status tone="warn">{copy.demoBadge}</Status>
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
                        <img src={plan.image} alt={`${building} — ${displayedFloor}`} />
                      ) : (
                        <FloorPlan building={building} floor={floor} />
                      )}
                      <div>
                        {plan.markers.map((m) => {
                          const Icon = markerIcon(m.kind);
                          const label = translateKind(m.kind);
                          return (
                            <Button
                              key={m.id}
                              className={`plan-pin tone-${markerTone(m.kind)}`}
                              variant="ghost"
                              aria-label={label}
                              title={label}
                              style={{ left: `${m.x}%`, top: `${m.y}%` }}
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
            {markerKinds.map((k) => {
              const Icon = markerIcon(k);
              return (
                <div className="legend-row" key={k}>
                  <span className={`module-icon tone-${markerTone(k)}`}>
                    <Icon size={13} />
                  </span>
                  {translateKind(k)}
                </div>
              );
            })}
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
                {markerKinds.map((k) => (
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
