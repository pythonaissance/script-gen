import type {
  NormalizedScenario,
  QualityFinding,
  QualityResult,
  ScriptDraft,
  ScriptLine,
  VocabularyItem,
} from "../types.js";
import { CEFR_RULES } from "../cefr/rules.js";

export interface CheckArgs {
  scenario: NormalizedScenario;
  vocabulary: VocabularyItem[];
  draft: ScriptDraft;
}

export function checkScript(args: CheckArgs): QualityResult {
  const findings: QualityFinding[] = [];
  const { scenario, vocabulary, draft } = args;
  const rule = CEFR_RULES[scenario.cefr];

  checkSentenceLength(draft.lines, rule.maxSentenceLength, findings);
  checkVocabRepetition(draft.lines, vocabulary, findings);
  checkVisualHints(draft.lines, rule.visualRepresentability, findings);
  checkInteractionMode(draft.lines, scenario.mode, findings);
  checkWordCount(draft.lines, scenario.targetWordCount, findings);
  checkTextbookOpeners(draft.lines, scenario.language, findings);

  const hasError = findings.some((f) => f.severity === "error");
  const warnCount = findings.filter((f) => f.severity === "warn").length;
  const score = Math.max(0, 1 - (findings.filter((f) => f.severity === "error").length * 0.25 + warnCount * 0.05));

  return {
    passed: !hasError,
    score,
    findings,
  };
}

function wordsOf(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

function sentencesOf(text: string): string[] {
  return text
    .split(/[.!?]+/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

function checkSentenceLength(
  lines: ScriptLine[],
  maxLen: number,
  findings: QualityFinding[],
): void {
  lines.forEach((line, i) => {
    for (const s of sentencesOf(line.text)) {
      const n = wordsOf(s).length;
      if (n > maxLen) {
        findings.push({
          rule: "cefr.sentenceLength",
          severity: "error",
          message: `Sentence has ${n} words; CEFR cap is ${maxLen}: "${s}"`,
          lineIndex: i,
        });
      }
    }
  });
}

function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLocaleLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

function stemMatch(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  const minLen = 4;
  const shorter = a.length < b.length ? a : b;
  const longer = a.length < b.length ? b : a;
  if (shorter.length < minLen) return false;
  if (longer.startsWith(shorter)) return true;
  const sharedPrefix = Math.min(a.length, b.length, 5);
  return (
    sharedPrefix >= minLen &&
    a.slice(0, sharedPrefix) === b.slice(0, sharedPrefix)
  );
}

function countLemmaOccurrences(lines: ScriptLine[], lemma: string): number {
  const target = fold(lemma);
  if (!target) return 0;
  let count = 0;
  for (const line of lines) {
    for (const w of wordsOf(line.text)) {
      const n = fold(w);
      if (!n) continue;
      if (stemMatch(n, target)) count++;
    }
  }
  return count;
}

function checkVocabRepetition(
  lines: ScriptLine[],
  vocabulary: VocabularyItem[],
  findings: QualityFinding[],
): void {
  for (const v of vocabulary) {
    const occ = countLemmaOccurrences(lines, v.lemma);
    if (occ < v.requiredOccurrences) {
      findings.push({
        rule: "vocab.repetition",
        severity: occ === 0 ? "error" : "warn",
        message: `Core lemma "${v.lemma}" appears ${occ}× (required ${v.requiredOccurrences}×).`,
      });
    }
  }
}

function checkVisualHints(
  lines: ScriptLine[],
  policy: "mandatory_every_line" | "most_lines" | "general",
  findings: QualityFinding[],
): void {
  const missing = lines
    .map((l, i) => ({ i, ok: !!l.visualHint && l.visualHint.trim().length > 0 }))
    .filter((x) => !x.ok);
  if (policy === "mandatory_every_line" && missing.length > 0) {
    findings.push({
      rule: "visual.everyLineFilmable",
      severity: "error",
      message: `${missing.length} line(s) missing visualHint at this level.`,
    });
  } else if (policy === "most_lines") {
    const ratio = 1 - missing.length / lines.length;
    if (ratio < 0.7) {
      findings.push({
        rule: "visual.everyLineFilmable",
        severity: "warn",
        message: `${Math.round(ratio * 100)}% of lines have visualHint; aim for ≥70% at this level.`,
      });
    }
  }
}

function checkInteractionMode(
  lines: ScriptLine[],
  mode: NormalizedScenario["mode"],
  findings: QualityFinding[],
): void {
  const otherCount = lines.filter((l) => l.speaker === "other").length;
  const ratio = otherCount / lines.length;
  if (mode === "monologue" && otherCount > 0) {
    findings.push({
      rule: "mode.respected",
      severity: "error",
      message: `Monologue mode requested but ${otherCount} line(s) marked speaker="other".`,
    });
  } else if (mode === "narrated_interaction" && ratio > 0.4) {
    findings.push({
      rule: "mode.respected",
      severity: "warn",
      message: `Narrated interaction: ${Math.round(ratio * 100)}% are "other" lines; aim ≤30%.`,
    });
  } else if (mode === "dialogue" && ratio < 0.25) {
    findings.push({
      rule: "mode.respected",
      severity: "warn",
      message: `Dialogue mode but only ${Math.round(ratio * 100)}% are "other" lines.`,
    });
  }
}

function checkWordCount(
  lines: ScriptLine[],
  target: number,
  findings: QualityFinding[],
): void {
  const total = lines.reduce((acc, l) => acc + wordsOf(l.text).length, 0);
  const lo = Math.floor(target * 0.85);
  const hi = Math.ceil(target * 1.15);
  if (total < lo) {
    findings.push({
      rule: "length.withinTarget",
      severity: "warn",
      message: `Script is ${total} words; target ${target} (±15% = ${lo}-${hi}).`,
    });
  } else if (total > hi) {
    findings.push({
      rule: "length.withinTarget",
      severity: "warn",
      message: `Script is ${total} words; target ${target} (±15% = ${lo}-${hi}).`,
    });
  }
}

function checkTextbookOpeners(
  lines: ScriptLine[],
  _language: string,
  findings: QualityFinding[],
): void {
  if (lines.length === 0) return;
  const first = lines[0]?.text.toLocaleLowerCase() ?? "";
  const banned = [
    /^hello[,!.\s]/i,
    /my name is/i,
    /ich heiße/i,
    /меня зовут/i,
    /^bonjour[,!.\s]/i,
  ];
  for (const re of banned) {
    if (re.test(first)) {
      findings.push({
        rule: "naturalness.noTextbookDialogue",
        severity: "warn",
        message: `Opener looks like a textbook self-introduction: "${lines[0]?.text}"`,
        lineIndex: 0,
      });
      break;
    }
  }
}
