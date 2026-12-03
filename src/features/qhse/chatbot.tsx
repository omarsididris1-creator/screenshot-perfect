import { useState, useEffect, useRef, type FormEvent } from "react";
import { MessageCircle, X, Send, Settings, ShieldCheck, ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { validEmbed } from "./data";
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
export function Chatbot() {
  const { data, admin, update } = useQhse();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [input, setInput] = useState("");
  const [embed, setEmbed] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Bonjour ! Je suis votre assistant QHSE ENPA. Quel produit ou quelle consigne souhaitez-vous consulter ?",
    },
  ]);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, open]);
  function reply(text: string) {
    const n = normalize(text);
    const c = data.chemicals.find(
      (c) => n.includes(normalize(c.name)) || n.includes(normalize(c.formula)) || n.includes(c.id),
    );
    if (c)
      return `${c.name} (${c.formula}) — ${c.zone}.\n\nEPI : ${c.ppe}\n\nStockage : ${c.incompatibility}\n\nAccident : ${c.accident}`;
    if (n.includes("seisme") || n.includes("tremblement"))
      return "Pendant les secousses : baissez-vous, abritez-vous sous une table solide et agrippez-vous. Éloignez-vous des fenêtres. Après les secousses, évacuez sur consigne par les escaliers vers un point dégagé. Jamais d’ascenseur. Anticipez les répliques.";
    if (n.includes("extincteur") || n.includes("incendie") || n.includes("feu"))
      return "Alertez, appelez le 14 et évacuez. Seule une personne formée doit tenter d’éteindre un départ de feu, avec une voie de repli. CO₂ : équipements électriques selon l’étiquette. Poudre ABC : selon l’étiquette. Ne jamais utiliser d’eau ordinaire sur une installation sous tension.";
    if (n.includes("evacu") || n.includes("issue") || n.includes("rassemblement"))
      return "Déclenchez l’alerte et suivez le balisage officiel. Marchez sans courir, n’utilisez pas les ascenseurs et ne revenez pas chercher vos affaires. Rejoignez le point de rassemblement officiel pour le recensement. Les plans proposés sont des démonstrations, à valider sur site.";
    if (n.includes("epi") || n.includes("gant") || n.includes("blouse"))
      return "Les EPI dépendent du produit : blouse coton, lunettes et gants chimiquement compatibles. Le nitrile n’est pas adapté à tous les solvants (notamment acétone et chloroforme). Consultez la FDS fournisseur et utilisez une hotte lorsque nécessaire. De quel produit s’agit-il ?";
    if (n.includes("urgence") || n.includes("projection") || n.includes("acide"))
      return "En cas de projection chimique : rincez immédiatement à grande eau pendant au moins 15 minutes, alertez les secours au 14 et consultez la FDS du produit. Ne neutralisez jamais un acide sur la peau. Pour un danger immédiat, le chat ne remplace pas les secours.";
    return "Ma base documentaire couvre les huit produits de démonstration, leurs EPI, les extincteurs, l’évacuation et le séisme. Précisez un produit ou un sujet. Pour une information non disponible, consultez le responsable QHSE et la FDS fournisseur. En cas d’urgence, appelez le 14.";
  }
  function send(text: string) {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: "user", text }, { role: "assistant", text: reply(text) }]);
    setInput("");
  }
  function save(e: FormEvent) {
    e.preventDefault();
    const match = embed.match(/src=["']([^"']+)["']/);
    const url = match?.[1] ?? embed.trim();
    if (!validEmbed(url)) {
      setError("Utilisez une URL HTTPS d’intégration Chatbase ou Botpress.");
      return;
    }
    update((d) => ({ ...d, embed: url }));
    setSettings(false);
    setError("");
  }
  return (
    <div className="chat-widget">
      {open && (
        <section className="chat-panel" aria-label="Assistant QHSE ENPA">
          <header>
            <div className="chat-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <strong>Assistant QHSE ENPA</strong>
              <small>Base documentaire locale</small>
            </div>
            {admin && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Paramètres du chatbot"
                onClick={() => {
                  setSettings(!settings);
                  setEmbed(data.embed);
                }}
              >
                <Settings />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Fermer le chat"
              onClick={() => setOpen(false)}
            >
              <X />
            </Button>
          </header>
          {settings ? (
            <form className="chat-settings form-stack" onSubmit={save}>
              <Button variant="ghost" size="sm" type="button" onClick={() => setSettings(false)}>
                <ArrowLeft />
                Retour au chat
              </Button>
              <h3>Assistant externe</h3>
              <label>
                URL ou iframe Chatbase / Botpress
                <textarea
                  value={embed}
                  onChange={(e) => setEmbed(e.target.value)}
                  rows={4}
                  placeholder="https://www.chatbase.co/chatbot-iframe/…"
                />
              </label>
              <p className="muted-note">
                Seule l’adresse HTTPS autorisée est conservée. Une adresse vide réactive l’assistant
                local.
              </p>
              <h3>OpenAI / Gemini</h3>
              <p className="muted-note">
                Une connexion API nécessite un service sécurisé avec Lovable Cloud. Aucune clé
                privée n’est enregistrée dans ce navigateur. Aucun modèle externe n’est connecté
                actuellement.
              </p>
              {error && <p className="error-message">{error}</p>}
              <Button type="submit">
                <Save />
                Enregistrer l’intégration
              </Button>
            </form>
          ) : data.embed ? (
            <iframe
              title="Assistant externe QHSE"
              className="chat-embed"
              src={data.embed}
              sandbox="allow-scripts allow-forms allow-same-origin"
              referrerPolicy="no-referrer"
            />
          ) : (
            <>
              <div className="chat-messages">
                {messages.map((m, i) => (
                  <div key={i} className={`chat-message ${m.role}`}>
                    {m.text}
                  </div>
                ))}
                {messages.length === 1 && (
                  <div className="chat-suggestions">
                    {[
                      "EPI pour l’acide sulfurique",
                      "Que faire en cas de séisme ?",
                      "Quel extincteur utiliser ?",
                    ].map((s) => (
                      <Button key={s} variant="outline" size="sm" onClick={() => send(s)}>
                        {s}
                      </Button>
                    ))}
                  </div>
                )}
                <div ref={bottom} />
              </div>
              <p className="chat-disclaimer">Consignes indicatives · en urgence, appelez le 14.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="chat-input"
              >
                <input
                  aria-label="Votre question"
                  placeholder="Posez votre question…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Envoyer la question"
                  disabled={!input.trim()}
                >
                  <Send />
                </Button>
              </form>
            </>
          )}
        </section>
      )}
      <Button
        className="chat-launcher"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Réduire l’assistant" : "Ouvrir l’assistant QHSE"}
      >
        {open ? <X size={21} /> : <MessageCircle size={21} />}
        <span>Assistant QHSE</span>
        {!open && <span className="chat-live-dot" />}
      </Button>
    </div>
  );
}
