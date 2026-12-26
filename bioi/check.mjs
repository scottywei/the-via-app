import assert from 'node:assert/strict';
import {globSync, readFileSync} from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');
const json = (path) => JSON.parse(read(path));
const root = 'dist/via/';
const defs = root + 'definitions/';
const html = read(root + 'index.html');
assert.ok(
  html.includes(json(defs + 'hash.json')),
  'stale HTML definition hash',
);
for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
  assert.ok(path.startsWith('/via/'), path);
  readFileSync('dist' + path);
}
const {v2, v3} = json(defs + 'supported_kbs.json').vendorProductIds;
const ids = new Set([...v2, ...v3]);
assert.equal(ids.size, v2.length + v3.length);
for (const [version, list] of Object.entries({v2, v3})) {
  for (const id of list) {
    assert.equal(json(defs + version + '/' + id + '.json').vendorProductId, id);
  }
}
const local = new Set();
for (const path of globSync('bioi/keyboards/**/*.json')) {
  const kb = json(path);
  const id = Number(kb.vendorId) * 65536 + Number(kb.productId);
  local.add(id);
  assert.ok(ids.has(id), path);
  const built = json(defs + 'v3/' + id + '.json');
  assert.equal(built.vendorProductId, id);
  assert.deepEqual(built.matrix, kb.matrix);
  if (kb.lighting) assert.ok(v2.includes(id));
  if (!/g60(_duochord)?\.json$/.test(path)) assert.equal(built.name, kb.name);
}
for (const [id, keyCount] of [
  [0x81016080, 4],
  [0x81018080, 11],
]) {
  assert.ok(v2.includes(id));
  const legacy = json(defs + 'v2/' + id + '.json');
  const current = json(defs + 'v3/' + id + '.json');
  assert.equal(legacy.lighting, 'none');
  assert.equal(legacy.customKeycodes.length, keyCount);
  assert.deepEqual(legacy.matrix, current.matrix);
  assert.deepEqual(legacy.layouts, current.layouts);
  assert.deepEqual(legacy.customKeycodes, current.customKeycodes);
}
console.log('Verified', local.size, 'BIOI devices and', ids.size, 'total IDs');
