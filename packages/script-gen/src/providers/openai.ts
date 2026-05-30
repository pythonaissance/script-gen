import OpenAI from "openai";
import type { LlmProvider, LlmRequest, LlmResponse } from "./index.js";

export interface OpenAiProviderOpts {
  apiKey: string;
  model?: string;
  baseURL?: string;
}

export function openaiProvider(opts: OpenAiProviderOpts): LlmProvider {
  const client = new OpenAI({ apiKey: opts.apiKey, baseURL: opts.baseURL });
  const model = opts.model ?? "gpt-4o-mini";
  return {
    name: "openai",
    model,
    async complete(req: LlmRequest): Promise<LlmResponse> {
      const completion = await client.chat.completions.create({
        model,
        temperature: req.temperature ?? 0.6,
        max_tokens: req.maxTokens ?? 1500,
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
