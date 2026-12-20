// Tilmoch'dan qaytgan Word jadvalini src/i18n/<til>.json ga o'tkazadi.
//   node scripts/import-translations.cjs "docs/tarjima/aptekachi-matnlar kk.docx" kaa
// Kalit — o'zbekcha matn (docs/tarjima/manba.json), qator raqami bo'yicha bog'lanadi.
// Mashina tarjimasi xatolari FIXES da tuzatiladi, shunda qayta import ularni yo'qotmaydi.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const FIXES = {
  kaa: {
    'Du': 'Dú', 'Se': 'Siy', 'Chor': 'Sár', 'Pay': 'Piy', 'Sha': 'She', 'Ya': 'Ek',
    'Ch': 'Sár', 'Pa': 'Piy', 'Sh': 'She',
    'Sinov dorisi': 'Sınaq dárisi',
    '08:00 · Nonushtadan keyin': '08:00 · Azanǵı awqattan keyin',
    'Tafsilot': 'Maǵlıwmat',
    'Tafsilotlar': 'Tolıǵıraq',
    'Kengaytirilgan sozlamalar': 'Keńeytilgen sazlamalar',
    'PDF fayl qurilmangizda yaratildi': 'PDF fayl qurılmańızda jaratıldı',
    'Tanlangan davrda qabul ma’lumotlari mavjud emas': 'Tańlanǵan dáwirde qabıllaw maǵlıwmatları joq',
    'Boshlanish sanasini to‘liq kiriting (KK.OO.YYYY).': 'Baslanıw sánesin tolıq kirgiziń (KK.OO.YYYY).',
    'Tugash sanasini to‘liq kiriting (KK.OO.YYYY).': 'Tamamlanıw sánesin tolıq kirgiziń (KK.OO.YYYY).',
    'Maxfiylik siyosatiga rozilik bildirasiz.': 'Qupıyalılıq siyasatına razılıq bildiresiz.',
    'Namuna dorilari haqiqiy emas, shuning uchun eslatmalari odatda o‘chiq. Yoqsangiz, yaqin 24 soat uchun “[Namuna]” belgili eslatmalar keladi.':
      'Úlgi dáriler haqıyqıy emes, sonıń ushın olardıń esletpeleri ádette óshirilgen. Jaqsańız, jaqın 24 saat ushın "[Úlgi]" belgili esletpeler keledi.',
  },
  ru: {},
};
const BRAND = /Farmatsevt(?! APK)|Farmatsevt|Dárixanashı|Фармацевт(?= APK)|Аптекач[иь]/g;

const [file, lang] = process.argv.slice(2);
if (!file || !FIXES[lang]) throw new Error('Foydalanish: import-translations.cjs <fayl.docx> <ru|kaa>');
const source = JSON.parse(fs.readFileSync('docs/tarjima/manba.json', 'utf8'));
const xml = execFileSync('unzip', ['-p', file, 'word/document.xml'], { maxBuffer: 1e8 }).toString();
const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const text = cell => decode([...cell.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(m => m[1]).join('')).trim();
const rows = new Map([...xml.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map(row => {
  const cells = [...row[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map(c => text(c[0]));
  return [Number(cells[0].replace(/\D/g, '')), cells[1]];
}));
const placeholders = s => (s.match(/\{\d+\}/g) ?? []).sort().join();

const result = {};
const problems = [];
source.forEach((key, index) => {
  let value = FIXES[lang][key] ?? rows.get(index + 1);
  if (!value || placeholders(key) !== placeholders(value)) return problems.push(index + 1);
  // Ilova nomi tarjima qilinmaydi.
  if (key.includes('Aptekachi')) value = value.replace(BRAND, 'Aptekachi');
  // Tugma va sarlavhalar manbadagidek bosh harfdan boshlanadi.
  if (/^\p{Lu}/u.test(key)) value = value.charAt(0).toLocaleUpperCase() + value.slice(1);
  result[key] = value;
});
if (problems.length) throw new Error('Qator yo‘q yoki {n} belgisi buzilgan: ' + problems.join(', '));
fs.writeFileSync(`src/i18n/${lang}.json`, JSON.stringify(result, null, 2) + '\n');
console.log(lang, Object.keys(result).length, 'ta matn yozildi');
