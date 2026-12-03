import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Products } from "@/features/qhse/products";
export const Route = createFileRoute("/produits")({
  validateSearch: z.object({ zone: z.string().optional(), produit: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Produits chimiques & FDS | Smart QHSE – ENPA" },
      {
        name: "description",
        content:
          "Retrouvez les dangers, EPI, incompatibilités et fiches de sécurité des produits chimiques.",
      },
      { property: "og:title", content: "Produits chimiques & FDS – Smart QHSE ENPA" },
      {
        property: "og:description",
        content: "Les informations essentielles pour travailler au laboratoire en sécurité.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Products,
});
