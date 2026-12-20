import { i18nStub } from './i18n-stub.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// Sessiya izolyatsiyasi (eslatmalar akkauntga bog'langan) va kunlik qabul tarixi (kalendar) testlari.
function load(file, mocks) {
  const source = fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
  } }).outputText;
  const exports = {};
  vm.runInNewContext(output, {
    exports, console,
    require: name => {
      if (name === '@/i18n') return i18nStub;
      if (!(name in mocks)) throw new Error('Unexpected dependency: ' + name);
      return mocks[name];
    },
  }, { filename: file });
  return exports;
}

function notifications() {
  const scheduled = [];
  let handler;
  let responseListener;
  const api = load('src/data/notifications.ts', {
    'expo': { requireOptionalNativeModule: () => ({}) },
    'react-native': { Platform: { OS: 'ios' } },
    './local-notifications': {
      setNotificationHandler: h => { handler = h; },
      cancelAllScheduledNotificationsAsync: async () => { scheduled.length = 0; },
      requestPermissionsAsync: async () => ({ status: 'granted' }),
      scheduleNotificationAsync: async request => { scheduled.push(request); },
      setNotificationCategoryAsync: async () => {},
      addNotificationResponseReceivedListener: listener => {
        responseListener = listener;
        return { remove() {} };
      },
      getLastNotificationResponseAsync: async () => null,
      dismissNotificationAsync: async () => {},
      clearLastNotificationResponseAsync: async () => {},
      SchedulableTriggerInputTypes: { DAILY: 'daily', WEEKLY: 'weekly', DATE: 'date' },
    },
  });
  return { ...api, scheduled, handler: () => handler, emit: r => responseListener?.(r) };
}

const history = load('src/state/dose-history.ts', {});

const med = (id, overrides = {}) => ({
  id, name: 'Dori ' + id, category: 'Dori', color: 'green', dose: '1 tabletka', status: 'pending',
  schedule: { times: ['09:00'], days: [], startDate: '2026-11-01', durationDays: null, reminder: true },
  ...overrides,
});

test('eslatmalar akkaunt egasi bilan belgilanadi', async () => {
  const n = notifications();
  await n.syncMedicineReminders([med('a')], true, '+998900000002');
  assert.equal(n.scheduled.length, 1);
  assert.deepEqual({ ...n.scheduled[0].content.data }, { medicineId: 'a', account: '+998900000002' });
});

test('eslatma tugmasi javobi akkaunt bilan birga uzatiladi', () => {
  const n = notifications();
  const got = [];
  n.listenMedicineActions((id, action, account) => got.push([id, action, account]));
  n.emit({
    actionIdentifier: 'taken',
    notification: { date: 1, request: { identifier: 'x', content: { data: { medicineId: 'a', account: '+998900000009' } } } },
  });
  assert.deepEqual(got, [['a', 'taken', '+998900000009']]);
});

test('ilova ochiq paytida filtr boshqa akkaunt eslatmasini yashiradi, sinov xabarini emas', async () => {
  const n = notifications();
  n.setReminderFilter(data => data.account === '+998900000002');
  const show = async data => (await n.handler().handleNotification({ request: { content: { data } } })).shouldShowBanner;
  assert.equal(await show({ medicineId: 'a', account: '+998900000002' }), true);
  assert.equal(await show({ medicineId: 'a', account: '+998900000001' }), false);
  assert.equal(await show({ test: true }), true);
  n.setReminderFilter(null);
  assert.equal(await show({ medicineId: 'a', account: '+998900000001' }), true);
});

test('kalendar: o‘tgan kun holatlari tarixdan, belgilanmagani alohida', () => {
  const today = '2026-11-10';
  const meds = [med('a'), med('b', { schedule: { ...med('b').schedule, times: ['21:00'] } })];
  let h = {};
  h = history.writeRecord(h, '2026-11-08', 'a', history.recordFor(meds[0], 'taken'));
  h = history.writeRecord(h, '2026-11-08', 'b', history.recordFor(meds[1], 'taken'));
  h = history.writeRecord(h, '2026-11-09', 'a', history.recordFor(meds[0], 'missed'));

  const day = iso => history.dayEntries(history.parseIsoDate(iso), meds, h, today);
  assert.equal(history.summarizeDay(day('2026-11-08'), '2026-11-08', today), 'done');
  assert.deepEqual([...day('2026-11-09').map(e => e.status)], ['missed', 'unrecorded']);
  assert.equal(history.summarizeDay(day('2026-11-09'), '2026-11-09', today), 'missed');
  assert.equal(history.summarizeDay(day('2026-11-07'), '2026-11-07', today), 'missed');
  assert.equal(history.summarizeDay(day('2026-11-12'), '2026-11-12', today), 'planned');
  assert.equal(history.summarizeDay(day('2026-10-20'), '2026-10-20', today), 'none');
});

test('kalendar: bugungi holat dorining o‘zidan, qisman bajarilish', () => {
  const today = '2026-11-10';
  const meds = [med('a', { status: 'taken', statusDate: today }), med('b'), med('c', { status: 'taken', statusDate: '2026-11-09' })];
  const entries = history.dayEntries(history.parseIsoDate(today), meds, {}, today);
  assert.deepEqual([...entries.map(e => e.status)], ['taken', 'pending', 'pending']);
  assert.equal(history.summarizeDay(entries, today, today), 'partial');
});

test('o‘chirilgan dori tarixi kalendarda qoladi', () => {
  const today = '2026-11-10';
  const h = history.writeRecord({}, '2026-11-05', 'gone', { status: 'taken', name: 'Eski dori', dose: '1', times: ['08:00'] });
  const entries = history.dayEntries(history.parseIsoDate('2026-11-05'), [], h, today);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].removed, true);
  assert.equal(entries[0].medicine.name, 'Eski dori');
});

test('server dozalari tarixga yoziladi, lokal yuborilmagan belgilar ustidan yozilmaydi', () => {
  const today = '2026-11-10';
  const meds = [med('a'), med('b')];
  const doses = [
    { scheduleId: 'a', status: 'TAKEN', scheduledAt: '2026-11-08T09:00:00', confirmedAt: '2026-11-08T09:05:00' },
    { scheduleId: 'b', status: 'SKIPPED', scheduledAt: '2026-11-08T09:00:00', confirmedAt: null },
    { scheduleId: 'a', status: 'PENDING', scheduledAt: '2026-11-09T09:00:00', confirmedAt: null },
    { scheduleId: 'b', status: 'TAKEN', scheduledAt: '2026-11-09T09:00:00', confirmedAt: null },
  ];
  const h = history.applyDosesToHistory({}, doses, meds, today, (id, date) => id === 'b' && date === '2026-11-09');
  assert.equal(h['2026-11-08'].a.status, 'taken');
  assert.equal(h['2026-11-08'].a.at, '09:05');
  assert.equal(h['2026-11-08'].b.status, 'missed');
  assert.equal(h['2026-11-09'], undefined);
});

test('eski saqlanma tarixga ko‘chiriladi, eski yozuvlar qisqartiriladi, ID almashinuvi', () => {
  const seeded = history.seedHistory(undefined, [med('local-1', { status: 'taken', statusDate: '2026-11-09', statusAt: '09:10' })]);
  assert.equal(seeded['2026-11-09']['local-1'].at, '09:10');
  const renamed = history.renameInHistory(seeded, 'local-1', 'srv-1');
  assert.ok(renamed['2026-11-09']['srv-1']);
  assert.equal(renamed['2026-11-09']['local-1'], undefined);
  const old = history.writeRecord(renamed, '2024-01-01', 'x', { status: 'taken', name: 'x', dose: '', times: [] });
  assert.equal(history.pruneHistory(old, '2026-11-10')['2024-01-01'], undefined);
});

test('adherence: o‘tkazilgan va belgilanmagan dozalar bajarilish foizini tushiradi', () => {
  const today = '2026-11-10';
  const meds = [med('a', { schedule: { ...med('a').schedule, startDate: '2026-11-08' } })];
  let h = history.writeRecord({}, '2026-11-08', 'a', history.recordFor(meds[0], 'taken'));
  h = history.writeRecord(h, '2026-11-09', 'a', history.recordFor(meds[0], 'missed'));
  const stats = history.adherence(3, meds, h, today);
  assert.equal(stats.taken, 1);
  assert.equal(stats.missed, 1);
  assert.equal(stats.pending, 1);
  assert.equal(stats.percent, 50);
});
