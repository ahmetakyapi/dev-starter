#!/usr/bin/env node
/* Storybook ships its own shell unminified: globals-runtime.js alone is 3.3 MB (697 KB gzipped), the
   largest file a phone downloads before the catalogue opens. Runs after `storybook build`; the module
   exports keep their names, only whitespace, comments and local names shrink. */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { minify } from "vite";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", process.argv[2] ?? "storybook-static");
const files = ["sb-manager", "sb-addons"].flatMap((dir) =>
  readdirSync(path.join(out, dir), { recursive: true }).filter((f) => String(f).endsWith(".js")).map((f) => path.join(out, dir, String(f))),
);
if (!files.length) throw new Error(`minify-shell: no shell files under ${out}`);
const size = (text) => gzipSync(text).length;
let before = 0;
let after = 0;
await Promise.all(
  files.map(async (file) => {
    const source = readFileSync(file, "utf8");
    const { code, errors } = await minify(path.basename(file), source, { module: true });
    if (errors.length) throw new Error(`minify-shell: ${file}: ${errors[0].message}`);
    const [was, now] = [size(source), size(code)];
    if (now < was) writeFileSync(file, code);
    before += was;
    after += Math.min(was, now);
  }),
);
console.log(`minify-shell: ${files.length} files, ${Math.round(before / 1024)} KB → ${Math.round(after / 1024)} KB gzipped`);
