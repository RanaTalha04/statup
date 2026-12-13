// Computes the APK's SHA-256 and writes it to src/build-info.json.
// Usage: node scripts/checksum.mjs [path-to-apk] [version] [build]
import { createHash } from 'node:crypto';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const apk = process.argv[2] ?? `${root}public/downloads/statup.apk`;
const infoPath = `${root}src/build-info.json`;
const info = JSON.parse(readFileSync(infoPath, 'utf8'));

const bytes = readFileSync(apk);
info.sha256 = createHash('sha256').update(bytes).digest('hex');
info.sizeBytes = statSync(apk).size;
info.builtAt = new Date().toISOString();
if (process.argv[3]) info.version = process.argv[3];
if (process.argv[4]) info.build = process.argv[4];

writeFileSync(infoPath, JSON.stringify(info, null, 2) + '\n');
console.log(`${apk}\nsha256 ${info.sha256}`);
