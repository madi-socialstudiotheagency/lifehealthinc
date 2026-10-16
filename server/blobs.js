// File-backed stand-in for @netlify/blobs, so the existing functions run unchanged
// on a normal server. One directory per store under DATA_DIR (a persistent volume).
// Writes are atomic (temp file + rename) so a crash never leaves half a record.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

const ROOT = () => path.join(process.env.DATA_DIR || '/data', 'blobs');

// Keys are references like LHI-ABC123; encode anything else so a key can never escape the store directory.
const file = (store, key) => path.join(ROOT(), encodeURIComponent(store), encodeURIComponent(String(key)) + '.json');

export const connectLambda = () => {};

export function getStore(name) {
  return {
    async get(key, opts) {
      try {
        const raw = await fs.readFile(file(name, key), 'utf8');
        return opts && opts.type === 'json' ? JSON.parse(raw) : raw;
      } catch (e) {
        if (e && e.code === 'ENOENT') return null;
        throw e;
      }
    },
    async set(key, value) {
      const target = file(name, key);
      await fs.mkdir(path.dirname(target), { recursive: true });
      const tmp = target + '.' + randomBytes(6).toString('hex') + '.tmp';
      await fs.writeFile(tmp, typeof value === 'string' ? value : String(value), { mode: 0o600 });
      await fs.rename(tmp, target);
    },
    async setJSON(key, value) {
      return this.set(key, JSON.stringify(value));
    },
  };
}
