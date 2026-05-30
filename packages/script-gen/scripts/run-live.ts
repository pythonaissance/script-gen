import { readFileSync } from "node:fs";
import { generateScript } from "../src/index.js";
import { openaiProvider } from "../src/providers/openai.js";

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error("Set OPENAI_API_KEY");
  process.exit(1);
}

const examplePath = process.argv[2] ?? "examples/de-a1-supermarket.json";
const input = JSON.parse(readFileSync(examplePath, "utf8"));
const model = process.env.MODEL ?? "gpt-4o-mini";

const provider = openaiProvider({ apiKey, model });

console.log(`\n=== generating: ${examplePath} (model=${model}) ===\n`);

const result = await generateScript(input, { provider, maxRevisions: 1 });

console.log("Setting :", result.scenario.setting);
console.log("Goal    :", result.scenario.goal);
console.log("Friction:", result.scenario.friction);
console.log("Vocab   :", result.vocabulary.map((v) => `${v.lemma} (${v.gloss})`).join(", "));
console.log("\n--- script ---");
for (const [i, line] of result.script.lines.entries()) {
  const tag = line.speaker === "other" ? "[other]" : "       ";
  console.log(`${String(i + 1).padStart(2, " ")}. ${tag} ${line.text}`);
  if (line.translation) console.log(`           ${line.translation}`);
  if (line.visualHint) console.log(`           visual: ${line.visualHint}`);
}
console.log(`\nWord count: ${result.script.wordCount} (target ${result.scenario.targetWordCount})`);
console.log(`Quality   : passed=${result.quality.passed} score=${result.quality.score.toFixed(2)}`);
if (result.quality.findings.length) {
  console.log("Findings:");
  for (const f of result.quality.findings) {
    console.log(`  [${f.severity}] ${f.rule}: ${f.message}`);
  }
}
console.log(`Revisions : ${result.meta.revisions}`);
console.log(`Time      : ${result.meta.elapsedMs} ms`);
