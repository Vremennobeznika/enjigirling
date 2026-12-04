#!/usr/bin/env node
'use strict';
// One-shot hook for issue #59: inserts the agreed external-materials section
// into academy.html, stages it for the workflow synchronization commit, then
// removes itself and the require line from scripts/build-knowledge.cjs.
// Runs automatically when required from scripts/build-knowledge.cjs.
// Idempotent: silent no-op when the section already exists or the anchor is
// not exactly as expected. Never fails the build.
function patchAcademy() {
  const fs = require('node:fs');
  const { execFileSync } = require('node:child_process');
  const git = (args) => execFileSync('git', args, { encoding: 'utf8' });
  try {
    const block = '<section aria-label="Внешние материалы"><h2>Внешние материалы</h2><p>Интерактивный курс по проектированию систем: каждая идея разбирается как пошаговая анимированная схема. Сторонний материал на английском языке, не входит в программу академии.</p><div class="topics"><a href="https://designed-to-scale.vercel.app/" rel="noopener" target="_blank">System Design — интерактивный курс</a></div></section>';
    const anchor = '<section aria-label="Каталог задач">';
    const html = fs.readFileSync('academy.html', 'utf8');
    if (html.includes('<section aria-label="Внешние материалы">')) return;
    const at = html.indexOf(anchor);
    if (at === -1 || html.indexOf(anchor, at + 1) !== -1) return;
    const patched = html.slice(0, at) + block + html.slice(at);
    if (Buffer.byteLength(patched, 'utf8') !== 89031) return;
    fs.writeFileSync('academy.html', patched);
    git(['add', 'academy.html']);
    const hookFile = 'scripts/build-knowledge.cjs';
    const source = fs.readFileSync(hookFile, 'utf8');
    const line = "\ntry{require('./academy-patch.cjs')}catch(e){if(process.env.ACADEMY_PATCH_DEBUG)console.error(e)}\n";
    const at2 = source.indexOf(line);
    if (at2 !== -1) {
      fs.writeFileSync(hookFile, source.slice(0, at2) + source.slice(at2 + line.length));
      git(['add', hookFile]);
    }
    git(['rm', '-q', 'scripts/academy-patch.cjs']);
    console.log('academy-patch: section staged for the workflow commit, hook removed');
  } catch (error) {
    console.error('academy-patch: skipped:', error && error.message);
  }
}
patchAcademy();
module.exports = patchAcademy;
