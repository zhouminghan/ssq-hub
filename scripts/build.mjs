#!/usr/bin/env node
// Build a minified, deployable copy of web/ into dist/.
// The repository keeps readable source under web/; this script produces the
// compressed artifact that GitHub Pages serves.
import { build } from 'esbuild';
import {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const src = join(root, 'web');
const out = join(root, 'dist');

function walk(dir, exts, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, exts, files);
    else if (exts.some((ext) => name.endsWith(ext))) files.push(full);
  }
  return files;
}

rmSync(out, { recursive: true, force: true });
cpSync(src, out, {
  recursive: true,
  filter(source) {
    return source !== join(src, 'index.html')
      && !source.startsWith(join(src, 'js'))
      && !source.startsWith(join(src, 'css'));
  },
});

const jsFiles = walk(join(src, 'js'), ['.js']);
const cssFiles = walk(join(src, 'css'), ['.css']);

await build({
  entryPoints: jsFiles,
  outdir: join(out, 'js'),
  outbase: join(src, 'js'),
  format: 'esm',
  minify: true,
  bundle: false,
  target: 'es2022',
  logLevel: 'silent',
});

await build({
  entryPoints: cssFiles,
  outdir: join(out, 'css'),
  outbase: join(src, 'css'),
  minify: true,
  logLevel: 'silent',
});

const html = readFileSync(join(src, 'index.html'), 'utf8')
  .split('\n')
  .map((line) => line.trimStart())
  .join('\n')
  .replace(/\n{3,}/g, '\n\n');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), html);
