import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// src/data/drug-catalog.ts va drug-search.ts ni TypeScript'dan yuklaydi (Expo'siz)
const cache = {};
function load(file) {
  if (cache[file]) return cache[file];
  const source = fs.readFileSync(new URL(`../src/data/${file}.ts`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  cache[file] = exports;
  vm.runInNewContext(outputText, { exports, require: name => load(name.replace('./', '')), console });
  return exports;
}

const { drugCatalog } = load('drug-catalog');
const { searchDrugs, skeleton } = load('drug-search');
const top = (q, n = 3) => searchDrugs(q, n).map(s => s.name);

test('katalog formati to‘g‘ri va bo‘sh emas', () => {
  assert.ok(drugCatalog.length > 300, `katalogda ${drugCatalog.length} ta yozuv`);
  for (const d of drugCatalog) {
    assert.ok(d.name && d.inn, JSON.stringify(d));
    for (const s of d.strengths) assert.match(s, /\d/, `${d.name}: "${s}"`);
  }
});

test('lotin, kirill va o‘zbekcha yozilish bir xil topiladi', () => {
  for (const q of ['Paracetamol', 'paratsetamol', 'парацетамол', 'Парац']) {
    assert.equal(top(q, 1)[0], 'Paracetamol', q);
  }
  assert.equal(skeleton('Amoxicillin'), skeleton('Амоксициллин'));
  assert.ok(top('Галоперидол').includes('Haloperidol'));
  assert.ok(top('galoperidol').includes('Haloperidol'));
  assert.ok(top('Цефтриаксон').includes('Ceftriaxone'));
  assert.ok(top('seftriakson').includes('Ceftriaxone'));
  assert.ok(top('Хлоргексидин').includes('Xlorgeksidin'));
  assert.ok(top('xlorgeksidin').includes('Xlorgeksidin'));
  assert.ok(top('Но-шпа').includes('No-Shpa'));
});

test('to‘liq yozilmasdan va xato bilan yozilganda ham chiqadi', () => {
  assert.ok(top('nuro').includes('Nurofen'));
  assert.ok(top('sumam').includes('Sumamed'));
  assert.ok(top('amoksiklav').includes('Amoxiclav'));
  assert.ok(top('ibuprofin').some(n => n.startsWith('Ibuprofen')));
  assert.ok(!searchDrugs('galo', 8).some(s => s.name === 'Maalox'), 'galo → Maalox shovqini');
});

test('xalqaro nom bo‘yicha savdo nomlari ham chiqadi', () => {
  const names = searchDrugs('ibuprofen', 20).map(s => s.name);
  assert.ok(names.includes('Nurofen'));
});

test('har doza alohida taklif, nom+kuch birga', () => {
  const s = searchDrugs('Nurofen', 10);
  assert.ok(s.some(x => x.label === 'Nurofen 200 mg' && x.form === 'tab'));
  assert.ok(s.some(x => x.label === 'Nurofen 400 mg'));
});

test('qisqa so‘rov — bo‘sh', () => {
  assert.equal(searchDrugs('a').length, 0);
  assert.equal(searchDrugs('  ').length, 0);
});
