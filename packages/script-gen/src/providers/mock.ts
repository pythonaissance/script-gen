import type { LlmProvider, LlmRequest, LlmResponse } from "./index.js";

export type MockResponder = (req: LlmRequest) => string | object;

export interface MockProviderOpts {
  name?: string;
  model?: string;
  responder: MockResponder;
}

export function mockProvider(opts: MockProviderOpts): LlmProvider {
  return {
    name: opts.name ?? "mock",
    model: opts.model ?? "mock-1",
    async complete(req: LlmRequest): Promise<LlmResponse> {
      const out = opts.responder(req);
      const text = typeof out === "string" ? out : JSON.stringify(out);
      return { text, raw: out };
    },
  };
}

export function scriptedMockProvider(
  scripted: Array<string | object>,
  opts: Partial<MockProviderOpts> = {},
): LlmProvider {
  let i = 0;
  return mockProvider({
    ...opts,
    responder: () => {
      const next = scripted[i] ?? scripted[scripted.length - 1];
      i++;
      if (next === undefined) throw new Error("scriptedMockProvider: no responses left");
      return next;
    },
  });
}
