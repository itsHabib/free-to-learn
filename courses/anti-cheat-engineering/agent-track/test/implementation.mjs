import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function implementation(rung) {
  const name = `rung-${rung}.mjs`;
  const candidate = process.env.AGENT_TRACK_SRC;
  return import(candidate ? pathToFileURL(resolve(candidate, name)) : new URL(`../src/reference/${name}`, import.meta.url));
}
