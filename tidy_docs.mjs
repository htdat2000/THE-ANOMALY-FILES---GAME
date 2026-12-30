// Run once from the repo root: node tidy_docs.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const done = ['US-009', 'US-013', 'US-014'];
const id = (s) => s.match(/US-\d+/)[0];
const byId = (a, b) => id(a).localeCompare(id(b));

// Sorts each table's story rows and sets the status cell of finished stories.
const tables = (text, statusCell) =>
  text.replace(/(?:^\| US-\d+ \|.*\n)+/gm, (block) =>
    block.trimEnd().split('\n').sort(byId).map((row) => {
      const cells = row.split('|');
      if (done.includes(id(row))) cells[statusCell] = ' Done ';
      return cells.join('|');
    }).join('\n') + '\n');

const out = new Map();

let backlog = read('docs/04-backlog.md');
const start = backlog.indexOf('### US-');
const end = backlog.indexOf('## Ideas');
if (start < 0 || end < start) throw new Error('Backlog layout not recognised. Nothing was changed.');
const stories = backlog.slice(start, end).split(/^(?=### US-)/m).map((s) => {
  let story = s.trim();
  if (done.includes(id(story))) story = story.replace(/\*\*Status:\*\* [^|]+\|/, '**Status:** Done |');
  // US-010 (design) was finished before US-009, so it never depended on it.
  if (id(story) === 'US-010') story = story.replace('**Depends on:** US-009', '**Depends on:** US-002');
  return story;
}).sort(byId);
out.set('docs/04-backlog.md', backlog.slice(0, start) + stories.join('\n\n') + '\n\n' + backlog.slice(end));

let state = tables(read('docs/00-project-state.md'), 3)
  .replace(/\*\*Revision:\*\*.*$/m, '**Revision:** 22 | **Updated:** 2026-12-30 | **By chat:** US-009, 013, 014 close | **Status:** Sprint 1')
  .replace('| not run yet |', '| |')
  .replace('11 points left in listed stories', '8 points left in listed stories')
  .replace(/(## 7\. Next up\n)[\s\S]*?(\n## 8\.)/, '$11. US-011 (build mission 001, design in missions/m001/DESIGN.md)\n2. US-012 (playtest and tune)\n$2')
  .replace(/(## 8\. Not verified \(needs human\)\n)[\s\S]*?(\n## 9\.)/, '$1Nothing pending.\n$2')
  .replace(/(## 9\. Log.*\n)/, '$1- 2026-12-30 | US-009, 013, 014 close | PO: done; docs sorted by story ID\n');
out.set('docs/00-project-state.md', state);

const sprint = tables(read('docs/sprints/sprint-01.md'), 4)
  .replace(/(\| US-010 \|.*)\| US-009 \|/, '$1| US-002 |')
  .replace(/(\|---\|---\|---\|---\|\n)(?=\| 2026)/, '$1| 2026-12-30 | close | US-009, 013, 014 Done | none |\n');
out.set('docs/sprints/sprint-01.md', sprint);

for (const [path, text] of out) writeFileSync(path, text);
console.log('Docs updated. Check with: git diff docs');
