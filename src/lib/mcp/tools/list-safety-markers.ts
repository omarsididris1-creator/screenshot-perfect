import { defineTool } from "@lovable.dev/mcp-js";
import { defaultMarkers } from "@/features/qhse/data";

export default defineTool({
  name: "list_safety_markers",
  title: "Consignes des équipements de sécurité",
  description: "Liste les repères de sécurité du plan de démonstration et leurs consignes (non officiel).",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: () => {
    const markers = defaultMarkers.map((m) => ({ id: m.id, kind: m.kind, status: m.status, instruction: m.instruction }));
    const text = markers.map((m) => `${m.kind} (${m.status}) : ${m.instruction}`).join("\n") + "\n\nPlan fictif : suivre le balisage réel et les responsables d’évacuation.";
    return { content: [{ type: "text", text }], structuredContent: { markers } };
  },
});
