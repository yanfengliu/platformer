import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SVG_NS = 'http://www.w3.org/2000/svg';

function walkFiles(dir, extensions) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, extensions));
    } else if (entry.isFile() && extensions.includes(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out.sort();
}

function extractCallText(source, openParenIndex) {
  let depth = 0;
  let quote = null;
  for (let i = openParenIndex; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return source.slice(openParenIndex, i + 1);
  }
  return source.slice(openParenIndex);
}

test('package.json has zero runtime dependencies', () => {
  const manifest = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(manifest.dependencies ?? {}), [], 'browser runtime must stay dependency-free');
});

test('src/ has zero http(s):// external fetches or network API calls', () => {
  const files = walkFiles(path.join(ROOT, 'src'), ['.js', '.mjs', '.css', '.html']);
  assert.ok(files.length >= 5, `expected at least 5 source files under src/, found ${files.length}`);

  const violations = [];
  for (const absPath of files) {
    const relPath = path.relative(ROOT, absPath).replace(/\\/g, '/');
    const lines = readFileSync(absPath, 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const stripped = line.replaceAll(`xmlns="${SVG_NS}"`, '').replaceAll(`xmlns='${SVG_NS}'`, '');
      if (/https?:\/\//i.test(stripped)) {
        violations.push(`${relPath}:${i + 1}: external URL (${line.trim()})`);
      }
      if (/\b(?:fetch\s*\(|XMLHttpRequest\b|WebSocket\b|EventSource\b)/.test(line)) {
        violations.push(`${relPath}:${i + 1}: network call (${line.trim()})`);
      }
    }
  }
  assert.deepEqual(violations, [], 'src/ must remain offline with zero external fetches');
});

test('scripts/ child process spawns pass windowsHide: true and Start-Process passes -WindowStyle Hidden', () => {
  const files = walkFiles(path.join(ROOT, 'scripts'), ['.js', '.mjs', '.cjs', '.ps1']);
  assert.ok(files.length >= 3, `expected at least 3 script files under scripts/, found ${files.length}`);

  let spawnSites = 0;
  const violations = [];
  const jsSpawnRe = /\b(?:spawn|spawnSync|execFile|execFileSync|exec|execSync)\s*\(/g;

  for (const absPath of files) {
    const relPath = path.relative(ROOT, absPath).replace(/\\/g, '/');
    const source = readFileSync(absPath, 'utf8');
    if (relPath.endsWith('.ps1')) {
      for (const line of source.split(/\r?\n/)) {
        if (/\bStart-Process\b/i.test(line)) {
          spawnSites++;
          if (!/-WindowStyle\s+Hidden\b/i.test(line)) {
            violations.push(`${relPath}: Start-Process missing -WindowStyle Hidden (${line.trim()})`);
          }
        }
      }
      continue;
    }

    for (const match of source.matchAll(jsSpawnRe)) {
      const openIdx = match.index + match[0].length - 1;
      const callText = extractCallText(source, openIdx);
      spawnSites++;
      if (!/\bwindowsHide\s*:\s*true\b/.test(callText)) {
        const lineNum = source.slice(0, match.index).split(/\r?\n/).length;
        violations.push(`${relPath}:${lineNum}: child spawn missing windowsHide: true`);
      }
    }
  }

  assert.ok(spawnSites >= 1, 'expected at least 1 child process spawn site under scripts/ so this check cannot pass vacuously');
  assert.deepEqual(violations, [], 'all child process spawns under scripts/ must be hidden on Windows');
});
