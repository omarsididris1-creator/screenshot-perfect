import { createFileRoute } from "@tanstack/react-router";
import { Reports } from "@/features/qhse/reports";
export const Route = createFileRoute("/signalements")({
  head: () => ({
    meta: [
      { title: "Signalements d’anomalies | Smart QHSE – ENPA" },
      {
        name: "description",
        content:
          "Signalez un danger et suivez les anomalies de sécurité enregistrées sur votre navigateur.",
      },
      { property: "og:title", content: "Signalements d’anomalies – Smart QHSE ENPA" },
      {
        property: "og:description",
        content: "Contribuez à la prévention des risques du campus ENPA.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Reports,
});
