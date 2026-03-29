/**
 * Boulder state wrapper for hook scripts.
 * Imports from bundled shared lib (self-contained plugin).
 *
 * Path: scripts/lib/boulder.mjs -> ../../lib/shared/boulder/index.js
 */

import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pluginRoot = resolve(__dirname, '../..');

let _boulderMod = null;

async function getBoulderMod() {
  if (_boulderMod) return _boulderMod;
  try {
    const boulderPath = resolve(pluginRoot, 'lib/shared/boulder/index.js');
    _boulderMod = await import(pathToFileURL(boulderPath).href);
    return _boulderMod;
  } catch (err) {
    process.stderr.write(`[oh-my-claudeagent] Failed to load boulder module: ${err.message}\n`);
    return null;
  }
}

export async function readBoulder(cwd = process.cwd()) {
  const mod = await getBoulderMod();
  if (!mod) return null;
  return mod.readBoulderState(cwd);
}

export async function writeBoulder(cwd = process.cwd(), state) {
  const mod = await getBoulderMod();
  if (!mod) return;
  mod.writeBoulderState(cwd, state);
}

export async function getPlanProgress(planPath) {
  const mod = await getBoulderMod();
  if (!mod) return null;
  return mod.getPlanProgress(planPath);
}

export async function readSessionState(cwd = process.cwd(), sessionId) {
  const mod = await getBoulderMod();
  if (!mod) return null;
  return mod.readSessionState(cwd, sessionId);
}

export async function writeSessionState(cwd = process.cwd(), sessionId, data) {
  const mod = await getBoulderMod();
  if (!mod) return;
  mod.writeSessionState(cwd, sessionId, data);
}
