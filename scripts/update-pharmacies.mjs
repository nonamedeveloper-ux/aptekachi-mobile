// O'zbekistondagi barcha dorixonalarni OpenStreetMap'dan (Overpass API) yuklab,
// ilova ichiga joylanadigan ixcham JSON'ga aylantiradi: src/data/pharmacies-uz.json
//
// Ishlatish:
//   node scripts/update-pharmacies.mjs              — internetdan yuklash
//   node scripts/update-pharmacies.mjs raw.json     — avval yuklangan Overpass javobidan
//
// Bepul Overpass serverlari tez-tez band bo'ladi (504) — skript bir necha marta qayta urinadi.
// Ma'lumotlar © OpenStreetMap hissadorlari, ODbL litsenziyasi.

import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/data/pharmacies-uz.json', import.meta.url);
const SERVERS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
const QUERY = '[out:json][timeout:180];area["ISO3166-1"="UZ"][admin_level=2]->.uz;nwr["amenity"="pharmacy"](area.uz);out center tags;';

async function download() {
  for (let attempt = 1; attempt <= 6; attempt++) {
    for (const server of SERVERS) {
      try {
        const response = await fetch(server, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'curl/8.0' },
          body: `data=${encodeURIComponent(QUERY)}`,
          signal: AbortSignal.timeout(200_000),
        });
        console.log(`${attempt}. ${server} → ${response.status}`);
        if (response.ok) return await response.json();
      } catch (error) {
        console.log(`${attempt}. ${server} → ${error.message}`);
      }
    }
  }
  throw new Error('Overpass serverlari javob bermadi, keyinroq qayta urinib ko‘ring.');
}

const raw = process.argv[2] ? JSON.parse(await readFile(process.argv[2], 'utf8')) : await download();

const round = n => Math.round(n * 1e6) / 1e6;
const rows = raw.elements.flatMap(el => {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) return [];
  const t = el.tags ?? {};
  const street = t['addr:street'];
  const address = street ? (t['addr:housenumber'] ? `${street}, ${t['addr:housenumber']}` : street) : (t['addr:full'] ?? '');
  const phone = (t.phone ?? t['contact:phone'] ?? '').split(';')[0].trim();
  const name = (t['name:uz'] || t.name || t.brand || '').trim();
  // Ixcham qator: [id, lat, lon, nom, manzil, telefon, ish vaqti]
  return [[`${el.type[0]}${el.id}`, round(lat), round(lon), name, address, phone, t.opening_hours ?? '']];
});

await writeFile(OUT, JSON.stringify({
  source: 'OpenStreetMap contributors (ODbL)',
  updated: new Date().toISOString().slice(0, 10),
  rows,
}));
console.log(`${rows.length} ta dorixona saqlandi → src/data/pharmacies-uz.json`);
