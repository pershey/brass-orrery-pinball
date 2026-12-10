// Brass Orrery: the entry's program (Node 22, standard library only, no network).
// It hands the game in: copies game/ and screenshots/ from this repository to the output directory and
// writes dossier.json there with the kit's own library, vendor/makefun-game.ts, unchanged.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The grader runs it twice and compares the bytes, so it only copies files and builds the dossier from them:
// no clock, no random numbers, nothing generated.

import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's limits: the dossier text is cut at 160 KiB, and an entry over any other cap is refused.
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies one of the repository's directories to the output, file for file. */
function handIn(directory: string): number {
  const target = join(output, directory);
  mkdirSync(target, { recursive: true });
  cpSync(join(repository, directory), target, { recursive: true });
  return readdirSync(target, { recursive: true }).length;
}

function main(): void {
  mkdirSync(output, { recursive: true });
  const gameEntries = handIn('game');
  const screenshots = handIn('screenshots');
  try {
    const dossier = buildDossier(output, GATE_CAPS);
    writeFileSync(join(output, 'dossier.json'), dossier);
    console.log(`Brass Orrery handed in: ${gameEntries} game entries, ${screenshots} screenshots, dossier ${dossier.length} bytes`);
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    console.error(`main.ts: no dossier.json written: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
