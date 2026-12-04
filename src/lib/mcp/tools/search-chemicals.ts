import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { chemicals, hazardLabels } from "@/features/qhse/data";

export default defineTool({
  name: "search_chemicals",
  title: "Rechercher une fiche chimique",
  description: "Recherche dans les fiches chimiques de démonstration (non officielles) par nom, formule ou zone.",
  inputSchema: { query: z.string().optional().describe("Texte à chercher ; vide pour tout lister.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query }) => {
    const q = (query ?? "").toLowerCase();
    const found = chemicals
      .filter((c) => !q || `${c.name} ${c.formula} ${c.zone}`.toLowerCase().includes(q))
      .map((c) => ({
        id: c.id, name: c.name, formula: c.formula, zone: c.zone,
        hazards: c.hazards.map((h) => hazardLabels[h] ?? h),
        ppe: c.ppe, incompatibility: c.incompatibility, accident: c.accident,
      }));
    const text = found.length
      ? found.map((c) => `${c.name} (${c.formula}) — ${c.zone} — ${c.hazards.join(", ")}\nEPI : ${c.ppe}\nIncompatibilités : ${c.incompatibility}\nAccident : ${c.accident}`).join("\n\n") + "\n\nFiches de démonstration : consulter la FDS fournisseur."
      : "Aucune fiche trouvée.";
    return { content: [{ type: "text", text }], structuredContent: { chemicals: found } };
  },
});
