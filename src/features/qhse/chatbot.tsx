import { useState, useEffect, useRef, type FormEvent } from "react";
import { MessageCircle, X, Send, Settings, ShieldCheck, ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { validEmbed } from "./data";
import { useLanguage, type Lang } from "./i18n";

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const chatCopy: Record<
  Lang,
  {
    botName: string;
    botSub: string;
    launcherLabel: string;
    greeting: string;
    suggestions: string[];
    disclaimer: string;
    inputAria: string;
    inputPlaceholder: string;
    sendAria: string;
    settingsAria: string;
    closeAria: string;
    backToChat: string;
    externalTitle: string;
    embedLabel: string;
    embedNote: string;
    saveEmbedBtn: string;
    errEmbed: string;
    replyEarthquake: string;
    replyFire: string;
    replyEvac: string;
    replyPpe: string;
    replySplash: string;
    replyDefault: string;
  }
> = {
  fr: {
    botName: "Assistant QHSE ENPA",
    botSub: "Base documentaire locale",
    launcherLabel: "Assistant QHSE",
    greeting:
      "Bonjour ! Je suis votre assistant QHSE ENPA. Quel produit ou quelle consigne souhaitez-vous consulter ?",
    suggestions: [
      "EPI pour l’acide sulfurique",
      "Que faire en cas de séisme ?",
      "Quel extincteur utiliser ?",
    ],
    disclaimer: "Consignes indicatives · en urgence, appelez le 14.",
    inputAria: "Votre question",
    inputPlaceholder: "Posez votre question…",
    sendAria: "Envoyer la question",
    settingsAria: "Paramètres du chatbot",
    closeAria: "Fermer le chat",
    backToChat: "Retour au chat",
    externalTitle: "Assistant externe",
    embedLabel: "URL ou iframe Chatbase / Botpress",
    embedNote:
      "Seule l’adresse HTTPS autorisée est conservée. Une adresse vide réactive l’assistant local.",
    saveEmbedBtn: "Enregistrer l’intégration",
    errEmbed: "Utilisez une URL HTTPS d’intégration Chatbase ou Botpress.",
    replyEarthquake:
      "Pendant les secousses : baissez-vous, abritez-vous sous une table solide et agrippez-vous. Éloignez-vous des fenêtres. Après les secousses, évacuez sur consigne par les escaliers vers un point dégagé. Jamais d’ascenseur. Anticipez les répliques.",
    replyFire:
      "Alertez, appelez le 14 et évacuez. Seule une personne formée doit tenter d’éteindre un départ de feu, avec une voie de repli. CO₂ : équipements électriques. Poudre ABC : feux mixtes. Ne jamais utiliser d’eau ordinaire sur une installation sous tension.",
    replyEvac:
      "Déclenchez l’alerte et suivez le balisage officiel. Marchez sans courir, n’utilisez pas les ascenseurs et ne revenez pas chercher vos affaires. Rejoignez le point de rassemblement officiel pour le recensement.",
    replyPpe:
      "Les EPI dépendent du produit : blouse coton, lunettes et gants chimiquement compatibles. Le nitrile n’est pas adapté à tous les solvants (notamment acétone et chloroforme). Consultez la FDS fournisseur et utilisez une hotte lorsque nécessaire.",
    replySplash:
      "En cas de projection chimique : rincez immédiatement à grande eau pendant au moins 15 minutes, alertez les secours au 14 et consultez la FDS du produit. Ne neutralisez jamais un acide sur la peau.",
    replyDefault:
      "Ma base documentaire couvre les produits chimiques du laboratoire, leurs EPI, les extincteurs, l’évacuation et le séisme. Précisez un produit ou un sujet. En cas d’urgence, appelez le 14.",
  },
  en: {
    botName: "ENPA QHSE Assistant",
    botSub: "Local knowledge base",
    launcherLabel: "QHSE Assistant",
    greeting:
      "Hello! I am your ENPA QHSE assistant. Which chemical or safety procedure would you like to check?",
    suggestions: [
      "PPE for sulfuric acid",
      "What to do during an earthquake?",
      "Which extinguisher to use?",
    ],
    disclaimer: "Indicative guidelines · in an emergency, call 14.",
    inputAria: "Your question",
    inputPlaceholder: "Ask your question…",
    sendAria: "Send question",
    settingsAria: "Chatbot settings",
    closeAria: "Close chat",
    backToChat: "Back to chat",
    externalTitle: "External assistant",
    embedLabel: "Chatbase / Botpress URL or iframe",
    embedNote:
      "Only an authorized HTTPS URL is stored. Leaving it empty reactivates the local assistant.",
    saveEmbedBtn: "Save integration",
    errEmbed: "Please enter a valid HTTPS Chatbase or Botpress URL.",
    replyEarthquake:
      "During shaking: drop, take cover under a sturdy desk, and hold on. Stay away from windows. Once shaking stops, evacuate via stairs to an open assembly area. Never use elevators and expect aftershocks.",
    replyFire:
      "Trigger the alarm, call 14, and evacuate. Only trained staff should attempt to fight a small fire with a clear exit behind them. Use CO₂ for electrical equipment and ABC powder for multi-class fires. Never use water on live electrical circuits.",
    replyEvac:
      "Raise the alarm and follow official exit signs. Walk without running, never use elevators, and do not return for personal belongings. Proceed to the designated assembly point for headcount.",
    replyPpe:
      "Required PPE depends on the chemical: cotton lab coat, safety goggles, and chemically resistant gloves. Nitrile is not suitable for all solvents (such as acetone or chloroform). Always check the SDS and work under a fume hood.",
    replySplash:
      "In case of chemical splash: rinse immediately with abundant water for at least 15 minutes, alert emergency services at 14, and check the product SDS. Never neutralize an acid directly on skin.",
    replyDefault:
      "My knowledge base covers laboratory chemicals, required PPE, fire extinguishers, evacuation, and earthquake safety. Specify a chemical or topic. In an emergency, call 14.",
  },
  ar: {
    botName: "مساعد السلامة QHSE – ENPA",
    botSub: "قاعدة البيانات المحلية",
    launcherLabel: "مساعد السلامة",
    greeting:
      "مرحباً! أنا مساعد السلامة والوقاية بالمدرسة الوطنية المتعددة التقنيات. ما هي المادة الكيميائية أو التعليمات التي تبحث عنها؟",
    suggestions: [
      "معدات الحماية لحمض الكبريتيك",
      "ماذا أفعل عند حدوث زلزال؟",
      "أي مطفأة حريق أستخدم؟",
    ],
    disclaimer: "تعليمات استرشادية · في حالة الطوارئ اتصل بالرقم 14.",
    inputAria: "سؤالك",
    inputPlaceholder: "اكتب سؤالك هنا…",
    sendAria: "إرسال السؤال",
    settingsAria: "إعدادات المساعد",
    closeAria: "إغلاق المحادثة",
    backToChat: "العودة للمحادثة",
    externalTitle: "مساعد خارجي",
    embedLabel: "رابط Chatbase أو Botpress",
    embedNote: "يُحفظ الرابط الآمن HTTPS فقط. ترك الحقل فارغاً يعيد تفعيل المساعد المحلي.",
    saveEmbedBtn: "حفظ الإعدادات",
    errEmbed: "يرجى إدخال رابط HTTPS صحيح.",
    replyEarthquake:
      "أثناء الهزة الأرضية: انحنِ واحتمِ تحت طاولة متينة وابتعد عن النوافذ الزجاجية. بعد توقف الاهتزاز، أخلِ المبنى بهدوء عبر الدرج نحو نقطة التجمع. لا تستخدم المصعد أبداً واحذر الهزات الارتدادية.",
    replyFire:
      "أطلق الإنذار، اتصل بالحماية المدنية (14) وأخلِ المكان. لا يحاول إطفاء الحريق إلا شخص مدرّب مع ترك مخرج خلفه. استخدم مطفأة CO₂ للأجهزة الكهربائية والبودرة ABC للحرائق المختلطة. يُمنع استخدام الماء على الكهرباء.",
    replyEvac:
      "فعّل الإنذار واتبع لافتات مخارج الطوارئ. امشِ بهدوء دون ركض، لا تستخدم المصعد ولا تعد لأخذ أغراضك الشخصية. توجه مباشرة إلى نقطة التجمع.",
    replyPpe:
      "تعتمد معدات الحماية على نوع المادة: مئزر قطني، نظارات واقية وقفازات مقاومة للمواد الكيميائية. قفازات النتريل غير مناسبة لجميع المذيبات (مثل الأسيتون والكلوروفورم). راجع بطاقة السلامة واستخدم الساحبة المخبرية.",
    replySplash:
      "عند انسكاب مادة كيميائية على الجلد أو العين: اغسل فوراً بكمية وفيرة من الماء لمدة 15 دقيقة على الأقل، اتصل بالإسعاف (14) وراجع بطاقة السلامة. لا تحاول معادلة الحمض على الجلد.",
    replyDefault:
      "تغطي قاعدة بياناتي المواد الكيميائية في المخابر، معدات الحماية الفردية، مطفآت الحريق، الإخلاء والزلازل. حدد اسم المادة أو الموضوع. في حالات الطوارئ اتصل بالرقم 14.",
  },
};

export function Chatbot() {
  const { data, admin, update } = useQhse();
  const { lang } = useLanguage();
  const copy = chatCopy[lang];

  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [input, setInput] = useState("");
  const [embed, setEmbed] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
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
    if (
      n.includes("seisme") ||
      n.includes("tremblement") ||
      n.includes("earthquake") ||
      text.includes("زلزال")
    )
      return copy.replyEarthquake;
    if (
      n.includes("extincteur") ||
      n.includes("incendie") ||
      n.includes("feu") ||
      n.includes("fire") ||
      n.includes("extinguisher") ||
      text.includes("حريق") ||
      text.includes("مطفأة")
    )
      return copy.replyFire;
    if (
      n.includes("evacu") ||
      n.includes("issue") ||
      n.includes("rassemblement") ||
      n.includes("exit") ||
      text.includes("إخلاء")
    )
      return copy.replyEvac;
    if (
      n.includes("epi") ||
      n.includes("gant") ||
      n.includes("blouse") ||
      n.includes("ppe") ||
      n.includes("glove") ||
      text.includes("حماية")
    )
      return copy.replyPpe;
    if (
      n.includes("urgence") ||
      n.includes("projection") ||
      n.includes("acide") ||
      n.includes("acid") ||
      n.includes("splash") ||
      text.includes("حمض")
    )
      return copy.replySplash;
    return copy.replyDefault;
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
      setError(copy.errEmbed);
      return;
    }
    update((d) => ({ ...d, embed: url }));
    setSettings(false);
    setError("");
  }

  const displayedMessages = [{ role: "assistant", text: copy.greeting }, ...messages];

  return (
    <div className="chat-widget">
      {open && (
        <section className="chat-panel" aria-label={copy.botName}>
          <header>
            <div className="chat-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <strong>{copy.botName}</strong>
              <small>{copy.botSub}</small>
            </div>
            {admin && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={copy.settingsAria}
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
              aria-label={copy.closeAria}
              onClick={() => setOpen(false)}
            >
              <X />
            </Button>
          </header>
          {settings ? (
            <form className="chat-settings form-stack" onSubmit={save}>
              <Button variant="ghost" size="sm" type="button" onClick={() => setSettings(false)}>
                <ArrowLeft />
                {copy.backToChat}
              </Button>
              <h3>{copy.externalTitle}</h3>
              <label>
                {copy.embedLabel}
                <textarea
                  value={embed}
                  onChange={(e) => setEmbed(e.target.value)}
                  rows={4}
                  placeholder="https://www.chatbase.co/chatbot-iframe/…"
                />
              </label>
              <p className="muted-note">{copy.embedNote}</p>
              {error && <p className="error-message">{error}</p>}
              <Button type="submit">
                <Save />
                {copy.saveEmbedBtn}
              </Button>
            </form>
          ) : data.embed ? (
            <iframe
              title={copy.botName}
              className="chat-embed"
              src={data.embed}
              sandbox="allow-scripts allow-forms allow-same-origin"
              referrerPolicy="no-referrer"
            />
          ) : (
            <>
              <div className="chat-messages">
                {displayedMessages.map((m, i) => (
                  <div key={i} className={`chat-message ${m.role}`}>
                    {m.text}
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="chat-suggestions">
                    {copy.suggestions.map((s) => (
                      <Button key={s} variant="outline" size="sm" onClick={() => send(s)}>
                        {s}
                      </Button>
                    ))}
                  </div>
                )}
                <div ref={bottom} />
              </div>
              <p className="chat-disclaimer">{copy.disclaimer}</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="chat-input"
              >
                <input
                  aria-label={copy.inputAria}
                  placeholder={copy.inputPlaceholder}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label={copy.sendAria}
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
        aria-label={open ? copy.closeAria : copy.launcherLabel}
      >
        {open ? <X size={21} /> : <MessageCircle size={21} />}
        <span>{copy.launcherLabel}</span>
        {!open && <span className="chat-live-dot" />}
      </Button>
    </div>
  );
}
