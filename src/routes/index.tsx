import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/features/qhse/home";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Accueil & urgences | Smart QHSE – ENPA" },
      {
        name: "description",
        content: "Plans, fiches chimiques, urgences et prévention des risques pour le campus ENPA.",
      },
      { property: "og:title", content: "Smart QHSE – ENPA | Accueil & urgences" },
      {
        property: "og:description",
        content: "Tous les outils de prévention et de sécurité du campus ENPA.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
