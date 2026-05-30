import { z } from "zod";
import {
  ScriptLine,
  VocabularyItem,
  type NormalizedScenario,
  type QualityFinding,
  type ScriptDraft,
} from "../types.js";
import {
  cefrFragment,
  lineLengthRule,
  ambiguityRule,
} from "../cefr/fragments.js";
import { CEFR_RULES } from "../cefr/rules.js";
import type { LlmProvider } from "../providers/index.js";
import { render } from "../util/render.js";
import { extractJson } from "../util/json.js";

const TEMPLATE = `You write comprehensible-input video scripts for language learners.

Target language: {{language}}
CEFR level: {{cefr}}
Interaction mode: {{mode}}
Target word count: {{targetWordCount}} words total (HARD requirement: at least {{minWords}}, at most {{maxWords}}).
Aim for roughly {{targetLines}} short lines to reach this. Add more beats, more visible micro-actions, and natural vocabulary repetition until you hit the target. Do NOT pad with abstract commentary.

Scenario:
- Setting: {{setting}}
- Goal: {{goal}}
- Friction: {{friction}}
- Domain: {{domainLabel}}
- Communicative functions: {{functionLabels}}

{{vocabBlock}}

CEFR {{cefr}} constraints:
{{cefrFragment}}

Domain-at-level guidance:
- If CEFR is A1 or A2, choose the SIMPLEST sub-task within the domain.
- If CEFR is B1+, the same domain may include problems, reasoning, and brief negotiation.

Interaction-mode guidance:
- monologue: all lines speaker="self"; first-person, internal questions, self-talk, visible actions; no true back-and-forth.
- narrated_interaction: mostly self; at most ~30% lines speaker="other" (brief lines from cashier, receptionist, etc.).
- dialogue: balanced back-and-forth; "self" is still the protagonist.

HARD RULES:
- {{lineLengthRule}}
- Repetition of core vocabulary is GOOD and expected, especially at A1/A2. Reuse lemmas naturally.
- Every line must be filmable: a concrete object, action, or visible state.
- No textbook openers ("Hello, my name is..."), no abstract commentary ("X is healthy"), no polite padding.
- No literary or formal register. Sound like a real person living their day.
- {{ambiguityRule}}

Beat structure (use these labels internally as you write):
context → need → action → vocab_repeat → friction → useful_phrase → resolution

{{priorBlock}}

Output STRICT JSON only:
{
  "vocabulary": [
    { "lemma": "...", "gloss": "...", "pos": "noun|verb|adj|adv|phrase|other", "requiredOccurrences": 2 }
  ],
  "lines": [
    { "text": "<line in {{language}}>", "translation": "<short English gloss>", "speaker": "self", "visualHint": "<3-8 words>" }
  ]
}

If vocabulary was provided above, return that same list back unchanged.`;

const GenerateOutput = z.object({
  vocabulary: z.array(VocabularyItem),
  lines: z.array(ScriptLine).min(1),
});

export interface GenerateArgs {
  scenario: NormalizedScenario;
  vocabulary?: VocabularyItem[];
  prior?: ScriptDraft;
  findings?: QualityFinding[];
}

export interface GenerateResult {
  vocabulary: VocabularyItem[];
  draft: ScriptDraft;
}

export async function draftScript(
  args: GenerateArgs,
  provider: LlmProvider,
): Promise<GenerateResult> {
  const { scenario } = args;
  const rule = CEFR_RULES[scenario.cefr];

  const vocabBlock = args.vocabulary?.length
    ? `Core vocabulary (each lemma must appear at least ${rule.minCoreVocabRepetitions} times):\n` +
      args.vocabulary
        .map(
          (v) =>
            `- ${v.lemma} (${v.gloss})${v.pos ? ` [${v.pos}]` : ""} × ${v.requiredOccurrences}`,
        )
        .join("\n")
    : `First, decide on 8-12 high-frequency, concrete, visual core vocabulary items in ${scenario.language} that fit the scenario. Include them in the output.`;

  const priorBlock = args.prior
    ? `PRIOR DRAFT (revise this):\n${JSON.stringify(args.prior.lines, null, 2)}\n\nREVIEWER FINDINGS to fix:\n${(args.findings ?? [])
        .map((f) => `- [${f.severity}] ${f.rule}: ${f.message}`)
        .join("\n")}`
    : "";

  const target = scenario.targetWordCount;
  const minWords = Math.floor(target * 0.9);
  const maxWords = Math.ceil(target * 1.1);
  const targetLines = Math.round(target / rule.avgSentenceLength);

  const prompt = render(TEMPLATE, {
    language: scenario.language,
    cefr: scenario.cefr,
    mode: scenario.mode,
    targetWordCount: target,
    minWords,
    maxWords,
    targetLines,
    setting: scenario.setting,
    goal: scenario.goal,
    friction: scenario.friction ?? "none",
    domainLabel: scenario.domainLabel,
    functionLabels: scenario.functionLabels.join(", "),
    vocabBlock,
    cefrFragment: cefrFragment(scenario.cefr),
    lineLengthRule: lineLengthRule(scenario.cefr),
    ambiguityRule: ambiguityRule(scenario.cefr),
    priorBlock,
  });

  const { text } = await provider.complete({
    prompt,
    temperature: args.prior ? 0.5 : 0.75,
    maxTokens: 2000,
    jsonMode: true,
  });

  const parsed = GenerateOutput.parse(extractJson(text));
  return {
    vocabulary: parsed.vocabulary,
    draft: { lines: parsed.lines },
  };
}
