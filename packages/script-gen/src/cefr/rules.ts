import type { CefrLevel, CefrRule } from "../types.js";

export const CEFR_RULES: Record<CefrLevel, CefrRule> = {
  A1: {
    level: "A1",
    maxSentenceLength: 7,
    avgSentenceLength: 5,
    allowedTenses: ["present", "present_modal", "imperative"],
    allowedClauses: ["main"],
    maxNewVocabPerScript: 2,
    minCoreVocabRepetitions: 2,
    ambiguityTolerance: "none",
    visualRepresentability: "mandatory_every_line",
    preferredMode: ["monologue", "narrated_interaction"],
    notes:
      "Subject + verb + object. Concrete nouns. No subordination. Repetition of core lemmas is mandatory and natural.",
  },
  A2: {
    level: "A2",
    maxSentenceLength: 10,
    avgSentenceLength: 7,
    allowedTenses: ["present", "past_simple", "future_simple", "modal"],
    allowedClauses: ["main", "coordinated"],
    maxNewVocabPerScript: 4,
    minCoreVocabRepetitions: 2,
    ambiguityTolerance: "low",
    visualRepresentability: "mandatory_every_line",
    preferredMode: ["monologue", "narrated_interaction", "dialogue"],
    notes:
      "Add 'because/and/but'. Short past tense allowed. Brief reported speech OK. Still very concrete.",
  },
  B1: {
    level: "B1",
    maxSentenceLength: 15,
    avgSentenceLength: 10,
    allowedTenses: [
      "present",
      "past_simple",
      "past_continuous",
      "future",
      "conditional_1",
      "modal",
    ],
    allowedClauses: ["main", "coordinated", "subordinate"],
    maxNewVocabPerScript: 8,
    minCoreVocabRepetitions: 2,
    ambiguityTolerance: "medium",
    visualRepresentability: "most_lines",
    preferredMode: ["monologue", "narrated_interaction", "dialogue"],
    notes:
      "Real-life complications allowed. Some abstract feelings/opinions. Idiomatic but not slang-heavy.",
  },
  B2: {
    level: "B2",
    maxSentenceLength: 22,
    avgSentenceLength: 14,
    allowedTenses: ["all_common"],
    allowedClauses: ["main", "coordinated", "subordinate", "relative"],
    maxNewVocabPerScript: 12,
    minCoreVocabRepetitions: 1,
    ambiguityTolerance: "high",
    visualRepresentability: "general",
    preferredMode: ["monologue", "narrated_interaction", "dialogue"],
    notes:
      "Nuance, reasoning, hedging. Discourse markers. Idioms OK. Visualness loosens but speaker should still be in a real scene.",
  },
};
