import type { ApiDose } from '@/api/core';
import type { Medicine } from '@/state/app-state';

// Kunlik qabul tarixi: kalendar, tarix va salomatlik ko'rsatkichlari shu yerdan o'qiydi.
// Kalit — mahalliy sana (YYYY-MM-DD), ichida dori ID'si bo'yicha yozuv. Dori o'chirilsa ham
// uning tarixi ko'rinishi uchun yozuvda nom/doza/vaqtlar nusxasi saqlanadi.

export type DoseRecord = {
  status: 'taken' | 'missed';
  /** Belgilangan vaqt (HH:MM) — faqat o'sha kunning o'zida belgilanganda. */
  at?: string;
  name: string;
  dose: string;
  times: string[];
};

export type DoseHistory = Record<string, Record<string, DoseRecord>>;

/** Kalendar katagi va kun ro'yxatidagi holat. */
export type EntryStatus = 'taken' | 'missed' | 'pending' | 'unrecorded' | 'planned';

export type DayEntry = {
  medicine: Medicine;
  status: EntryStatus;
  at?: string;
  /** Dori ro'yxatdan o'chirilgan, faqat tarixda qolgan. */
  removed: boolean;
};

/** Kunning umumiy holati: kalendar katagini bo'yash uchun. */
export type DaySummary = 'done' | 'partial' | 'missed' | 'pending' | 'planned' | 'none';

// Tarix shuncha kundan eskisi o'chiriladi — saqlanma (AsyncStorage) cheksiz o'smasin.
export const HISTORY_DAYS = 400;

// Mahalliy sana: toISOString() UTC qaytaradi va Toshkentda 00:00–05:00 orasida kechagi kunni beradi.
export const localIsoDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const parseIsoDate = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const addDays = (iso: string, amount: number) => {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + amount);
  return localIsoDate(date);
};

/** Dori shu kunda (vaqtidan qat'i nazar) ichilishi rejalashtirilganmi. */
export const appliesOnDate = (medicine: Medicine, date: Date) => {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const start = parseIsoDate(medicine.schedule.startDate);
  if (day.getTime() < start.getTime()) return false;

  if (medicine.schedule.durationDays != null) {
    const end = new Date(start);
    end.setDate(end.getDate() + medicine.schedule.durationDays - 1);
    if (day.getTime() > end.getTime()) return false;
  }

  if (medicine.schedule.days.length > 0 && !medicine.schedule.days.includes(day.getDay())) return false;

  return true;
};

export const firstTime = (m: Pick<Medicine, 'schedule'>) => [...m.schedule.times].sort()[0] ?? '';

/** Bitta yozuvni qo'yadi (record) yoki o'chiradi (null) — o'zgarmas (immutable) nusxa qaytaradi. */
export function writeRecord(history: DoseHistory, date: string, id: string, record: DoseRecord | null): DoseHistory {
  const day = { ...history[date] };
  if (record) day[id] = record;
  else delete day[id];
  const next = { ...history };
  if (Object.keys(day).length) next[date] = day;
  else delete next[date];
  return next;
}

export const recordFor = (medicine: Medicine, status: DoseRecord['status'], at?: string): DoseRecord => ({
  status,
  ...(at ? { at } : {}),
  name: medicine.name,
  dose: medicine.dose,
  times: medicine.schedule.times,
});

/** Eski (tarixsiz) saqlanmadan o'tish: dorilarning saqlangan kunlik holati tarixga ko'chiriladi. */
export function seedHistory(history: DoseHistory | undefined, medicines: Medicine[]): DoseHistory {
  let next = history ?? {};
  for (const m of medicines) {
    if (m.status === 'pending' || !m.statusDate || next[m.statusDate]?.[m.id]) continue;
    next = writeRecord(next, m.statusDate, m.id, recordFor(m, m.status, m.statusAt));
  }
  return next;
}

export function pruneHistory(history: DoseHistory, today: string): DoseHistory {
  const oldest = addDays(today, -HISTORY_DAYS);
  if (Object.keys(history).every(date => date >= oldest)) return history;
  return Object.fromEntries(Object.entries(history).filter(([date]) => date >= oldest));
}

/** Lokal ID (local-…) server ID'siga almashganda tarix yozuvlarini ham ko'chiradi. */
export function renameInHistory(history: DoseHistory, from: string, to: string): DoseHistory {
  let changed = false;
  const next: DoseHistory = {};
  for (const [date, day] of Object.entries(history)) {
    if (day[from]) {
      changed = true;
      const { [from]: record, ...rest } = day;
      next[date] = { ...rest, [to]: record };
    } else next[date] = day;
  }
  return changed ? next : history;
}

const hhmm = (iso: string) => {
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

/**
 * Serverdagi doza hodisalarini tarixga qo'shadi. Bugun uchun server holati to'liq manba
 * (PENDING — yozuv o'chiriladi); o'tgan kunlar uchun faqat hal bo'lgan holatlar yoziladi.
 * `skip` — hali serverga yetib bormagan lokal belgilar (ular ustidan yozilmaydi).
 */
export function applyDosesToHistory(
  history: DoseHistory,
  doses: ApiDose[],
  medicines: Medicine[],
  today: string,
  skip: (id: string, date: string) => boolean = () => false,
): DoseHistory {
  const groups = new Map<string, ApiDose[]>();
  for (const dose of doses) {
    const key = `${localIsoDate(new Date(dose.scheduledAt))}|${dose.scheduleId}`;
    const list = groups.get(key);
    if (list) list.push(dose); else groups.set(key, [dose]);
  }

  let next = history;
  for (const [key, events] of groups) {
    const [date, id] = key.split('|');
    if (date > today || skip(id, date)) continue;

    const anyPending = events.some(e => e.status === 'PENDING');
    const anyTaken = events.some(e => e.status === 'TAKEN');
    const status: DoseRecord['status'] | 'pending' = date === today
      ? anyPending ? 'pending' : anyTaken ? 'taken' : 'missed'
      : anyTaken ? 'taken' : anyPending ? 'pending' : 'missed';

    if (status === 'pending') {
      if (date === today && next[date]?.[id]) next = writeRecord(next, date, id, null);
      continue;
    }

    const medicine = medicines.find(m => m.id === id);
    const known = next[date]?.[id];
    const base = medicine ? recordFor(medicine, status) : known ? { ...known, status } : null;
    if (!base) continue;

    const confirmed = events.map(e => e.confirmedAt).filter((v): v is string => !!v).sort();
    const confirmedAt = confirmed.length ? confirmed[confirmed.length - 1] : null;
    const at = confirmedAt && localIsoDate(new Date(confirmedAt)) === date ? hhmm(confirmedAt) : undefined;
    const record: DoseRecord = { ...base, status, ...(at ? { at } : {}) };
    if (!at) delete record.at;

    if (known && known.status === record.status && known.at === record.at && known.name === record.name) continue;
    next = writeRecord(next, date, id, record);
  }
  return next;
}

const removedMedicine = (id: string, date: string, record: DoseRecord): Medicine => ({
  id,
  name: record.name,
  category: 'Dori',
  color: 'green',
  dose: record.dose,
  status: record.status,
  schedule: { times: record.times, days: [], startDate: date, durationDays: 1, reminder: false },
});

/** Berilgan kundagi barcha dorilar va ularning shu kundagi holati. */
export function dayEntries(date: Date, medicines: Medicine[], history: DoseHistory, today: string): DayEntry[] {
  const iso = localIsoDate(date);
  const records = history[iso] ?? {};
  const entries: DayEntry[] = [];

  for (const medicine of medicines) {
    if (!appliesOnDate(medicine, date)) continue;
    if (iso === today) {
      const fresh = medicine.status !== 'pending' && medicine.statusDate === today;
      entries.push({ medicine, status: fresh ? medicine.status : 'pending', at: fresh ? medicine.statusAt : undefined, removed: false });
    } else {
      const record = records[medicine.id];
      entries.push({
        medicine,
        status: record ? record.status : iso < today ? 'unrecorded' : 'planned',
        at: record?.at,
        removed: false,
      });
    }
  }

  // Ro'yxatda yo'q (o'chirilgan yoki jadvali o'zgargan) dorilarning shu kungi yozuvlari ham ko'rinadi.
  if (iso <= today) {
    for (const [id, record] of Object.entries(records)) {
      if (entries.some(e => e.medicine.id === id)) continue;
      const current = medicines.find(m => m.id === id);
      entries.push({
        medicine: current ?? removedMedicine(id, iso, record),
        status: record.status,
        at: record.at,
        removed: !current,
      });
    }
  }

  return entries.sort((a, b) => firstTime(a.medicine).localeCompare(firstTime(b.medicine)));
}

export function summarizeDay(entries: DayEntry[], iso: string, today: string): DaySummary {
  if (!entries.length) return 'none';
  if (iso > today) return 'planned';

  const taken = entries.filter(e => e.status === 'taken').length;
  const pending = entries.filter(e => e.status === 'pending').length;
  const missed = entries.length - taken - pending;

  if (taken === entries.length) return 'done';
  if (pending > 0) return taken || missed ? 'partial' : 'pending';
  return taken ? 'partial' : 'missed';
}

/** Oxirgi `days` kun (bugunni ham qo'shib) bo'yicha bajarilish statistikasi. */
export function adherence(days: number, medicines: Medicine[], history: DoseHistory, today: string) {
  let taken = 0;
  let missed = 0;
  let pending = 0;
  const perDay: { date: string; summary: DaySummary; taken: number; total: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const iso = addDays(today, -i);
    const entries = dayEntries(parseIsoDate(iso), medicines, history, today);
    const dayTaken = entries.filter(e => e.status === 'taken').length;
    const dayPending = entries.filter(e => e.status === 'pending').length;
    taken += dayTaken;
    pending += dayPending;
    missed += entries.length - dayTaken - dayPending;
    perDay.push({ date: iso, summary: summarizeDay(entries, iso, today), taken: dayTaken, total: entries.length });
  }

  const resolved = taken + missed;
  return { taken, missed, pending, total: taken + missed + pending, percent: resolved ? Math.round(taken / resolved * 100) : 0, perDay };
}

/** Namuna rejimi uchun ishonarli tarix: kalendar bo'sh ko'rinmasin. */
export function demoHistory(medicines: Medicine[], today: string): DoseHistory {
  let history: DoseHistory = {};
  for (let i = 1; i <= 24; i++) {
    const iso = addDays(today, -i);
    medicines.forEach((m, index) => {
      const roll = (i * 7 + index * 3) % 10;
      if (roll === 0) return; // belgilanmagan kun
      history = writeRecord(history, iso, m.id, recordFor(m, roll < 8 ? 'taken' : 'missed'));
    });
  }
  return history;
}
