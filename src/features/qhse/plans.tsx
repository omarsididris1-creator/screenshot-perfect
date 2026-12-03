import { useState, useRef, type FormEvent } from "react";
import { useSearch, useNavigate } from "@tanstack/react-router";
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
export function Plans() {
  const { data, update, admin, setNotice } = useQhse();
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
  return (
    <>
      <PageHeading
        eyebrow="SE REPÉRER & ÉVACUER"
        title="Plans d’évacuation"
        description="Repérez les équipements de sécurité et les voies de sortie de chaque bâtiment."
        action={
          admin ? (
            <Button variant="outline" onClick={() => setConfirm(true)}>
              <Upload />
              Importer un plan
            </Button>
          ) : (
            <Status tone="warn">Plans de démonstration</Status>
          )
        }
      />
      <div className="toolbar">
        <label className="sr-only" htmlFor="building">
          Bâtiment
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
          {plan.markers.length} repères de sécurité
        </Status>
        {admin && (
          <Button variant={placing ? "default" : "outline"} onClick={() => setPlacing(!placing)}>
            <Plus />
            {placing ? "Annuler le placement" : "Ajouter un marqueur"}
          </Button>
        )}
      </div>
      {placing && (
        <div className="local-note">
          <MousePointer2 size={16} />
          Cliquez sur le plan à l’emplacement du nouvel équipement.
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
                    aria-label="Étage"
                    value={floor}
                    onChange={(e) => {
                      setFloor(e.target.value);
                      setSelected(null);
                      setPlacing(false);
                      resetTransform();
                    }}
                  >
                    <option>Rez-de-chaussée</option>
                    <option>1er étage</option>
                  </select>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Zoom avant"
                    title="Zoom avant"
                    onClick={() => zoomIn()}
                  >
                    <Plus />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Zoom arrière"
                    title="Zoom arrière"
                    onClick={() => zoomOut()}
                  >
                    <Minus />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Recentrer le plan"
                    title="Recentrer le plan"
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
                        <img src={plan.image} alt={`Plan importé — ${building}, ${floor}`} />
                      ) : (
                        <FloorPlan building={building} floor={floor} />
                      )}
                      <div>
                        {plan.markers.map((m) => {
                          const Icon = markerIcon(m.kind);
                          return (
                            <Button
                              key={m.id}
                              className={`plan-pin tone-${markerTone(m.kind)}`}
                              variant="ghost"
                              aria-label={m.kind}
                              title={m.kind}
                              style={{ left: `${m.x}%`, top: `${m.y}%` }}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!placing) setSelected(m);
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
            {plan.image
              ? "Plan importé localement — validation ENPA nécessaire."
              : "Schéma fictif. Ne pas utiliser pour une évacuation réelle."}
          </div>
        </div>
        <aside>
          <div className="legend">
            <h3>Légende du plan</h3>
            {markerKinds.map((k) => {
              const Icon = markerIcon(k);
              return (
                <div className="legend-row" key={k}>
                  <span className={`module-icon tone-${markerTone(k)}`}>
                    <Icon size={13} />
                  </span>
                  {k}
                </div>
              );
            })}
            <p className="legend-note">
              En situation réelle, suivez le balisage sur place et les consignes des responsables
              d’évacuation. Les dates de vérification ne sont pas renseignées.
            </p>
          </div>
        </aside>
      </div>
      {selected && (
        <section className="marker-detail">
          <div className="flex items-center justify-between gap-3">
            <h3>{selected.kind}</h3>
            <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
              Fermer
            </Button>
          </div>
          <Status tone="warn">{selected.status}</Status>
          <p>{selected.instruction}</p>
          {admin && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setDraft(selected)}>
                <Save />
                Modifier
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (!window.confirm("Supprimer ce marqueur ?")) return;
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
                Supprimer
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
      <Modal title="Importer un plan réel" open={confirm} onClose={() => setConfirm(false)}>
        <p className="muted-note">
          Le plan et les marqueurs de {building} ({floor}) seront remplacés. L’image reste sur ce
          navigateur. PNG, JPG ou WebP · 2 Mo maximum.
        </p>
        <Button
          onClick={() => {
            setConfirm(false);
            file.current?.click();
          }}
        >
          <Upload />
          Choisir l’image
        </Button>
      </Modal>
      <Modal title="Équipement de sécurité" open={Boolean(draft)} onClose={() => setDraft(null)}>
        {draft && (
          <form className="form-stack" onSubmit={saveMarker}>
            <label>
              Type d’équipement
              <select name="kind" defaultValue={draft.kind}>
                {markerKinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              État / dernière vérification
              <input name="status" defaultValue={draft.status} required />
            </label>
            <label>
              Consigne d’utilisation
              <textarea name="instruction" rows={4} defaultValue={draft.instruction} required />
            </label>
            <Button type="submit">
              <Save />
              Enregistrer le marqueur
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
