import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../../', import.meta.url));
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
