import { useState, type FormEvent, useRef } from "react";
import { Plus, Camera, Save, Trash2, ClipboardCheck, Info, Search, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { readImage, reportSchema, type Report } from "./data";
import { PageHeading, Modal, Status, Confirm } from "./common";
import { useLanguage, type Lang } from "./i18n";

const reportsCopy: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    description: string;
    reportBtn: string;
    localNote: string;
    errPhoto: string;
    errRequired: string;
    successMsg: string;
    searchAria: string;
    searchPlaceholder: string;
    filterAria: string;
    allStatuses: string;
    statusLabels: Record<string, string>;
    thLocation: string;
    thCategoryDesc: string;
    thDate: string;
    thStatus: string;
    viewAria: (loc: string) => string;
    deleteAria: (loc: string) => string;
    emptyTitleFiltered: string;
    emptyTitleDefault: string;
    emptyDescFiltered: string;
    emptyDescDefault: string;
    modalTitle: string;
    modalDesc: string;
    fieldLocation: string;
    fieldLocationPlaceholder: string;
    fieldCategory: string;
    categories: string[];
    fieldDescription: string;
    fieldDescPlaceholder: string;
    uploadingBtn: string;
    changePhotoBtn: string;
    addPhotoBtn: string;
    photoHint: string;
    removePhotoAria: string;
    submitBtn: string;
    detailFallbackTitle: string;
    deleteModalTitle: string;
    deleteModalDesc: string;
    confirmDeleteBtn: string;
  }
> = {
  fr: {
    eyebrow: "OBSERVATION & PRÉVENTION",
    title: "Signalements d’anomalies",
    description: "Repérez un danger, décrivez-le et contribuez à un environnement plus sûr.",
    reportBtn: "Signaler une anomalie",
    localNote:
      "Suivi local uniquement : les signalements ne sont pas envoyés aux responsables du campus. En cas de danger immédiat, éloignez-vous et appelez la Protection Civile au 14.",
    errPhoto: "Photo illisible.",
    errRequired: "Renseignez la localisation, la catégorie et la description.",
    successMsg:
      "Signalement ajouté au suivi local. Il n’a pas été transmis à l’ENPA : prévenez aussi le responsable du site.",
    searchAria: "Rechercher un signalement",
    searchPlaceholder: "Rechercher une localisation, un danger…",
    filterAria: "Filtrer par statut",
    allStatuses: "Tous les statuts",
    statusLabels: {
      "À traiter": "À traiter",
      "En cours": "En cours",
      Résolu: "Résolu",
    },
    thLocation: "LOCALISATION",
    thCategoryDesc: "CATÉGORIE / DESCRIPTION",
    thDate: "DATE",
    thStatus: "STATUT",
    viewAria: (loc) => `Voir le signalement ${loc}`,
    deleteAria: (loc) => `Supprimer le signalement ${loc}`,
    emptyTitleFiltered: "Aucun résultat",
    emptyTitleDefault: "Aucune anomalie signalée",
    emptyDescFiltered: "Modifiez vos filtres pour retrouver un signalement.",
    emptyDescDefault: "Les observations ajoutées sur ce navigateur apparaîtront ici.",
    modalTitle: "Signaler une anomalie",
    modalDesc: "N’intervenez pas si cela vous expose à un danger.",
    fieldLocation: "Localisation précise",
    fieldLocationPlaceholder: "Ex. Bloc Pédagogique, RDC, salle 12",
    fieldCategory: "Catégorie",
    categories: ["Extincteur", "Produit chimique", "Issue bloquée", "Électricité"],
    fieldDescription: "Description",
    fieldDescPlaceholder: "Décrivez le danger observé…",
    uploadingBtn: "Chargement…",
    changePhotoBtn: "Changer la photo",
    addPhotoBtn: "Ajouter une photo",
    photoHint: "PNG, JPG ou WebP · 2 Mo maximum",
    removePhotoAria: "Retirer la photo",
    submitBtn: "Enregistrer le signalement local",
    detailFallbackTitle: "Signalement",
    deleteModalTitle: "Supprimer le signalement ?",
    deleteModalDesc: "Cette observation sera retirée du suivi local.",
    confirmDeleteBtn: "Confirmer la suppression",
  },
  en: {
    eyebrow: "OBSERVATION & PREVENTION",
    title: "Incident & Hazard Reports",
    description: "Spot a hazard, describe it, and contribute to a safer campus environment.",
    reportBtn: "Report a hazard",
    localNote:
      "Local tracking only: reports are not automatically sent to campus authorities. In case of immediate danger, move away and call Civil Protection at 14.",
    errPhoto: "Unreadable photo.",
    errRequired: "Please fill in the location, category, and description.",
    successMsg:
      "Report added to local tracking. It has not been sent to ENPA: please also notify the site supervisor.",
    searchAria: "Search a report",
    searchPlaceholder: "Search a location or hazard…",
    filterAria: "Filter by status",
    allStatuses: "All statuses",
    statusLabels: {
      "À traiter": "Pending",
      "En cours": "In progress",
      Résolu: "Resolved",
    },
    thLocation: "LOCATION",
    thCategoryDesc: "CATEGORY / DESCRIPTION",
    thDate: "DATE",
    thStatus: "STATUS",
    viewAria: (loc) => `View report ${loc}`,
    deleteAria: (loc) => `Delete report ${loc}`,
    emptyTitleFiltered: "No results found",
    emptyTitleDefault: "No hazards reported yet",
    emptyDescFiltered: "Adjust your search or filters to find a report.",
    emptyDescDefault: "Observations added in this browser will appear here.",
    modalTitle: "Report a hazard",
    modalDesc: "Do not intervene if doing so puts you in danger.",
    fieldLocation: "Exact location",
    fieldLocationPlaceholder: "e.g., Academic Block, Ground Floor, Room 12",
    fieldCategory: "Category",
    categories: ["Fire extinguisher", "Chemical product", "Blocked exit", "Electrical hazard"],
    fieldDescription: "Description",
    fieldDescPlaceholder: "Describe the observed hazard…",
    uploadingBtn: "Uploading…",
    changePhotoBtn: "Change photo",
    addPhotoBtn: "Add a photo",
    photoHint: "PNG, JPG, or WebP · 2 MB max",
    removePhotoAria: "Remove photo",
    submitBtn: "Save local report",
    detailFallbackTitle: "Incident Report",
    deleteModalTitle: "Delete report?",
    deleteModalDesc: "This observation will be removed from local tracking.",
    confirmDeleteBtn: "Confirm deletion",
  },
  ar: {
    eyebrow: "المراقبة والوقاية",
    title: "التبليغ عن المخاطر والأعطال",
    description: "رصدت خطراً؟ قم بوصفه وساهم في توفير بيئة جامعية أكثر أماناً.",
    reportBtn: "التبليغ عن خطر",
    localNote:
      "متابعة محلية فقط: لا تُرسل البلاغات تلقائياً إلى إدارة الحرم الجامعي. في حالة الخطر الفوري، ابتعد واتصل بالحماية المدنية على الرقم 14.",
    errPhoto: "تعذرت قراءة الصورة.",
    errRequired: "يرجى إدخال الموقع والفئة والوصف.",
    successMsg:
      "تمت إضافة البلاغ إلى المتابعة المحلية. لم يُرسل إلى إدارة المدرسة: يرجى إبلاغ مسؤول الموقع أيضاً.",
    searchAria: "البحث في البلاغات",
    searchPlaceholder: "ابحث عن موقع أو نوع الخطر…",
    filterAria: "تصفية حسب الحالة",
    allStatuses: "جميع الحالات",
    statusLabels: {
      "À traiter": "قيد الانتظار",
      "En cours": "قيد المعالجة",
      Résolu: "تمت المعالجة",
    },
    thLocation: "الموقع",
    thCategoryDesc: "الفئة / الوصف",
    thDate: "التاريخ",
    thStatus: "الحالة",
    viewAria: (loc) => `عرض البلاغ ${loc}`,
    deleteAria: (loc) => `حذف البلاغ ${loc}`,
    emptyTitleFiltered: "لا توجد نتائج",
    emptyTitleDefault: "لم يتم تسجيل أي بلاغ",
    emptyDescFiltered: "غيّر معايير البحث للعثور على البلاغ.",
    emptyDescDefault: "ستظهر الملاحظات المسجلة على هذا المتصفح هنا.",
    modalTitle: "التبليغ عن خطر أو خلل",
    modalDesc: "لا تتدخل بنفسك إذا كان ذلك يعرّضك للخطر.",
    fieldLocation: "الموقع الدقيق",
    fieldLocationPlaceholder: "مثال: المبنى البيداغوجي، الطابق الأرضي، القاعة 12",
    fieldCategory: "الفئة",
    categories: ["مطفأة حريق", "مادة كيميائية", "مخرج طوارئ مسدود", "خطر كهربائي"],
    fieldDescription: "الوصف",
    fieldDescPlaceholder: "صف الخطر الذي لاحظته بالتفصيل…",
    uploadingBtn: "جاري التحميل…",
    changePhotoBtn: "تغيير الصورة",
    addPhotoBtn: "إضافة صورة",
    photoHint: "PNG أو JPG أو WebP · 2 ميغابايت كحد أقصى",
    removePhotoAria: "حذف الصورة",
    submitBtn: "حفظ البلاغ محلياً",
    detailFallbackTitle: "تفاصيل البلاغ",
    deleteModalTitle: "حذف البلاغ؟",
    deleteModalDesc: "سيتم حذف هذه الملاحظة من المتابعة المحلية.",
    confirmDeleteBtn: "تأكيد الحذف",
  },
};

export function Reports() {
  const { data, update, admin } = useQhse();
  const { lang } = useLanguage();
  const copy = reportsCopy[lang];

  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Tous les statuts");
  const [selected, setSelected] = useState<Report | null>(null);
  const [deleting, setDeleting] = useState<Report | null>(null);
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const filtered = data.reports.filter(
    (r) =>
      (status === "Tous les statuts" || r.status === status) &&
      (r.location + " " + r.category + " " + r.description)
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  async function upload(f: File | undefined) {
    if (!f) return;
    setUploading(true);
    try {
      setPhoto(await readImage(f));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : copy.errPhoto);
    } finally {
      setUploading(false);
    }
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const parsed = reportSchema.safeParse({
      id: crypto.randomUUID(),
      location: String(f.get("location")).trim(),
      category: String(f.get("category")),
      description: String(f.get("description")).trim(),
      photo,
      date: new Date().toISOString(),
      status: "À traiter",
    });
    if (!parsed.success) {
      setError(copy.errRequired);
      return;
    }
    update((d) => ({ ...d, reports: [parsed.data, ...d.reports] }));
    setOpen(false);
    setPhoto("");
    setError("");
    setSuccess(copy.successMsg);
  }

  const locale = lang === "ar" ? "ar-DZ" : lang === "en" ? "en-GB" : "fr-FR";

  return (
    <>
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        action={
          <Button
            onClick={() => {
              setOpen(true);
              setPhoto("");
              setError("");
            }}
          >
            <Plus />
            {copy.reportBtn}
          </Button>
        }
      />
      <div className="local-note">
        <Info size={16} />
        <span>{copy.localNote}</span>
      </div>
      {success && <Confirm>{success}</Confirm>}
      <div className="reports-stats">
        {[
          { status: "À traiter", tone: "danger" },
          { status: "En cours", tone: "warn" },
          { status: "Résolu", tone: "safe" },
        ].map((s) => (
          <div className="reports-stat" key={s.status}>
            <strong>{data.reports.filter((r) => r.status === s.status).length}</strong>
            <Status tone={s.tone as "danger" | "warn" | "safe"}>
              {copy.statusLabels[s.status] ?? s.status}
            </Status>
          </div>
        ))}
      </div>
      <div className="toolbar">
        <div className="search-field">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={copy.searchAria}
            placeholder={copy.searchPlaceholder}
          />
        </div>
        <select
          aria-label={copy.filterAria}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="Tous les statuts">{copy.allStatuses}</option>
          <option value="À traiter">{copy.statusLabels["À traiter"]}</option>
          <option value="En cours">{copy.statusLabels["En cours"]}</option>
          <option value="Résolu">{copy.statusLabels["Résolu"]}</option>
        </select>
      </div>
      {filtered.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{copy.thLocation}</th>
                <th>{copy.thCategoryDesc}</th>
                <th>{copy.thDate}</th>
                <th>{copy.thStatus}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.location}</strong>
                  </td>
                  <td>
                    <strong>{r.category}</strong>
                    <small>
                      {r.description.length > 65 ? r.description.slice(0, 65) + "…" : r.description}
                    </small>
                  </td>
                  <td>{new Date(r.date).toLocaleDateString(locale)}</td>
                  <td>
                    {admin ? (
                      <select
                        aria-label={r.location}
                        value={r.status}
                        onChange={(e) => {
                          const next = reportSchema.shape.status.parse(e.target.value);
                          update((d) => ({
                            ...d,
                            reports: d.reports.map((item) =>
                              item.id === r.id ? { ...item, status: next } : item,
                            ),
                          }));
                        }}
                      >
                        <option value="À traiter">{copy.statusLabels["À traiter"]}</option>
                        <option value="En cours">{copy.statusLabels["En cours"]}</option>
                        <option value="Résolu">{copy.statusLabels["Résolu"]}</option>
                      </select>
                    ) : (
                      <Status
                        tone={
                          r.status === "Résolu"
                            ? "safe"
                            : r.status === "En cours"
                              ? "warn"
                              : "danger"
                        }
                      >
                        {copy.statusLabels[r.status] ?? r.status}
                      </Status>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={copy.viewAria(r.location)}
                        onClick={() => setSelected(r)}
                      >
                        <Eye />
                      </Button>
                      {admin && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={copy.deleteAria(r.location)}
                          onClick={() => setDeleting(r)}
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <ClipboardCheck size={36} />
          <h3>{data.reports.length ? copy.emptyTitleFiltered : copy.emptyTitleDefault}</h3>
          <p className="muted-note">
            {data.reports.length ? copy.emptyDescFiltered : copy.emptyDescDefault}
          </p>
        </div>
      )}
      <Modal
        title={copy.modalTitle}
        description={copy.modalDesc}
        open={open}
        onClose={() => setOpen(false)}
      >
        <form className="form-stack" onSubmit={submit}>
          <label>
            {copy.fieldLocation}
            <input
              name="location"
              required
              placeholder={copy.fieldLocationPlaceholder}
              maxLength={200}
            />
          </label>
          <label>
            {copy.fieldCategory}
            <select name="category">
              {copy.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <label>
            {copy.fieldDescription}
            <textarea
              name="description"
              required
              rows={4}
              maxLength={3000}
              placeholder={copy.fieldDescPlaceholder}
            />
          </label>
          <input
            hidden
            type="file"
            ref={file}
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void upload(e.target.files?.[0])}
          />
          <div>
            <Button
              type="button"
              variant="outline"
              onClick={() => file.current?.click()}
              disabled={uploading}
            >
              <Camera />
              {uploading ? copy.uploadingBtn : photo ? copy.changePhotoBtn : copy.addPhotoBtn}
            </Button>
            <p className="muted-note mt-2">{copy.photoHint}</p>
          </div>
          {photo && (
            <div className="flex items-center gap-3">
              <img className="photo-preview" src={photo} alt="Photo" />
              <Button
                variant="ghost"
                type="button"
                size="icon"
                aria-label={copy.removePhotoAria}
                onClick={() => setPhoto("")}
              >
                <Trash2 />
              </Button>
            </div>
          )}
          {error && <p className="error-message">{error}</p>}
          <Button type="submit" disabled={uploading}>
            <Save />
            {copy.submitBtn}
          </Button>
        </form>
      </Modal>
      <Modal
        title={selected?.category ?? copy.detailFallbackTitle}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <h3>{selected.location}</h3>
            <p className="muted-note">{selected.description}</p>
            {selected.photo && (
              <img className="photo-preview" src={selected.photo} alt={selected.location} />
            )}
            <Status tone="neutral">{copy.statusLabels[selected.status] ?? selected.status}</Status>
          </>
        )}
      </Modal>
      <Modal
        title={copy.deleteModalTitle}
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
      >
        <p>{copy.deleteModalDesc}</p>
        <Button
          variant="destructive"
          onClick={() => {
            if (!deleting || !admin) return;
            update((d) => ({ ...d, reports: d.reports.filter((r) => r.id !== deleting.id) }));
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
