import { i18nStub } from './i18n-stub.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// Execute the production modules with isolated storage/OS adapters.
// No real user data, network requests or device notifications are touched.
function loadModule(file, mocks) {
  const source = fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
  }}).outputText;
  const exports = {};
  class FixedDate extends Date {
    constructor(...args) { super(...(args.length ? args : ['2026-09-21T07:00:00Z'])); }
    static now() { return new Date('2026-09-21T07:00:00Z').getTime(); }
  }
  vm.runInNewContext(output, {
    exports, Date: FixedDate, console,
    require: name => {
      if (name === '@/i18n') return i18nStub;
      if (!(name in mocks)) throw new Error('Unexpected dependency: ' + name);
      return mocks[name];
    },
  }, { filename: file });
  return exports;
}
function reminders() {
  const scheduled = [];
  let cancelled = 0;
  const api = loadModule('src/data/notifications.ts', {
    'expo': { requireOptionalNativeModule: () => ({}) },
    'react-native': { Platform: { OS: 'ios' } },
    './local-notifications': {
      setNotificationHandler() {},
      cancelAllScheduledNotificationsAsync: async () => { cancelled++; },
      requestPermissionsAsync: async () => ({ status: 'granted' }),
      scheduleNotificationAsync: async request => { scheduled.push(request); },
      setNotificationCategoryAsync: async () => {},
      SchedulableTriggerInputTypes: { DAILY: 'daily', WEEKLY: 'weekly', DATE: 'date' },
    },
  });
  return { ...api, scheduled, cancelled: () => cancelled };
}
function medicine(overrides = {}) {
  return { id: 'audit', name: 'Audit medicine', dose: 'test', status: 'pending',
    schedule: { times: ['08:00', '20:00'], days: [], startDate: '2026-09-21',
      durationDays: null, reminder: true, ...overrides } };
}
test('daily plan schedules both dose times', async () => {
  const r = reminders();
  await r.syncMedicineReminders([medicine()], true);
  assert.equal(r.scheduled.length, 2);
  assert.deepEqual(r.scheduled.map(x => x.trigger.hour), [8, 20]);
});
test('global reminder switch cancels scheduled notifications', async () => {
  const r = reminders();
  await r.syncMedicineReminders([medicine()], false);
  assert.equal(r.scheduled.length, 0);
  assert.equal(r.cancelled(), 1);
});
test('individual reminder switch excludes that medicine', async () => {
  const r = reminders();
  await r.syncMedicineReminders([medicine({ reminder: false })], true);
  assert.equal(r.scheduled.length, 0);
});
test('expired treatment does not schedule new reminders', async () => {
  const r = reminders();
  await r.syncMedicineReminders([medicine({ startDate: '2026-09-01', durationDays: 7 })], true);
  assert.equal(r.scheduled.length, 0);
});
test('future treatment is scheduled without requiring app reopening on start day', async () => {
  const r = reminders();
  await r.syncMedicineReminders([medicine({ startDate: '2026-09-22', durationDays: 7 })], true);
  assert.ok(r.scheduled.length > 0, 'No reminders were scheduled for the future treatment');
});
test('finite treatment does not create unbounded daily/weekly reminders', async () => {
  const r = reminders();
  await r.syncMedicineReminders([medicine({ durationDays: 1 })], true);
  assert.ok(r.scheduled.every(x => x.trigger.type === 'date' && !x.trigger.repeats),
    'A one-day treatment creates repeating notifications with no end date');
});
test('storage rejects valid JSON with invalid application schema', async () => {
  const s = loadModule('src/data/storage.ts', {
    '@react-native-async-storage/async-storage': { getItem: async () => '{}' },
  });
  assert.equal(await s.loadState('+998901112233'), null, 'Invalid schema is passed to the app state');
});
test('storage reports write failure instead of silently succeeding', async () => {
  const s = loadModule('src/data/storage.ts', {
    '@react-native-async-storage/async-storage': { setItem: async () => { throw new Error('disk full'); } },
  });
  await assert.rejects(s.saveState('+998901112233', {}), /disk full/);
});
test('unconfigured OCR does not invent medicine data for arbitrary input', async () => {
  const ocr = loadModule('src/data/ocr.ts', {});
  await assert.rejects(ocr.recognizePrescription('file:///audit-blank-image.jpg'));
});
