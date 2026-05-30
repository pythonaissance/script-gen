import { ScriptInput, type ScriptResult } from "./types.js";
import { assertLevelCompatibility } from "./domains.js";
import { normalize } from "./pipeline/normalize.js";
import { draftScript } from "./pipeline/generate.js";
import { checkScript } from "./pipeline/check.js";
import type { LlmProvider } from "./providers/index.js";

export * from "./types.js";
export {
  DOMAIN_MIN_LEVEL,
  FUNCTION_MIN_LEVEL,
  DOMAIN_LABELS,
  FUNCTION_LABELS,
  domainsForLevel,
  functionsForLevel,
  assertLevelCompatibility,
  LevelCompatibilityError,
} from "./domains.js";
export { CEFR_RULES } from "./cefr/rules.js";
export type { LlmProvider, LlmRequest, LlmResponse } from "./providers/index.js";

export interface GenerateOptions {
  provider: LlmProvider;
  maxRevisions?: number;
}

export async function generateScript(
  rawInput: unknown,
  opts: GenerateOptions,
): Promise<ScriptResult> {
  const start = Date.now();
  const input = ScriptInput.parse(rawInput);
  assertLevelCompatibility(input.cefr, input.domain, input.functions);

  const { provider, maxRevisions = 1 } = opts;

  const scenario = await normalize(input, provider);

  let { vocabulary, draft } = await draftScript(
    { scenario, vocabulary: input.vocabulary },
    provider,
  );
  let quality = checkScript({ scenario, vocabulary, draft });

  let revisions = 0;
  while (!quality.passed && revisions < maxRevisions) {
    revisions++;
    const revised = await draftScript(
      {
        scenario,
        vocabulary,
        prior: draft,
        findings: quality.findings,
      },
      provider,
    );
    vocabulary = revised.vocabulary;
    draft = revised.draft;
    quality = checkScript({ scenario, vocabulary, draft });
  }

  const wordCount = draft.lines.reduce(
    (acc, l) => acc + l.text.split(/\s+/).filter(Boolean).length,
    0,
  );

  return {
    input,
    scenario,
    vocabulary,
    script: { lines: draft.lines, wordCount },
    quality,
    meta: {
      revisions,
      provider: provider.name,
      model: provider.model,
      elapsedMs: Date.now() - start,
    },
  };
}
