#!/usr/bin/env node
// Motion check for Tailkits UI pages (SKILL.md step 7). No dependencies.
//
//   node motion-check.mjs <file or directory> [...]
//
// Scans .html .htm .jsx .tsx .vue .astro .svelte .css files (directories recursively,
// skipping node_modules, .next, dist, build). Exit 1 when there are errors.
//
// Errors:
//   - an animate-* class (Tailwind keyframe animation) with no motion-safe: prefix and
//     no motion-reduce: escape in the same class list
//   - @keyframes that animate layout properties (width, height, top, left, ...)
//   - CSS animation/transition declarations in a stylesheet when no scanned file has a
//     prefers-reduced-motion rule (Tailkits tokens already include one)
// Warnings:
//   - literal durations / easings (duration-300, ease-in-out, cubic-bezier(...)) where a
//     --tk- token exists
//   - transition-all (prefer transition-colors / transition-transform / transition-opacity)
//   - infinite animations (need a pause control when they run longer than 5 s)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const EXT = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".astro", ".svelte", ".css"]);
const SKIP = new Set(["node_modules", ".next", "dist", "build", ".git", ".astro", ".svelte-kit"]);
const LAYOUT = /^(width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|inset|margin[\w-]*|padding[\w-]*)$/;

const files = [];
const walk = (p) => {
  const st = statSync(p);
  if (st.isDirectory()) {
    for (const f of readdirSync(p)) if (!SKIP.has(f)) walk(join(p, f));
  } else if (EXT.has(extname(p))) files.push(p);
};
const args = process.argv.slice(2);
if (!args.length) {
  console.error("usage: motion-check.mjs <file or directory> [...]");
  process.exit(2);
}
for (const a of args) walk(a);

const errors = [];
const warnings = [];
const lineOf = (text, index) => text.slice(0, index).split("\n").length;
let hasReducedMotion = false;
const cssWithMotion = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (/prefers-reduced-motion/.test(text)) hasReducedMotion = true;

  // class lists: class="..." className="..." className={"..."} and template literals
  for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*(?:\{\s*)?(["'`])([\s\S]*?)\1/g)) {
    const list = m[2];
    const at = `${file}:${lineOf(text, m.index)}`;
    const tokens = list.split(/\s+/).filter(Boolean);
    const anim = tokens.filter((t) => /(^|:)animate-(?!none\b)/.test(t));
    const guarded = (t) => /(^|:)motion-safe:/.test(t);
    const escape = tokens.some((t) => /motion-reduce:/.test(t));
    for (const t of anim) if (!guarded(t) && !escape) errors.push(`${at}  "${t}" runs under prefers-reduced-motion: use motion-safe:${t.replace(/^.*?animate-/, "animate-")} or add motion-reduce:animate-none`);
    for (const t of tokens) {
      if (/(^|:)duration-(\d+|\[[^\]]+\])$/.test(t)) warnings.push(`${at}  "${t}": use duration-(--tk-duration-fast|base|slow)`);
      if (/(^|:)ease-(in|out|in-out|linear|\[[^\]]+\])$/.test(t)) warnings.push(`${at}  "${t}": use ease-tk-standard / ease-tk-emphasized / ease-tk-exit`);
      if (/(^|:)transition-all$/.test(t)) warnings.push(`${at}  "${t}": transition only what changes (transition-colors, transition-transform, transition-opacity)`);
      if (/(^|:)animate-\[[^\]]*infinite/.test(t)) warnings.push(`${at}  "${t}": infinite animation needs a pause control if it runs longer than 5 s`);
    }
  }

  // CSS (stylesheets and <style> blocks)
  for (const kf of text.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?)\}\s*\}/g)) {
    for (const prop of new Set([...kf[2].matchAll(/([\w-]+)\s*:/g)].map((d) => d[1]))) {
      if (LAYOUT.test(prop)) errors.push(`${file}:${lineOf(text, kf.index)}  @keyframes ${kf[1]} animates "${prop}": animate transform or opacity instead`);
    }
  }
  for (const d of text.matchAll(/(?:^|[;{\s])(animation(?:-duration|-timing-function)?|transition(?:-duration|-timing-function)?)\s*:\s*([^;}]+)/g)) {
    const at = `${file}:${lineOf(text, d.index)}`;
    if (extname(file) === ".css" || /<style/.test(text)) cssWithMotion.push(at);
    if (/\d+m?s/.test(d[2]) && !/var\(--tk-/.test(d[2])) warnings.push(`${at}  ${d[1]}: ${d[2].trim()}: use var(--tk-duration-*)`);
    if (/cubic-bezier\(|ease-in-out|\bease\b/.test(d[2]) && !/var\(--tk-/.test(d[2])) warnings.push(`${at}  ${d[1]}: use var(--tk-ease-*) instead of a literal easing`);
    if (/\binfinite\b/.test(d[2])) warnings.push(`${at}  infinite animation needs a pause control if it runs longer than 5 s`);
  }
}
if (cssWithMotion.length && !hasReducedMotion) {
  errors.push(`${cssWithMotion[0]}  CSS animations/transitions but no prefers-reduced-motion rule in the scanned files (import the Tailkits tokens or add one)`);
}

for (const e of errors) console.log(`error   ${e}`);
for (const w of warnings) console.log(`warning ${w}`);
console.log(`\nmotion-check: ${files.length} files, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
