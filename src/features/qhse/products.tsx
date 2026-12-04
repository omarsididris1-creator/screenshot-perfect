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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { chemicalSchema, hazardLabels, type Chemical } from "./data";
import { PageHeading, Modal, Hazard } from "./common";
import { HazardGuide, type HazardKey } from "./hazard-guide";
import { useLanguage, type Lang } from "./i18n";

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

      <HazardGuide selectedHazard={selectedHazard} onSelectHazard={setSelectedHazard} />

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
