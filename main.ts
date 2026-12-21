import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(destination, { recursive: true });
for (const tree of ['game', 'screenshots']) {
  cpSync(join(source, tree), join(destination, tree), { recursive: true });
}
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
// buildDossier has a wider library ceiling than this flight competition.
const dossierBytes = Buffer.byteLength(dossier);
const competitionLimit = 1_572_864;
if (dossierBytes > competitionLimit) {
  throw new Error(`Flight dossier exceeds the competition limit: ${dossierBytes} bytes`);
}
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log(`Skyward Rescue dossier written (${dossierBytes} bytes)`);
