// Every field peek knows: its name, its type and a title. Each module
// file declares the fields it adds in an exported FIELDS table; this
// file gathers them, so a filter can check a field's name and type
// before it reads a single packet.
//
// Types: uint int bool ipv4 ipv6 ether string bytes proto (present or
// not), and time (frame.time_epoch, BigInt nanoseconds). `hex: n`
// prints a number as n hex digits, as Wireshark shows that field.

import { fileURLToPath } from 'node:url';

const SOURCES = [
  'layers', 'checksum', 'ipfrag', 'conv', 'dns', 'http', 'gauge',
];

// region: FIELDS
export const FIELDS = await gather(SOURCES);

async function gather(names) {
  const all = {};
  for (const name of names) {
    const module = await optionalImport(`./${name}.mjs`);
    Object.assign(all, module?.FIELDS ?? {});
  }
  return all;
}
// endregion: FIELDS

// Imports a module of this folder, or returns null when the file does
// not exist yet: a later lesson's file. Any other failure is real and
// is thrown, including a missing file that this module imports.
export async function optionalImport(path) {
  const url = new URL(path, import.meta.url);
  try {
    return await import(url);
  } catch (error) {
    const missing = error.code === 'ERR_MODULE_NOT_FOUND';
    const here = error.message.includes(fileURLToPath(url));
    if (missing && here) return null;
    throw error;
  }
}
