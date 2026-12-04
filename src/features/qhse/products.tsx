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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { chemicalSchema, hazardLabels, type Chemical } from "./data";
import { PageHeading, Modal, Hazard } from "./common";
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
export function Products() {
  const { data, update, admin, ready } = useQhse();
  const search = useSearch({ from: "/produits" });
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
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
      setError("La FDS doit être une adresse HTTPS.");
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
      setError("Vérifiez les champs du produit.");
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
        eyebrow="LABORATOIRES & MAGASIN"
        title="Produits chimiques & FDS"
        description="Identifiez les dangers et retrouvez les précautions essentielles avant toute manipulation."
        action={
          admin ? (
            <Button
              onClick={() => {
                setEditing({ ...blank });
                setError("");
              }}
            >
              <Plus />
              Ajouter un produit
            </Button>
          ) : undefined
        }
      />
      <div className="local-note">
        <Info size={16} />
        <span>
          Fiches de synthèse de démonstration, et non FDS officielles. La classification dépend de
          la concentration et du fournisseur. Consultez toujours la FDS à jour ; les pictogrammes
          ci-dessous sont indicatifs.
        </span>
      </div>
      <div className="toolbar">
        <div className="search-field">
          <Search />
          <input
            aria-label="Rechercher un produit"
            placeholder="Rechercher un produit ou une formule…"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filtrer par zone"
          value={zone}
          onChange={(e) => changeZone(e.target.value)}
        >
          <option>Toutes les zones</option>
          {[
            ...new Set(data.chemicals.map((c) => c.zone)),
            ...(search.zone && !data.chemicals.some((c) => c.zone === search.zone)
              ? [search.zone]
              : []),
          ].map((z) => (
            <option key={z}>{z}</option>
          ))}
        </select>
      </div>
      <p className="results-count">
        {filtered.length} produit{filtered.length > 1 ? "s" : ""} trouvé
        {filtered.length > 1 ? "s" : ""}
      </p>
      <div className="chemical-grid">
        {filtered.map((c) => (
          <article key={c.id} className="chemical-card">
            <div className="chemical-card-top">
              <div className="formula">{c.formula}</div>
              <div className="hazards">
                {c.hazards.slice(0, 3).map((h) => (
                  <Hazard kind={h} key={h} />
                ))}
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
                Consulter la fiche
                <ArrowRight />
              </Button>
              {admin && (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Modifier ${c.name}`}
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
                    aria-label={`Supprimer ${c.name}`}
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
          <h3>Aucun produit trouvé</h3>
          <p>Essayez un autre nom ou une autre zone.</p>
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              void navigate({ to: "/produits", search: {} });
            }}
          >
            Réinitialiser les filtres
          </Button>
        </div>
      )}
      <Modal
        title={selected ? `${selected.name} · ${selected.formula}` : "Fiche produit"}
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
                    <small>{hazardLabels[h]}</small>
                  </div>
                ))}
              </div>
            </div>
            <section>
              <h3>
                <ShieldCheck size={18} className="text-primary" />
                EPI requis
              </h3>
              <p>{selected.ppe}</p>
            </section>
            <section>
              <h3>
                <Layers size={18} />
                Incompatibilités de stockage
              </h3>
              <p>{selected.incompatibility}</p>
            </section>
            <section>
              <h3>
                <AlertTriangle size={18} className="text-destructive" />
                En cas d’accident
              </h3>
              <p>{selected.accident}</p>
            </section>
            {selected.fds ? (
              <Button asChild variant="outline">
                <a href={selected.fds} target="_blank" rel="noopener noreferrer">
                  <ExternalLink />
                  Ouvrir la FDS fournisseur
                </a>
              </Button>
            ) : (
              <p className="muted-note">
                FDS fournisseur non jointe. Demandez-la au responsable du laboratoire.
              </p>
            )}
          </div>
        )}
      </Modal>
      <Modal
        title={editing?.id ? "Modifier le produit" : "Ajouter un produit"}
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form className="form-stack" onSubmit={save}>
            <div className="form-grid">
              <label>
                Nom
                <input name="name" required defaultValue={editing.name} />
              </label>
              <label>
                Formule chimique
                <input name="formula" required defaultValue={editing.formula} />
              </label>
            </div>
            <label>
              Zone de stockage
              <input name="zone" required defaultValue={editing.zone} />
            </label>
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">Dangers SGH / CLP</legend>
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
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              EPI obligatoires
              <textarea name="ppe" required defaultValue={editing.ppe} />
            </label>
            <label>
              Incompatibilités de stockage
              <textarea name="incompatibility" required defaultValue={editing.incompatibility} />
            </label>
            <label>
              Conduite à tenir en cas d’accident
              <textarea name="accident" required defaultValue={editing.accident} />
            </label>
            <label>
              Lien FDS fournisseur (HTTPS)
              <input name="fds" type="url" defaultValue={editing.fds} placeholder="https://…" />
            </label>
            {error && <p className="error-message">{error}</p>}
            <Button type="submit">
              <Save />
              Enregistrer le produit
            </Button>
          </form>
        )}
      </Modal>
      <Modal
        title="Supprimer le produit ?"
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
      >
        <p>La fiche « {deleting?.name} » sera supprimée de ce navigateur.</p>
        <Button
          variant="destructive"
          onClick={() => {
            if (!deleting || !admin) return;
            update((d) => ({ ...d, chemicals: d.chemicals.filter((c) => c.id !== deleting.id) }));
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
