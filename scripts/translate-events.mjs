#!/usr/bin/env node
/**
 * translate-events.mjs — Genera borradores es.json en batches.
 * Uso: node scripts/translate-events.mjs --limit 50 --provider mock
 * Provider mock: prefija "ES:" sin llamar API (para PoC). Para LLM real, set TRANSLATE_PROVIDER=openai y OPENAI_API_KEY.
 * Preserva HTML en fullArticle y checkpoint en scripts/.translate-checkpoint.json
 */
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(import.meta.dirname ? path.dirname(new URL(import.meta.url).pathname) : process.cwd());
const PROJECT_ROOT = path.resolve(ROOT, '..');
const EVENTS_PATH = path.join(PROJECT_ROOT, 'src/data/events.json');
const ES_PATH = path.join(PROJECT_ROOT, 'src/i18n/content/es.json');
const CHECKPOINT_PATH = path.join(ROOT, '.translate-checkpoint.json');

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { limit: 50, provider: process.env.TRANSLATE_PROVIDER || 'mock', dryRun: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--limit' && args[i+1]) opts.limit = parseInt(args[i+1], 10);
    if (args[i] === '--provider' && args[i+1]) opts.provider = args[i+1];
    if (args[i] === '--dry-run') opts.dryRun = true;
  }
  return opts;
}

function mockTranslate(text) {
  if (!text) return text;
  // Prefijo simple para draft, preserva tags
  return `ES: ${text}`;
}

async function llmTranslate(text, provider) {
  if (provider === 'mock' || !text) return mockTranslate(text);
  // Placeholder para LLM real — por ahora fallback a mock para no requerir API key en CI
  console.warn(`[translate] provider=${provider} no implementado, usando mock`);
  return mockTranslate(text);
}

async function main() {
  const { limit, provider, dryRun } = parseArgs();
  console.log(`[translate] provider=${provider} limit=${limit} dryRun=${dryRun}`);

  const events = JSON.parse(fs.readFileSync(EVENTS_PATH, 'utf-8'));
  const esJson = fs.existsSync(ES_PATH) ? JSON.parse(fs.readFileSync(ES_PATH, 'utf-8')) : {};
  let checkpoint = { lastIndex: -1 };
  if (fs.existsSync(CHECKPOINT_PATH)) {
    try { checkpoint = JSON.parse(fs.readFileSync(CHECKPOINT_PATH, 'utf-8')); } catch {}
  }

  // Ordenar por year para batches deterministas
  const sorted = [...events].sort((a,b) => a.year - b.year);
  let translated = 0;
  let lastIdx = checkpoint.lastIndex;

  for (let i = checkpoint.lastIndex + 1; i < sorted.length && translated < limit; i++) {
    const ev = sorted[i];
    if (esJson[ev.id]) continue; // ya traducido
    // Generar borrador
    const title = await llmTranslate(ev.title, provider);
    const description = await llmTranslate(ev.description, provider);
    const fullArticle = ev.fullArticle ? await llmTranslate(ev.fullArticle, provider) : undefined;
    esJson[ev.id] = {
      title,
      description,
      ...(fullArticle ? { fullArticle } : {}),
      _status: 'draft'
    };
    translated++;
    lastIdx = i;
    console.log(`  + ${ev.id} (${ev.slug}) -> ${title.slice(0,40)}...`);
    // pequeño delay para no saturar si fuera API real
    await new Promise(r => setTimeout(r, 10));
  }

  console.log(`[translate] batch done: ${translated} new drafts, lastIndex=${lastIdx}`);

  if (dryRun) {
    console.log('[translate] dryRun, no escribe');
    return;
  }

  // Escribir es.json ordenado por id
  const ordered = Object.keys(esJson).sort().reduce((acc,k)=>{acc[k]=esJson[k]; return acc;},{});
  fs.writeFileSync(ES_PATH, JSON.stringify(ordered, null, 2) + '\n', 'utf-8');
  fs.writeFileSync(CHECKPOINT_PATH, JSON.stringify({ lastIndex: lastIdx, updatedAt: new Date().toISOString() }, null, 2), 'utf-8');
  console.log(`[translate] escrito ${ES_PATH} (${Object.keys(ordered).length} entradas)`);
}

main().catch(e => { console.error(e); process.exit(1); });
