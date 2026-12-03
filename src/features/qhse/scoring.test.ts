import { describe, expect, it } from "vitest";
import { chemicals, initialStore, scenarios, scoreAnswers, storeSchema, validEmbed } from "./data";
describe("QHSE rules", () => {
  it("starts with the requested eight chemicals", () => {
    expect(chemicals.map((c) => c.name)).toEqual([
      "Acide sulfurique",
      "Hydroxyde de sodium",
      "Éthanol",
      "Acétone",
      "Acide chlorhydrique",
      "Ammoniac",
      "Permanganate de potassium",
      "Chloroforme",
    ]);
  });
  it("uses 14 for Protection Civile", () => expect(initialStore.phones.civil).toBe("14"));
  it("uses the requested initial PIN", () => expect(initialStore.pin).toBe("1234"));
  it("provides three complete scenarios", () => {
    expect(scenarios).toHaveLength(3);
    expect(scenarios.every((s) => s.questions.length === 3)).toBe(true);
  });
  it("scores correct answers out of 100", () => {
    const q = scenarios[0]?.questions;
    if (!q) throw new Error("Missing scenario");
    expect(scoreAnswers([1, 0, 2], q)).toBe(100);
    expect(scoreAnswers([1, 1, 1], q)).toBe(33);
    expect(scoreAnswers([0, 1, 0], q)).toBe(0);
  });
  it("validates imported data and PIN rules", () => {
    expect(storeSchema.safeParse(initialStore).success).toBe(true);
    expect(storeSchema.safeParse({ ...initialStore, pin: "abc" }).success).toBe(false);
  });
  it("rejects unsafe external embed URLs", () => {
    expect(validEmbed("https://www.chatbase.co/chatbot-iframe/test")).toBe(true);
    expect(validEmbed("javascript:alert(1)")).toBe(false);
    expect(validEmbed("https://chatbase.co.evil.test")).toBe(false);
  });
});
