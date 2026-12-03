import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Plans } from "@/features/qhse/plans";
export const Route = createFileRoute("/plans")({
  validateSearch: z.object({ batiment: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Plans d’évacuation | Smart QHSE – ENPA" },
      {
        name: "description",
        content: "Explorez les plans et les équipements de sécurité des bâtiments ENPA.",
      },
      { property: "og:title", content: "Plans d’évacuation – Smart QHSE ENPA" },
      {
        property: "og:description",
        content: "Issues, équipements et rassemblements : plans interactifs du campus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Plans,
});
