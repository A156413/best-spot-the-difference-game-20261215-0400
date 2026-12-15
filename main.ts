// Twin Lanterns — spot the difference. Entry point (Node 22, standard library
// only): copies this repository's game/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun library,
// which is the summary the judge reads. The game itself is plain static files
// under game/ (index.html plus ES modules, procedural canvas art, no network).
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    serve game/ with any static server and open index.html.

import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Locate the repository without relying on the working directory: the grader
// runs `node /bot/main.ts` from cwd=/ with the repo mounted read-only at
// MAKEFUN_BOT_DIR, so prefer that when it holds the game, else this file's dir.
const botDir = process.env.MAKEFUN_BOT_DIR;
const fileDir = fileURLToPath(new URL('.', import.meta.url));
const repoDir = botDir !== undefined && existsSync(join(botDir, 'game')) ? botDir : fileDir;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces: dossier text budget, at most 4 screenshots of
// at most 256 KiB each, and the game tree's file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Copy a tree by writing fresh files instead of cpSync: the source mount is
// read-only (files 0444, dirs 0555) and cpSync carries those modes across,
// leaving the copies unwritable. Fresh writes land as 0644 files in 0755 dirs
// owned by this process, whatever the source modes were.
function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true, mode: 0o755 });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = join(src, entry.name);
    const to = join(dst, entry.name);
    if (entry.isDirectory()) {
      copyTree(from, to);
    } else if (entry.isFile()) {
      writeFileSync(to, readFileSync(from), { mode: 0o644 });
      chmodSync(to, 0o644);
    }
  }
  chmodSync(dst, 0o755);
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoDir, 'game'), join(outputDir, 'game'));
if (existsSync(join(repoDir, 'screenshots'))) {
  copyTree(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));
} else {
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true, mode: 0o755 });
}

try {
  const dossier = buildDossier(outputDir, caps);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossier, { mode: 0o644 });
  chmodSync(dossierPath, 0o644);
  console.log(`dossier.json written: ${dossier.length} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Outputs are collected by another user than the one running this program, so
// leave everything this program created world-readable. Never chmod the
// output directory itself: the grader creates it owned by another user, so
// chmod on it fails with EPERM for the unprivileged runner (that was the
// round-1 run_completes failure). Only the entries inside are ours to chmod,
// and even those are best-effort — a cosmetic chmod must not fail the run.
function makeReadable(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    try {
      if (statSync(path).isDirectory()) {
        chmodSync(path, 0o755);
        makeReadable(path);
      } else {
        chmodSync(path, 0o644);
      }
    } catch {
      // Owned by someone else or already gone: leave it as it is.
    }
  }
}
makeReadable(outputDir);
