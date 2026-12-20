import { Linking } from 'react-native';
import { t } from '@/i18n';

export type LatLng = { latitude: number; longitude: number };

export type Pharmacy = {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  location: LatLng;
  /** OpenStreetMap `opening_hours` formatida, masalan "Mo-Sa 08:00-22:00; Su 09:00-21:00" yoki "24/7". */
  hours?: string;
  /** Jamoa tomonidan tekshirilgan (Telegram bot / backend orqali qo'shilgan). */
  verified?: boolean;
};

export const TASHKENT_CENTER: LatLng = { latitude: 41.3111, longitude: 69.2797 };

// Dorixonalar ilova ichiga joylangan OpenStreetMap ma'lumotidan olinadi (O'zbekiston bo'yicha ~2,4 ming ta):
// bir zumda ochiladi, internetsiz ishlaydi va bepul serverlar bandligiga bog'liq emas.
// Yangilash: node scripts/update-pharmacies.mjs. Server ulanganda bu funksiya backend so'roviga almashtiriladi.
type Row = [id: string, lat: number, lon: number, name: string, address: string, phone: string, hours: string];

let all: Pharmacy[] | null = null;

const fromRow = ([id, lat, lon, name, address, phone, hours]: Row, verified = false): Pharmacy => ({
  id,
  name: name || 'Dorixona',
  address: address || undefined,
  phone: phone || undefined,
  hours: hours || undefined,
  location: { latitude: lat, longitude: lon },
  verified: verified || undefined,
});

// Tekshirilgan dorixona 50 m ichidagi OpenStreetMap yozuvini almashtiradi (dublikat bo'lmasligi uchun).
const DUPLICATE_RADIUS_M = 50;

function bundled(): Pharmacy[] {
  if (!all) {
    const osm = (require('./pharmacies-uz.json') as { rows: Row[] }).rows.map(row => fromRow(row));
    const verified = (require('./pharmacies-verified.json') as { rows: Row[] }).rows.map(row => fromRow(row, true));
    all = [
      ...verified,
      ...osm.filter(p => !verified.some(v => distanceMeters(v.location, p.location) < DUPLICATE_RADIUS_M)),
    ];
  }
  return all;
}

const RADII = [3000, 7000, 15000];
const MIN_RESULTS = 8;
const MAX_RESULTS = 60;

export async function fetchNearbyPharmacies(center: LatLng): Promise<Pharmacy[]> {
  const sorted = bundled()
    .map(p => ({ p, d: distanceMeters(center, p.location) }))
    .sort((a, b) => a.d - b.d);
  // Atrofda kam bo'lsa radius kengaytiriladi (3 → 7 → 15 km).
  const radius = RADII.find(r => sorted.filter(x => x.d <= r).length >= MIN_RESULTS) ?? RADII[RADII.length - 1];
  return sorted.filter(x => x.d <= radius).slice(0, MAX_RESULTS).map(x => ({ ...x.p, name: t(x.p.name) })); // nomsiz yozuv: "Dorixona"
}

/** Ikki nuqta orasidagi masofa (metr), haversine formulasi. */
export function distanceMeters(a: LatLng, b: LatLng) {
  const R = 6371000;
  const rad = (d: number) => d * Math.PI / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(meters: number) {
  return meters < 1000 ? t('{1} m', Math.round(meters / 10) * 10) : t('{1} km', (meters / 1000).toFixed(1).replace('.', ','));
}

// --- Ish vaqti (OSM opening_hours) ---

const dayCodes = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
type Range = { from: number; to: number };

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const fmt = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

function expandDays(spec: string): number[] {
  const days = new Set<number>();
  for (const part of spec.split(',')) {
    const [a, b] = part.trim().split('-').map(code => dayCodes.indexOf(code));
    if (a < 0 || (b !== undefined && b < 0)) throw new Error('days');
    if (b === undefined) days.add(a);
    else for (let d = a; ; d = (d + 1) % 7) { days.add(d); if (d === b) break; }
  }
  return [...days];
}

/** Hafta kunlari bo'yicha ish oraliqlari; tushunarsiz format bo'lsa null. */
function parseHours(hours: string): Range[][] | null {
  const week: Range[][] = Array.from({ length: 7 }, () => []);
  try {
    for (const rule of hours.split(';').map(r => r.trim()).filter(Boolean)) {
      const match = /^((?:[A-Z][a-z](?:-[A-Z][a-z])?,?\s*)+)?\s*(.+)$/.exec(rule);
      if (!match) return null;
      const days = match[1] ? expandDays(match[1].replace(/\s/g, '')) : [0, 1, 2, 3, 4, 5, 6];
      if (/^off$/i.test(match[2].trim())) { days.forEach(d => { week[d] = []; }); continue; }
      const ranges = match[2].split(',').map(r => {
        const m = /^(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/.exec(r.trim());
        if (!m) throw new Error('range');
        return { from: toMinutes(m[1]), to: toMinutes(m[2]) };
      });
      days.forEach(d => { week[d] = ranges; });
    }
    return week;
  } catch {
    return null;
  }
}

/** open: true/false, ish vaqti noma'lum bo'lsa null. */
export type OpenState = { open: boolean | null; label: string };

export function openState(pharmacy: Pharmacy, now = new Date()): OpenState {
  const hours = pharmacy.hours?.trim();
  if (!hours) return { open: null, label: t('Ish vaqti noma’lum') };
  if (hours === '24/7') return { open: true, label: t('Kecha-kunduz ochiq') };

  const week = parseHours(hours);
  if (!week) return { open: null, label: hours };

  const day = now.getDay();
  const minute = now.getHours() * 60 + now.getMinutes();
  const yesterday = week[(day + 6) % 7];

  // Kechagi tungi smenadan davom etayotgan bo'lishi mumkin (masalan 20:00-02:00).
  const overnight = yesterday.find(r => r.to < r.from && minute < r.to);
  if (overnight) return { open: true, label: t('Ochiq · {1} gacha', fmt(overnight.to)) };

  const current = week[day].find(r => r.to < r.from ? minute >= r.from : minute >= r.from && minute < r.to);
  if (current) return { open: true, label: t('Ochiq · {1} gacha', fmt(current.to)) };

  const later = week[day].filter(r => r.from > minute).sort((a, b) => a.from - b.from)[0];
  if (later) return { open: false, label: t('Yopiq · {1} da ochiladi', fmt(later.from)) };

  const tomorrow = week[(day + 1) % 7][0];
  return { open: false, label: tomorrow ? t('Yopiq · ertaga {1} da', fmt(tomorrow.from)) : t('Yopiq') };
}

/** Yandex xaritasida (ilova o'rnatilgan bo'lsa — ilovada) yo'nalishni ochadi. */
export function openDirections(to: LatLng, from?: LatLng) {
  const start = from ? `${from.latitude},${from.longitude}` : '';
  return Linking.openURL(`https://yandex.uz/maps/?rtext=${start}~${to.latitude},${to.longitude}&rtt=auto`);
}

export function callPharmacy(phone: string) {
  return Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
}
