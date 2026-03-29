import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  outfile: 'dist/index.mjs',
  format: 'esm',
  platform: 'node',
  target: 'node18',
  external: ['@oh-my-claudeagent/shared'],
  sourcemap: true,
});

console.log('CLI built to dist/index.mjs');
