import {
  globSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const reader = require('@the-via/reader');
const upstream = 'node_modules/via-keyboards';
const output = 'public/definitions';
const boards = {v2: new Map(), v3: new Map()};

function files(dir) {
  return globSync('**/*.json', {cwd: dir})
    .map((f) => f.replaceAll('\\', '/'))
    .sort();
}

function convert(version, data, file) {
  try {
    return version === 'v2'
      ? reader.keyboardDefinitionV2ToVIADefinitionV2(data)
      : reader.keyboardDefinitionV3ToVIADefinitionV3(data);
  } catch (cause) {
    throw new Error('Invalid ' + version + ' definition in ' + file, {cause});
  }
}

function add(map, def, file) {
  if (map.has(def.vendorProductId))
    throw new Error('Duplicate device in ' + file);
  map.set(def.vendorProductId, def);
}

for (const [version, subdir] of Object.entries({v2: 'src', v3: 'v3'})) {
  const dir = upstream + '/' + subdir;
  for (const file of files(dir)) {
    const data = JSON.parse(readFileSync(dir + '/' + file, 'utf8'));
    add(boards[version], convert(version, data, file), file);
  }
  if (!boards[version].size) throw new Error('No keyboards in ' + dir);
}

// G60 variants share USB IDs. Prefer the full layouts and retain the originals for manual import.
const alternatives = new Set([
  'g60/bluefruit/g60.json',
  'g60/duochord/g60_duochord.json',
]);
// Older DuoChord builds share Bluefruit's 0x6080 PID. Neither Vial
// build supports the upstream G60's VIA v2 lighting commands.
const unlitV2 = new Set([
  'g60/bluefruit/g60-all-layouts.json',
  'g60/duochord/g60_duochord_all_layouts.json',
]);
const local = {v2: new Map(), v3: new Map()};
const skipped = [];
for (const file of files('bioi/keyboards')) {
  const data = JSON.parse(readFileSync('bioi/keyboards/' + file, 'utf8'));
  const {lighting, ...v3} = data;
  if (unlitV2.has(file)) {
    add(local.v2, convert('v2', {...data, lighting: 'none'}, file), file);
  } else if (lighting) {
    add(local.v2, convert('v2', data, file), file);
    v3.menus = [lighting];
    v3.keycodes = [lighting + '_keycodes'];
  }
  const def = convert('v3', v3, file);
  if (alternatives.has(file)) skipped.push(def.vendorProductId);
  else add(local.v3, def, file);
}
if (!local.v3.size || skipped.some((id) => !local.v3.has(id))) {
  throw new Error('Missing BIOI definitions');
}

const hash = createHash('sha256');
rmSync(output, {recursive: true, force: true});
function write(path, data) {
  const json = JSON.stringify(data);
  hash.update(path).update(json);
  writeFileSync(output + '/' + path, json);
}
for (const version of ['v2', 'v3']) {
  mkdirSync(output + '/' + version, {recursive: true});
  for (const [id, def] of local[version]) {
    if (boards[version].has(id))
      console.log(
        'Overriding',
        version,
        boards[version].get(id).name,
        'with',
        def.name,
      );
    boards[version].set(id, def);
  }
  for (const [id, def] of boards[version])
    write(version + '/' + id + '.json', def);
  console.log(
    version,
    boards[version].size,
    'devices including',
    local[version].size,
    'BIOI definitions',
  );
}
const index = {
  version: require('../node_modules/via-keyboards/package.json').version,
  theme: reader.getTheme(),
  vendorProductIds: {
    v2: [...boards.v2.keys()].sort(),
    v3: [...boards.v3.keys()].filter((id) => !boards.v2.has(id)).sort(),
  },
};
write(
  'keyboard_names.json',
  [...boards.v3.values()]
    .flatMap(({name}) => (typeof name === 'string' ? name : name.options))
    .sort(),
);
hash.update(JSON.stringify(index));
const digest = hash.digest('hex');
writeFileSync(
  output + '/supported_kbs.json',
  JSON.stringify({...index, generatedAt: Date.now()}),
);
writeFileSync(output + '/hash.json', JSON.stringify(digest));
