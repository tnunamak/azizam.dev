// Pin the user-facing task names and the two ways of connecting a workflow
// engine to the app contract audited for this docs change. No running gateway.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('first picture documents an already-running engine separately from the folder install', () => {
  const install = read('src/content/docs/start/install.md');
  const home = read('src/pages/index.astro');
  assert.match(install, /^## Add ComfyUI that already runs$/m);
  assert.match(install, /\*\*It already runs, at an address\*\*/);
  assert.match(install, /\*\*Azizam starts it from its folder\*\*/);
  assert.match(install.split('## Add ComfyUI that already runs')[1], /host\.docker\.internal:8188/);
  assert.ok(!install.includes('Stop any ComfyUI that already runs.'));
  assert.match(home, /#add-comfyui-that-already-runs/);
  assert.ok(!home.includes('a five-second video takes about 40 seconds'));
});

test('Try and first-run guides use the real task and selector labels', () => {
  const first = read('src/content/docs/start/first-run.md');
  const guide = read('src/content/docs/use/try.md');
  assert.match(first, /\*\*Chat\*\*[\s\S]*?\*\*Model name\*\*[\s\S]*?\*\*Run\*\*/);
  for (const label of ['Read text aloud', 'Transcribe a recording', 'Videos and more', 'What to use', 'Copy request as']) {
    assert.ok(guide.includes('**' + label + '**'), 'missing UI label ' + label);
  }
  assert.match(guide, /Record[\s\S]*?Stop[\s\S]*?Run/);
  assert.match(guide, /512 MiB/);
  assert.ok(!guide.includes('**Check job**'));
  assert.ok(!read('src/content/docs/use/when-something-fails.md').includes('**Check job**'));
});

test('engine wizard follows the current Continue flow, not the old separate detection action', () => {
  const guide = read('src/content/docs/operate/engines.md');
  assert.match(guide, /\*\*Continue\*\*/);
  assert.ok(!guide.includes('**Test connection**'));
  assert.ok(!guide.includes('**Detect models**'));
});
