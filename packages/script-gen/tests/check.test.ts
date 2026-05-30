import { describe, expect, it } from "vitest";
import { checkScript } from "../src/pipeline/check.js";
import type { NormalizedScenario, VocabularyItem } from "../src/types.js";

function scenario(
  overrides: Partial<NormalizedScenario> = {},
): NormalizedScenario {
  return {
    language: "de",
    cefr: "A1",
    domain: "supermarket",
    domainLabel: "supermarket",
    functions: ["buying"],
    functionLabels: ["buying something"],
    setting: "I am at the supermarket buying groceries.",
    goal: "Buy apples, milk, and bread.",
    mode: "monologue",
    friction: null,
    targetWordCount: 100,
    ...overrides,
  };
}

const vocab: VocabularyItem[] = [
  { lemma: "Apfel", gloss: "apple", pos: "noun", requiredOccurrences: 2 },
  { lemma: "Milch", gloss: "milk", pos: "noun", requiredOccurrences: 2 },
  { lemma: "Brot", gloss: "bread", pos: "noun", requiredOccurrences: 2 },
];

describe("checkScript deterministic rules", () => {
  it("flags overlong sentences at A1", () => {
    const result = checkScript({
      scenario: scenario(),
      vocabulary: vocab,
      draft: {
        lines: [
          {
            text: "Ich gehe heute Morgen zu dem großen Supermarkt um die Ecke um Äpfel und Milch und Brot zu kaufen.",
            speaker: "self",
            visualHint: "wide shot",
            containsVocab: [],
          },
        ],
      },
    });
    expect(result.findings.some((f) => f.rule === "cefr.sentenceLength")).toBe(true);
    expect(result.passed).toBe(false);
  });

  it("flags missing core vocab repetition", () => {
    const result = checkScript({
      scenario: scenario(),
      vocabulary: vocab,
      draft: {
        lines: [
          { text: "Ich bin hier.", speaker: "self", visualHint: "entrance", containsVocab: [] },
          { text: "Ich nehme drei Apfel.", speaker: "self", visualHint: "shelf", containsVocab: [] },
        ],
      },
    });
    const findings = result.findings.filter((f) => f.rule === "vocab.repetition");
    expect(findings.length).toBeGreaterThanOrEqual(2);
  });

  it("flags monologue containing other-speaker lines", () => {
    const result = checkScript({
      scenario: scenario({ mode: "monologue" }),
      vocabulary: [],
      draft: {
        lines: [
          { text: "Ich bin hier.", speaker: "self", visualHint: "x", containsVocab: [] },
          { text: "Karte bitte.", speaker: "other", visualHint: "x", containsVocab: [] },
        ],
      },
    });
    expect(result.findings.some((f) => f.rule === "mode.respected")).toBe(true);
  });

  it("flags missing visualHint at A1", () => {
    const result = checkScript({
      scenario: scenario(),
      vocabulary: [],
      draft: {
        lines: [
          { text: "Ich bin hier.", speaker: "self", containsVocab: [] },
          { text: "Ich nehme Apfel.", speaker: "self", containsVocab: [] },
        ],
      },
    });
    expect(result.findings.some((f) => f.rule === "visual.everyLineFilmable")).toBe(true);
  });

  it("flags textbook self-introduction openers", () => {
    const result = checkScript({
      scenario: scenario(),
      vocabulary: [],
      draft: {
        lines: [
          { text: "Hello, my name is Anna.", speaker: "self", visualHint: "wide", containsVocab: [] },
          { text: "I am at the shop.", speaker: "self", visualHint: "wide", containsVocab: [] },
        ],
      },
    });
    expect(
      result.findings.some((f) => f.rule === "naturalness.noTextbookDialogue"),
    ).toBe(true);
  });

  it("passes a clean short A1 monologue", () => {
    const result = checkScript({
      scenario: scenario({ targetWordCount: 30 }),
      vocabulary: vocab,
      draft: {
        lines: [
          { text: "Ich bin im Supermarkt.", speaker: "self", visualHint: "entrance", containsVocab: [] },
          { text: "Ich brauche Apfel und Milch.", speaker: "self", visualHint: "list", containsVocab: [] },
          { text: "Ich nehme drei Apfel.", speaker: "self", visualHint: "shelf", containsVocab: [] },
          { text: "Ich nehme eine Milch.", speaker: "self", visualHint: "fridge", containsVocab: [] },
          { text: "Wo ist das Brot?", speaker: "self", visualHint: "aisle", containsVocab: [] },
          { text: "Hier ist das Brot.", speaker: "self", visualHint: "bread shelf", containsVocab: [] },
        ],
      },
    });
    expect(result.passed).toBe(true);
  });
});
