import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync('assets/images/design/manifest.json', 'utf8'));
for (const asset of manifest.assets) {
  const bytes = fs.readFileSync(asset.path);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.path + ': source bytes changed');
}

const references = new Set();
for (const file of fs.readdirSync('src', { recursive: true })) {
  if (!/\.(tsx?|jsx?)$/.test(file)) continue;
  const sourceFile = path.join('src', file);
  const text = fs.readFileSync(sourceFile, 'utf8');
  for (const match of text.matchAll(/(?:require\(\s*|from\s*)['"]([^'"]+\.(?:png|jpe?g|webp|gif|svg|ttf|otf))['"]/g)) {
    const asset = match[1];
    const resolved = asset.startsWith('@/assets/')
      ? path.resolve(root, asset.slice(2))
      : asset.startsWith('.') ? path.resolve(path.dirname(sourceFile), asset) : null;
    if (resolved) references.add(resolved);
  }
}
function collectConfig(value, key = '') {
  if (typeof value === 'string' && ['icon', 'favicon', 'image', 'foregroundImage', 'backgroundImage', 'monochromeImage'].includes(key)) {
    references.add(path.resolve(root, value));
  } else if (value && typeof value === 'object') {
    for (const [childKey, child] of Object.entries(value)) collectConfig(child, childKey);
  }
}
collectConfig(JSON.parse(fs.readFileSync('app.json', 'utf8')));
for (const asset of references) assert.ok(fs.existsSync(asset), 'Missing reference: ' + asset);

let images = 0;
for (const file of fs.readdirSync('assets', { recursive: true })) {
  const filename = path.join('assets', file);
  if (/\.png$/i.test(file)) {
    const bytes = fs.readFileSync(filename);
    assert.ok(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), filename + ': invalid PNG');
    assert.ok(bytes.readUInt32BE(16) > 0 && bytes.readUInt32BE(20) > 0, filename + ': invalid dimensions');
    images++;
  } else if (/\.svg$/i.test(file)) {
    assert.match(fs.readFileSync(filename, 'utf8'), /<svg[\s>]/, filename + ': invalid SVG');
    images++;
  }
}
console.log(`Verified ${manifest.assets.length} original PDF assets, ${references.size} local asset references, and ${images} image files.`);
