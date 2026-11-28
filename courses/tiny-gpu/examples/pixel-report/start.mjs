import {
  constants, copyFileSync, existsSync, mkdirSync,
} from 'node:fs';
import { join } from 'node:path';

const project = process.argv[2] ?? 'project';
if (!existsSync(join(project, 'gpu', 'shader.mjs'))) {
  console.error('Set up a Tiny GPU project first. See the README.');
  process.exit(1);
}

const folder = join(project, 'transfer', 'pixel-report');
mkdirSync(folder, { recursive: true });
for (const name of ['card.asm', 'card-check.mjs']) {
  const source = new URL(name, import.meta.url);
  try {
    copyFileSync(source, join(folder, name), constants.COPYFILE_EXCL);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}
console.log('Your editable shader and tests are in', folder);
