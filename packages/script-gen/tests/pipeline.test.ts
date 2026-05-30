import { describe, expect, it } from "vitest";
import { generateScript } from "../src/index.js";
import { scriptedMockProvider } from "../src/providers/mock.js";

describe("generateScript end-to-end (mock provider)", () => {
  it("normalizes input, drafts a script, runs checks, returns structured result", async () => {
    const normalized = {
      setting: "I am at the supermarket buying groceries.",
      goal: "Buy apples, milk, and bread.",
      friction: "I cannot find the bread aisle.",
    };

    const draft = {
      vocabulary: [
        { lemma: "Apfel", gloss: "apple", pos: "noun", requiredOccurrences: 2 },
        { lemma: "Milch", gloss: "milk", pos: "noun", requiredOccurrences: 2 },
        { lemma: "Brot", gloss: "bread", pos: "noun", requiredOccurrences: 2 },
      ],
      lines: [
        { text: "Ich bin im Supermarkt.", translation: "I am at the supermarket.", speaker: "self", visualHint: "entrance" },
        { text: "Ich brauche Apfel und Milch.", translation: "I need apples and milk.", speaker: "self", visualHint: "list close-up" },
        { text: "Ich nehme drei Apfel.", translation: "I take three apples.", speaker: "self", visualHint: "shelf" },
        { text: "Ich nehme eine Milch.", translation: "I take one milk.", speaker: "self", visualHint: "fridge" },
        { text: "Wo ist das Brot?", translation: "Where is the bread?", speaker: "self", visualHint: "scanning aisles" },
        { text: "Ah, da ist Brot.", translation: "Ah, there is bread.", speaker: "self", visualHint: "bread shelf" },
        { text: "Ich nehme ein Brot.", translation: "I take one bread.", speaker: "self", visualHint: "grabbing bread" },
        { text: "Ich gehe zur Kasse.", translation: "I go to the checkout.", speaker: "self", visualHint: "approaching cashier" },
      ],
    };

    const provider = scriptedMockProvider([normalized, draft]);

    const result = await generateScript(
      {
        language: "de",
        cefr: "A1",
        domain: "supermarket",
        functions: ["buying"],
        situationPrompt: "I want to buy apples, milk, and bread at the supermarket.",
        mode: "monologue",
        targetWordCount: 50,
      },
      { provider, maxRevisions: 0 },
    );

    expect(result.script.lines.length).toBe(8);
    expect(result.vocabulary.length).toBe(3);
    expect(result.scenario.setting).toBe(normalized.setting);
    expect(result.meta.provider).toBe("mock");
    expect(result.quality.passed).toBe(true);
    expect(result.script.wordCount).toBeGreaterThan(0);
  });

  it("throws when level-incompatible domain is selected", async () => {
    const provider = scriptedMockProvider([{}]);
    await expect(
      generateScript(
        {
          language: "de",
          cefr: "A1",
          domain: "immigration_office",
          functions: ["buying"],
          situationPrompt: "I want to renew my residence permit.",
          mode: "monologue",
        },
        { provider, maxRevisions: 0 },
      ),
    ).rejects.toThrow(/immigration_office/);
  });

  it("rejects invalid input via Zod", async () => {
    const provider = scriptedMockProvider([{}]);
    await expect(
      generateScript(
        {
          language: "de",
          cefr: "C2",
          domain: "supermarket",
          functions: ["buying"],
          situationPrompt: "hi",
        },
        { provider, maxRevisions: 0 },
      ),
    ).rejects.toThrow();
  });
});
