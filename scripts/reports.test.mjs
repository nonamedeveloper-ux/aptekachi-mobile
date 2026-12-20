import { i18nStub } from './i18n-stub.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// Dori qabuli hisoboti: formatlash (reportFormat) va HTML shablon testlari.
function load(file, mocks = {}) {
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

const fmt = load('src/features/reports/utils/reportFormat.ts');
const sample = load('src/features/reports/demo/sampleReport.ts', { '../utils/reportFormat': fmt });
const template = load('src/features/reports/templates/medicationReport.template.ts', { '../utils/reportFormat': fmt });
const allSections = ['summary', 'byDrug', 'calendar', 'log'];

test('presetPeriod: oxirgi N kun = bugun − (N−1) … bugun', () => {
  assert.deepEqual({ ...fmt.presetPeriod(7, '2026-12-04') }, { from: '2026-11-28', to: '2026-12-04' });
  assert.deepEqual({ ...fmt.presetPeriod(30, '2026-03-01') }, { from: '2026-01-31', to: '2026-03-01' });
  assert.equal(fmt.daysInclusive('2026-11-28', '2026-12-04'), 7);
  assert.equal(fmt.daysInclusive(...Object.values(fmt.presetPeriod(90, '2026-12-04'))), 90);
});

test('validatePeriod: kelajak, teskari tartib, 366 kundan ortiq va noto‘g‘ri sana', () => {
  const today = '2026-12-04';
  assert.equal(fmt.validatePeriod('2026-11-01', '2026-12-04', today), null);
  assert.match(fmt.validatePeriod('2026-11-01', '2026-12-05', today), /Kelajak/);
  assert.match(fmt.validatePeriod('2026-12-03', '2026-12-01', today), /keyin/);
  assert.match(fmt.validatePeriod('2025-12-01', '2026-12-04', today), /366/);
  assert.equal(fmt.validatePeriod('2025-12-04', '2026-12-04', today), null); // 366 kun
  assert.match(fmt.validatePeriod('2026-02-31', '2026-03-01', today), /Boshlanish/);
  assert.match(fmt.validatePeriod('', '2026-03-01', today), /Boshlanish/);
});

test('formatPercent: vergulli kasr va null matni', () => {
  assert.equal(fmt.formatPercent(85.7), '85,7%');
  assert.equal(fmt.formatPercent(85.71), '85,7%');
  assert.equal(fmt.formatPercent(100), '100%');
  assert.equal(fmt.formatPercent(0), '0%');
  assert.equal(fmt.formatPercent(null), 'Ma’lumot mavjud emas');
});

test('escapeHtml: & < > " \' belgilari', () => {
  assert.equal(fmt.escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(fmt.escapeHtml(null), '');
});

test('reportFileName: bemor ismisiz', () => {
  assert.equal(fmt.reportFileName('2026-11-28', '2026-12-04'), 'Aptekachi_Hisobot_2026-11-28_2026-12-04.pdf');
  assert.equal(fmt.reportFileName('2026/11/28', '../x'), 'Aptekachi_Hisobot_20261128_.pdf');
});

test('sana formatlari vaqt mintaqasiga o‘girilmaydi', () => {
  assert.equal(fmt.formatDate('2026-11-28'), '28.11.2026');
  assert.equal(fmt.formatDateTime('2026-12-04T23:45:00+05:00'), '04.12.2026, 23:45');
  assert.equal(fmt.formatDateTime('2026-12-04T23:45:00Z'), '04.12.2026, 23:45 UTC');
  assert.equal(fmt.maskDisplayDate('28112026'), '28.11.2026');
  assert.equal(fmt.parseDisplayDate('28.11.2026'), '2026-11-28');
  assert.equal(fmt.parseDisplayDate('28.11.20'), '');
});

test('groupDaily: 31 kundan uzun davr haftalarga yig‘iladi', () => {
  const report = sample.buildSampleReport({ from: '2026-09-06', to: '2026-12-04' }, { fullName: 'X', age: null }, '2026-12-04T10:00:00+05:00');
  assert.equal(report.daily.length, 90);
  const weeks = fmt.groupDaily(report.daily);
  assert.equal(weeks.length, 13);
  assert.equal(weeks.reduce((s, w) => s + w.counts.planned, 0), report.summary.planned);
  assert.equal(fmt.groupDaily(report.daily.slice(0, 7)).length, 7);
});

test('namuna hisobot: 7 kunda 12/14', () => {
  const report = sample.buildSampleReport({ from: '2026-11-28', to: '2026-12-04' }, { fullName: 'X', age: null }, '2026-12-04T10:00:00+05:00');
  assert.equal(report.summary.planned, 14);
  assert.equal(report.summary.taken, 12);
  assert.equal(fmt.formatPercent(report.summary.adherencePercent), '85,7%');
});

function baseReport(overrides = {}) {
  return {
    ...sample.buildSampleReport({ from: '2026-11-28', to: '2026-12-04' }, { fullName: 'Ali Valiyev', age: 64 }, '2026-12-04T10:00:00+05:00'),
    ...overrides,
  };
}

test('shablon: <script> escape qilinadi', () => {
  const report = baseReport({ patient: { fullName: '<script>alert(1)</script>', age: null } });
  report.byDrug[0].drugName = '<img src=x onerror=alert(1)>';
  const html = template.buildMedicationReportHtml(report, { sections: allSections }, '2026-12-04');
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('<meta charset="utf-8">'));
  assert.ok(html.includes('thead { display: table-header-group; }'));
});

test('shablon: tanlanmagan bo‘lim HTML’da yo‘q', () => {
  const html = template.buildMedicationReportHtml(baseReport(), { sections: ['byDrug'] }, '2026-12-04');
  assert.ok(html.includes('Dorilar kesimida'));
  assert.ok(!html.includes('Qabul intizomi'));
  assert.ok(!html.includes('qabul dinamikasi'));
  assert.ok(!html.includes('Batafsil jurnal'));
  assert.ok(!html.includes('<table class="cal">'));
  assert.ok(html.includes('01 /'));
});

test('shablon: yosh null bo‘lsa ko‘rsatilmaydi', () => {
  const withAge = template.buildMedicationReportHtml(baseReport(), { sections: allSections }, '2026-12-04');
  assert.ok(withAge.includes('<span>Yoshi</span><b>64</b>'));
  const noAge = template.buildMedicationReportHtml(baseReport({ patient: { fullName: 'Ali', age: null } }), { sections: allSections }, '2026-12-04');
  assert.ok(!noAge.includes('Yoshi'));
});

test('shablon: namuna belgisi, bo‘sh davr va qayd vaqti “—”', () => {
  const demo = template.buildMedicationReportHtml(baseReport(), { sections: allSections, demo: true }, '2026-12-04');
  assert.equal(demo.split('NAMUNA HISOBOTI').length - 1 >= 2, true);
  assert.ok(demo.includes('Qayd vaqti — ilovada belgilangan vaqt'));
  const zero = { planned: 0, taken: 0, skipped: 0, unmarked: 0, pending: 0, adherencePercent: null };
  const empty = template.buildMedicationReportHtml(baseReport({ summary: zero, byDrug: [], daily: [], calendar: [], log: [] }), { sections: allSections }, '2026-12-04');
  assert.ok(empty.includes('Tanlangan davrda qabul ma’lumotlari mavjud emas'));
  assert.ok(empty.includes('Ma’lumot mavjud emas'));
  assert.ok(!empty.includes('NAMUNA HISOBOTI'));
  const report = baseReport();
  const skipped = report.log.find(item => item.status === 'SKIPPED');
  assert.equal(skipped.recordedTime, null);
  const html = template.buildMedicationReportHtml(report, { sections: ['log'] }, '2026-12-04');
  assert.ok(html.includes('<td class="n">—</td>'));
  assert.ok(html.includes('O‘tkazildi'));
});
