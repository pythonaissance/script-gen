import { fileURLToPath } from "node:url";
import path from "node:path";
import express from "express";
import {
  generateScript,
  domainsForLevel,
  functionsForLevel,
  DOMAIN_LABELS,
  FUNCTION_LABELS,
  DOMAIN_MIN_LEVEL,
  FUNCTION_MIN_LEVEL,
  CEFR_LEVELS,
  type CefrLevel,
} from "../script-gen/src/index.js";
import { openaiProvider } from "../script-gen/src/providers/openai.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3010);

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("OPENAI_API_KEY is not set. Export it before running.");
  process.exit(1);
}

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/meta", (_req, res) => {
  const meta = {
    levels: CEFR_LEVELS,
    domains: Object.keys(DOMAIN_MIN_LEVEL).map((k) => ({
      key: k,
      label: DOMAIN_LABELS[k as keyof typeof DOMAIN_LABELS],
      minLevel: DOMAIN_MIN_LEVEL[k as keyof typeof DOMAIN_MIN_LEVEL],
    })),
    functions: Object.keys(FUNCTION_MIN_LEVEL).map((k) => ({
      key: k,
      label: FUNCTION_LABELS[k as keyof typeof FUNCTION_LABELS],
      minLevel: FUNCTION_MIN_LEVEL[k as keyof typeof FUNCTION_MIN_LEVEL],
    })),
    byLevel: Object.fromEntries(
      CEFR_LEVELS.map((l) => [
        l,
        {
          domains: domainsForLevel(l as CefrLevel),
          functions: functionsForLevel(l as CefrLevel),
        },
      ]),
    ),
  };
  res.json(meta);
});

app.post("/api/generate", async (req, res) => {
  const model = (req.query.model as string) ?? process.env.MODEL ?? "gpt-4o-mini";
  try {
    const provider = openaiProvider({ apiKey, model });
    const result = await generateScript(req.body, {
      provider,
      maxRevisions: 1,
    });
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[generate]", message);
    res.status(400).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`script-gen playground on http://localhost:${PORT}`);
});
