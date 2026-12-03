import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Download, Upload, LockKeyhole, Save, CheckCircle2 } from "lucide-react";
import { Modal } from "./common";
import { useQhse } from "./store";
import { downloadFile, storeSchema, validEmbed } from "./data";
export function Admin({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { admin, setAdmin, data, update, setNotice } = useQhse();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pendingImport, setPendingImport] = useState<ReturnType<typeof storeSchema.parse> | null>(
    null,
  );
  const file = useRef<HTMLInputElement>(null);
  function login(e: FormEvent) {
    e.preventDefault();
    if (pin === data.pin) {
      setAdmin(true);
      setError("");
      setPin("");
    } else setError("Code PIN incorrect.");
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const nextPin = String(f.get("newPin") || data.pin);
    if (!/^\d{4,8}$/.test(nextPin)) {
      setError("Le PIN doit contenir 4 à 8 chiffres.");
      return;
    }
    update((d) => ({
      ...d,
      pin: nextPin,
      phones: {
        civil: String(f.get("civil")),
        infirmary: String(f.get("infirmary")),
        security: String(f.get("security")),
      },
    }));
    setError("");
    setSuccess("Paramètres enregistrés sur ce navigateur.");
  }
  async function importData(f: File | undefined) {
    if (!f) return;
    try {
      if (f.size > 8 * 1024 * 1024) throw new Error();
      const parsed = storeSchema.parse(JSON.parse(await f.text()));
      if (!validEmbed(parsed.embed)) throw new Error();
      setPendingImport(parsed);
      setError("");
    } catch {
      setError("Fichier invalide. Importez un export JSON Smart QHSE (8 Mo maximum).");
    }
    if (file.current) file.current.value = "";
  }
  return (
    <Modal
      title={admin ? "Administration" : "Accès administrateur"}
      description={
        admin
          ? "Vos données sont enregistrées uniquement dans ce navigateur."
          : "Le PIN protège les commandes locales, pas l’accès aux données du navigateur."
      }
      open={open}
      onClose={onClose}
    >
      {!admin ? (
        <form onSubmit={login} className="form-stack">
          <label>
            Code PIN
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              maxLength={8}
              required
            />
          </label>
          <p className="muted-note">
            Code initial : 1234. Modifiez-le après votre première connexion.
          </p>
          {error && <p className="error-message">{error}</p>}
          <Button type="submit">
            <LockKeyhole />
            Activer le mode Admin
          </Button>
        </form>
      ) : (
        <>
          <div className="success-message">
            <CheckCircle2 size={18} />
            Vous pouvez modifier les fiches et les plans depuis leurs pages.
          </div>
          <form className="form-stack" onSubmit={save}>
            <h3>Numéros d’urgence</h3>
            <label>
              Protection Civile
              <input name="civil" type="tel" defaultValue={data.phones.civil} required />
            </label>
            <div className="form-grid">
              <label>
                Infirmerie ENPA
                <input
                  name="infirmary"
                  type="tel"
                  defaultValue={data.phones.infirmary}
                  placeholder="À renseigner"
                />
              </label>
              <label>
                Sécurité du campus
                <input
                  name="security"
                  type="tel"
                  defaultValue={data.phones.security}
                  placeholder="À renseigner"
                />
              </label>
            </div>
            <label>
              Nouveau PIN (4 à 8 chiffres)
              <input
                name="newPin"
                type="password"
                inputMode="numeric"
                placeholder="Laisser vide pour conserver le PIN"
              />
            </label>
            <Button type="submit">
              <Save />
              Enregistrer les paramètres
            </Button>
          </form>
          <hr />
          <h3>Sauvegarde des données</h3>
          <p className="muted-note">
            L’import remplace toutes les données locales, y compris le PIN. Exportez une copie avant
            de continuer.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Button
              variant="outline"
              onClick={() =>
                downloadFile(
                  "smart-qhse-enpa.json",
                  JSON.stringify(data, null, 2),
                  "application/json",
                )
              }
            >
              <Download />
              Exporter JSON
            </Button>
            <Button variant="outline" onClick={() => file.current?.click()}>
              <Upload />
              Importer JSON
            </Button>
            <input
              type="file"
              accept="application/json,.json"
              hidden
              ref={file}
              onChange={(e) => void importData(e.target.files?.[0])}
            />
          </div>
          {pendingImport && (
            <div className="import-confirm">
              <p>
                Remplacer les données par {pendingImport.chemicals.length} produits et{" "}
                {pendingImport.reports.length} signalements ?
              </p>
              <Button
                variant="destructive"
                onClick={() => {
                  update(() => pendingImport);
                  setPendingImport(null);
                  setSuccess("Données importées.");
                  setNotice("Import terminé : vos données locales ont été remplacées.");
                }}
              >
                Confirmer le remplacement
              </Button>
              <Button variant="ghost" onClick={() => setPendingImport(null)}>
                Annuler
              </Button>
            </div>
          )}
          {error && <p className="error-message">{error}</p>}
          {success && <p className="success-message">{success}</p>}
        </>
      )}
    </Modal>
  );
}
