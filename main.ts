// Turkey Run hand-in (Node 22, standard library only).
//
// The game is plain static files in game/ — index.html plus ES modules,
// drawn and sounded entirely in code, no network anywhere. This program
// is the entry's hand-in: it stages game/ and screenshots/ into the
// output directory and writes dossier.json there with the vendored
// make.fun library, so the sealed scorer and the judge read exactly the
// files the player plays.
//
// Play it locally first: `node serve.ts`, then open http://localhost:8080.
// Hand it in outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the whole game, then the screenshots beside it.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The dossier is byte for byte what buildDossier writes from the staged
// files, under the scorer's own caps: at most 4 screenshots of 256 KiB,
// at most 993 game files totalling 48 MiB, paths under 1000 bytes, and
// the 160 KiB source-text cap the judge's outline is cut from.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
