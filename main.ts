// STITCHWORK CUP hand-in program (Node 22, standard library only).
// Copies the static soccer game (game/) and its screenshots (screenshots/) into the output directory,
// then writes dossier.json with the kit's vendored buildDossier, so the judge reads exactly what ships here.
// The grader's output directory is /output; MAKEFUN_OUTPUT_DIR stands in for it on a local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's limits: 160 KiB of source text for the judge, 4 screenshots of at most 256 KiB,
// and game/'s own caps on files, bytes and path length.
const scorerCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies the playable pitch and the maker's screenshots beside each other in the output directory. */
function copyMatchFiles(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
}

/** Writes the dossier the judge reads; a refusal is printed and the run exits 1 rather than handing in a half entry. */
function writeJudgeDossier(): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, scorerCaps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: Stitchwork Cup's dossier was refused: ${err.message}`);
    process.exitCode = 1;
  }
}

copyMatchFiles();
writeJudgeDossier();
