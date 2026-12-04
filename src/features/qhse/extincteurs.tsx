import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Flame,
  CheckCircle2,
  XCircle,
  PlayCircle,
  MapPin,
  Info,
  ArrowRight,
  Zap,
  FlaskConical,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage, type Lang } from "./i18n";

type FireCaseId = "electrique" | "chimique" | "solide" | "gaz";

const pageData: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    reportBtn: string;
    sec1Title: string;
    sec1Sub: string;
    selectedBadge: string;
    recommendedPrefix: string;
    distancePrefix: string;
    forbiddenTitle: string;
    evacuateNote: string;
    sec2Title: string;
    sec2Sub: string;
    wherePrefix: string;
    cautionPrefix: string;
    sec3Title: string;
    sec3Sub: string;
    videoCaptionTitle: string;
    videoCaptionText: string;
    sec4Title: string;
    sec4Sub: string;
    thZone: string;
    thType: string;
    thCount: string;
    thStatus: string;
    goldenRuleTitle: string;
    goldenRuleBeforeLink: string;
    goldenRuleLink: string;
    goldenRuleAfterLink: string;
    caseCards: { id: FireCaseId; title: string }[];
    fireCases: Record<
      FireCaseId,
      {
        label: string;
        examples: string;
        recommended: string;
        forbidden: string;
        reason: string;
        distance: string;
      }
    >;
    extinguishers: {
      name: string;
      classes: string;
      badgeClass: string;
      tone: string;
      locations: string;
      usage: string;
      caution: string;
    }[];
    passSteps: { letter: string; title: string; detail: string }[];
    inventory: { zone: string; type: string; count: string; status: string; ok: boolean }[];
  }
> = {
  fr: {
    eyebrow: "MOYENS DE PREMIÈRE INTERVENTION · ENPA",
    title: "Extincteurs & Sécurité Incendie",
    subtitle:
      "Identifiez immédiatement l’extincteur adapté au danger, apprenez les gestes réflexes en vidéo et consultez la répartition sur le campus.",
    reportBtn: "Signaler un extincteur défectueux",
    sec1Title: "1. Assistant rapide : Quel extincteur utiliser ?",
    sec1Sub: "Sélectionnez l’origine du départ de feu pour afficher la consigne immédiate.",
    selectedBadge: "Sélectionné",
    recommendedPrefix: "Extincteur recommandé :",
    distancePrefix: "Distance d’attaque :",
    forbiddenTitle: "À ne jamais utiliser",
    evacuateNote:
      "Si le feu dépasse la taille d’une corbeille ou dégage une fumée toxique : évacuez et déclenchez l’alarme.",
    sec2Title: "2. Les extincteurs disponibles sur le campus ENPA",
    sec2Sub: "Caractéristiques, zones d’implantation et précautions d’emploi.",
    wherePrefix: "Où le trouver :",
    cautionPrefix: "Précaution :",
    sec3Title: "3. Comment utiliser un extincteur (Vidéo & Méthode P.A.S.S.)",
    sec3Sub: "Les 4 gestes essentiels à maîtriser en moins de 30 secondes.",
    videoCaptionTitle: "Démonstration pratique :",
    videoCaptionText: "attaque à la base des flammes et maintien de la distance de sécurité.",
    sec4Title: "4. Répartition des extincteurs à l’ENPA",
    sec4Sub: "Localisation indicative par zone du campus (à mettre à jour par le service QHSE).",
    thZone: "Bâtiment / Zone du campus",
    thType: "Type d’extincteur installé",
    thCount: "Dotation",
    thStatus: "État de contrôle",
    goldenRuleTitle: "Règle d’or de sécurité ENPA :",
    goldenRuleBeforeLink:
      "N’intervenez jamais seul ou sans avoir prévenu les secours. Si l’extincteur est vidé, dégoupillé ou que son aiguille de pression est dans la zone rouge, déclarez-le immédiatement dans l’onglet ",
    goldenRuleLink: "Signalements",
    goldenRuleAfterLink: ".",
    caseCards: [
      { id: "electrique", title: "Électrique / PC" },
      { id: "chimique", title: "Solvants / Chimie" },
      { id: "solide", title: "Papier / Bois" },
      { id: "gaz", title: "Fuite / Feu de gaz" },
    ],
    fireCases: {
      electrique: {
        label: "Équipement électrique / Informatique",
        examples: "Ordinateurs, serveurs, armoires électriques, vidéoprojecteurs",
        recommended: "Extincteur CO₂ (Dioxyde de carbone)",
        forbidden: "Eau pulvérisée (risque d’électrocution) et Poudre (endommage les circuits)",
        reason:
          "Le CO₂ étouffe le feu sans conduire l’électricité et ne laisse aucun résidu sur les appareils.",
        distance: "1 mètre minimum (tenir uniquement la poignée isolante, jamais le tromblon).",
      },
      chimique: {
        label: "Liquides inflammables / Solvants (Labos)",
        examples: "Éthanol, acétone, hydrocarbures, huiles, solvants de laboratoire",
        recommended: "Extincteur Poudre ABC ou CO₂ (petit foyer)",
        forbidden: "Jet d’eau plein (propage le liquide enflammé)",
        reason:
          "La poudre ABC isole rapidement les vapeurs inflammables et stoppe la réaction chimique.",
        distance: "2 à 3 mètres de la base des flammes.",
      },
      solide: {
        label: "Matériaux solides (Classe A)",
        examples: "Papier, carton, bois, mobilier de salle de cours, tissus",
        recommended: "Extincteur Eau pulvérisée avec additif (ou Poudre ABC)",
        forbidden: "CO₂ seul sur foyer profond (risque de reprise des braises)",
        reason:
          "L’eau avec additif refroidit les braises en profondeur et empêche le feu de repartir.",
        distance: "2 à 3 mètres en balayant la base du foyer.",
      },
      gaz: {
        label: "Feu de gaz (Classe C)",
        examples: "Becs Bunsen, bouteilles de gaz en laboratoire, chaufferie",
        recommended: "Extincteur Poudre ABC (uniquement après avoir coupé l’arrivée de gaz)",
        forbidden: "Eau pulvérisée",
        reason:
          "Ne jamais éteindre une fuite de gaz enflammée sans pouvoir fermer la vanne, sinon le gaz s’accumule et risque d’exploser.",
        distance: "3 mètres minimum après coupure de la vanne.",
      },
    },
    extinguishers: [
      {
        name: "Extincteur CO₂ (Dioxyde de carbone)",
        classes: "Classe B & Électrique",
        badgeClass: "status-safe",
        tone: "tone-info",
        locations:
          "Salles informatiques, salles serveurs, laboratoires d’électronique, tableaux électriques",
        usage:
          "Idéal pour les appareils sous tension et les petits feux de liquides. Ne laisse aucune trace après utilisation.",
        caution:
          "Attention au froid extrême (-78 °C) à la sortie du diffuseur : risque de brûlure par le froid si on touche le tromblon.",
      },
      {
        name: "Extincteur à Poudre ABC",
        classes: "Classes A, B et C",
        badgeClass: "status-warn",
        tone: "tone-danger",
        locations: "Couloirs principaux, laboratoires de chimie, ateliers mécaniques, chaufferie",
        usage:
          "Extincteur polyvalent le plus rapide sur les feux de liquides inflammables, gaz et solides.",
        caution:
          "Réduit fortement la visibilité en espace clos et la poudre est corrosive pour les cartes électroniques.",
      },
      {
        name: "Extincteur à Eau pulvérisée + Additif",
        classes: "Classes A et B",
        badgeClass: "status-safe",
        tone: "tone-safe",
        locations: "Amphithéâtres, salles de cours, bibliothèque, administration",
        usage:
          "Refroidit durablement les matériaux solides (papier, bois, mobilier) et forme un film étanche sur certains liquides.",
        caution:
          "Ne pas utiliser sur des installations électriques au-delà de 1000 V ni sur des produits réagissant avec l’eau.",
      },
    ],
    passSteps: [
      {
        letter: "P",
        title: "Percuter / Retirer la goupille",
        detail: "Tirez fermement sur l’anneau métallique pour briser le scellé de sécurité.",
      },
      {
        letter: "A",
        title: "Ajuster et viser la base",
        detail:
          "Dirigez la lance ou le tromblon vers la base des flammes (et non le haut de la fumée).",
      },
      {
        letter: "S",
        title: "Serrer la poignée",
        detail:
          "Appuyez à fond sur la poignée supérieure en gardant le dos vers une sortie dégagée.",
      },
      {
        letter: "S",
        title: "Secouer / Balayer",
        detail:
          "Effectuez un mouvement lent de balayage de gauche à droite jusqu’à extinction complète.",
      },
    ],
    inventory: [
      {
        zone: "Bloc Pédagogique A (RDC & Étages)",
        type: "Eau pulvérisée + Additif (6 L)",
        count: "8 unités",
        status: "Opérationnel",
        ok: true,
      },
      {
        zone: "Laboratoires de Chimie & Génie des Procédés",
        type: "Poudre ABC (6 kg) + CO₂ (2 kg)",
        count: "10 unités",
        status: "Opérationnel",
        ok: true,
      },
      {
        zone: "Centre de Calcul & Salles Informatiques",
        type: "CO₂ (2 kg et 5 kg)",
        count: "6 unités",
        status: "Opérationnel",
        ok: true,
      },
      {
        zone: "Amphithéâtres & Bibliothèque",
        type: "Eau pulvérisée + Additif (6 L)",
        count: "6 unités",
        status: "Opérationnel",
        ok: true,
      },
      {
        zone: "Ateliers & Local Technique",
        type: "Poudre ABC (9 kg)",
        count: "4 unités",
        status: "À vérifier",
        ok: false,
      },
    ],
  },
  en: {
    eyebrow: "FIRST RESPONSE EQUIPMENT · ENPA",
    title: "Fire Extinguishers & Fire Safety",
    subtitle:
      "Immediately identify the right extinguisher for each hazard, watch the demonstration video, and check campus locations.",
    reportBtn: "Report a faulty extinguisher",
    sec1Title: "1. Quick Assistant: Which extinguisher should you use?",
    sec1Sub: "Select the fire source to display the immediate safety instruction.",
    selectedBadge: "Selected",
    recommendedPrefix: "Recommended extinguisher:",
    distancePrefix: "Safe operating distance:",
    forbiddenTitle: "Never use",
    evacuateNote:
      "If the fire grows larger than a wastebasket or emits toxic smoke: evacuate immediately and trigger the alarm.",
    sec2Title: "2. Extinguishers available on the ENPA campus",
    sec2Sub: "Characteristics, campus locations, and safety precautions.",
    wherePrefix: "Where to find it:",
    cautionPrefix: "Precaution:",
    sec3Title: "3. How to use an extinguisher (Video & P.A.S.S. Method)",
    sec3Sub: "The 4 essential steps to master in under 30 seconds.",
    videoCaptionTitle: "Practical demonstration:",
    videoCaptionText: "aiming at the base of the flames and maintaining a safe distance.",
    sec4Title: "4. Extinguisher distribution at ENPA",
    sec4Sub: "Indicative location by campus zone (updated by the QHSE service).",
    thZone: "Building / Campus Zone",
    thType: "Installed Extinguisher Type",
    thCount: "Quantity",
    thStatus: "Inspection Status",
    goldenRuleTitle: "ENPA Golden Safety Rule:",
    goldenRuleBeforeLink:
      "Never intervene alone or without alerting emergency services. If an extinguisher is empty, unpinned, or its pressure gauge is in the red zone, report it immediately in the ",
    goldenRuleLink: "Incident Reports",
    goldenRuleAfterLink: " section.",
    caseCards: [
      { id: "electrique", title: "Electrical / IT" },
      { id: "chimique", title: "Solvents / Chemistry" },
      { id: "solide", title: "Paper / Wood" },
      { id: "gaz", title: "Gas Leak / Fire" },
    ],
    fireCases: {
      electrique: {
        label: "Electrical / IT Equipment",
        examples: "Computers, servers, electrical panels, projectors",
        recommended: "CO₂ Extinguisher (Carbon Dioxide)",
        forbidden: "Water spray (electrocution risk) and Dry Powder (damages electronics)",
        reason:
          "CO₂ smothers the fire without conducting electricity and leaves zero residue on sensitive equipment.",
        distance: "At least 1 meter (hold only the insulated handle, never the horn).",
      },
      chimique: {
        label: "Flammable Liquids / Solvents (Labs)",
        examples: "Ethanol, acetone, hydrocarbons, oils, laboratory solvents",
        recommended: "ABC Dry Powder or CO₂ Extinguisher (small fire)",
        forbidden: "Solid water jet (spreads the burning liquid)",
        reason:
          "ABC powder quickly isolates flammable vapors and stops the chemical combustion reaction.",
        distance: "2 to 3 meters from the base of the flames.",
      },
      solide: {
        label: "Solid Materials (Class A)",
        examples: "Paper, cardboard, wood, classroom furniture, fabrics",
        recommended: "Water Spray with Additive (or ABC Dry Powder)",
        forbidden: "CO₂ alone on deep-seated fires (risk of re-ignition)",
        reason: "Water with additive cools embers deeply and prevents the fire from reigniting.",
        distance: "2 to 3 meters while sweeping the base of the fire.",
      },
      gaz: {
        label: "Gas Fire (Class C)",
        examples: "Bunsen burners, laboratory gas cylinders, boiler room",
        recommended: "ABC Dry Powder (only after shutting off the gas supply)",
        forbidden: "Water spray",
        reason:
          "Never extinguish a burning gas leak unless you can close the valve, otherwise gas accumulates and risks exploding.",
        distance: "At least 3 meters after closing the gas valve.",
      },
    },
    extinguishers: [
      {
        name: "CO₂ Extinguisher (Carbon Dioxide)",
        classes: "Class B & Electrical",
        badgeClass: "status-safe",
        tone: "tone-info",
        locations: "Computer rooms, server rooms, electronics labs, electrical switchboards",
        usage:
          "Ideal for live electrical equipment and small liquid fires. Leaves no residue after use.",
        caution:
          "Beware of extreme cold (-78 °C) at the nozzle: risk of frostbite if you touch the horn.",
      },
      {
        name: "ABC Dry Powder Extinguisher",
        classes: "Classes A, B & C",
        badgeClass: "status-warn",
        tone: "tone-danger",
        locations: "Main corridors, chemistry laboratories, mechanical workshops, boiler room",
        usage:
          "Fastest multi-purpose extinguisher for flammable liquids, gases, and solid fires.",
        caution:
          "Severely reduces visibility in enclosed spaces and powder is corrosive to electronic boards.",
      },
      {
        name: "Water Spray + Additive Extinguisher",
        classes: "Classes A & B",
        badgeClass: "status-safe",
        tone: "tone-safe",
        locations: "Amphitheaters, classrooms, library, administration",
        usage:
          "Effectively cools solid materials (paper, wood, furniture) and forms a sealing film over certain liquids.",
        caution:
          "Do not use on electrical installations above 1000 V or on water-reactive chemicals.",
      },
    ],
    passSteps: [
      {
        letter: "P",
        title: "Pull the pin",
        detail: "Pull firmly on the metal ring to break the safety seal.",
      },
      {
        letter: "A",
        title: "Aim at the base",
        detail: "Point the hose or horn at the base of the flames (not the top of the smoke).",
      },
      {
        letter: "S",
        title: "Squeeze the handle",
        detail: "Press the top lever fully while keeping your back toward a clear exit.",
      },
      {
        letter: "S",
        title: "Sweep side to side",
        detail: "Use a slow sweeping motion from left to right until the fire is completely out.",
      },
    ],
    inventory: [
      {
        zone: "Academic Block A (Ground & Upper Floors)",
        type: "Water Spray + Additive (6 L)",
        count: "8 units",
        status: "Operational",
        ok: true,
      },
      {
        zone: "Chemistry & Process Engineering Labs",
        type: "ABC Powder (6 kg) + CO₂ (2 kg)",
        count: "10 units",
        status: "Operational",
        ok: true,
      },
      {
        zone: "Computing Center & IT Rooms",
        type: "CO₂ (2 kg & 5 kg)",
        count: "6 units",
        status: "Operational",
        ok: true,
      },
      {
        zone: "Amphitheaters & Library",
        type: "Water Spray + Additive (6 L)",
        count: "6 units",
        status: "Operational",
        ok: true,
      },
      {
        zone: "Workshops & Technical Room",
        type: "ABC Powder (9 kg)",
        count: "4 units",
        status: "Needs check",
        ok: false,
      },
    ],
  },
  ar: {
    eyebrow: "وسائل التدخل الأولي · المدرسة الوطنية المتعددة التقنيات",
    title: "مطفآت الحريق والسلامة من الحرائق",
    subtitle:
      "تعرّف فوراً على المطفأة المناسبة لكل خطر، وشاهد فيديو طريقة الاستعمال وتوزيع المطفآت عبر الحرم الجامعي.",
    reportBtn: "التبليغ عن مطفأة معطلة",
    sec1Title: "1. المساعد السريع: أي مطفأة يجب استخدامها؟",
    sec1Sub: "اختر مصدر اندلاع الحريق لعرض التعليمات الفورية.",
    selectedBadge: "محدد",
    recommendedPrefix: "المطفأة الموصى بها:",
    distancePrefix: "مسافة الأمان للتدخل:",
    forbiddenTitle: "يُمنع منعاً باتاً استخدام",
    evacuateNote:
      "إذا تجاوز الحريق حجم سلة المهملات أو تصاعد دخان سام: قم بالإخلاء فوراً وأطلق الإنذار.",
    sec2Title: "2. أنواع المطفآت المتوفرة في حرم المدرسة (ENPA)",
    sec2Sub: "الخصائص، أماكن التواجد واحتياطات الاستعمال.",
    wherePrefix: "أماكن التواجد:",
    cautionPrefix: "تنبيه هام:",
    sec3Title: "3. كيفية استخدام المطفأة (فيديو توضيحي والخطوات الأربع)",
    sec3Sub: "الخطوات الأساسية الأربع التي يجب إتقانها في أقل من 30 ثانية.",
    videoCaptionTitle: "عرض تطبيقي:",
    videoCaptionText: "توجيه الخرطوم نحو قاعدة اللهب مع الحفاظ على مسافة الأمان.",
    sec4Title: "4. توزيع المطفآت في المدرسة الوطنية المتعددة التقنيات",
    sec4Sub: "المواقع التقديرية حسب مناطق الحرم (تُحدّث من طرف مصلحة QHSE).",
    thZone: "المبنى / المنطقة",
    thType: "نوع المطفأة المثبتة",
    thCount: "العدد",
    thStatus: "حالة المراقبة",
    goldenRuleTitle: "القاعدة الذهبية للسلامة في المدرسة:",
    goldenRuleBeforeLink:
      "لا تتدخل أبداً بمفردك أو دون إبلاغ الإسعاف. إذا كانت المطفأة فارغة أو منزوعة المسمار أو مؤشر الضغط في المنطقة الحمراء، بلّغ عنها فوراً في قسم ",
    goldenRuleLink: "التبليغ عن المخاطر",
    goldenRuleAfterLink: ".",
    caseCards: [
      { id: "electrique", title: "كهرباء / حواسيب" },
      { id: "chimique", title: "مذيبات / كيمياء" },
      { id: "solide", title: "ورق / خشب" },
      { id: "gaz", title: "تسرب / حريق غاز" },
    ],
    fireCases: {
      electrique: {
        label: "تجهيزات كهربائية / إعلام آلي",
        examples: "حواسيب، خوادم، لوحات كهربائية، أجهزة عرض",
        recommended: "مطفأة ثاني أكسيد الكربون (CO₂)",
        forbidden: "الماء المرشوش (خطر الصعق الكهربائي) والبودرة (تتلف الدوائر الإلكترونية)",
        reason:
          "يُخمد غاز CO₂ النار دون أن ينقل التيار الكهربائي ولا يترك أي بقايا على الأجهزة.",
        distance: "متر واحد على الأقل (أمسك المقبض العازل فقط ولا تلمس البوق).",
      },
      chimique: {
        label: "سوائل قابلة للاشتعال / مذيبات (المخابر)",
        examples: "إيثانول، أسيتون، محروقات، زيوت، مذيبات مخبرية",
        recommended: "مطفأة البودرة الجافة ABC أو CO₂ (للحرائق الصغيرة)",
        forbidden: "تيار الماء القوي (يؤدي إلى انتشار السائل المشتعل)",
        reason: "تعزل البودرة ABC الأبخرة القابلة للاشتعال بسرعة وتوقف التفاعل الكيميائي.",
        distance: "من 2 إلى 3 أمتار عن قاعدة اللهب.",
      },
      solide: {
        label: "مواد صلبة (الصنف A)",
        examples: "ورق، كرتون، خشب، أثاث قاعات الدروس، أقمشة",
        recommended: "مطفأة الماء المرشوش مع مادة مضافة (أو البودرة ABC)",
        forbidden: "استخدام CO₂ وحده على الجمر العميق (خطر اشتعال النار مجدداً)",
        reason: "يُبرّد الماء المضاف الجمر في العمق ويمنع عودة الاشتعال.",
        distance: "من 2 إلى 3 أمتار مع تحريك الخرطوم أفقياً عند قاعدة النار.",
      },
      gaz: {
        label: "حريق غاز (الصنف C)",
        examples: "مواقد بنزن، قارورات الغاز في المخابر، غرفة التسخين",
        recommended: "مطفأة البودرة ABC (فقط بعد غلق صمام الغاز)",
        forbidden: "الماء المرشوش",
        reason:
          "لا تُطفئ تسرب غاز مشتعل إلا إذا تمكنت من غلق الصمام، وإلا سيتراكم الغاز ويسبب انفجاراً.",
        distance: "3 أمتار على الأقل بعد غلق مصدر الغاز.",
      },
    },
    extinguishers: [
      {
        name: "مطفأة ثاني أكسيد الكربون (CO₂)",
        classes: "الصنف B والكهرباء",
        badgeClass: "status-safe",
        tone: "tone-info",
        locations: "قاعات الإعلام الآلي، قاعات الخوادم، مخابر الإلكترونيك، اللوحات الكهربائية",
        usage:
          "مثالية للأجهزة الموصولة بالكهرباء وحرائق السوائل الصغيرة. لا تترك أي أثر بعد الاستعمال.",
        caution:
          "احذر البرودة الشديدة (-78 درجة مئوية) عند مخرج الفوهة: خطر الإصابة بحروق البرد عند لمس البوق.",
      },
      {
        name: "مطفأة البودرة الجافة ABC",
        classes: "الأصناف A و B و C",
        badgeClass: "status-warn",
        tone: "tone-danger",
        locations: "الأروقة الرئيسية، مخابر الكيمياء، الورشات الميكانيكية، غرفة التسخين",
        usage:
          "مطفأة متعددة الاستخدامات وهي الأسرع لإخماد حرائق السوائل والغازات والمواد الصلبة.",
        caution:
          "تُقلل الرؤية بشدة في الأماكن المغلقة والبودرة تسبب تآكل البطاقات الإلكترونية.",
      },
      {
        name: "مطفأة الماء المرشوش + مادة مضافة",
        classes: "الصنفان A و B",
        badgeClass: "status-safe",
        tone: "tone-safe",
        locations: "المدرجات، قاعات الدروس، المكتبة، الإدارة",
        usage:
          "تُبرّد المواد الصلبة بفعالية (الورق، الخشب، الأثاث) وتُشكّل طبقة عازلة فوق بعض السوائل.",
        caution:
          "يُمنع استخدامها على التجهيزات الكهربائية التي تفوق 1000 فولت أو المواد المتفاعلة مع الماء.",
      },
    ],
    passSteps: [
      {
        letter: "1",
        title: "نزع مسمار الأمان",
        detail: "اسحب الحلقة المعدنية بقوة لكسر ختم الأمان.",
      },
      {
        letter: "2",
        title: "توجيه الخرطوم نحو القاعدة",
        detail: "وجّه الخرطوم أو البوق نحو قاعدة اللهب (وليس نحو أعلى الدخان).",
      },
      {
        letter: "3",
        title: "الضغط على المقبض",
        detail: "اضغط بقوة على المقبض العلوي مع إبقاء ظهرك باتجاه مخرج آمن.",
      },
      {
        letter: "4",
        title: "المسح الأفقي",
        detail: "حرّك الخرطوم ببطء من اليمين إلى اليسار حتى إخماد النار بالكامل.",
      },
    ],
    inventory: [
      {
        zone: "المبنى البيداغوجي A (الطابق الأرضي والعلوي)",
        type: "ماء مرشوش + مادة مضافة (6 لتر)",
        count: "8 وحدات",
        status: "جاهزة للاستعمال",
        ok: true,
      },
      {
        zone: "مخابر الكيمياء وهندسة الطرائق",
        type: "بودرة ABC (6 كغ) + CO₂ (2 كغ)",
        count: "10 وحدات",
        status: "جاهزة للاستعمال",
        ok: true,
      },
      {
        zone: "مركز الحساب وقاعات الإعلام الآلي",
        type: "CO₂ (2 كغ و 5 كغ)",
        count: "6 وحدات",
        status: "جاهزة للاستعمال",
        ok: true,
      },
      {
        zone: "المدرجات والمكتبة",
        type: "ماء مرشوش + مادة مضافة (6 لتر)",
        count: "6 وحدات",
        status: "جاهزة للاستعمال",
        ok: true,
      },
      {
        zone: "الورشات والمحل التقني",
        type: "بودرة ABC (9 كغ)",
        count: "4 وحدات",
        status: "تحتاج فحصاً",
        ok: false,
      },
    ],
  },
};

export function Extincteurs() {
  const { lang, isRtl } = useLanguage();
  const copy = pageData[lang];
  const [selectedCase, setSelectedCase] = useState<FireCaseId>("electrique");
  const activeGuide = copy.fireCases[selectedCase];

  const caseIcons: Record<FireCaseId, typeof Zap> = {
    electrique: Zap,
    chimique: FlaskConical,
    solide: FileText,
    gaz: Flame,
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{copy.eyebrow}</div>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
        <Button asChild>
          <Link to="/signalements">
            {copy.reportBtn}
            <ArrowRight size={15} />
          </Link>
        </Button>
      </div>

      <div className="section-title">
        <div>
          <h2>{copy.sec1Title}</h2>
          <p className="section-subtitle">{copy.sec1Sub}</p>
        </div>
      </div>

      <div className="module-grid" style={{ marginBottom: "18px" }}>
        {copy.caseCards.map((item) => {
          const isSelected = selectedCase === item.id;
          const IconComponent = caseIcons[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedCase(item.id)}
              className="module-card"
              style={{
                minHeight: "auto",
                cursor: "pointer",
                textAlign: isRtl ? "right" : "left",
                borderColor: isSelected ? "var(--primary)" : "var(--border)",
                background: isSelected ? "var(--accent)" : "var(--card)",
              }}
            >
              <div className="module-card-header" style={{ marginBottom: "10px" }}>
                <div className={`module-icon ${isSelected ? "tone-safe" : "tone-info"}`}>
                  <IconComponent size={20} />
                </div>
                {isSelected && <span className="status status-safe">{copy.selectedBadge}</span>}
              </div>
              <h3>{item.title}</h3>
              <p>{copy.fireCases[item.id].examples}</p>
            </button>
          );
        })}
      </div>

      <div
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          padding: "22px",
          marginBottom: "28px",
        }}
      >
        <h3 style={{ fontSize: "16px", marginBottom: "14px" }}>{activeGuide.label}</h3>
        <div className="form-grid">
          <div
            style={{
              background: "var(--accent)",
              padding: "15px",
              borderRadius: "6px",
              borderInlineStart: "4px solid var(--primary)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: 800,
                color: "var(--primary)",
                marginBottom: "6px",
              }}
            >
              <CheckCircle2 size={17} />
              {copy.recommendedPrefix} {activeGuide.recommended}
            </div>
            <p style={{ fontSize: "12px", lineHeight: 1.7 }}>{activeGuide.reason}</p>
            <p
              style={{
                fontSize: "11px",
                fontWeight: 700,
                marginTop: "8px",
                color: "var(--ink-soft)",
              }}
            >
              {copy.distancePrefix} {activeGuide.distance}
            </p>
          </div>

          <div
            style={{
              background: "var(--danger-soft)",
              padding: "15px",
              borderRadius: "6px",
              borderInlineStart: "4px solid var(--destructive)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: 800,
                color: "var(--destructive)",
                marginBottom: "6px",
              }}
            >
              <XCircle size={17} />
              {copy.forbiddenTitle}
            </div>
            <p style={{ fontSize: "12px", lineHeight: 1.7 }}>{activeGuide.forbidden}</p>
            <p style={{ fontSize: "11px", marginTop: "8px", color: "var(--muted-foreground)" }}>
              {copy.evacuateNote}
            </p>
          </div>
        </div>
      </div>

      <div className="section-title">
        <div>
          <h2>{copy.sec2Title}</h2>
          <p className="section-subtitle">{copy.sec2Sub}</p>
        </div>
      </div>

      <div className="scenario-grid" style={{ marginTop: "14px", marginBottom: "28px" }}>
        {copy.extinguishers.map((ext) => (
          <div key={ext.name} className="scenario-card">
            <div className="scenario-body">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "12px",
                }}
              >
                <div className={`module-icon ${ext.tone}`}>
                  <Flame size={20} />
                </div>
                <span className={`status ${ext.badgeClass}`}>
                  <span />
                  {ext.classes}
                </span>
              </div>
              <h2 style={{ fontSize: "16px", marginBottom: "8px" }}>{ext.name}</h2>
              <p style={{ margin: "0 0 12px" }}>{ext.usage}</p>
              <div
                style={{
                  fontSize: "11px",
                  color: "var(--ink-soft)",
                  marginBottom: "10px",
                  display: "flex",
                  gap: "6px",
                }}
              >
                <MapPin
                  size={14}
                  style={{ flexShrink: 0, color: "var(--primary)", marginTop: "2px" }}
                />
                <span>
                  <strong>{copy.wherePrefix}</strong> {ext.locations}
                </span>
              </div>
              <div
                style={{
                  marginTop: "auto",
                  padding: "10px",
                  borderRadius: "6px",
                  background: "var(--warning-soft)",
                  fontSize: "11px",
                  lineHeight: 1.6,
                  color: "var(--ink-soft)",
                }}
              >
                <strong>{copy.cautionPrefix}</strong> {ext.caution}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="section-title">
        <div>
          <h2>{copy.sec3Title}</h2>
          <p className="section-subtitle">{copy.sec3Sub}</p>
        </div>
      </div>

      <div className="dashboard-lower" style={{ marginBottom: "28px" }}>
        <div
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          <div style={{ aspectRatio: "16/9", width: "100%", background: "#0f172a" }}>
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/PQV71INDaqY"
              title="Démonstration d'utilisation d'un extincteur"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ border: 0, display: "block" }}
            />
          </div>
          <div
            style={{
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "12px",
            }}
          >
            <PlayCircle size={18} style={{ color: "var(--primary)", flexShrink: 0 }} />
            <span>
              <strong>{copy.videoCaptionTitle}</strong> {copy.videoCaptionText}
            </span>
          </div>
        </div>

        <div className="safety-list">
          {copy.passSteps.map((step) => (
            <div key={step.letter + step.title} className="safety-row">
              <div className="module-icon tone-safe" style={{ fontWeight: 800, fontSize: "15px" }}>
                {step.letter}
              </div>
              <div>
                <strong>{step.title}</strong>
                <p>{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="section-title">
        <div>
          <h2>{copy.sec4Title}</h2>
          <p className="section-subtitle">{copy.sec4Sub}</p>
        </div>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{copy.thZone}</th>
              <th>{copy.thType}</th>
              <th>{copy.thCount}</th>
              <th>{copy.thStatus}</th>
            </tr>
          </thead>
          <tbody>
            {copy.inventory.map((row) => (
              <tr key={row.zone}>
                <td>
                  <strong>{row.zone}</strong>
                </td>
                <td>{row.type}</td>
                <td>{row.count}</td>
                <td>
                  <span className={`status ${row.ok ? "status-safe" : "status-warn"}`}>
                    <span />
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="local-note">
        <Info size={18} />
        <div>
          <strong>{copy.goldenRuleTitle}</strong> {copy.goldenRuleBeforeLink}
          <Link to="/signalements" style={{ color: "var(--primary)", fontWeight: 700 }}>
            {copy.goldenRuleLink}
          </Link>
          {copy.goldenRuleAfterLink}
        </div>
      </div>
    </div>
  );
}
<h2>{copy.sec4Title}</h2>
          <p className="section-subtitle">{copy.sec4Sub}</p>
        </div>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{copy.thZone}</th>
              <th>{copy.thType}</th>
              <th>{copy.thCount}</th>
              <th>{copy.thStatus}</th>
            </tr>
          </thead>
          <tbody>
            {copy.inventory.map((row) => (
              <tr key={row.zone}>
                <td>
                  <strong>{row.zone}</strong>
                </td>
                <td>{row.type}</td>
                <td>{row.count}</td>
                <td>
                  <span className={`status ${row.ok ? "status-safe" : "status-warn"}`}>
                    <span />
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="local-note">
        <Info size={18} />
        <div>
          <strong>{copy.goldenRuleTitle}</strong> {copy.goldenRuleBeforeLink}
          <Link to="/signalements" style={{ color: "var(--primary)", fontWeight: 700 }}>
            {copy.goldenRuleLink}
          </Link>
          {copy.goldenRuleAfterLink}
        </div>
      </div>
    </div>
  );
}
