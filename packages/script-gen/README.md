# @reelang/script-gen

Structured CEFR-aware script generation for comprehensible-input language videos.

Replaces a single prompt-to-script call with a small pipeline:

1. **Validate** input (Zod) and level-compatibility (A1/A2/B1/B2 gating).
2. **Normalize** the raw situation into a concrete setting + goal + friction.
3. **Draft** the script with CEFR rules, core vocabulary, and beat structure.
4. **Check** the draft against deterministic rules (sentence length, vocab repetition, visual hints, mode, length, no textbook openers).
5. **Revise** once if checks failed.
6. Return structured JSON.

## Install

```bash
npm install @reelang/script-gen
# choose a provider:
npm install openai           # for the OpenAI adapter
npm install @anthropic-ai/sdk # for the Anthropic adapter (optional peer)
```

## Use

```ts
import { generateScript } from "@reelang/script-gen";
import { openaiProvider } from "@reelang/script-gen/providers/openai";

const provider = openaiProvider({
  apiKey: process.env.OPENAI_API_KEY!,
  model: "gpt-4o-mini",
});

const result = await generateScript(
  {
    language: "de",
    cefr: "A1",
    domain: "supermarket",
    functions: ["buying", "paying_card"],
    situationPrompt: "I want to buy apples, milk, and bread.",
    mode: "monologue",
    addFriction: true,
    targetWordCount: 130,
  },
  { provider, maxRevisions: 1 },
);

console.log(result.script.lines);
console.log(result.quality.findings);
```

## Input shape

| Field | Required | Notes |
|---|---|---|
| `language` | yes | BCP-47, e.g. `"de"`, `"ru"`, `"en"` |
| `cefr` | yes | `A1` \| `A2` \| `B1` \| `B2` |
| `domain` | yes | One of the canonical keys; use `"custom"` + `domainLabel` for free text |
| `functions` | yes | At least one; level-gated |
| `situationPrompt` | yes | Free-text scenario |
| `mode` | optional | `"monologue"` (default) \| `"narrated_interaction"` \| `"dialogue"` |
| `vocabulary` | optional | If omitted, the model proposes 8-12 core items |
| `addFriction` | optional | Default `true`; injects a small real-life complication |
| `friction` | optional | Override friction with a specific sentence |
| `targetWordCount` | optional | Default 130 |

## Level gating

Each domain and function declares a minimum CEFR. The pipeline throws `LevelCompatibilityError` if you try `apartment` at A1 or `explaining_problem` at A1. Use `domainsForLevel(cefr)` / `functionsForLevel(cefr)` to populate the picker UI.

## Providers

`LlmProvider` is one method (`complete`). Drop-in adapters:

- `openaiProvider` (default for live testing in this repo)
- `anthropicProvider` (optional peer dep)
- `mockProvider` / `scriptedMockProvider` (tests)

Adding a new provider is ~40 lines.

## Develop

```bash
npm install
npm run typecheck
npm test                                    # mock-provider unit tests
OPENAI_API_KEY=... npm run live             # live integration on de-a1-supermarket
OPENAI_API_KEY=... npm run live -- examples/en-a2-doctor.json
```

## Status

MVP. Tested live against `gpt-4o-mini`. Known gaps:

- Word count is a soft warn, not enforced; gpt-4o-mini often undershoots.
- Vocabulary stage is folded into `generate` (not a standalone step) — split it out when creator UI needs editable vocab.
- Plan stage is implicit in the prompt — split it out when creator UI needs editable beat outlines.
- Naturalness/usefulness checks are deterministic only; LLM-judged quality is a future stage.
