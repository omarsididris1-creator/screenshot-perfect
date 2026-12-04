import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "fr" | "en" | "ar";

const translations = {
  fr: {
    brandSub: "ENPA · CAMPUS SÉCURISÉ",
    navSection: "ESPACE PRÉVENTION",
    navHome: "Accueil",
    navPlans: "Plans d’évacuation",
    navProducts: "Produits chimiques & FDS",
    navExtinguishers: "Extincteurs & Secours",
    navEnvironment: "Environnement & Déchets",
    navSimulator: "Simulateur d’urgence",
    navReports: "Signalements",
    navQr: "Générateur de QR codes",
    campusTitle: "La sécurité, notre priorité.",
    campusDesc: "Un campus plus sûr commence par chacun de nous.",
    schoolName: "École Nationale Polytechnique d’Alger",
    adminMode: "Mode Admin",
    administration: "Administration",
    exitAdmin: "Quitter le mode Admin",
    platformTitle: "Plateforme QHSE – ENPA",
    campusStatus: "Campus ENPA",
    civilProtection: "Protection Civile",
    infirmary: "Infirmerie ENPA",
    campusSecurity: "Sécurité du campus",
    toFill: "À renseigner",
    footerSlogan: "Prévenir. Protéger. Agir.",
    notifications: "Notifications",
    noPending: "Aucun signalement en attente.",
    seeReports: "Voir les signalements →",
  },
  en: {
    brandSub: "ENPA · SAFE CAMPUS",
    navSection: "PREVENTION SPACE",
    navHome: "Home",
    navPlans: "Evacuation Plans",
    navProducts: "Chemicals & SDS",
    navExtinguishers: "Fire Extinguishers",
    navEnvironment: "Environment & Waste",
    navSimulator: "Emergency Simulator",
    navReports: "Incident Reports",
    navQr: "QR Code Generator",
    campusTitle: "Safety is our priority.",
    campusDesc: "A safer campus starts with each one of us.",
    schoolName: "National Polytechnic School of Algiers",
    adminMode: "Admin Mode",
    administration: "Administration",
    exitAdmin: "Exit Admin Mode",
    platformTitle: "QHSE Platform – ENPA",
    campusStatus: "ENPA Campus",
    civilProtection: "Civil Protection",
    infirmary: "ENPA Infirmary",
    campusSecurity: "Campus Security",
    toFill: "To be completed",
    footerSlogan: "Prevent. Protect. Act.",
    notifications: "Notifications",
    noPending: "No pending incident reports.",
    seeReports: "View reports →",
  },
  ar: {
    brandSub: "المدرسة الوطنية المتعددة التقنيات · حرم آمن",
    navSection: "فضاء الوقاية والسلامة",
    navHome: "الرئيسية",
    navPlans: "مخططات الإخلاء",
    navProducts: "المواد الكيميائية وبطاقات السلامة",
    navExtinguishers: "مطفآت الحريق والإسعاف",
    navEnvironment: "البيئة وتسيير النفايات",
    navSimulator: "محاكي الطوارئ",
    navReports: "التبليغ عن المخاطر",
    navQr: "مولد رموز QR",
    campusTitle: "السلامة أولويتنا.",
    campusDesc: "حرم جامعي أكثر أماناً يبدأ بكل واحد منا.",
    schoolName: "المدرسة الوطنية المتعددة التقنيات بالجزائر",
    adminMode: "وضع المشرف",
    administration: "الإدارة",
    exitAdmin: "الخروج من وضع المشرف",
    platformTitle: "منصة الجودة والصحة والسلامة والبيئة – ENPA",
    campusStatus: "حرم المدرسة",
    civilProtection: "الحماية المدنية",
    infirmary: "عيادة المدرسة",
    campusSecurity: "أمن الحرم الجامعي",
    toFill: "للملء",
    footerSlogan: "الوقاية. الحماية. التدخل.",
    notifications: "الإشعارات",
    noPending: "لا توجد بلاغات قيد الانتظار.",
    seeReports: "عرض البلاغات ←",
  },
} as const;

type TranslationKeys = keyof typeof translations.fr;

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKeys) => string;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "fr";
    const saved = localStorage.getItem("enpa-qhse-lang");
    return saved === "en" || saved === "ar" ? saved : "fr";
  });

  const setLang = (newLang: Lang) => {
    setLangState(newLang);
    if (typeof window !== "undefined") {
      localStorage.setItem("enpa-qhse-lang", newLang);
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const t = (key: TranslationKeys) => translations[lang][key] ?? translations.fr[key];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isRtl: lang === "ar" }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: "fr" as Lang,
      setLang: () => {},
      t: (key: TranslationKeys) => translations.fr[key],
      isRtl: false,
    };
  }
  return ctx;
}
