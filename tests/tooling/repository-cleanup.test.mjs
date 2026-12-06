import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../../', import.meta.url));

test('worksheet shuffling requires a target, previews without writes, and is idempotent', (t) => {
  const dir = fixture(t);
  const nested = path.join(dir, 'week01');
  fs.mkdirSync(nested);
  const worksheet = path.join(nested, 'matching.html');
  const original = '<html><body><div class="vocab-defs"><div class="vocab-def">Warm clothing</div></div></body></html>';
  fs.writeFileSync(worksheet, original);
  const plain = path.join(dir, 'reading.html');
  fs.writeFileSync(plain, '<html><body>A reading</body></html>');
  const run = (args) => spawnSync(process.execPath, [path.join(root, 'scripts/vocab/shuffle-worksheet-vocab.js'), ...args], {
    cwd: os.tmpdir(), encoding: 'utf8',
  });
  assert.equal(run([]).status, 1);
  assert.equal(run([dir, '--unknown']).status, 1);
  assert.equal(run([path.join(dir, 'missing')]).status, 1);
  const preview = run([dir, '--dry-run']);
  assert.equal(preview.status, 0, preview.stderr);
  assert.match(preview.stdout, /Would update: 1/);
  assert.equal(fs.readFileSync(worksheet, 'utf8'), original);
  const malformed = path.join(dir, 'malformed.html');
  fs.writeFileSync(malformed, '<div class="vocab-defs">Missing body</div>');
  const invalid = run([dir]);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /no worksheets changed/);
  assert.equal(fs.readFileSync(worksheet, 'utf8'), original);
  fs.unlinkSync(malformed);
  const apply = run([dir]);
  assert.equal(apply.status, 0, apply.stderr);
  const updated = fs.readFileSync(worksheet, 'utf8');
  assert.match(updated, /Shuffle vocab definitions on page load/);
  assert.equal(run([dir]).status, 0);
  assert.equal(fs.readFileSync(worksheet, 'utf8'), updated);
  assert.equal(fs.readFileSync(plain, 'utf8'), '<html><body>A reading</body></html>');
});

test('definition previews preserve source and receipts; audits ignore old preview receipts', (t) => {
  const dir = fixture(t);
  for (const subdir of ['scripts/diagnostics', 'scripts/maintenance', 'src/data', 'audit']) {
    fs.mkdirSync(path.join(dir, subdir), { recursive: true });
  }
  for (const file of ['scripts/diagnostics/audit-definitions.mjs', 'scripts/maintenance/apply-definition-rewrites.mjs']) {
    fs.copyFileSync(path.join(root, file), path.join(dir, file));
  }
  const sourcePath = path.join(dir, 'src/data/public-level1-vocab.ts');
  const source = 'const terms = [{ term: "coat", englishDefinition: "A thing you wear." }];';
  fs.writeFileSync(sourcePath, source);
  const receiptPath = path.join(dir, 'audit/applied-rewrites.json');
  const receipt = JSON.stringify({ accepted: [{ id: 1 }], dryRun: true });
  fs.writeFileSync(receiptPath, receipt);
  fs.writeFileSync(path.join(dir, 'audit/audit-results-1.json'), JSON.stringify([
    { id: 1, status: 'vague', suggestion: 'Warm clothing worn outside.' },
  ]));
  const run = (file, args = []) => spawnSync(process.execPath, [path.join(dir, file), ...args], {
    cwd: os.tmpdir(), encoding: 'utf8', input: 'y\n', timeout: 10000,
  });
  const preview = run('scripts/maintenance/apply-definition-rewrites.mjs', ['--dry-run']);
  assert.equal(preview.status, 0, preview.stderr);
  assert.match(preview.stdout, /Would apply 1 edits/);
  assert.equal(fs.readFileSync(sourcePath, 'utf8'), source);
  assert.equal(fs.readFileSync(receiptPath, 'utf8'), receipt);
  const audit = run('scripts/diagnostics/audit-definitions.mjs');
  assert.equal(audit.status, 0, audit.stderr);
  assert.match(fs.readFileSync(path.join(dir, 'audit/audit-prompt-1of1.txt'), 'utf8'), /coat/);
  const apply = run('scripts/maintenance/apply-definition-rewrites.mjs');
  assert.equal(apply.status, 0, apply.stderr);
  assert.match(fs.readFileSync(sourcePath, 'utf8'), /Warm clothing worn outside/);
  assert.equal(JSON.parse(fs.readFileSync(receiptPath, 'utf8')).dryRun, false);
  const secondAudit = run('scripts/diagnostics/audit-definitions.mjs');
  assert.equal(secondAudit.status, 0, secondAudit.stderr);
  assert.match(secondAudit.stdout, /Skipping 1 already-rewritten/);
});

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'esol-cleanup-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('hygiene ignores local clutter but rejects force-added private artifacts', (t) => {
  const dir = fixture(t);
  const git = (...args) => execFileSync('git', args, { cwd: dir });
  git('init', '--quiet');
  fs.writeFileSync(path.join(dir, '.gitignore'), '.DS_Store\n/output/\n');
  fs.writeFileSync(path.join(dir, '.DS_Store'), 'local metadata');
  const privateDir = path.join(dir, 'output/cycle1-engagement-2026-11-11');
  fs.mkdirSync(privateDir, { recursive: true });
  fs.writeFileSync(path.join(privateDir, 'evidence.json'), '{}');
  const check = () => spawnSync(process.execPath, [path.join(root, 'scripts/check-repo-hygiene.mjs')], { cwd: dir, encoding: 'utf8' });
  assert.equal(check().status, 0);
  git('add', '-f', '.DS_Store', 'output/cycle1-engagement-2026-11-11/evidence.json');
  const result = check();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /\.DS_Store/);
  assert.match(result.stderr, /evidence\.json/);
});

test('legacy importer validates from another cwd without a database and fails on missing input', (t) => {
  const dir = fixture(t);
  for (const subdir of ['scripts/import', 'scripts/lib', '_legacy/activities']) {
    fs.mkdirSync(path.join(dir, subdir), { recursive: true });
  }
  for (const file of ['scripts/import/import-simple-tenses.ts', 'scripts/lib/require-safe-db-target.js']) {
    fs.copyFileSync(path.join(root, file), path.join(dir, file));
  }
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules'), 'dir');
  const names = ['present-simple', 'past-simple', 'future-simple', 'simple-tenses-review', 'will-vs-going-to'];
  for (const name of names) {
    const filename = name === 'simple-tenses-review' ? `${name}-guide.html` : `${name}-complete-guide.html`;
    fs.writeFileSync(path.join(dir, '_legacy/activities', filename), `<html><title>${name}</title><body>Practice</body></html>`);
  }
  const run = () => spawnSync(process.execPath, ['--import', path.join(root, 'node_modules/tsx/dist/loader.mjs'), path.join(dir, 'scripts/import/import-simple-tenses.ts'), '--dry-run'], {
    cwd: os.tmpdir(), encoding: 'utf8', env: { ...process.env, DATABASE_URL: '', POSTGRES_URL: '' },
  });
  const valid = run();
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /Validated 5 legacy guides/);
  fs.unlinkSync(path.join(dir, '_legacy/activities/will-vs-going-to-complete-guide.html'));
  const missing = run();
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Missing legacy inputs/);
});
