#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(scriptDir, '..');
const rootArg = process.argv.find((arg) => arg.startsWith('--root='));
const root = rootArg ? path.resolve(rootArg.slice('--root='.length)) : defaultRoot;
const legacy = process.argv.includes('--legacy');
const HINDI = /[\u0900-\u097F]/;
const LATIN = /[A-Za-z]/;
const translatableAttrs = new Set(['placeholder', 'aria-label', 'title', 'alt', 'data-label']);
const skipTags = new Set(['script', 'style', 'noscript', 'template', 'code', 'pre']);
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return [full];
  });
}

function normalize(value) {
  return String(value ?? '')
    .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&quot;|&#34;|&#x22;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/[\u00A0\u2007\u202F]/g, ' ')
    .replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'")
    .replace(/[‐‑‒–—―]/g, '-').replace(/…/g, '...')
    .replace(/[：]/g, ':').replace(/[，]/g, ',').replace(/[。]/g, '.')
    .normalize('NFC').replace(/\s+/g, ' ').trim();
}

function decodeEntities(value) {
  return String(value ?? '').replace(/&(#(?:x[0-9a-f]+|[0-9]+)|[a-z]+);/gi, (whole, entity) => {
    const lower = entity.toLowerCase();
    const named = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
    if (Object.hasOwn(named, lower)) return named[lower];
    if (lower.startsWith('#x')) return String.fromCodePoint(parseInt(lower.slice(2), 16));
    if (lower.startsWith('#')) return String.fromCodePoint(parseInt(lower.slice(1), 10));
    return whole;
  });
}

function readQuoted(source, position) {
  const quote = source[position];
  if (quote !== '"' && quote !== "'") return null;
  let end = position + 1;
  while (end < source.length) {
    if (source[end] === '\\') { end += 2; continue; }
    if (source[end] === quote) break;
    end++;
  }
  if (end >= source.length) return null;
  const raw = source.slice(position, end + 1);
  let value;
  if (quote === '"') value = JSON.parse(raw);
  else value = raw.slice(1, -1).replace(/\\'/g, "'").replace(/\\\\/g, '\\');
  return { raw, value, end: end + 1 };
}

function readDictionary(jsText) {
  const marker = 'var VM_TRANSLATIONS_EN =';
  const markerIndex = jsText.indexOf(marker);
  if (markerIndex < 0) throw new Error('VM_TRANSLATIONS_EN dictionary not found');
  const open = jsText.indexOf('{', markerIndex);
  let depth = 0, quote = '', escaped = false, close = -1;
  for (let i = open; i < jsText.length; i++) {
    const ch = jsText[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { close = i; break; }
  }
  if (close < 0) throw new Error('Unterminated translation dictionary');
  const literal = jsText.slice(open, close + 1);
  const parsed = vm.runInNewContext(`(${literal})`, Object.create(null), { timeout: 1000 });
  const entries = [];
  const counts = new Map();
  const values = new Map();
  const body = literal.slice(1, -1);
  for (let i = 0; i < body.length;) {
    while (i < body.length && /[\s,]/.test(body[i])) i++;
    if (i >= body.length) break;
    const keyToken = readQuoted(body, i);
    if (!keyToken) { i++; continue; }
    let j = keyToken.end;
    while (/\s/.test(body[j] || '')) j++;
    if (body[j] !== ':') { i = keyToken.end; continue; }
    j++;
    while (/\s/.test(body[j] || '')) j++;
    const valueToken = readQuoted(body, j);
    if (!valueToken) { i = j + 1; continue; }
    const key = keyToken.value, value = valueToken.value;
    entries.push([key, value]);
    counts.set(key, (counts.get(key) || 0) + 1);
    if (!values.has(key)) values.set(key, new Set());
    values.get(key).add(value);
    i = valueToken.end;
  }
  return { parsed, entries, counts, values };
}

function buildTranslationFunctions(map) {
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  const normalized = new Map();
  for (const key of keys) {
    const canon = normalize(key);
    if (!normalized.has(canon)) normalized.set(canon, map[key]);
    else if (normalized.get(canon) !== map[key]) normalized.set(canon, null);
  }
  function translate(value) {
    const input = String(value ?? '');
    const trimmed = input.trim();
    if (!trimmed) return input;
    let result;
    if (Object.hasOwn(map, trimmed)) result = map[trimmed];
    else {
      const canon = normalize(trimmed);
      result = normalized.has(canon) ? normalized.get(canon) : null;
    }
    if (result != null) return input.replace(trimmed, String(result));
    let partial = trimmed;
    for (const key of keys) {
      if (key.length >= 3 && partial.includes(key)) partial = partial.split(key).join(String(map[key]));
    }
    if (!legacy && HINDI.test(partial)) return input;
    return partial === trimmed ? input : input.replace(trimmed, partial);
  }
  return { translate };
}

function parseAttributes(source) {
  const attrs = Object.create(null);
  const start = source.search(/\s/);
  if (start < 0) return attrs;
  const text = source.slice(start);
  const re = /([^\s=/>]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match;
  while ((match = re.exec(text))) {
    const name = match[1].toLowerCase();
    const value = match[3] ?? match[4] ?? match[5] ?? '';
    attrs[name] = decodeEntities(value);
  }
  return attrs;
}

function checkOutput(value, label, counts, samples) {
  const text = String(value ?? '');
  if (HINDI.test(text)) {
    counts.unmatched++;
    if (HINDI.test(text) && LATIN.test(text)) {
      counts.mixed++;
      if (samples.mixed.length < 1000) samples.mixed.push(`${label}: ${text.slice(0, 220)}`);
    }
    if (samples.unmatched.length < 1000) samples.unmatched.push(`${label}: ${text.slice(0, 220)}`);
  }
}

function auditHtml(file, translator, counts, samples) {
  const source = fs.readFileSync(file, 'utf8');
  const tokenRe = /<!--[\s\S]*?-->|<![^>]*>|<\/?[A-Za-z][^>]*>|[^<]+|</g;
  const stack = [];
  let explicitTextDepth = 0;
  let match;
  while ((match = tokenRe.exec(source))) {
    const token = match[0];
    if (token.startsWith('<!--') || /^<!/.test(token)) continue;
    if (/^<\//.test(token)) {
      const name = (token.match(/^<\/\s*([A-Za-z0-9:-]+)/) || [])[1]?.toLowerCase();
      if (!name) continue;
      let found = -1;
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].name === name) { found = i; break; }
      if (found >= 0) {
        const removed = stack.splice(found);
        explicitTextDepth -= removed.filter((item) => item.explicitText).length;
      }
      continue;
    }
    if (token[0] === '<') {
      const name = (token.match(/^<\s*([A-Za-z0-9:-]+)/) || [])[1]?.toLowerCase();
      if (!name) continue;
      const attrs = parseAttributes(token);
      const inheritedSkip = stack.some((item) => item.skip);
      const skip = inheritedSkip || skipTags.has(name) || attrs.id === 'vm-lang-switch-btn' || /(?:^|\s)(?:vm-card-hi-line|vm-name-hi)(?:\s|$)/.test(attrs.class || '');
      const explicit = Object.hasOwn(attrs, 'data-i18n-hi') || Object.hasOwn(attrs, 'data-i18n-en');
      const explicitText = explicit && !attrs['data-i18n-attr'];
      if (!skip && explicit) {
        const hi = attrs['data-i18n-hi'] ?? '';
        const en = attrs['data-i18n-en'] ?? translator.translate(hi);
        checkOutput(en, `${path.relative(root, file)} @data-i18n-en`, counts, samples);
      }
      if (!skip && !explicit) {
        const applicable = new Set(translatableAttrs);
        if (name === 'meta' && /^(description|og:description|twitter:description)$/i.test(attrs.name || attrs.property || '')) applicable.add('content');
        if (name === 'input' && /^(button|submit|reset)$/i.test(attrs.type || '')) applicable.add('value');
        for (const [attr, value] of Object.entries(attrs)) {
          if (!applicable.has(attr) || !value.trim()) continue;
          const rendered = legacy && attr === 'content' ? value : translator.translate(value);
          checkOutput(rendered, `${path.relative(root, file)} @${attr}`, counts, samples);
        }
      }
      if (!voidTags.has(name) && !/\/\s*>$/.test(token)) {
        stack.push({ name, skip, explicitText });
        if (explicitText) explicitTextDepth++;
      }
      continue;
    }
    if (explicitTextDepth > 0 || stack.some((item) => item.skip)) continue;
    const text = decodeEntities(token);
    if (!text.trim()) continue;
    const output = translator.translate(text);
    checkOutput(output, path.relative(root, file), counts, samples);
  }
  const title = (source.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i) || [])[1];
  if (title) checkOutput(translator.translate(decodeEntities(title.replace(/<[^>]+>/g, ''))), `${path.relative(root, file)} <title>`, counts, samples);
  const inlineScript = /<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script\s*>/gi;
  let scriptMatch;
  while ((scriptMatch = inlineScript.exec(source))) {
    try { new vm.Script(scriptMatch[1], { filename: `${path.relative(root, file)} inline script` }); }
    catch (error) { counts.syntaxErrors.push(`${path.relative(root, file)} inline script: ${error.message}`); }
  }
}

const allFiles = walk(root);
const jsFiles = allFiles.filter((file) => file.endsWith('.js') || file.endsWith('.mjs'));
const htmlFiles = allFiles.filter((file) => file.endsWith('.html'));
const sourceJs = path.join(root, 'assets/js/vm-ui-v9.js');
const dictionary = readDictionary(fs.readFileSync(sourceJs, 'utf8'));
const { translate } = buildTranslationFunctions(dictionary.parsed);
const duplicates = [...dictionary.counts.entries()].filter(([, count]) => count > 1);
const duplicateExcess = duplicates.reduce((sum, [, count]) => sum + count - 1, 0);
const conflictingDuplicates = duplicates.filter(([key]) => dictionary.values.get(key).size > 1);
const mixedEnglishValues = Object.entries(dictionary.parsed).filter(([, value]) => HINDI.test(value) && LATIN.test(value));
const counts = { unmatched: 0, mixed: 0, syntaxErrors: [] };
const samples = { unmatched: [], mixed: [] };

for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) counts.syntaxErrors.push(`${path.relative(root, file)}: ${(result.stderr || result.stdout).trim()}`);
}
for (const file of htmlFiles) auditHtml(file, { translate }, counts, samples);

console.log(`Project root: ${root}`);
console.log(`JavaScript syntax: ${counts.syntaxErrors.length === 0 ? 'PASS' : 'FAIL'} (${jsFiles.length} external JS/MJS files; inline scripts included)`);
console.log(`Dictionary entries: ${dictionary.entries.length} source properties, ${Object.keys(dictionary.parsed).length} effective keys`);
console.log(`Duplicate keys: ${duplicates.length} unique keys / ${duplicateExcess} excess definitions (${conflictingDuplicates.length} with conflicting values)`);
console.log(`Mixed HI/EN dictionary values: ${mixedEnglishValues.length}`);
console.log(`HTML coverage scan: ${htmlFiles.length} pages; unmatched HI nodes/attributes=${counts.unmatched}; mixed HI/EN outputs=${counts.mixed}`);
if (duplicates.length) console.log('Duplicate keys: ' + duplicates.map(([key]) => key).join(' | '));
if (samples.unmatched.length) console.log('Unmatched samples:\n' + samples.unmatched.map((x) => `- ${x}`).join('\n'));
if (samples.mixed.length) console.log('Mixed samples:\n' + samples.mixed.map((x) => `- ${x}`).join('\n'));
if (counts.syntaxErrors.length) console.log('Syntax errors:\n' + counts.syntaxErrors.map((x) => `- ${x}`).join('\n'));

if (!legacy && (counts.syntaxErrors.length || duplicates.length || mixedEnglishValues.length || counts.unmatched || counts.mixed)) process.exitCode = 1;
