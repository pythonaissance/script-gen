export function extractJson<T = unknown>(text: string): T {
  const trimmed = text.trim();
  const direct = tryParse<T>(trimmed);
  if (direct.ok) return direct.value;

  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence?.[1]) {
    const fenced = tryParse<T>(fence[1].trim());
    if (fenced.ok) return fenced.value;
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const slice = trimmed.slice(firstBrace, lastBrace + 1);
    const sliced = tryParse<T>(slice);
    if (sliced.ok) return sliced.value;
  }

  throw new Error(
    `Could not parse JSON from model output. First 200 chars: ${trimmed.slice(0, 200)}`,
  );
}

function tryParse<T>(s: string): { ok: true; value: T } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(s) as T };
  } catch {
    return { ok: false };
  }
}
