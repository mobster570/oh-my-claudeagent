import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  outfile: 'dist/index.cjs',
  format: 'cjs',
  platform: 'node',
  target: 'node18',
  external: ['@ast-grep/napi'],
  sourcemap: true,
});

console.log('MCP server built to dist/index.cjs');
