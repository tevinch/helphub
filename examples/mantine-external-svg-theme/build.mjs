import { build } from 'esbuild';
import { rm, mkdir, cp } from 'node:fs/promises';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await build({ entryPoints:['src/client.tsx'], bundle:true, outdir:'dist', format:'esm', minify:true, jsx:'automatic' });
await build({ entryPoints:['src/render.tsx'], bundle:true, outfile:'dist/render.mjs', platform:'node', format:'esm', packages:'external', jsx:'automatic' });
await cp('public/scene.svg', 'dist/scene.svg');
