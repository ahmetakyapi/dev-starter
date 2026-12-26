#!/usr/bin/env node
/**
 * Runs behavior-scan on the code blocks of an answer: the rules listed in the
 * case's expect.json `scan` must not fire. /eval does not call this by itself
 * (scripts/eval-check.mjs only does regex checks); grader.md and log.md say when.
 *
 * Usage: node scan-check.mjs <case-dir> <answer.md> | node scan-check.mjs --self-test
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCAN = path.join(HERE, "../../machine/skills/interaction-craft/scripts/behavior-scan.mjs");

/** Rule ids that fire on the fenced tsx/ts/css blocks of a markdown text. */
export function scan(markdown) {
  const dir = mkdtempSync(path.join(tmpdir(), "scan-check-"));
  try {
    const blocks = [...markdown.matchAll(/^```(tsx|ts|css)\n([\s\S]*?)^```/gm)];
    if (!blocks.length) return null;
    blocks.forEach(([, ext, code], i) => writeFileSync(path.join(dir, `block${i}.${ext}`), code));
    const out = spawnSync(process.execPath, [SCAN, "--json", dir], { encoding: "utf8" });
    if (out.status !== 0) throw new Error(out.stderr || "behavior-scan failed");
    return JSON.parse(out.stdout).findings.map((f) => f.id);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const rulesOf = (caseDir) => JSON.parse(readFileSync(path.join(caseDir, "expect.json"), "utf8")).scan ?? [];

function check(caseDir, answer) {
  const rules = rulesOf(caseDir);
  if (!rules.length) return [];
  const found = scan(answer);
  if (found === null) return ["no code block"];
  return rules.filter((id) => found.includes(id));
}

function selfTest() {
  const problems = [];
  let checked = 0;
  for (const group of ["cases", "holdout"]) {
    for (const name of readdirSync(path.join(HERE, group))) {
      const dir = path.join(HERE, group, name);
      if (!rulesOf(dir).length) continue;
      checked++;
      const read = (f) => readFileSync(path.join(dir, f), "utf8");
      for (const f of ["input.md", "bad.md"]) if (!check(dir, read(f)).length) problems.push(`${name}: ${f} not caught`);
      const good = check(dir, read("great.md"));
      if (good.length) problems.push(`${name}: great.md fires ${good.join(", ")}`);
    }
  }
  if (!checked) problems.push("no case lists a scan rule");
  console.log(problems.length ? `FAIL\n  - ${problems.join("\n  - ")}` : `PASS ${checked} cases checked with behavior-scan`);
  process.exit(problems.length ? 1 : 0);
}

const [a, b] = process.argv.slice(2);
if (a === "--self-test") selfTest();
else if (a && b) {
  const failures = check(a, readFileSync(b, "utf8"));
  console.log(failures.length ? `KALDI ${failures.join(", ")}` : "GEÇTİ");
  process.exit(failures.length ? 1 : 0);
} else {
  console.error("usage: node scan-check.mjs <case-dir> <answer.md> | --self-test");
  process.exit(2);
}
