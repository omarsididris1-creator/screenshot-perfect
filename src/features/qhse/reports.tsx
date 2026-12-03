import { useState, type FormEvent, useRef } from "react";
import { Plus, Camera, Save, Trash2, ClipboardCheck, Info, Search, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { readImage, reportSchema, type Report } from "./data";
import { PageHeading, Modal, Status, Confirm } from "./common";
export function Reports() {
  const { data, update, admin } = useQhse();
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
      setError(e instanceof Error ? e.message : "Photo illisible.");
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
      setError("Renseignez la localisation, la catégorie et la description.");
      return;
    }
    update((d) => ({ ...d, reports: [parsed.data, ...d.reports] }));
    setOpen(false);
    setPhoto("");
    setError("");
    setSuccess(
      "Signalement ajouté au suivi local. Il n’a pas été transmis à l’ENPA : prévenez aussi le responsable du site.",
    );
  }
  return (
    <>
      <PageHeading
        eyebrow="OBSERVATION & PRÉVENTION"
        title="Signalements d’anomalies"
        description="Repérez un danger, décrivez-le et contribuez à un environnement plus sûr."
        action={
          <Button
            onClick={() => {
              setOpen(true);
              setPhoto("");
              setError("");
            }}
          >
            <Plus />
            Signaler une anomalie
          </Button>
        }
      />
      <div className="local-note">
        <Info size={16} />
        <span>
          Suivi local uniquement : les signalements ne sont pas envoyés aux responsables du campus.
          En cas de danger immédiat, éloignez-vous et appelez la Protection Civile au 14.
        </span>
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
            <Status tone={s.tone as "danger" | "warn" | "safe"}>{s.status}</Status>
          </div>
        ))}
      </div>
      <div className="toolbar">
        <div className="search-field">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Rechercher un signalement"
            placeholder="Rechercher une localisation, un danger…"
          />
        </div>
        <select
          aria-label="Filtrer par statut"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option>Tous les statuts</option>
          <option>À traiter</option>
          <option>En cours</option>
          <option>Résolu</option>
        </select>
      </div>
      {filtered.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>LOCALISATION</th>
                <th>CATÉGORIE / DESCRIPTION</th>
                <th>DATE</th>
                <th>STATUT</th>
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
                  <td>{new Date(r.date).toLocaleDateString("fr-FR")}</td>
                  <td>
                    {admin ? (
                      <select
                        aria-label={`Statut de ${r.location}`}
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
                        <option>À traiter</option>
                        <option>En cours</option>
                        <option>Résolu</option>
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
                        {r.status}
                      </Status>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Voir le signalement ${r.location}`}
                        onClick={() => setSelected(r)}
                      >
                        <Eye />
                      </Button>
                      {admin && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Supprimer le signalement ${r.location}`}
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
          <h3>{data.reports.length ? "Aucun résultat" : "Aucune anomalie signalée"}</h3>
          <p className="muted-note">
            {data.reports.length
              ? "Modifiez vos filtres pour retrouver un signalement."
              : "Les observations ajoutées sur ce navigateur apparaîtront ici."}
          </p>
        </div>
      )}
      <Modal
        title="Signaler une anomalie"
        description="N’intervenez pas si cela vous expose à un danger."
        open={open}
        onClose={() => setOpen(false)}
      >
        <form className="form-stack" onSubmit={submit}>
          <label>
            Localisation précise
            <input
              name="location"
              required
              placeholder="Ex. Bloc Pédagogique, RDC, salle 12"
              maxLength={200}
            />
          </label>
          <label>
            Catégorie
            <select name="category">
              <option>Extincteur</option>
              <option>Produit chimique</option>
              <option>Issue bloquée</option>
              <option>Électricité</option>
            </select>
          </label>
          <label>
            Description
            <textarea
              name="description"
              required
              rows={4}
              maxLength={3000}
              placeholder="Décrivez le danger observé…"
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
              {uploading ? "Chargement…" : photo ? "Changer la photo" : "Ajouter une photo"}
            </Button>
            <p className="muted-note mt-2">PNG, JPG ou WebP · 2 Mo maximum</p>
          </div>
          {photo && (
            <div className="flex items-center gap-3">
              <img className="photo-preview" src={photo} alt="Photo du danger à signaler" />
              <Button
                variant="ghost"
                type="button"
                size="icon"
                aria-label="Retirer la photo"
                onClick={() => setPhoto("")}
              >
                <Trash2 />
              </Button>
            </div>
          )}
          {error && <p className="error-message">{error}</p>}
          <Button type="submit" disabled={uploading}>
            <Save />
            Enregistrer le signalement local
          </Button>
        </form>
      </Modal>
      <Modal
        title={selected?.category ?? "Signalement"}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <h3>{selected.location}</h3>
            <p className="muted-note">{selected.description}</p>
            {selected.photo && (
              <img
                className="photo-preview"
                src={selected.photo}
                alt="Photo jointe au signalement"
              />
            )}
            <Status tone="neutral">{selected.status}</Status>
          </>
        )}
      </Modal>
      <Modal
        title="Supprimer le signalement ?"
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
      >
        <p>Cette observation sera retirée du suivi local.</p>
        <Button
          variant="destructive"
          onClick={() => {
            if (!deleting || !admin) return;
            update((d) => ({ ...d, reports: d.reports.filter((r) => r.id !== deleting.id) }));
            setDeleting(null);
          }}
        >
          <Trash2 />
          Confirmer la suppression
        </Button>
      </Modal>
    </>
  );
}
