import { z } from "zod";
export const buildings = [
  "Bloc Pédagogique",
  "Génie des Procédés / Chimie",
  "Magasin Central",
] as const;
export const hazardLabels: Record<string, string> = {
  corrosive: "Corrosif",
  flame: "Inflammable",
  toxic: "Toxicité aiguë",
  health: "Danger pour la santé",
  warning: "Irritant",
  oxidizer: "Comburant",
  environment: "Danger pour le milieu aquatique",
};
export const chemicalSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  formula: z.string(),
  zone: z.string(),
  hazards: z.array(
    z.enum(["corrosive", "flame", "toxic", "health", "warning", "oxidizer", "environment"]),
  ),
  ppe: z.string(),
  incompatibility: z.string(),
  accident: z.string(),
  fds: z.string().default(""),
});
export type Chemical = z.infer<typeof chemicalSchema>;
const rinse =
  "En cas de projection : rincer immédiatement à l’eau pendant au moins 15 minutes, retirer les vêtements contaminés sans s’exposer et contacter les secours. Ne pas neutraliser sur la peau. Pour les yeux, maintenir les paupières ouvertes. Consulter la FDS fournisseur.";
export const chemicals: Chemical[] = [
  {
    id: "sulfurique",
    name: "Acide sulfurique",
    formula: "H₂SO₄",
    zone: "Laboratoire de chimie",
    hazards: ["corrosive"],
    ppe: "Blouse coton, lunettes étanches, gants compatibles avec la concentration (vérifier la FDS), hotte pour les manipulations à risque.",
    incompatibility:
      "Séparer des bases, des métaux et des matières organiques. Dilution : ajouter lentement l’acide à l’eau, jamais l’inverse.",
    accident: rinse,
    fds: "",
  },
  {
    id: "sodium",
    name: "Hydroxyde de sodium",
    formula: "NaOH",
    zone: "Laboratoire de chimie",
    hazards: ["corrosive"],
    ppe: "Blouse coton, lunettes étanches, gants résistants aux bases selon la FDS.",
    incompatibility:
      "Séparer des acides, de l’aluminium et du zinc. Dissolution très exothermique.",
    accident: rinse,
    fds: "",
  },
  {
    id: "ethanol",
    name: "Éthanol",
    formula: "C₂H₅OH",
    zone: "Magasin Central",
    hazards: ["flame", "warning"],
    ppe: "Blouse coton, lunettes, gants nitrile selon la durée de contact, ventilation adaptée.",
    incompatibility:
      "Armoire pour inflammables, éloignée des comburants, des flammes et des sources de chaleur.",
    accident:
      "Éloigner les sources d’ignition sans s’exposer. Alerter, isoler la zone et laisser une équipe formée gérer le déversement. En cas de projection, rincer à l’eau au moins 15 minutes.",
    fds: "",
  },
  {
    id: "acetone",
    name: "Acétone",
    formula: "C₃H₆O",
    zone: "Magasin Central",
    hazards: ["flame", "warning"],
    ppe: "Blouse coton, lunettes, hotte. Choisir des gants compatibles : le nitrile peut offrir une protection insuffisante.",
    incompatibility: "Éloigner des comburants, des acides forts et des sources d’ignition.",
    accident:
      "Alerter et ventiler uniquement sans s’exposer. Ne pas utiliser d’appareil pouvant produire une étincelle. Rincer toute projection au moins 15 minutes.",
    fds: "",
  },
  {
    id: "chlorhydrique",
    name: "Acide chlorhydrique",
    formula: "HCl",
    zone: "Laboratoire de chimie",
    hazards: ["corrosive", "warning"],
    ppe: "Blouse coton, lunettes étanches, gants compatibles selon la FDS, travail sous hotte.",
    incompatibility:
      "Séparer des bases, des métaux, des cyanures et de l’eau de Javel (risque de gaz toxique).",
    accident: rinse,
    fds: "",
  },
  {
    id: "ammoniac",
    name: "Ammoniac",
    formula: "NH₃",
    zone: "Génie des Procédés",
    hazards: ["corrosive", "warning", "environment"],
    ppe: "Blouse coton, lunettes étanches, gants compatibles et hotte. Ne pas entrer dans une atmosphère contaminée.",
    incompatibility:
      "Séparer des acides, des oxydants et de l’eau de Javel. Classification à confirmer selon la concentration.",
    accident:
      "Évacuer la zone en cas de vapeurs. Ne pas entrer pour secourir sans protection adaptée. Alerter les secours. Rincer toute projection au moins 15 minutes.",
    fds: "",
  },
  {
    id: "permanganate",
    name: "Permanganate de potassium",
    formula: "KMnO₄",
    zone: "Magasin Central",
    hazards: ["oxidizer", "corrosive", "warning", "environment"],
    ppe: "Blouse coton, lunettes, gants compatibles, éviter l’inhalation des poussières.",
    incompatibility:
      "Stockage séparé des combustibles, des réducteurs, des solvants organiques et des acides forts.",
    accident:
      "Alerter et isoler. Ne pas utiliser d’absorbant combustible. Laisser une équipe formée intervenir. Rincer les projections au moins 15 minutes.",
    fds: "",
  },
  {
    id: "chloroforme",
    name: "Chloroforme",
    formula: "CHCl₃",
    zone: "Génie des Procédés",
    hazards: ["toxic", "health", "warning"],
    ppe: "Blouse coton, lunettes, hotte obligatoire, gants adaptés à la FDS : nitrile souvent insuffisant.",
    incompatibility:
      "Séparer des bases fortes, des oxydants et des métaux réactifs. Protéger de la chaleur et de la lumière.",
    accident:
      "Évacuer en cas de vapeurs et alerter. Ne pas secourir dans une zone contaminée sans protection. Après contact, rincer au moins 15 minutes et demander un avis médical.",
    fds: "",
  },
];
export const markerKinds = [
  "Issue de secours",
  "Point de rassemblement",
  "Extincteur CO₂",
  "Extincteur Poudre ABC",
  "Extincteur Eau",
  "Douche de sécurité",
  "Zone de congestion",
] as const;
const markerSchema = z.object({
  id: z.string(),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  kind: z.enum(markerKinds),
  status: z.string(),
  instruction: z.string(),
});
export type Marker = z.infer<typeof markerSchema>;
export const reportSchema = z.object({
  id: z.string(),
  location: z.string().min(1),
  category: z.enum(["Extincteur", "Produit chimique", "Issue bloquée", "Électricité"]),
  description: z.string().min(1),
  photo: z.string(),
  date: z.string(),
  status: z.enum(["À traiter", "En cours", "Résolu"]),
});
export type Report = z.infer<typeof reportSchema>;
export const storeSchema = z.object({
  version: z.literal(1),
  chemicals: z.array(chemicalSchema),
  reports: z.array(reportSchema),
  pin: z.string().regex(/^\d{4,8}$/),
  phones: z.object({ civil: z.string(), infirmary: z.string(), security: z.string() }),
  plans: z.record(z.string(), z.object({ image: z.string(), markers: z.array(markerSchema) })),
  embed: z.string(),
});
export type Store = z.infer<typeof storeSchema>;
export const defaultMarkers: Marker[] = [
  {
    id: "exit1",
    x: 12,
    y: 51,
    kind: "Issue de secours",
    status: "À vérifier sur site",
    instruction: "Suivre le balisage, marcher sans courir et ne pas utiliser l’ascenseur.",
  },
  {
    id: "exit2",
    x: 88,
    y: 51,
    kind: "Issue de secours",
    status: "À vérifier sur site",
    instruction: "Garder le passage libre et rejoindre le point de rassemblement officiel.",
  },
  {
    id: "co2",
    x: 36,
    y: 51,
    kind: "Extincteur CO₂",
    status: "Vérification non renseignée",
    instruction:
      "Réservé aux personnes formées, sur un départ de feu et avec une sortie derrière soi. Adapté aux équipements électriques selon l’étiquette. Ne pas toucher le diffuseur.",
  },
  {
    id: "abc",
    x: 65,
    y: 51,
    kind: "Extincteur Poudre ABC",
    status: "Vérification non renseignée",
    instruction:
      "Utiliser uniquement si formé, sur un départ de feu, avec une voie de repli. Suivre les instructions de l’appareil.",
  },
  {
    id: "water",
    x: 22,
    y: 76,
    kind: "Extincteur Eau",
    status: "Vérification non renseignée",
    instruction:
      "Ne jamais utiliser sur une installation électrique sous tension. Se référer à l’étiquette et à sa formation.",
  },
  {
    id: "shower",
    x: 74,
    y: 24,
    kind: "Douche de sécurité",
    status: "À vérifier sur site",
    instruction:
      "En cas de projection chimique, rincer immédiatement pendant au moins 15 minutes. Alerter et consulter la FDS.",
  },
  {
    id: "crowd",
    x: 51,
    y: 51,
    kind: "Zone de congestion",
    status: "Zone de vigilance",
    instruction:
      "Ne pas s’arrêter dans le couloir. Suivre les indications des guides d’évacuation.",
  },
  {
    id: "meeting",
    x: 87,
    y: 91,
    kind: "Point de rassemblement",
    status: "Emplacement de démonstration",
    instruction:
      "Rejoindre le point officiel, se faire recenser, ne jamais rentrer sans autorisation.",
  },
];
export const initialStore: Store = {
  version: 1,
  chemicals,
  reports: [],
  pin: "1234",
  phones: { civil: "14", infirmary: "", security: "" },
  plans: Object.fromEntries(
    buildings.map((b) => [
      b,
      { image: "", markers: defaultMarkers.map((m) => ({ ...m, id: `${b}-${m.id}` })) },
    ]),
  ),
  embed: "",
};
export type Question = { prompt: string; options: string[]; correct: number; explanation: string };
export const scenarios: {
  id: string;
  title: string;
  subtitle: string;
  kind: string;
  questions: Question[];
}[] = [
  {
    id: "acide",
    title: "Projection d’acide",
    subtitle: "Laboratoire de chimie",
    kind: "chemical",
    questions: [
      {
        prompt: "Un étudiant reçoit une projection d’acide sur la peau. Votre premier réflexe ?",
        options: [
          "Neutraliser avec une base",
          "Rincer immédiatement à grande eau",
          "Essuyer avec un chiffon",
        ],
        correct: 1,
        explanation:
          "Rincer immédiatement pendant au moins 15 minutes. Ne pas neutraliser sur la peau : la réaction peut aggraver la brûlure.",
      },
      {
        prompt: "Pendant le rinçage, que doit faire un témoin ?",
        options: [
          "Alerter les secours et retrouver la FDS",
          "Laisser la victime seule",
          "Nettoyer le laboratoire avant d’alerter",
        ],
        correct: 0,
        explanation:
          "Alerter le 14 ou les secours internes, indiquer le produit et la localisation. Retirer les vêtements contaminés sans contaminer les aidants.",
      },
      {
        prompt: "Comment gérer le produit déversé ?",
        options: [
          "Le pousser vers l’évier",
          "L’absorber à mains nues",
          "Isoler la zone et solliciter une équipe formée",
        ],
        correct: 2,
        explanation:
          "Ne pas improviser le nettoyage. Isoler, éviter toute exposition et faire intervenir une équipe formée avec le matériel adapté à la FDS.",
      },
    ],
  },
  {
    id: "incendie",
    title: "Incendie électrique",
    subtitle: "Bloc Pédagogique",
    kind: "fire",
    questions: [
      {
        prompt: "De la fumée sort d’un tableau électrique. Que faites-vous ?",
        options: [
          "Déclencher l’alerte et évacuer sans s’exposer",
          "Ouvrir le tableau",
          "Jeter de l’eau",
        ],
        correct: 0,
        explanation:
          "Déclencher l’alerte, appeler les secours et évacuer. Ne pas ouvrir le tableau. Couper l’alimentation uniquement si c’est possible sans danger.",
      },
      {
        prompt: "Quel extincteur peut convenir à une installation sous tension ?",
        options: [
          "Un extincteur à eau ordinaire",
          "Un CO₂ adapté selon l’étiquette, si vous êtes formé",
          "N’importe quel extincteur",
        ],
        correct: 1,
        explanation:
          "Un CO₂ adapté peut être utilisé par une personne formée, sur un départ de feu, avec une voie de repli. Ne jamais prendre un risque pour intervenir.",
      },
      {
        prompt: "Après l’évacuation, où allez-vous ?",
        options: [
          "Récupérer vos affaires",
          "Rester devant la sortie",
          "Au point de rassemblement pour le recensement",
        ],
        correct: 2,
        explanation:
          "Rester au point officiel, dégager les accès des secours et attendre les consignes. Ne pas retourner dans le bâtiment.",
      },
    ],
  },
  {
    id: "seisme",
    title: "Séisme pendant un cours",
    subtitle: "Salle de cours · Alger",
    kind: "quake",
    questions: [
      {
        prompt: "Les secousses commencent pendant le cours. Votre réflexe ?",
        options: [
          "Courir vers les escaliers",
          "Se baisser, se protéger et s’agripper",
          "Se placer près des fenêtres",
        ],
        correct: 1,
        explanation:
          "Se baisser, s’abriter sous une table solide et s’agripper. S’éloigner des fenêtres. Ne pas courir vers les sorties pendant les secousses.",
      },
      {
        prompt: "Les secousses cessent. Que faites-vous ?",
        options: [
          "Évacuer calmement par les escaliers sur consigne",
          "Prendre l’ascenseur",
          "Revenir immédiatement en classe",
        ],
        correct: 0,
        explanation:
          "Suivre les responsables d’évacuation. Utiliser les escaliers, jamais l’ascenseur, en restant attentif aux débris et aux répliques.",
      },
      {
        prompt: "Une fois dehors, où rester ?",
        options: [
          "Contre la façade",
          "Sous les lignes électriques",
          "Dans une zone dégagée au point officiel",
        ],
        correct: 2,
        explanation:
          "S’éloigner des façades, arbres et lignes électriques. Se faire recenser, anticiper les répliques et attendre l’autorisation avant tout retour.",
      },
    ],
  },
];
export function scoreAnswers(answers: number[], questions: Question[]): number {
  if (!questions.length) return 0;
  return Math.round(
    (100 * questions.reduce((n, q, i) => n + (answers[i] === q.correct ? 1 : 0), 0)) /
      questions.length,
  );
}
export function validEmbed(value: string): boolean {
  if (!value) return true;
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      (u.hostname === "www.chatbase.co" ||
        u.hostname === "chatbase.co" ||
        u.hostname === "cdn.botpress.cloud" ||
        u.hostname === "mediafiles.botpress.cloud")
    );
  } catch {
    return false;
  }
}
export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
export function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
      return reject(new Error("Choisissez une image PNG, JPG ou WebP."));
    if (file.size > 2 * 1024 * 1024) return reject(new Error("L’image doit faire moins de 2 Mo."));
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Image illisible"));
    reader.onerror = () => reject(new Error("Image illisible"));
    reader.readAsDataURL(file);
  });
}
