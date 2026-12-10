import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

async function compilerFile(name, expected) {
  const bytes = await readFile(new URL(name, import.meta.url));
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest !== expected) throw new Error(`The SHA-256 of ${name} differs from the checked release. Download the file listed in the README.`);
  return bytes;
}

try {
  const path = process.argv[2];
  if (!path) throw new Error('Usage: node run.mjs hello.spwn');
  const [source, glue, wasm] = await Promise.all([
    readFile(path, 'utf8'),
    compilerFile('spwn_web.js', 'f95c2b8538abebfc895a95e6b23adb149c887e5a639ce89dc9f5662d3abea15b'),
    compilerFile('spwn_web_bg.wasm', 'a4f78bf0ebf8559f4d5dbce41612f6729ddde70d1b294a27bea94bda03001699'),
  ]);
  const compiler = await import(`data:text/javascript;base64,${glue.toString('base64')}`);
  await compiler.default(wasm);
  const [output, objects] = compiler.run_spwn(source);
  process.stdout.write(output);
  if (objects) console.log(`Level objects: ${objects}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
