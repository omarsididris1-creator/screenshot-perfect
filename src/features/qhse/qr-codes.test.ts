import { describe, it, expect } from "vitest";
import { qrDestination } from "./qr-codes";
describe("QR deep links", () => {
  it("opens the selected building plan", () => {
    const u = new URL(qrDestination("https://qhse.example", "plan", "Magasin Central", "", ""));
    expect(u.pathname).toBe("/plans");
    expect(u.searchParams.get("batiment")).toBe("Magasin Central");
  });
  it("opens the selected lab and chemical", () => {
    const u = new URL(
      qrDestination("https://qhse.example", "fds", "", "Laboratoire de chimie", "sulfurique"),
    );
    expect(u.pathname).toBe("/produits");
    expect(u.searchParams.get("zone")).toBe("Laboratoire de chimie");
    expect(u.searchParams.get("produit")).toBe("sulfurique");
  });
  it("opens the simulator", () =>
    expect(new URL(qrDestination("https://qhse.example", "simulation", "", "", "")).pathname).toBe(
      "/simulateur",
    ));
});
