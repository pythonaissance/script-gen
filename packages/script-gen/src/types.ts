import { z } from "zod";

export const CefrLevel = z.enum(["A1", "A2", "B1", "B2"]);
export type CefrLevel = z.infer<typeof CefrLevel>;
export const CEFR_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2"];

export const InteractionMode = z.enum([
  "monologue",
  "narrated_interaction",
  "dialogue",
]);
export type InteractionMode = z.infer<typeof InteractionMode>;

export const DomainKey = z.enum([
  "supermarket",
  "restaurant",
  "pharmacy",
  "public_transport",
  "small_talk",
  "neighborhood",
  "train_station",
  "airport",
  "post_office",
  "hairdresser",
  "gym",
  "bank",
  "phone_call",
  "doctor",
  "apartment",
  "work",
  "school",
  "emergency",
  "immigration_office",
  "custom",
]);
export type DomainKey = z.infer<typeof DomainKey>;

export const FunctionKey = z.enum([
  "buying",
  "asking_price",
  "paying_card",
  "ordering_food",
  "giving_personal_info",
  "small_talk",
  "greeting",
  "introducing_self",
  "thanking",
  "asking_location",
  "telling_time",
  "requesting_item",
  "expressing_preference",
  "saying_numbers",
  "asking_for_help",
  "asking_to_repeat",
  "finding_item",
  "confirming_info",
  "directions",
  "making_appointment",
  "saying_missing",
  "apologizing",
  "explaining_problem",
  "comparing_options",
  "refusing_politely",
  "complaining",
  "reporting_lost",
  "custom",
]);
export type FunctionKey = z.infer<typeof FunctionKey>;

export const VocabularyItem = z.object({
  lemma: z.string().min(1),
  gloss: z.string().min(1),
  pos: z.enum(["noun", "verb", "adj", "adv", "phrase", "other"]).optional(),
  requiredOccurrences: z.number().int().min(1).default(2),
});
export type VocabularyItem = z.infer<typeof VocabularyItem>;

export const ScriptInput = z.object({
  language: z.string().min(2),
  cefr: CefrLevel,
  domain: DomainKey,
  domainLabel: z.string().optional(),
  functions: z.array(FunctionKey).min(1),
  functionLabels: z.array(z.string()).optional(),
  situationPrompt: z.string().min(5),
  vocabulary: z.array(VocabularyItem).optional(),
  mode: InteractionMode.default("monologue"),
  friction: z.string().optional(),
  addFriction: z.boolean().default(true),
  targetWordCount: z.number().int().min(40).max(400).default(130),
  notes: z.string().optional(),
});
export type ScriptInput = z.infer<typeof ScriptInput>;

export const NormalizedScenario = z.object({
  language: z.string(),
  cefr: CefrLevel,
  domain: DomainKey,
  domainLabel: z.string(),
  functions: z.array(FunctionKey),
  functionLabels: z.array(z.string()),
  setting: z.string(),
  goal: z.string(),
  mode: InteractionMode,
  friction: z.string().nullable(),
  targetWordCount: z.number().int(),
});
export type NormalizedScenario = z.infer<typeof NormalizedScenario>;

export const ScriptLine = z.object({
  text: z.string().min(1),
  translation: z.string().optional(),
  speaker: z.enum(["self", "other"]).default("self"),
  visualHint: z.string().optional(),
  containsVocab: z.array(z.string()).default([]),
});
export type ScriptLine = z.infer<typeof ScriptLine>;

export const ScriptDraft = z.object({
  lines: z.array(ScriptLine).min(1),
});
export type ScriptDraft = z.infer<typeof ScriptDraft>;

export const QualityFinding = z.object({
  rule: z.string(),
  severity: z.enum(["info", "warn", "error"]),
  message: z.string(),
  lineIndex: z.number().int().optional(),
});
export type QualityFinding = z.infer<typeof QualityFinding>;

export const QualityResult = z.object({
  passed: z.boolean(),
  score: z.number().min(0).max(1),
  findings: z.array(QualityFinding),
});
export type QualityResult = z.infer<typeof QualityResult>;

export const ScriptResult = z.object({
  input: ScriptInput,
  scenario: NormalizedScenario,
  vocabulary: z.array(VocabularyItem),
  script: z.object({
    lines: z.array(ScriptLine),
    wordCount: z.number().int(),
  }),
  quality: QualityResult,
  meta: z.object({
    revisions: z.number().int(),
    provider: z.string(),
    model: z.string(),
    elapsedMs: z.number().int(),
  }),
});
export type ScriptResult = z.infer<typeof ScriptResult>;

export const CefrRule = z.object({
  level: CefrLevel,
  maxSentenceLength: z.number().int(),
  avgSentenceLength: z.number().int(),
  allowedTenses: z.array(z.string()),
  allowedClauses: z.array(
    z.enum(["main", "coordinated", "subordinate", "relative"]),
  ),
  maxNewVocabPerScript: z.number().int(),
  minCoreVocabRepetitions: z.number().int(),
  ambiguityTolerance: z.enum(["none", "low", "medium", "high"]),
  visualRepresentability: z.enum([
    "mandatory_every_line",
    "most_lines",
    "general",
  ]),
  preferredMode: z.array(InteractionMode),
  notes: z.string(),
});
export type CefrRule = z.infer<typeof CefrRule>;
