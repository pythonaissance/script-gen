import type { CefrLevel } from "../types.js";
import { CEFR_RULES } from "./rules.js";

export function cefrFragment(level: CefrLevel): string {
  const r = CEFR_RULES[level];
  return [
    `- Max sentence length: ${r.maxSentenceLength} words. Avg ~${r.avgSentenceLength}.`,
    `- Allowed tenses: ${r.allowedTenses.join(", ")}.`,
    `- Allowed clauses: ${r.allowedClauses.join(", ")}.`,
    `- Max NEW (non-core) content vocabulary items in the whole script: ${r.maxNewVocabPerScript}.`,
    `- Each core vocabulary lemma must appear at least ${r.minCoreVocabRepetitions} time(s).`,
    `- Ambiguity tolerance: ${r.ambiguityTolerance}.`,
    `- Visual representability: ${r.visualRepresentability}.`,
    `- Preferred interaction modes at this level: ${r.preferredMode.join(", ")}.`,
    `- ${r.notes}`,
  ].join("\n");
}

export function lineLengthRule(level: CefrLevel): string {
  const r = CEFR_RULES[level];
  return `Every sentence must be at most ${r.maxSentenceLength} words. Aim for an average of ${r.avgSentenceLength}.`;
}

export function ambiguityRule(level: CefrLevel): string {
  const r = CEFR_RULES[level];
  switch (r.ambiguityTolerance) {
    case "none":
      return "No ambiguity. Every reference is concrete and visible.";
    case "low":
      return "Almost no ambiguity. Pronouns must have an obvious antecedent.";
    case "medium":
      return "Some ambiguity allowed if the visual context resolves it.";
    case "high":
      return "Natural ambiguity OK as long as a listener can follow.";
  }
}
