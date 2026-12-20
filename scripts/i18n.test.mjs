import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import ts from 'typescript';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const dictionaries = { ru: JSON.parse(read('src/i18n/ru.json')), kaa: JSON.parse(read('src/i18n/kaa.json')) };
const manifest = JSON.parse(read('docs/tarjima/manba.json'));

const files = (dir) => readdirSync(dir).flatMap(name => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
});

/** Koddagi har bir `t('…')` chaqiruvi: kalit va u modul yuklanayotganda (funksiyadan tashqarida) ishlaydimi. */
const calls = files('src').flatMap(path => {
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true,
    path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found = [];
  const visit = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === 't') {
      let parent = node.parent;
      while (parent && !ts.isFunctionLike(parent)) parent = parent.parent;
      const key = node.arguments[0];
      found.push({ path, key: ts.isStringLiteralLike(key) ? key.text : null, topLevel: !parent });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
});

const placeholders = text => (text.match(/\{\d+\}/g) ?? []).sort().join();

test('every literal t() key is translated into Russian and Karakalpak', () => {
  const missing = calls.filter(call => call.key !== null)
    .flatMap(call => Object.entries(dictionaries)
      .filter(([, dictionary]) => !dictionary[call.key])
      .map(([language]) => `${language}: ${call.key} (${call.path})`));
  assert.deepEqual(missing, []);
});

test('every source string (including ones translated at display time) has both translations', () => {
  for (const [language, dictionary] of Object.entries(dictionaries))
    assert.deepEqual(manifest.filter(key => !dictionary[key]), [], language);
});

test('translations keep the same placeholders', () => {
  for (const [language, dictionary] of Object.entries(dictionaries))
    for (const [key, value] of Object.entries(dictionary))
      assert.equal(placeholders(value), placeholders(key), `${language}: ${key}`);
});

test('t() is never evaluated at module load, where the language would be frozen', () => {
  assert.deepEqual(calls.filter(call => call.topLevel).map(call => call.path), []);
});

test('no Uzbek words are hard-coded in template strings or JSX text', () => {
  // Xizmat matnlari (URL, log, fayl nomi) tarjima qilinmaydi.
  const technical = /:\/\/|^tel:|^data:|^Bearer |^\/|^\[|^window\.|^rotate\(|^Aptekachi_Hisobot_|^aptekachi|^[CHMLQ] \d*\$|^[A-Za-z]\$\{/;
  const leaks = [];
  for (const path of files('src').filter(path => !/i18n|map-html|yandex|sampleReport|template\.ts|curved-bottom/.test(path))) {
    const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true,
      path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (node) => {
      const text = ts.isTemplateExpression(node)
        ? [node.head, ...node.templateSpans.map(span => span.literal)].map(part => part.text).join(' ')
        : ts.isJsxText(node) ? node.text : '';
      if (/[A-Za-z‘’]{2}/.test(text) && !technical.test(node.getText().replace(/^`/, '')))
        leaks.push(`${path}: ${node.getText().trim()}`);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  assert.deepEqual(leaks, []);
});
