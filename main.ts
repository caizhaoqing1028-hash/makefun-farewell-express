import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
mkdirSync(out, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(root, part), join(out, part), { recursive: true, errorOnExist: true, force: false });
}
const entry = buildDossier(out, {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
});
if (entry.byteLength > 1572864) throw new Error('Dossier exceeds the contest limit');
writeFileSync(join(out, 'dossier.json'), entry);
