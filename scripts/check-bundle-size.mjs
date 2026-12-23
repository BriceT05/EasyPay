// Vérifie le budget NFR-01 : JavaScript initial de 200 Ko gzip au maximum,
// hors pages chargées à la demande. À lancer après « pnpm build ».
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMIT_KB = Number(process.env.JS_BUDGET_KB ?? 200);
const dist = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('index.html', dist), 'utf8');
const files = new Set([...html.matchAll(/(?:src|href)="\/([^"]+\.js)"/g)].map((match) => match[1]));

if (files.size === 0) {
  console.error('Aucun fichier JavaScript trouvé dans dist/index.html.');
  process.exit(1);
}

let bytes = 0;
for (const file of files) bytes += gzipSync(readFileSync(new URL(file, dist))).length;

const size = bytes / 1000;
console.log(`JavaScript initial : ${size.toFixed(1)} Ko gzip (limite : ${LIMIT_KB} Ko).`);
if (size > LIMIT_KB) process.exit(1);
