import { drugCatalog, type CatalogDrug, type DrugCategory } from './drug-catalog';

// Dori nomini qidirish: lotin/kirill, o'zbekcha/ruscha/xalqaro yozilish farqlari va kichik xatolarni
// kechiradi ("paratsetamol", "парацетамол", "Paracetamol"; "galoperidol" ↔ "Haloperidol").
// Hammasi qurilmada ishlaydi — so'rov hech qayerga yuborilmaydi.

const CYRILLIC: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'k',
  л: 'l', м: 'm', н: 'n', о: 'o', ў: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ҳ: 'h', ц: 's',
  ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/**
 * Ovoz skeleti: turli yozuvlarda bir xil o'qiladigan nomlar bir xil satrga keladi.
 * `xAsH` — so'z boshidagi lotin "x" ni o'zbekcha "x" (rus "х") deb o'qish varianti.
 */
export function skeleton(text: string, xAsH = false): string {
  let s = text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/[‘’ʻʼ'`]/g, '');
  s = s.replace(/[а-яёўқғҳ]/g, ch => CYRILLIC[ch] ?? ch);
  if (xAsH) s = s.replace(/(^|[^a-z])x/g, '$1h');
  s = s
    .replace(/ph/g, 'f')
    .replace(/th/g, 't')
    .replace(/ch(?=[lr])/g, 'h')
    .replace(/kh/g, 'h')
    .replace(/ts/g, 's')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/q/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/w/g, 'v')
    .replace(/y/g, 'i')
    .replace(/h/g, 'g')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  // Qo'shaloq harflar: "amoxicillin" ↔ "амоксициллин" ↔ "amoksisilin"
  return s.replace(/([a-z])\1+/g, '$1');
}

function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

type Indexed = { drug: CatalogDrug; name: string; nameWords: string[]; inn: string; innWords: string[] };

const indexed: Indexed[] = drugCatalog.map(drug => {
  const name = skeleton(drug.name);
  const inn = skeleton(drug.inn);
  return { drug, name, nameWords: name.split(' '), inn, innWords: inn.split(' ') };
});

/** Bitta skelet bo'yicha moslik bahosi (0 — mos emas) */
function scoreOne(entry: Indexed, q: string): number {
  const compact = q.replace(/ /g, '');
  if (entry.name.startsWith(q) || entry.name.replace(/ /g, '').startsWith(compact)) return 100;
  if (entry.nameWords.some(word => word.startsWith(q))) return 85;
  if (entry.inn.startsWith(q)) return 70;
  if (entry.innWords.some(word => word.startsWith(q))) return 60;
  if (q.length >= 3 && entry.name.includes(q)) return 45;
  // Xato bilan yozilgan: so'z boshining shu uzunlikdagi qismi bilan taqqoslash
  if (q.length >= 4) {
    const tolerance = q.length >= 8 ? 2 : 1;
    // Birinchi harf mos bo'lishi shart — aks holda "galo" → "Maalox" kabi shovqin chiqadi
    const close = (word: string) => word[0] === q[0] && levenshtein(word.slice(0, q.length), q) <= tolerance;
    if (entry.nameWords.some(close)) return 30;
    if (entry.innWords.some(close)) return 20;
  }
  return 0;
}

export type DrugSuggestion = {
  /** Maydonga yoziladigan matn: "Nurofen 200 mg" */
  label: string;
  name: string;
  inn: string;
  form: CatalogDrug['form'];
  strength: string | null;
  category: DrugCategory;
};

/**
 * Yozilayotgan matn bo'yicha takliflar. Har bir doza alohida taklif bo'ladi, shunda tanlanganda nom
 * va kuch birdan to'ladi. 2 harfdan qisqa so'rovga bo'sh ro'yxat.
 */
export function searchDrugs(query: string, limit = 8): DrugSuggestion[] {
  const q = skeleton(query);
  if (q.replace(/ /g, '').length < 2) return [];
  const qh = skeleton(query, true);

  const ranked = indexed
    .map(entry => ({ entry, score: Math.max(scoreOne(entry, q), qh !== q ? scoreOne(entry, qh) : 0) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.drug.name.length - b.entry.drug.name.length || a.entry.drug.name.localeCompare(b.entry.drug.name));

  const out: DrugSuggestion[] = [];
  const seen = new Set<string>();
  for (const { entry } of ranked) {
    const { drug } = entry;
    const strengths = drug.strengths.length ? drug.strengths : [null];
    for (const strength of strengths) {
      const label = strength ? `${drug.name} ${strength}` : drug.name;
      const key = `${label}|${drug.form}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ label, name: drug.name, inn: drug.inn, form: drug.form, strength, category: drug.category });
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/** Katalog turkumi → "Dori turi" segmenti */
export const CATEGORY_SEGMENT: Record<DrugCategory, string> = {
  p: 'Og‘riq',
  a: 'Antibiotik',
  v: 'Vitamin',
  o: 'Boshqa',
};
