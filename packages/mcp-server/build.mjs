import * as esbuild from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const rootDir = dirname(fileURLToPath(import.meta.url));

await esbuild.build({
  entryPoints: [resolve(rootDir, 'src/index.ts')],
  bundle: true,
  outfile: resolve(rootDir, 'dist/index.cjs'),
  format: 'cjs',
  platform: 'node',
  target: 'node18',
  external: ['@ast-grep/napi'],
  sourcemap: true,
});

console.log('MCP server built to dist/index.cjs');
