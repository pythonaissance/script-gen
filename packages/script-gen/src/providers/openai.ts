import OpenAI from "openai";
import type { LlmProvider, LlmRequest, LlmResponse } from "./index.js";

export interface OpenAiProviderOpts {
  apiKey: string;
  model?: string;
  baseURL?: string;
}

export function openaiProvider(opts: OpenAiProviderOpts): LlmProvider {
  const client = new OpenAI({ apiKey: opts.apiKey, baseURL: opts.baseURL });
  const model = opts.model ?? "gpt-5.5";
  return {
    name: "openai",
    model,
    async complete(req: LlmRequest): Promise<LlmResponse> {
      // GPT-5 family (incl. gpt-5.5) and o-series are reasoning models: they only
      // accept the default temperature, use max_completion_tokens instead of the
      // legacy max_tokens, and spend reasoning tokens out of that same budget. We
      // add headroom so reasoning can't starve the visible output, and keep
      // reasoning effort low since script generation is a light structured task.
      const isReasoningModel = /^(gpt-5|o[0-9])/.test(model);
      const requestedTokens = req.maxTokens ?? 1500;
      const completion = await client.chat.completions.create({
        model,
        ...(isReasoningModel
          ? {
              reasoning_effort: "low",
              max_completion_tokens: Math.max(requestedTokens, 2048) + 2048,
            }
          : {
              temperature: req.temperature ?? 0.6,
              max_completion_tokens: requestedTokens,
            }),
        response_format: req.jsonMode ? { type: "json_object" } : undefined,
        messages: [
          ...(req.system ? [{ role: "system" as const, content: req.system }] : []),
          { role: "user" as const, content: req.prompt },
        ],
      });
      const text = completion.choices[0]?.message?.content ?? "";
      return { text, raw: completion };
    },
  };
}
