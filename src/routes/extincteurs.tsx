import { createFileRoute } from "@tanstack/react-router";
import { Extincteurs } from "@/features/qhse/extincteurs";

export const Route = createFileRoute("/extincteurs")({
  head: () => ({
    meta: [
      { title: "Extincteurs & Secours | Smart QHSE – ENPA" },
      {
        name: "description",
        content: "Guide d’utilisation des extincteurs, vidéo explicative et localisation sur le campus ENPA.",
      },
      { property: "og:title", content: "Extincteurs & Secours – Smart QHSE ENPA" },
      {
        property: "og:description",
        content: "Quel extincteur choisir, méthode P.A.S.S. et inventaire des moyens de secours ENPA.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Extincteurs,
});
