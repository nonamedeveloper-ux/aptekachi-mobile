import { getLanguage, t } from '@/i18n';
// Dori qabuli hisobotining HTML shabloni (expo-print → PDF, A4).
// Har bir server/foydalanuvchi qiymati escapeHtml orqali o'tadi. HTML bir o'tishda yig'iladi.
import type { MedicationReport, ReportCounts, ReportDoseStatus, ReportTemplateOptions } from '../types/report.types';
import {
  EMPTY_PERIOD_TEXT,
  chunk,
  datesInRange,
  escapeHtml as e,
  formatDate,
  formatDateTime,
  formatPercent,
  formatShortDate,
  groupDaily,
  isEmptyReport,
  localIsoDate,
  periodLabel,
  share,
  statusLabel,
  statusShort,
} from '../utils/reportFormat';

const color = {
  primary: '#347FE7',
  action: '#2465C4',
  text: '#263248',
  secondary: '#536171',
  success: '#176B39',
  warning: '#805500',
  danger: '#B4232C',
  border: '#DAE3EE',
  pending: '#8792A0',
  soft: '#F4F7FB',
};

const statusColor: Record<ReportDoseStatus, string> = {
  TAKEN: color.success,
  SKIPPED: color.danger,
  UNMARKED: color.warning,
  PENDING: color.pending,
};

const DISCLAIMER = 'Hisobot foydalanuvchi ilovada belgilagan ma’lumotlarga asoslanadi va tibbiy xulosa hisoblanmaydi. Davolashni o‘zgartirishdan oldin shifokor bilan maslahatlashing.';
const RECORDED_NOTE = '* Qayd vaqti — ilovada belgilangan vaqt; haqiqiy ichish vaqtini tasdiqlamaydi.';

const logo = `<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="${color.primary}"/><rect x="8" y="13.5" width="18" height="7" rx="3.5" fill="#fff"/><rect x="13.5" y="8" width="7" height="18" rx="3.5" fill="#fff"/></svg>`;

const styles = `
@page {
  size: A4;
  margin: 16mm;
  @bottom-right { content: counter(page) " / " counter(pages); font: 8pt system-ui, sans-serif; color: ${color.secondary}; }
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, Roboto, "Segoe UI", sans-serif; font-size: 9.5pt; color: ${color.text}; background: #fff; line-height: 1.4; -webkit-print-color-adjust: exact; print-color-adjust: exact; word-break: break-word; overflow-wrap: anywhere; }
h1 { font-size: 17pt; margin: 0; line-height: 1.2; }
h2 { font-size: 11.5pt; margin: 0 0 8px; color: ${color.text}; break-after: avoid; }
h2 .num { color: ${color.primary}; margin-right: 6px; }
.muted { color: ${color.secondary}; }
.header { display: flex; justify-content: space-between; gap: 16px; border-bottom: 2px solid ${color.primary}; padding-bottom: 10px; }
.brand { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.brand b { font-size: 12pt; color: ${color.primary}; }
.brand span { font-size: 7.5pt; letter-spacing: .08em; color: ${color.secondary}; }
.meta { text-align: right; font-size: 8pt; color: ${color.secondary}; white-space: nowrap; }
.meta b { color: ${color.text}; }
.demo { display: inline-block; border: 1.5px solid ${color.danger}; color: ${color.danger}; font-weight: 700; font-size: 8pt; letter-spacing: .06em; padding: 2px 8px; border-radius: 4px; margin-top: 6px; }
.patient { display: flex; gap: 24px; padding: 10px 0; border-bottom: 1px solid ${color.border}; }
.patient div span { display: block; font-size: 7.5pt; text-transform: uppercase; letter-spacing: .05em; color: ${color.secondary}; }
.patient div b { font-size: 10.5pt; }
section { margin-top: 16px; }
.notice { border: 1px solid ${color.border}; background: ${color.soft}; border-radius: 6px; padding: 10px 12px; font-weight: 600; }
.kpis { display: flex; gap: 10px; align-items: stretch; }
.kpi { flex: 1; border: 1px solid ${color.border}; border-radius: 6px; padding: 8px 10px; }
.kpi span { display: block; font-size: 7.5pt; color: ${color.secondary}; text-transform: uppercase; letter-spacing: .04em; }
.kpi b { font-size: 14pt; }
.kpi.main b { font-size: 22pt; color: ${color.primary}; }
.stack { display: flex; height: 12px; border-radius: 6px; overflow: hidden; background: ${color.border}; margin: 10px 0 6px; }
.stack i { display: block; height: 100%; }
.legend { display: flex; flex-wrap: wrap; gap: 14px; font-size: 8pt; color: ${color.secondary}; }
.legend i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 4px; vertical-align: -1px; }
table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
thead { display: table-header-group; }
tr { break-inside: avoid; page-break-inside: avoid; }
th { text-align: left; font-size: 7.5pt; font-weight: 700; color: ${color.secondary}; text-transform: uppercase; letter-spacing: .03em; border-bottom: 1.5px solid ${color.text}; padding: 5px 4px; }
td { border-bottom: 1px solid ${color.border}; padding: 5px 4px; vertical-align: top; }
td.n, th.n { text-align: right; white-space: nowrap; }
td small { display: block; color: ${color.secondary}; font-size: 7.5pt; }
.chart { display: flex; align-items: flex-end; gap: 2px; height: 120px; border-bottom: 1px solid ${color.text}; break-inside: avoid; }
.chart + .chart { margin-top: 18px; }
.bar { flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
.bar em { font-style: normal; font-size: 6pt; color: ${color.secondary}; margin-bottom: 2px; white-space: nowrap; }
.bar .track { width: 72%; max-width: 22px; background: ${color.border}; border-radius: 2px 2px 0 0; display: flex; align-items: flex-end; }
.bar .fill { width: 100%; background: ${color.success}; border-radius: 2px 2px 0 0; }
.labels { display: flex; gap: 2px; margin-top: 3px; }
.labels span { flex: 1; min-width: 0; text-align: center; font-size: 6pt; color: ${color.secondary}; white-space: nowrap; overflow: hidden; }
.cal { margin-bottom: 10px; table-layout: fixed; break-inside: avoid; page-break-inside: avoid; }
.cal th, .cal td { text-align: center; padding: 4px 2px; }
.cal th:first-child, .cal td:first-child { text-align: left; width: 34%; }
.cal td.s { font-weight: 700; }
.status { font-weight: 600; white-space: nowrap; padding-left: 14px; }
.footer { margin-top: 20px; padding-top: 8px; border-top: 1px solid ${color.border}; font-size: 7.5pt; color: ${color.secondary}; break-inside: avoid; }
.footer p { margin: 0 0 4px; }
`;

function counts(c: ReportCounts) {
  return { planned: c.planned || 0, taken: c.taken || 0, skipped: c.skipped || 0, unmarked: c.unmarked || 0, pending: c.pending || 0 };
}

function drugCell(name: string, note: string | null) {
  return `${e(name)}${note ? `<small>${e(note)}</small>` : ''}`;
}

function summarySection(report: MedicationReport, num: string) {
  const s = counts(report.summary);
  const total = s.taken + s.skipped + s.unmarked + s.pending;
  const empty = isEmptyReport(report.summary);
  const parts: [string, number, string][] = [
    ['Qabul qilindi', s.taken, color.success],
    ['O‘tkazildi', s.skipped, color.danger],
    ['Belgilanmagan', s.unmarked, color.warning],
    ['Kutilmoqda', s.pending, color.pending],
  ];
  return `<section>
<h2><span class="num">${num} /</span>${t('Qabul intizomi')}</h2>
${empty ? `<p class="notice">${e(t(EMPTY_PERIOD_TEXT))}</p>` : ''}
<div class="kpis">
  <div class="kpi main"><span>${t('Intizom')}</span><b>${e(formatPercent(report.summary.adherencePercent))}</b></div>
  <div class="kpi"><span>${t('Qabul / reja')}</span><b>${s.taken} / ${s.planned}</b></div>
  <div class="kpi"><span>${t('O‘tkazildi')}</span><b style="color:${color.danger}">${s.skipped}</b></div>
  <div class="kpi"><span>${t('Belgilanmagan')}</span><b style="color:${color.warning}">${s.unmarked}</b></div>
</div>
${total > 0 ? `<div class="stack" role="img" aria-label="${t('Holatlar ulushi')}">${parts.filter(p => p[1] > 0).map(([, value, fill]) => `<i style="width:${share(value, total).toFixed(2)}%;background:${fill}"></i>`).join('')}</div>
<div class="legend">${parts.filter(p => p[1] > 0 || p[0] !== 'Kutilmoqda').map(([label, value, fill]) => `<span><i style="background:${fill}"></i>${t(label)}: ${value}</span>`).join('')}</div>` : ''}
</section>`;
}

function dailySection(report: MedicationReport, num: string) {
  const groups = groupDaily(report.daily);
  if (!groups.length) return '';
  const weekly = report.daily.length > 31;
  const max = Math.max(1, ...groups.map(g => g.counts.planned));
  const rows = chunk(groups, 31).map(row => `<div class="chart">${row.map(({ counts: c }) => {
    const height = share(c.planned, max);
    const fill = share(c.taken, c.planned);
    return `<div class="bar"><em>${c.taken}/${c.planned}</em><div class="track" style="height:${height.toFixed(1)}%"><div class="fill" style="height:${fill.toFixed(1)}%"></div></div></div>`;
  }).join('')}</div><div class="labels">${row.map(g => `<span>${e(g.label)}</span>`).join('')}</div>`).join('');
  return `<section>
<h2><span class="num">${num} /</span>${weekly ? t('Haftalik qabul dinamikasi') : t('Kunlik qabul dinamikasi')}</h2>
<p class="muted" style="margin:0 0 8px">${t('Ustun balandligi — rejadagi dozalar, yashil qism — qabul qilinganlari (qabul/reja).')}</p>
${rows}
</section>`;
}

function byDrugSection(report: MedicationReport, num: string) {
  const rows = report.byDrug.map(d => {
    const c = counts(d);
    return `<tr><td>${drugCell(d.drugName, d.dosageNote)}</td><td class="n">${c.planned}</td><td class="n">${c.taken}</td><td class="n">${c.skipped}</td><td class="n">${c.unmarked}</td><td class="n">${e(formatPercent(d.adherencePercent))}</td></tr>`;
  }).join('');
  return `<section>
<h2><span class="num">${num} /</span>${t('Dorilar kesimida')}</h2>
<table><thead><tr><th>${t('Dori / doza')}</th><th class="n">${t('Reja')}</th><th class="n">${t('Qabul')}</th><th class="n">${t('O‘tkaz.')}</th><th class="n">${t('Belgilanm.')}</th><th class="n">${t('Ulush')}</th></tr></thead>
<tbody>${rows || `<tr><td colspan="6" class="muted">${e(t(EMPTY_PERIOD_TEXT))}</td></tr>`}</tbody></table>
</section>`;
}

function calendarSection(report: MedicationReport, num: string) {
  const days = datesInRange(report.period.from, report.period.to);
  const blocks = chunk(days, 7).map(block => `<table class="cal"><thead><tr><th>${t('Dori / vaqt')}</th>${block.map(d => `<th>${e(formatShortDate(d))}</th>`).join('')}${'<th></th>'.repeat(7 - block.length)}</tr></thead>
<tbody>${report.calendar.map(row => `<tr><td>${drugCell(row.drugName, row.dosageNote)}<small>${e(row.time)}</small></td>${block.map(d => {
    const status = row.cells[d];
    return status ? `<td class="s" style="color:${statusColor[status]}" title="${e(statusLabel(status))}">${t(statusShort[status])}</td>` : '<td></td>';
  }).join('')}${'<td></td>'.repeat(7 - block.length)}</tr>`).join('')}</tbody></table>`).join('');
  return `<section>
<h2><span class="num">${num} /</span>${t('Kalendar')}</h2>
${report.calendar.length ? blocks : `<p class="muted">${e(t(EMPTY_PERIOD_TEXT))}</p>`}
<div class="legend"><span><b style="color:${color.success}">${t('Q')}</b> — ${t('Qabul qilindi')}</span><span><b style="color:${color.danger}">${t('O')}</b> — ${t('O‘tkazildi')}</span><span><b style="color:${color.warning}">${t('B')}</b> — ${t('Belgilanmagan')}</span><span><b style="color:${color.pending}">·</b> — ${t('Kutilmoqda')}</span></div>
</section>`;
}

function logSection(report: MedicationReport, num: string) {
  const rows = report.log.map(item => `<tr><td style="white-space:nowrap">${e(formatDate(item.date))}</td><td>${e(item.drugName)}</td><td>${e(item.dosageNote ?? '—')}</td><td class="n">${e(item.scheduledTime)}</td><td class="n">${e(item.recordedTime ?? '—')}</td><td class="status" style="color:${statusColor[item.status] ?? color.text}">${e(statusLabel(item.status))}</td></tr>`).join('');
  return `<section>
<h2><span class="num">${num} /</span>${t('Batafsil jurnal')}</h2>
<table><thead><tr><th>${t('Sana')}</th><th>${t('Dori')}</th><th>${t('Doza')}</th><th class="n">${t('Reja vaqti')}</th><th class="n">${t('Qayd vaqti*')}</th><th class="status">${t('Holat')}</th></tr></thead>
<tbody>${rows || `<tr><td colspan="6" class="muted">${e(t(EMPTY_PERIOD_TEXT))}</td></tr>`}</tbody></table>
</section>`;
}

/** CSS `content` satri uchun qiymatni xavfsiz qiladi. */
function cssString(value: string) {
  return `"${value.replace(/[\\"]/g, '\\$&').replace(/[\n\r<>]/g, ' ')}"`;
}

export function buildMedicationReportHtml(report: MedicationReport, options: ReportTemplateOptions, createdOn: string = localIsoDate()) {
  const selected = new Set(options.sections);
  const demo = !!options.demo;
  const parts: ((num: string) => string)[] = [];
  if (selected.has('summary')) parts.push(num => summarySection(report, num));
  if (selected.has('byDrug')) parts.push(num => byDrugSection(report, num));
  if (selected.has('summary')) parts.push(num => dailySection(report, num));
  if (selected.has('calendar')) parts.push(num => calendarSection(report, num));
  if (selected.has('log')) parts.push(num => logSection(report, num));
  const body = parts.map((render, i) => render(String(i + 1).padStart(2, '0'))).join('\n');
  const footerLeft = t('Aptekachi • {1} • Maxfiy tibbiy ma’lumot{2}', formatDate(createdOn), demo ? ` • ${t('NAMUNA HISOBOTI')}` : '');
  const age = report.patient.age;

  return `<!DOCTYPE html>
<html lang="${getLanguage()}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t('Dori qabul qilish hisoboti')}</title>
<style>
@page { @bottom-left { content: ${cssString(footerLeft)}; font: 8pt system-ui, sans-serif; color: ${color.secondary}; } }
${styles}</style></head>
<body>
<header class="header">
  <div>
    <div class="brand">${logo}<div><b>Aptekachi</b><br><span>${t('DORI QABULI MONITORINGI')}</span></div></div>
    <h1>${t('Dori qabul qilish hisoboti')}</h1>
    <div class="muted">${e(periodLabel(report.period))}</div>
    ${demo ? `<div class="demo">${t('NAMUNA HISOBOTI')}</div>` : ''}
  </div>
  <div class="meta">${t('Hisobot ID')}<br><b>${e(report.reportId)}</b><br>${t('Yaratilgan')}<br><b>${e(formatDateTime(report.generatedAt))}</b></div>
</header>
<div class="patient">
  <div><span>${t('Bemor')}</span><b>${e(report.patient.fullName || '—')}</b></div>
  ${age != null ? `<div><span>${t('Yoshi')}</span><b>${e(age)}</b></div>` : ''}
</div>
${body}
<footer class="footer">
  <p>${e(t(DISCLAIMER))}</p>
  ${selected.has('log') ? `<p>${e(t(RECORDED_NOTE))}</p>` : ''}
  <p>Aptekachi • ${e(formatDate(createdOn))}${demo ? ' • <b style="color:' + color.danger + '">' + t('NAMUNA HISOBOTI') + '</b>' : ''}</p>
</footer>
</body></html>`;
}
