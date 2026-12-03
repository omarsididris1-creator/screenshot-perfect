import { createFileRoute } from "@tanstack/react-router";
import { Simulator } from "@/features/qhse/simulator";
export const Route = createFileRoute("/simulateur")({
  head: () => ({
    meta: [
      { title: "Simulateur d’urgence | Smart QHSE – ENPA" },
      {
        name: "description",
        content:
          "Testez vos réflexes face à une projection d’acide, un incendie électrique ou un séisme.",
      },
      { property: "og:title", content: "Simulateur d’urgence – Smart QHSE ENPA" },
      {
        property: "og:description",
        content: "Trois mises en situation QHSE avec score et explications.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Simulator,
});
