// Lullock entry: copies game/ and screenshots/ into the output directory and
// writes /output/dossier.json via the house library in vendor/makefun-game.ts.
// Node 22 standard library only, no install, no build step. Deterministic:
// the same repo always produces byte-identical output.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = resolve(import.meta.dirname);
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Jangan pernah hapus direktori output itu sendiri: di grader /output adalah
// volume mount milik root dan rmSync atasnya gagal EACCES. Kosongkan isinya saja.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

for (const name of ['game', 'screenshots']) {
  const src = join(repoDir, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ in repo ${repoDir}`);
  cpSync(src, join(outDir, name), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier written: ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
