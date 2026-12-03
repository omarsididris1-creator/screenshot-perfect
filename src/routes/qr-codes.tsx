import { createFileRoute } from "@tanstack/react-router";
import { QrCodes } from "@/features/qhse/qr-codes";
export const Route = createFileRoute("/qr-codes")({
  head: () => ({
    meta: [
      { title: "Générateur de QR codes | Smart QHSE – ENPA" },
      {
        name: "description",
        content: "Créez et téléchargez des QR codes pour les plans, FDS et consignes QHSE ENPA.",
      },
      { property: "og:title", content: "QR codes QHSE – Smart QHSE ENPA" },
      {
        property: "og:description",
        content: "Les consignes du campus accessibles par un simple scan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QrCodes,
});
