import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Map,
  FlaskConical,
  Siren,
  ClipboardList,
  ArrowUpRight,
  ArrowRight,
  Phone,
  CalendarDays,
  CheckCircle2,
  Footprints,
  Flame,
  Hand,
  Info,
  QrCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQhse } from "./store";
import { PageHeading, SectionTitle, Status } from "./common";
import { EmergencyContacts } from "./shell";
import { CampusMap } from "./floor-plan";
import { useLanguage, type Lang } from "./i18n";

const homeCopy: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    description: string;
    schoolBadge: string;
    emergencyAria: string;
    emergencyTitle: string;
    emergencySub: string;
    kicker: string;
    heroLine1: string;
    heroLine2: string;
    heroDesc: string;
    btnPlans: string;
    btnSimulator: string;
    toolsTitle: string;
    toolsBadge: string;
    modPlansTitle: string;
    modPlansText: string;
    modPlansFoot: string;
    modChemTitle: string;
    modChemText: string;
    modChemFoot: (n: number) => string;
    modExtTitle: string;
    modExtText: string;
    modExtFoot: string;
    modSimTitle: string;
    modSimText: string;
    modSimFoot: string;
    modRepTitle: string;
    modRepText: string;
    modRepFootPending: (n: number) => string;
    modRepFootClean: string;
    rulesTitle: string;
    rule1Title: string;
    rule1Text: string;
    rule2Title: string;
    rule2Text: string;
    rule3Title: string;
    rule3Text: string;
    readyTitle: string;
    readySub: string;
    preparedTitle: string;
    preparedText: string;
    preparedBtn: string;
    qrTitle: string;
    qrText: string;
    qrAria: string;
    localNote: string;
  }
> = {
  fr: {
    eyebrow: "BIENVENUE SUR VOTRE ESPACE SÉCURITÉ",
    title: "Ensemble, un campus plus sûr.",
    description: "Les bons outils et les bons réflexes pour prévenir les risques à l’ENPA.",
    schoolBadge: "École Nationale Polytechnique d’Alger",
    emergencyAria: "Appels d’urgence",
    emergencyTitle: "Besoin d’aide urgente ?",
    emergencySub: "Chaque seconde compte.",
    kicker: "PRÉVENTION & SÉCURITÉ AU QUOTIDIEN",
    heroLine1: "Votre sécurité commence",
    heroLine2: "par les bons réflexes.",
    heroDesc:
      "Identifiez les risques, préparez vos déplacements et retrouvez les consignes essentielles de votre campus.",
    btnPlans: "Consulter les plans",
    btnSimulator: "Tester mes réflexes",
    toolsTitle: "Vos outils de prévention",
    toolsBadge: "7 modules à votre disposition",
    modPlansTitle: "Plans d’évacuation",
    modPlansText: "Repérez les issues de secours, les équipements et les points de rassemblement.",
    modPlansFoot: "3 bâtiments disponibles",
    modChemTitle: "Produits chimiques & FDS",
    modChemText: "Consultez les dangers, les EPI et les consignes de stockage des produits.",
    modChemFoot: (n) => `${n} produits référencés`,
    modExtTitle: "Extincteurs & Secours",
    modExtText: "Choisissez le bon extincteur selon le feu et maîtrisez la méthode P.A.S.S.",
    modExtFoot: "Guide interactif & vidéo",
    modSimTitle: "Simulateur d’urgence",
    modSimText: "Testez vos réflexes face à un incident et préparez-vous à agir.",
    modSimFoot: "3 scénarios interactifs",
    modRepTitle: "Signaler une anomalie",
    modRepText: "Une issue bloquée, un équipement défectueux ? Faites remonter le danger.",
    modRepFootPending: (n) => `${n} signalement(s) à traiter`,
    modRepFootClean: "Contribuez à un campus plus sûr",
    rulesTitle: "Les consignes qui sauvent",
    rule1Title: "Évacuez calmement",
    rule1Text: "Suivez le balisage. Ne prenez jamais l’ascenseur.",
    rule2Title: "Alertez avant d’intervenir",
    rule2Text: "Appelez les secours. Ne vous mettez pas en danger.",
    rule3Title: "Protégez-vous au laboratoire",
    rule3Text: "Portez les EPI adaptés et consultez la FDS.",
    readyTitle: "Prêts à agir ?",
    readySub: "La préparation fait la différence",
    preparedTitle: "Le bon réflexe, au bon moment.",
    preparedText: "Acide, incendie ou séisme : mettez-vous en situation et évaluez vos réflexes.",
    preparedBtn: "Commencer une simulation",
    qrTitle: "La sécurité à portée de scan.",
    qrText: "Un QR code pour chaque lieu du campus.",
    qrAria: "Créer un QR code",
    localNote:
      "Espace de démonstration : les plans, emplacements et fiches de synthèse doivent être validés par l’ENPA. Les signalements sont conservés sur ce navigateur et ne sont pas transmis aux secours.",
  },
  en: {
    eyebrow: "WELCOME TO YOUR SAFETY PORTAL",
    title: "Together, a safer campus.",
    description: "The right tools and reflexes to prevent hazards at ENPA.",
    schoolBadge: "National Polytechnic School of Algiers",
    emergencyAria: "Emergency calls",
    emergencyTitle: "Need urgent help?",
    emergencySub: "Every second counts.",
    kicker: "DAILY PREVENTION & SAFETY",
    heroLine1: "Your safety starts",
    heroLine2: "with the right reflexes.",
    heroDesc:
      "Identify hazards, plan your evacuation routes, and access essential safety instructions across campus.",
    btnPlans: "View evacuation plans",
    btnSimulator: "Test my reflexes",
    toolsTitle: "Your prevention tools",
    toolsBadge: "7 modules available",
    modPlansTitle: "Evacuation Plans",
    modPlansText: "Locate emergency exits, safety equipment, and assembly points.",
    modPlansFoot: "3 buildings available",
    modChemTitle: "Chemicals & SDS",
    modChemText: "Check chemical hazards, required PPE, and storage guidelines.",
    modChemFoot: (n) => `${n} referenced chemicals`,
    modExtTitle: "Fire Extinguishers",
    modExtText: "Pick the right extinguisher for each fire type and master the P.A.S.S. method.",
    modExtFoot: "Interactive guide & video",
    modSimTitle: "Emergency Simulator",
    modSimText: "Test your emergency response and prepare to act under pressure.",
    modSimFoot: "3 interactive scenarios",
    modRepTitle: "Report an Incident",
    modRepText: "Blocked exit or faulty equipment? Report any hazard immediately.",
    modRepFootPending: (n) => `${n} pending report(s)`,
    modRepFootClean: "Help keep the campus safe",
    rulesTitle: "Life-saving rules",
    rule1Title: "Evacuate calmly",
    rule1Text: "Follow exit signs. Never use the elevator.",
    rule2Title: "Alert before acting",
    rule2Text: "Call emergency services. Never put yourself in danger.",
    rule3Title: "Protect yourself in the lab",
    rule3Text: "Wear proper PPE and check the Safety Data Sheet.",
    readyTitle: "Ready to act?",
    readySub: "Preparation makes the difference",
    preparedTitle: "The right reflex at the right time.",
    preparedText: "Chemical spill, fire, or earthquake: practice scenarios and test your reflexes.",
    preparedBtn: "Start a simulation",
    qrTitle: "Safety one scan away.",
    qrText: "A dedicated QR code for every campus location.",
    qrAria: "Create a QR code",
    localNote:
      "Demonstration space: plans, locations, and summary sheets must be validated by ENPA. Reports are stored locally in this browser and are not dispatched to emergency services.",
  },
  ar: {
    eyebrow: "مرحباً بكم في فضاء السلامة والوقاية",
    title: "معاً، من أجل حرم جامعي أكثر أماناً.",
    description: "الأدوات والسلوكيات الصحيحة للوقاية من المخاطر في المدرسة الوطنية المتعددة التقنيات.",
    schoolBadge: "المدرسة الوطنية المتعددة التقنيات بالجزائر",
    emergencyAria: "أرقام الطوارئ",
    emergencyTitle: "هل تحتاج إلى مساعدة عاجلة؟",
    emergencySub: "كل ثانية لها قيمتها.",
    kicker: "الوقاية والسلامة اليومية",
    heroLine1: "سلامتك تبدأ",
    heroLine2: "بالتصرف الصحيح.",
    heroDesc:
      "تعرّف على المخاطر، حضّر مسارات الإخلاء واطلع على تعليمات السلامة الأساسية داخل الحرم الجامعي.",
    btnPlans: "الاطلاع على المخططات",
    btnSimulator: "اختبر ردود فعلك",
    toolsTitle: "أدوات الوقاية المتاحة",
    toolsBadge: "7 وحدات تحت تصرفك",
    modPlansTitle: "مخططات الإخلاء",
    modPlansText: "حدد مخارج الطوارئ وتجهيزات السلامة ونقاط التجمع.",
    modPlansFoot: "3 مبانٍ متاحة",
    modChemTitle: "المواد الكيميائية وبطاقات السلامة",
    modChemText: "اطلع على المخاطر ومعدات الحماية الفردية وشروط التخزين.",
    modChemFoot: (n) => `${n} مادة كيميائية مسجلة`,
    modExtTitle: "مطفآت الحريق والإسعاف",
    modExtText: "اختر المطفأة المناسبة لنوع الحريق وتعلم خطوات الاستعمال بالفيديو.",
    modExtFoot: "دليل تفاعلي وفيديو",
    modSimTitle: "محاكي الطوارئ",
    modSimText: "اختبر سرعة بديهتك في حالات الطوارئ واستعد للتصرف السليم.",
    modSimFoot: "3 سيناريوهات تفاعلية",
    modRepTitle: "التبليغ عن خطر أو خلل",
    modRepText: "مخرج طوارئ مسدود أو تجهيز معطل؟ بلّغ عن الخطر فوراً.",
    modRepFootPending: (n) => `${n} بلاغ(ات) قيد المعالجة`,
    modRepFootClean: "ساهم في جعل الحرم أكثر أماناً",
    rulesTitle: "تعليمات تنقذ الأرواح",
    rule1Title: "أخلِ المكان بهدوء",
    rule1Text: "اتبع لافتات التوجيه. لا تستخدم المصعد أبداً.",
    rule2Title: "أبلغ قبل التدخل",
    rule2Text: "اتصل بالإسعاف ولا تعرّض نفسك للخطر.",
    rule3Title: "احمِ نفسك داخل المخبر",
    rule3Text: "ارتدِ معدات الحماية المناسبة وراجع بطاقة السلامة.",
    readyTitle: "هل أنت مستعد للتدخل؟",
    readySub: "التحضير المسبق يصنع الفارق",
    preparedTitle: "التصرف الصحيح في الوقت المناسب.",
    preparedText: "تسرب حمض، حريق أو زلزال: ضع نفسك في الموقف وقيّم ردود فعلك.",
    preparedBtn: "ابدأ المحاكاة",
    qrTitle: "السلامة بمسحة واحدة.",
    qrText: "رمز QR مخصص لكل فضاء داخل المدرسة.",
    qrAria: "إنشاء رمز QR",
    localNote:
      "فضاء تجريبي: يجب اعتماد المخططات والمواقع وبطاقات السلامة من طرف إدارة المدرسة (ENPA). تُحفظ البلاغات في هذا المتصفح فقط ولا تُرسل تلقائياً إلى مصالح الحماية.",
  },
};

export function Home() {
  const { data } = useQhse();
  const { lang } = useLanguage();
  const copy = homeCopy[lang];
  const count = data.reports.filter((r) => r.status !== "Résolu").length;

  const modules = [
    {
      to: "/plans" as const,
      title: copy.modPlansTitle,
      text: copy.modPlansText,
      foot: copy.modPlansFoot,
      icon: Map,
      tone: "safe",
    },
    {
      to: "/produits" as const,
      title: copy.modChemTitle,
      text: copy.modChemText,
      foot: copy.modChemFoot(data.chemicals.length),
      icon: FlaskConical,
      tone: "info",
    },
    {
      to: "/extincteurs" as const,
      title: copy.modExtTitle,
      text: copy.modExtText,
      foot: copy.modExtFoot,
      icon: Flame,
      tone: "danger",
    },
    {
      to: "/simulateur" as const,
      title: copy.modSimTitle,
      text: copy.modSimText,
      foot: copy.modSimFoot,
      icon: Siren,
      tone: "warn",
    },
    {
      to: "/signalements" as const,
      title: copy.modRepTitle,
      text: copy.modRepText,
      foot: count ? copy.modRepFootPending(count) : copy.modRepFootClean,
      icon: ClipboardList,
      tone: "danger",
    },
  ];

  return (
    <>
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        action={
          <div className="heading-date">
            <CalendarDays size={14} />
            {copy.schoolBadge}
          </div>
        }
      />
      <section className="emergency-band" aria-label={copy.emergencyAria}>
        <div className="emergency-label">
          <Phone />
          <div>
            <strong>{copy.emergencyTitle}</strong>
            <small>{copy.emergencySub}</small>
          </div>
        </div>
        <EmergencyContacts />
      </section>
      <section className="welcome-panel">
        <div>
          <div className="welcome-kicker">
            <ShieldCheck size={14} />
            {copy.kicker}
          </div>
          <h2>
            {copy.heroLine1}
            <br />
            {copy.heroLine2}
          </h2>
          <p>{copy.heroDesc}</p>
          <div className="welcome-actions">
            <Button asChild>
              <Link to="/plans">
                {copy.btnPlans}
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/simulateur">
                {copy.btnSimulator}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <CampusMap />
      </section>
      <SectionTitle title={copy.toolsTitle} extra={<Status>{copy.toolsBadge}</Status>} />
      <div className="module-grid">
        {modules.map((m) => (
          <Link key={m.to} to={m.to} className="module-card">
            <div className="module-card-header">
              <div className={`module-icon tone-${m.tone}`}>
                <m.icon size={22} />
              </div>
              <ArrowUpRight />
            </div>
            <h3>{m.title}</h3>
            <p>{m.text}</p>
            <div className="module-card-foot">
              <span />
              {m.foot}
            </div>
          </Link>
        ))}
      </div>
      <div className="dashboard-lower">
        <section>
          <SectionTitle
            title={copy.rulesTitle}
            extra={<ShieldCheck size={17} className="text-primary" />}
          />
          <div className="safety-list">
            {[
              {
                icon: Footprints,
                tone: "safe",
                title: copy.rule1Title,
                text: copy.rule1Text,
              },
              {
                icon: Flame,
                tone: "danger",
                title: copy.rule2Title,
                text: copy.rule2Text,
              },
              {
                icon: Hand,
                tone: "info",
                title: copy.rule3Title,
                text: copy.rule3Text,
              },
            ].map((item) => (
              <div className="safety-row" key={item.title}>
                <div className={`module-icon tone-${item.tone}`}>
                  <item.icon size={17} />
                </div>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
                <CheckCircle2 size={14} />
              </div>
            ))}
          </div>
        </section>
        <section>
          <SectionTitle
            title={copy.readyTitle}
            extra={<span className="section-subtitle">{copy.readySub}</span>}
          />
          <div className="prepared-panel">
            <div className="prepared-icon">
              <Siren size={30} />
            </div>
            <div>
              <h3>{copy.preparedTitle}</h3>
              <p>{copy.preparedText}</p>
              <Link to="/simulateur">
                {copy.preparedBtn}
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
          <div className="quick-qr">
            <QrCode size={34} />
            <div>
              <strong>{copy.qrTitle}</strong>
              <p>{copy.qrText}</p>
            </div>
            <Link to="/qr-codes" aria-label={copy.qrAria}>
              <ArrowUpRight size={20} />
            </Link>
          </div>
        </section>
      </div>
      <div className="local-note">
        <Info size={16} />
        <span>{copy.localNote}</span>
      </div>
    </>
  );
}
