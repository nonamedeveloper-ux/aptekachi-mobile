// Ilova matnlarini Tilmoch API orqali rus va qoraqalpoq tillariga tarjima qiladi.
//
//   1. .env.local fayliga yozing:  TILMOCH_API_KEY=...   (fayl git'ga tushmaydi)
//   2. Narxni ko'rish:   node scripts/translate-ui.mjs matnlar.json --dry-run
//   3. Tarjima qilish:   node --use-system-ca --env-file=.env.local scripts/translate-ui.mjs matnlar.json
//
// Kirish: o'zbekcha matnlar ro'yxati (JSON massiv). Natija: src/i18n/ru.json va src/i18n/kaa.json
// ({ "o'zbekcha matn": "tarjima" }). Tayyor tarjimalar qayta yuborilmaydi, qo'lda tuzatilganlari saqlanadi.
// Hujjat: https://developer.tahrirchi.uz/uz/docs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ENDPOINT = 'https://websocket.tahrirchi.uz/translate-v2';
const MODEL = 'sayqalchi';
const PRICE_PER_CHAR = 0.35; // so'm, 2026-yil dekabr holatiga
const BATCH_SIZE = 40;
const PAUSE_MS = 1500; // cheklov: daqiqasiga 50 so'rov
const OUTPUT_DIR = fileURLToPath(new URL('../src/i18n/', import.meta.url));
export const TARGETS = { ru: 'rus_Cyrl', kaa: 'kaa_Latn' };

/** {name} kabi o'rinbosarlar tarjimada aynan saqlanishi shart — aks holda matn bo'sh joy bilan chiqadi. */
const placeholders = text => (text.match(/\{\w+\}/g) ?? []).sort().join();
export const isValid = (source, translated) =>
  typeof translated === 'string' && translated.trim() !== '' && placeholders(source) === placeholders(translated);

export const missing = (texts, done) => [...new Set(texts)].filter(text => !Object.hasOwn(done, text));

async function translateBatch(texts, target, key) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: key },
    body: JSON.stringify({ texts, source_lang: 'uzn_Latn', target_lang: target, model: MODEL }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Tilmoch ${response.status}: ${body.message ?? 'noma’lum xato'}`);
  if (!Array.isArray(body.translated_texts) || body.translated_texts.length !== texts.length) {
    throw new Error('Tilmoch javobidagi tarjimalar soni mos kelmadi');
  }
  return body.translated_texts;
}

async function main() {
  const [input, ...flags] = process.argv.slice(2);
  if (!input) throw new Error('Matnlar faylini ko‘rsating: scripts/translate-ui.mjs matnlar.json');
  const texts = JSON.parse(fs.readFileSync(input, 'utf8'));
  const dryRun = flags.includes('--dry-run');
  const key = process.env.TILMOCH_API_KEY;
  if (!dryRun && !key) throw new Error('TILMOCH_API_KEY topilmadi (.env.local)');

  for (const [language, target] of Object.entries(TARGETS)) {
    const file = path.join(OUTPUT_DIR, `${language}.json`);
    const done = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    const todo = missing(texts, done);
    const chars = todo.reduce((sum, text) => sum + text.length, 0);
    console.log(`${language}: ${todo.length} ta matn, ${chars} belgi, taxminan ${Math.ceil(chars * PRICE_PER_CHAR)} so‘m`);
    if (dryRun) continue;

    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    for (let i = 0; i < todo.length; i += BATCH_SIZE) {
      const batch = todo.slice(i, i + BATCH_SIZE);
      const translated = await translateBatch(batch, target, key);
      batch.forEach((source, index) => {
        if (isValid(source, translated[index])) done[source] = translated[index];
        else console.warn(`${language}: qo‘lda tekshiring → ${source}`);
      });
      // Har bo'lakdan keyin yoziladi: uzilib qolsa, to'langan tarjimalar yo'qolmaydi.
      fs.writeFileSync(file, JSON.stringify(done, null, 2) + '\n');
      await new Promise(resolve => setTimeout(resolve, PAUSE_MS));
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
