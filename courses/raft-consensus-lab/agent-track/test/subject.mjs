// The implementation under test. Defaults to the reference; point RAFT_IMPL at your own module
// (it must export `Node` with the reference's constructor, handle() and outbox contract).
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Node as Reference } from '../src/reference/raft.mjs';

const path = process.env.RAFT_IMPL;
export const Subject = path ? (await import(pathToFileURL(resolve(path)).href)).Node : Reference;
