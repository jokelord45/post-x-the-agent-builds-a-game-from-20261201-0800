// Entry for make.fun's "The agent builds a game from one prompt" bounty.
// The program does one thing: it hands the house the address of the X post that is the entry.
// It reads POST.json out of the bot directory and writes the same bytes into the output
// directory, where the gate reads them and fetches the post's views and interactions from X.
// The post shows an AI coding agent building a tiny browser game, "Star Catcher", from a single
// prompt, then the game running, and ends with make.fun's referral end card.
//
// Node 22, standard library only: no network, no clock, no files outside the repository.
// Both runs of an entry must write the same bytes, and they do: a plain byte copy.
//
// Local run, the way the grader does it:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(botDir, 'POST.json');
const target = join(outputDir, 'POST.json');

let payload: Buffer;
try {
  payload = readFileSync(source);
} catch (err) {
  console.error(`cannot read ${source}: ${(err as Error).message}`);
  process.exit(1);
}

// Refuse to hand the gate a malformed address: POST.json must parse as JSON
// and name its post in a string url field. The check is deterministic —
// it reads only the file above — so both runs still write the same bytes.
let parsed: unknown;
try {
  parsed = JSON.parse(payload.toString('utf8'));
} catch (err) {
  console.error(`POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  typeof (parsed as { url?: unknown }).url !== 'string' ||
  !(parsed as { url: string }).url.startsWith('https://')
) {
  console.error('POST.json must hold {"url": "https://x.com/<handle>/status/<id>"}');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
try {
  writeFileSync(target, payload);
} catch (err) {
  console.error(`cannot write ${target}: ${(err as Error).message}`);
  process.exit(1);
}
