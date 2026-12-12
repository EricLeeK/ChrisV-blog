import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const maximumLines = 500;
const sourceExtension = /\.(?:astro|css|[cm]?[jt]sx?)$/;
const root = new URL('../', import.meta.url);

for (const directory of ['src/', 'scripts/', 'tests/']) {
  const folder = new URL(directory, root);
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !sourceExtension.test(entry.name)) continue;

    const file = join(entry.parentPath, entry.name);
    const source = readFileSync(file, 'utf8');
    const lines = source === '' ? 0 : source.replace(/(?:\r\n|\n|\r)$/, '').split(/\r\n|\n|\r/).length;
    if (lines <= maximumLines) continue;

    console.error(`${relative(process.cwd(), file)}: ${lines} lines (maximum ${maximumLines})`);
    process.exitCode = 1;
  }
}
