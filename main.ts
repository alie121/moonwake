// main.ts — hand-in program for MOONWAKE (best-fishing-game-20261213-1200).
// Node standard library only. Copies game/ and screenshots/ into the output
// directory and writes dossier.json with buildDossier from vendor/makefun-game.ts.
// Copy-only: no generation, no randomness, no timestamps. It never deletes the
// output directory itself — it copies only the children of each source folder.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyChildren(srcDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  cpSync(srcDir, destDir, { recursive: true });
}

function main() {
  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc)) throw new Error('game/ is missing from the repository');
  if (!existsSync(shotsSrc)) throw new Error('screenshots/ is missing from the repository');
  mkdirSync(outDir, { recursive: true });
  copyChildren(gameSrc, join(outDir, 'game'));
  copyChildren(shotsSrc, join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('MOONWAKE handed in: ' + outDir + ' (game/ + screenshots/ + dossier.json)');
}

main();
