import { defineMcp } from "@lovable.dev/mcp-js";
import searchChemicals from "./tools/search-chemicals";
import listSafetyMarkers from "./tools/list-safety-markers";

export default defineMcp({
  name: "screenshot-perfect",
  title: "Screenshot Perfect",
  version: "0.1.0",
  instructions: "Consultation publique des fiches chimiques et consignes de sécurité de démonstration Smart QHSE – ENPA (non officielles ; consulter la FDS fournisseur).",
  tools: [searchChemicals, listSafetyMarkers],
});
