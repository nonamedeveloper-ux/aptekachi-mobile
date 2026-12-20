// Hisobot uchun sof (UI'siz) formatlash va hisoblash funksiyalari.
// Sanalar `YYYY-MM-DD` satr sifatida ishlanadi va qurilma vaqt mintaqasiga o'girilmaydi:
// kun arifmetikasi UTC'da bajariladi, shuning uchun yozgi vaqt o'tishi natijaga ta'sir qilmaydi.
import { t } from '@/i18n';
import type { ReportCounts, ReportDoseStatus, ReportPeriod } from '../types/report.types';

export const MAX_REPORT_DAYS = 366;
export const NO_DATA_TEXT = 'Ma’lumot mavjud emas';
export const EMPTY_PERIOD_TEXT = 'Tanlangan davrda qabul ma’lumotlari mavjud emas';

const DAY_MS = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Qurilmaning bugungi kalendar sanasi (`YYYY-MM-DD`). */
export function localIsoDate(date: Date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toUtcMs(iso: string) {
  const match = ISO_DATE.exec(iso);
  if (!match) return NaN;
  const [, y, m, d] = match;
  const ms = Date.UTC(Number(y), Number(m) - 1, Number(d));
  // 2026-02-31 kabi mavjud bo'lmagan sanalarni rad etadi.
  const check = new Date(ms);
  return check.getUTCFullYear() === Number(y) && check.getUTCMonth() === Number(m) - 1 && check.getUTCDate() === Number(d) ? ms : NaN;
}

function fromUtcMs(ms: number) {
  return new Date(ms).toISOString().slice(0, 10);
}

export function isValidIsoDate(iso: string) {
  return !Number.isNaN(toUtcMs(iso));
}

export function addIsoDays(iso: string, days: number) {
  return fromUtcMs(toUtcMs(iso) + days * DAY_MS);
}

/** Ikkala chegarani ham qo'shib hisoblangan kunlar soni. */
export function daysInclusive(from: string, to: string) {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS) + 1;
}

/** "Oxirgi N kun": to = bugun, from = bugun − (N − 1). */
export function presetPeriod(days: number, today: string = localIsoDate()): ReportPeriod {
  return { from: addIsoDays(today, -(days - 1)), to: today };
}

/** Maxsus davr tekshiruvi. Xato bo'lsa sababini qaytaradi, to'g'ri bo'lsa null. */
export function validatePeriod(from: string, to: string, today: string = localIsoDate()): string | null {
  if (!isValidIsoDate(from)) return t('Boshlanish sanasini to‘liq kiriting (KK.OO.YYYY).');
  if (!isValidIsoDate(to)) return t('Tugash sanasini to‘liq kiriting (KK.OO.YYYY).');
  if (to > today || from > today) return t('Kelajakdagi sanani tanlab bo‘lmaydi.');
  if (from > to) return t('Boshlanish sanasi tugash sanasidan keyin bo‘lmasin.');
  if (daysInclusive(from, to) > MAX_REPORT_DAYS) return t('Davr {1} kundan oshmasin.', MAX_REPORT_DAYS);
  return null;
}

/** Davrdagi barcha sanalar (`YYYY-MM-DD`), o'sish tartibida. */
export function datesInRange(from: string, to: string) {
  const count = daysInclusive(from, to);
  if (!Number.isFinite(count) || count <= 0) return [];
  return Array.from({ length: count }, (_, i) => addIsoDays(from, i));
}

/** `2026-11-28` → `28.11.2026`. Vaqt mintaqasiga o'girilmaydi. */
export function formatDate(iso: string) {
  const match = ISO_DATE.exec(iso.slice(0, 10));
  return match ? `${match[3]}.${match[2]}.${match[1]}` : iso;
}

/** `28.11.2026` (yoki qisman kiritilgan) → `2026-11-28`; to'liq bo'lmasa bo'sh satr. */
export function parseDisplayDate(value: string) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim());
  return match ? `${match[3]}-${match[2]}-${match[1]}` : '';
}

/** Kiritilayotgan raqamlarni `KK.OO.YYYY` niqobiga keltiradi. */
export function maskDisplayDate(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('.');
}

/** `28.11` — kalendar ustuni sarlavhasi uchun. */
export function formatShortDate(iso: string) {
  return formatDate(iso).slice(0, 5);
}

/**
 * ISO sana-vaqtni server bergan ko'rinishda chiqaradi (qurilma mintaqasiga o'girilmaydi):
 * `2026-12-04T10:15:00+05:00` → `04.12.2026, 10:15`. `Z` bilan tugasa — `UTC` qo'shiladi.
 */
export function formatDateTime(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(value);
  if (!match) return value;
  return `${formatDate(match[1])}, ${match[2]}${/Z$/i.test(value) ? ' UTC' : ''}`;
}

/** 85.7 → "85,7%", 100 → "100%", null → "Ma’lumot mavjud emas". */
export function formatPercent(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return t(NO_DATA_TEXT);
  const rounded = Math.round(value * 10) / 10;
  return `${String(rounded).replace('.', ',')}%`;
}

/** Ulush (0–100) — stacked bar va ustunlar uchun. Rejalashtirilmagan bo'lsa 0. */
export function share(part: number, total: number) {
  return total > 0 ? Math.max(0, Math.min(100, (part / total) * 100)) : 0;
}

export function periodLabel(period: { from: string; to: string; days: number }) {
  return t('{1} – {2} • {3} kunlik kuzatuv', formatDate(period.from), formatDate(period.to), period.days);
}

export const statusLabels: Record<ReportDoseStatus, string> = {
  TAKEN: 'Qabul qilindi',
  SKIPPED: 'O‘tkazildi',
  UNMARKED: 'Belgilanmagan',
  PENDING: 'Kutilmoqda',
};

export const statusShort: Record<ReportDoseStatus, string> = {
  TAKEN: 'Q',
  SKIPPED: 'O',
  UNMARKED: 'B',
  PENDING: '·',
};

export function statusLabel(status: ReportDoseStatus) {
  return t(statusLabels[status] ?? status);
}

export function isEmptyReport(summary: Pick<ReportCounts, 'planned' | 'pending'>) {
  return summary.planned === 0 && summary.pending === 0;
}

const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** HTML'ga qo'yiladigan har qanday server yoki foydalanuvchi qiymati shu orqali o'tadi. */
export function escapeHtml(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, ch => htmlEscapes[ch]);
}

/** `Aptekachi_Hisobot_2026-11-28_2026-12-04.pdf` — bemor ismi qo'shilmaydi. */
export function reportFileName(from: string, to: string) {
  const safe = (value: string) => value.replace(/[^0-9-]/g, '');
  return `Aptekachi_Hisobot_${safe(from)}_${safe(to)}.pdf`;
}

/** Massivni n tadan bo'laklarga ajratadi (kalendar 7 kunlik bloklari uchun). */
export function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

type DailyCounts = ReportCounts & { date: string };

/** 31 kundan uzun davr uchun kunlik ma'lumot haftalarga (7 kunlik bloklar) yig'iladi. */
export function groupDaily(daily: DailyCounts[]): { label: string; counts: ReportCounts }[] {
  const sorted = [...daily].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  if (sorted.length <= 31) return sorted.map(day => ({ label: formatShortDate(day.date), counts: day }));
  return chunk(sorted, 7).map(week => {
    const counts = week.reduce<ReportCounts>((sum, day) => ({
      planned: sum.planned + day.planned,
      taken: sum.taken + day.taken,
      skipped: sum.skipped + day.skipped,
      unmarked: sum.unmarked + day.unmarked,
      pending: sum.pending + day.pending,
      adherencePercent: null,
    }), { planned: 0, taken: 0, skipped: 0, unmarked: 0, pending: 0, adherencePercent: null });
    counts.adherencePercent = counts.planned > 0 ? (counts.taken / counts.planned) * 100 : null;
    const first = week[0].date;
    const last = week[week.length - 1].date;
    return { label: `${formatShortDate(first)}–${formatShortDate(last)}`, counts };
  });
}

/** Qurilmaning hozirgi vaqti, mahalliy offset bilan: `2026-12-05T14:30:00+05:00`. */
export function localIsoDateTime(date: Date = new Date()) {
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  return `${localIsoDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${sign}${pad(offset / 60)}:${pad(offset % 60)}`;
}
