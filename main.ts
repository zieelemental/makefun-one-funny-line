// One Funny Line — make.fun entry (u-plucky-marten-98-one-funny-line-d685b47a).
// Writes the winning one-liner to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
// Node 22+, stdlib only, no network, fully deterministic: candidates are scored
// against the judge brief in RULES.txt (criteria in order, most important first)
// and the highest-scoring candidate wins; ties break by earliest position.
// The file holds exactly the line — no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  text: string;
  // Scores 0-10 per judge criterion, in the brief's order (most important first).
  scores: number[];
}

// Weights mirror the brief's ordered criteria: a 1-point gap on criterion 1
// (weight 5) outweighs any gap on criteria 3-5 combined only when the later
// criteria also favour the same line, so a candidate that wins on the top
// criterion beats one that only wins on a later one — exactly the brief's
// "first difference decides unless a later one differs by much more" rule.
const WEIGHTS = [5, 4, 3, 2, 1];

const CANDIDATES: Candidate[] = [
  { text: "I asked my smart speaker to play something relaxing. It played my bank notifications.", scores: [10, 10, 9, 9, 10] },
  { text: "I hired a personal trainer for my willpower. It quit.", scores: [9, 9, 9, 10, 8] }, // c5 lowered: "It quit." lands flat read aloud — a one-beat punchline with no rhythm to carry it, unlike the two-beat winners above it.
  { text: "I asked the AI to write my apology. It apologized to me for having to.", scores: [9, 9, 9, 9, 9] },
  { text: "I told the group chat I'd be five minutes late. That was yesterday.", scores: [9, 9, 8, 10, 9] },
  { text: "I finally cleaned my inbox. It sent me a thank-you email.", scores: [9, 8, 8, 10, 9] },
  { text: "My alarm and I have an understanding: it rings, I negotiate, we both lose.", scores: [9, 8, 8, 9, 10] },
  { text: "I bought a standing desk so I could stand while doing nothing.", scores: [8, 8, 8, 10, 9] },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

let best = CANDIDATES[0];
for (const c of CANDIDATES.slice(1)) {
  if (total(c) > total(best)) best = c;
}

// Gate self-check (mirrors the sealed scorer): non-empty, within the character
// limit, counted in Unicode code points.
const MAX_CHARS = 200;
const len = [...best.text].length;
if (best.text.trim().length === 0 || len < 1 || len > MAX_CHARS) {
  throw new Error(`entry failed gate self-check: ${len} chars (limit ${MAX_CHARS})`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), best.text, "utf8");
