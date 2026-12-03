import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Printer, ShieldCheck, Link as LinkIcon, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { PageHeading } from "./common";
import { buildings } from "./data";
export function qrDestination(
  base: string,
  target: string,
  building: string,
  zone: string,
  product: string,
) {
  const url = new URL(base);
  url.search = "";
  url.hash = "";
  url.pathname =
    target === "plan"
      ? "/plans"
      : target === "fds"
        ? "/produits"
        : target === "simulation"
          ? "/simulateur"
          : "/";
  if (target === "plan") url.searchParams.set("batiment", building);
  if (target === "fds" && zone) url.searchParams.set("zone", zone);
  if (target === "fds" && product) url.searchParams.set("produit", product);
  return url.href;
}
export function QrCodes() {
  const { data } = useQhse();
  const [base, setBase] = useState("");
  const [target, setTarget] = useState("accueil");
  const [building, setBuilding] = useState<string>(buildings[0]);
  const [zone, setZone] = useState("");
  const [product, setProduct] = useState("");
  const [error, setError] = useState("");
  const qr = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setBase(window.location.origin);
  }, []);
  let url = "";
  try {
    if (base) {
      const u = new URL(base);
      if (!["https:", "http:"].includes(u.protocol)) throw new Error();
      url = qrDestination(base, target, building, zone, product);
    }
  } catch {
    url = "";
  }
  const title =
    target === "plan"
      ? building
      : target === "fds"
        ? data.chemicals.find((c) => c.id === product)?.name || zone || "Produits chimiques & FDS"
        : target === "simulation"
          ? "Simulateur d’urgence"
          : "Accueil & urgences";
  function download() {
    const source = qr.current?.querySelector("canvas");
    if (!source) return;
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1180;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const css = getComputedStyle(document.documentElement);
    ctx.fillStyle = css.getPropertyValue("--card");
    ctx.fillRect(0, 0, 900, 1180);
    ctx.fillStyle = css.getPropertyValue("--foreground");
    ctx.textAlign = "center";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText("Smart QHSE – ENPA", 450, 110);
    ctx.font = "20px sans-serif";
    ctx.fillText("École Nationale Polytechnique d’Alger", 450, 155);
    ctx.drawImage(source, 170, 205, 560, 560);
    ctx.font = "bold 29px sans-serif";
    ctx.fillText("SCANNEZ POUR LES CONSIGNES", 450, 847);
    ctx.fillText("QHSE & FDS", 450, 893);
    ctx.font = "22px sans-serif";
    const words = title.split(" ");
    let line = "",
      y = 971;
    for (const word of words) {
      if (ctx.measureText(line + word).width > 780) {
        ctx.fillText(line.trim(), 450, y);
        line = "";
        y += 32;
      }
      line += word + " ";
    }
    ctx.fillText(line.trim(), 450, y);
    ctx.font = "18px sans-serif";
    ctx.fillText("Prévenir. Protéger. Agir.", 450, 1100);
    const a = document.createElement("a");
    a.download = `qr-enpa-${target}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    setError("");
  }
  return (
    <>
      <PageHeading
        eyebrow="UN SCAN POUR S’INFORMER"
        title="Générateur de QR codes"
        description="Reliez chaque bâtiment et laboratoire aux consignes de sécurité correspondantes."
      />
      <div className="qr-layout">
        <section className="qr-options">
          <h2>Personnaliser votre QR code</h2>
          <div className="form-stack">
            <label>
              Adresse de l’application
              <input
                value={base}
                onChange={(e) => setBase(e.target.value)}
                placeholder="https://votre-application.fr"
                type="url"
              />
            </label>
            <label>
              Destination
              <select
                value={target}
                onChange={(e) => {
                  setTarget(e.target.value);
                  setProduct("");
                }}
              >
                <option value="accueil">Accueil & urgences</option>
                <option value="plan">Plan d’évacuation d’un bâtiment</option>
                <option value="fds">Produits chimiques & FDS</option>
                <option value="simulation">Simulateur d’urgence</option>
              </select>
            </label>
            {target === "plan" && (
              <label>
                Bâtiment
                <select value={building} onChange={(e) => setBuilding(e.target.value)}>
                  {buildings.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </label>
            )}
            {target === "fds" && (
              <>
                <label>
                  Laboratoire / zone
                  <select
                    value={zone}
                    onChange={(e) => {
                      setZone(e.target.value);
                      setProduct("");
                    }}
                  >
                    <option value="">Toutes les zones</option>
                    {[...new Set(data.chemicals.map((c) => c.zone))].map((z) => (
                      <option key={z}>{z}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Produit précis (facultatif)
                  <select value={product} onChange={(e) => setProduct(e.target.value)}>
                    <option value="">Liste des produits</option>
                    {data.chemicals
                      .filter((c) => !zone || c.zone === zone)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </label>
              </>
            )}
            <div className="content-band">
              <h3 className="flex items-center gap-2 mb-3">
                <LinkIcon size={15} />
                Lien de destination
              </h3>
              <p className="muted-note break-all">{url || "Saisissez une adresse valide."}</p>
            </div>
            <div className="local-note">
              <Info size={16} />
              <span>
                Avant d’imprimer, utilisez l’adresse publiée et testez le QR code sur un téléphone.
                Les données locales d’un administrateur ne sont pas partagées avec les autres
                navigateurs.
              </span>
            </div>
            {error && <p className="error-message">{error}</p>}
          </div>
        </section>
        <section>
          <div className="qr-print">
            <div className="brand">
              <div className="brand-symbol">
                <ShieldCheck size={25} />
              </div>
              <span>
                Smart QHSE<small>ÉCOLE NATIONALE POLYTECHNIQUE</small>
              </span>
            </div>
            <div className="qr-canvas" ref={qr}>
              {url ? (
                <QRCodeCanvas value={url} size={220} level="M" marginSize={4} />
              ) : (
                <div className="empty-state">Adresse non valide</div>
              )}
            </div>
            <h3>
              SCANNEZ POUR LES
              <br />
              CONSIGNES QHSE & FDS
            </h3>
            <p>{title}</p>
            <hr className="mt-6" />
            <p className="mt-3">Prévenir. Protéger. Agir.</p>
          </div>
          <div className="qr-actions">
            <Button disabled={!url} onClick={download}>
              <Download />
              Télécharger le PNG
            </Button>
            <Button disabled={!url} variant="outline" onClick={() => window.print()}>
              <Printer />
              Imprimer
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
