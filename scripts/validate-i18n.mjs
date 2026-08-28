#!/usr/bin/env node
/**
 * validate-i18n.mjs — Valida cobertura y claves de i18n.
 * Uso: node scripts/validate-i18n.mjs [--strict] [--json]
 * Exit 1 si faltan category/era translations o si cobertura < umbral en strict.
 */
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(import.meta.dirname ? path.dirname(new URL(import.meta.url).pathname) : process.cwd());
const PROJECT_ROOT = path.resolve(ROOT, '..');
const EVENTS_PATH = path.join(PROJECT_ROOT, 'src/data/events.json');
const ES_PATH = path.join(PROJECT_ROOT, 'src/i18n/content/es.json');
const EN_PATH = path.join(PROJECT_ROOT, 'src/i18n/content/en.json');
const ES_DICT = path.join(PROJECT_ROOT, 'src/i18n/dictionaries/es.ts');

function loadJson(p) {
  if (!fs.existsSync(p)) return {};
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function main() {
  const strict = process.argv.includes('--strict');
  const jsonOut = process.argv.includes('--json');
  const events = JSON.parse(fs.readFileSync(EVENTS_PATH, 'utf-8'));
  const es = loadJson(ES_PATH);
  const en = loadJson(EN_PATH);

  const total = events.length;
  const ids = new Set(events.map(e=>e.id));
  const slugs = new Set(events.map(e=>e.slug).filter(Boolean));

  let translated = 0, draft = 0, reviewed = 0, orphan = 0;
  for (const ev of events) {
    const entry = es[ev.id] || (ev.slug && es[ev.slug]);
    if (entry) {
      translated++;
      const st = entry._status;
      if (st === 'draft') draft++;
      else reviewed++; // sin status se cuenta como reviewed (legacy)
    }
  }
  // Orphan keys in es.json que no existen en events
  for (const k of Object.keys(es)) {
    if (!ids.has(k) && !slugs.has(k)) orphan++;
  }

  // Validar categorías y eras (deben estar en es.ts)
  const esDictRaw = fs.readFileSync(ES_DICT, 'utf-8');
  const categories = [...new Set(events.map(e=>e.category))];
  const missingCategories = categories.filter(c => !esDictRaw.includes(`"${c}"`) && !esDictRaw.includes(`'${c}'`));
  // Eras: 3
  const eras = [...new Set(events.map(e=>e.era))];
  const missingEras = eras.filter(e => !esDictRaw.includes(e));

  const coverage = total ? (translated/total*100).toFixed(2) : '0.00';

  const result = {
    total, translated, draft, reviewed, orphan, coverage: `${coverage}%`,
    missingCategories, missingEras,
    esEntries: Object.keys(es).length,
    enEntries: Object.keys(en).length,
  };

  if (jsonOut) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`\n[i18n] Coverage: ${translated}/${total} (${coverage}%) draft:${draft} reviewed:${reviewed} orphan:${orphan}`);
    console.log(`  es.json entries: ${result.esEntries}, en.json: ${result.enEntries}`);
    if (missingCategories.length) console.log(`  ⚠ missingCategories in es.ts: ${missingCategories.join(', ')}`);
    else console.log(`  ✓ all categories covered in es.ts`);
    if (missingEras.length) console.log(`  ⚠ missingEras in es.ts: ${missingEras.join(', ')}`);
    else console.log(`  ✓ all eras covered`);
    if (orphan) console.log(`  ⚠ orphan keys in es.json: ${orphan}`);
  }

  let exit = 0;
  if (orphan > 0) {
    console.error(`[i18n] fail: ${orphan} orphan keys`);
    exit = 1;
  }
  if (missingCategories.length || missingEras.length) {
    console.error(`[i18n] fail: missing category/era translations`);
    exit = 1;
  }
  if (strict && translated < 10) {
    console.error(`[i18n] strict fail: translated ${translated} < 10 (mínimo PoC)`);
    exit = 1;
  }
  process.exit(exit);
}

main();
