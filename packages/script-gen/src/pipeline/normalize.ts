import {
  NormalizedScenario,
  type ScriptInput,
} from "../types.js";
import { resolveDomainLabel, resolveFunctionLabels } from "../domains.js";
import type { LlmProvider } from "../providers/index.js";
import { render } from "../util/render.js";
import { extractJson } from "../util/json.js";

const TEMPLATE = `You are normalizing a script-generation request into a clean scenario.

Input:
- Target language: {{language}}
- CEFR level: {{cefr}}
- Domain: {{domainLabel}}
- Communicative functions: {{functionLabels}}
- Raw situation prompt: {{situationPrompt}}
- Interaction mode: {{mode}}
- Add a small real-life friction: {{addFriction}}
- Friction (if user-provided, else empty): {{frictionInput}}
- Creator notes (optional): {{notes}}

Return STRICT JSON only:
{
  "setting": "<one sentence, present tense, concrete and visible>",
  "goal": "<one sentence describing what the speaker wants>",
  "friction": "<one sentence describing a small realistic friction, or null>"
}

Rules:
- Setting and goal must be concrete, observable, and easy to film.
- If addFriction is true but no friction was provided, invent ONE small realistic friction. Not catastrophic.
- If addFriction is false, set friction to null.`;

export async function normalize(
  input: ScriptInput,
  provider: LlmProvider,
): Promise<NormalizedScenario> {
  const domainLabel = resolveDomainLabel(input.domain, input.domainLabel);
  const functionLabels = resolveFunctionLabels(
    input.functions,
    input.functionLabels,
  );

  const prompt = render(TEMPLATE, {
    language: input.language,
    cefr: input.cefr,
    domainLabel,
    functionLabels: functionLabels.join(", "),
    situationPrompt: input.situationPrompt,
    mode: input.mode,
    addFriction: input.addFriction,
    frictionInput: input.friction ?? "",
    notes: input.notes ?? "",
  });

  const { text } = await provider.complete({
    prompt,
    temperature: 0.3,
    maxTokens: 400,
    jsonMode: true,
  });

  const parsed = extractJson<{
    setting: string;
    goal: string;
    friction: string | null;
  }>(text);

  const scenario: NormalizedScenario = {
    language: input.language,
    cefr: input.cefr,
    domain: input.domain,
    domainLabel,
    functions: input.functions,
    functionLabels,
    setting: parsed.setting,
    goal: parsed.goal,
    mode: input.mode,
    friction: input.addFriction ? parsed.friction ?? null : null,
    targetWordCount: input.targetWordCount,
  };
  return NormalizedScenario.parse(scenario);
}
