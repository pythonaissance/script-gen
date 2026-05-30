import type { LlmProvider, LlmRequest, LlmResponse } from "./index.js";

export interface AnthropicProviderOpts {
  apiKey: string;
  model?: string;
}

interface AnthropicClientLike {
  messages: {
    create: (args: unknown) => Promise<{
      content: Array<{ type: string; text?: string }>;
    }>;
  };
}

export function anthropicProvider(opts: AnthropicProviderOpts): LlmProvider {
  const model = opts.model ?? "claude-sonnet-4-6";
  let clientPromise: Promise<AnthropicClientLike> | null = null;

  async function getClient(): Promise<AnthropicClientLike> {
    if (!clientPromise) {
      clientPromise = (async (): Promise<AnthropicClientLike> => {
        const mod = (await import(/* @vite-ignore */ "@anthropic-ai/sdk" as string).catch(
          () => {
            throw new Error(
              "Install @anthropic-ai/sdk as a peer dependency to use the Anthropic provider.",
            );
          },
        )) as { default: new (a: { apiKey: string }) => AnthropicClientLike };
        return new mod.default({ apiKey: opts.apiKey });
      })();
    }
    return clientPromise;
  }

  return {
    name: "anthropic",
    model,
    async complete(req: LlmRequest): Promise<LlmResponse> {
      const client = await getClient();
      const msg = await client.messages.create({
        model,
        max_tokens: req.maxTokens ?? 1500,
        temperature: req.temperature ?? 0.6,
        system: req.system,
        messages: [{ role: "user", content: req.prompt }],
      });
      const text = msg.content
        .filter((b) => b.type === "text")
        .map((b) => b.text ?? "")
        .join("\n");
      return { text, raw: msg };
    },
  };
}
