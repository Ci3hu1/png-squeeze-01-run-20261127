// Tests for PNG Squeeze v1: run main.ts on the kit practice set, verify every
// output decodes to exactly the input pixels (kit checker decoder), every
// instance is answered in the stated format, the practice score beats the
// fixed-paeth baseline, and two runs write identical bytes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decodePng } from '../../png-squeeze-01-run-20261127-kit/png-squeeze-01-run-20261127-kit/program/scorer/checker/png.mjs';

const KIT = new URL('../../png-squeeze-01-run-20261127-kit/png-squeeze-01-run-20261127-kit/', import.meta.url).pathname;
const REPO = new URL('../', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(KIT, 'practice/reference/manifest.json'), 'utf8'));

function runMain(outDir) {
  const r = spawnSync('node', [join(REPO, 'main.ts')], {
    env: { ...process.env, MAKEFUN_INPUT_DIR: join(KIT, 'practice/input'), MAKEFUN_OUTPUT_DIR: outDir },
    encoding: 'utf8',
    timeout: 120000,
  });
  assert.equal(r.status, 0, `main.ts exited ${r.status}: ${r.stderr}`);
  return r;
}

const points = (bytes, key) => Math.max(0, Math.min(1000, 1000 * (key.floor_bytes - bytes) / (key.floor_bytes - key.target_bytes)));

test('practice set: all 8 answered, exact pixels, beats fixed-paeth baseline', () => {
  const out = mkdtempSync(join(tmpdir(), 'png-squeeze-test-'));
  try {
    runMain(out);
    let total = 0;
    for (const inst of manifest.instances) {
      const p = join(out, inst.id, 'image.png');
      assert.ok(existsSync(p), `${inst.id} missing`);
      const bytes = new Uint8Array(readFileSync(p));
      assert.ok(bytes.length <= 4194304, `${inst.id} over 4 MiB`);
      const got = decodePng(bytes);
      assert.ok(got.ok, `${inst.id} unreadable: ${got.why}`);
      assert.equal(got.width, 1280);
      assert.equal(got.height, 720);
      const ref = decodePng(new Uint8Array(readFileSync(join(KIT, 'practice/input', inst.id, 'image.png'))));
      assert.ok(ref.ok);
      assert.deepEqual(got.rgba, ref.rgba, `${inst.id} pixels differ`);
      const pts = points(bytes.length, inst.key);
      total += pts;
      console.log(`${inst.id} ${inst.key.theme}: ${bytes.length} bytes, ${pts.toFixed(1)} pts (scale ${inst.key.scale_bytes})`);
    }
    const score = Math.round((total / 8) * 1000);
    console.log(`practice score ${score} (fixed-paeth baseline 420399)`);
    assert.ok(score > 420399, `score ${score} does not beat baseline`);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('determinism: two runs write identical bytes', () => {
  const a = mkdtempSync(join(tmpdir(), 'png-squeeze-a-'));
  const b = mkdtempSync(join(tmpdir(), 'png-squeeze-b-'));
  try {
    runMain(a);
    runMain(b);
    for (const inst of manifest.instances) {
      const x = readFileSync(join(a, inst.id, 'image.png'));
      const y = readFileSync(join(b, inst.id, 'image.png'));
      assert.deepEqual(x, y, `${inst.id} differs between runs`);
    }
  } finally {
    rmSync(a, { recursive: true, force: true });
    rmSync(b, { recursive: true, force: true });
  }
});
