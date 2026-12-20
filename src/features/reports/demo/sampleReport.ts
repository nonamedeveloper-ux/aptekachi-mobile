// Namuna rejimi uchun lokal hisobot (serverga so'rov yuborilmaydi).
// 7 kunlik davrda: 2 ta dori × 7 kun = 14 doza, 12 tasi qabul qilingan (namuna PDF bilan bir xil).
import type { MedicationReport, ReportCounts, ReportDoseStatus, ReportPeriod } from '../types/report.types';
import { datesInRange } from '../utils/reportFormat';

const drugs = [
  { drugName: 'Dori A', dosageNote: '1 tabletka', time: '08:00' },
  { drugName: 'Dori B', dosageNote: '1 kapsula', time: '20:00' },
];

function statusAt(index: number): ReportDoseStatus {
  if (index % 7 === 5) return 'SKIPPED';
  if (index % 17 === 16) return 'UNMARKED';
  return 'TAKEN';
}

function emptyCounts(): ReportCounts {
  return { planned: 0, taken: 0, skipped: 0, unmarked: 0, pending: 0, adherencePercent: null };
}

function add(counts: ReportCounts, status: ReportDoseStatus) {
  if (status === 'PENDING') counts.pending += 1;
  else {
    counts.planned += 1;
    if (status === 'TAKEN') counts.taken += 1;
    if (status === 'SKIPPED') counts.skipped += 1;
    if (status === 'UNMARKED') counts.unmarked += 1;
  }
}

function finish<T extends ReportCounts>(counts: T): T {
  counts.adherencePercent = counts.planned > 0 ? Math.round((counts.taken / counts.planned) * 1000) / 10 : null;
  return counts;
}

export function buildSampleReport(period: ReportPeriod, patient: { fullName: string; age: number | null }, generatedAt: string): MedicationReport {
  const dates = datesInRange(period.from, period.to);
  const summary = emptyCounts();
  const byDrug = drugs.map(d => ({ ...emptyCounts(), drugName: d.drugName, dosageNote: d.dosageNote }));
  const daily = dates.map(date => ({ ...emptyCounts(), date }));
  const calendar = drugs.map(d => ({ ...d, cells: {} as Record<string, ReportDoseStatus> }));
  const log: MedicationReport['log'] = [];

  dates.forEach((date, day) => {
    drugs.forEach((drug, j) => {
      const status = statusAt(day * drugs.length + j);
      add(summary, status);
      add(byDrug[j], status);
      add(daily[day], status);
      calendar[j].cells[date] = status;
      const [h, m] = drug.time.split(':').map(Number);
      const recordedTime = status === 'TAKEN' ? `${String(h).padStart(2, '0')}:${String((m + 5 + day % 20) % 60).padStart(2, '0')}` : null;
      log.push({
        date,
        drugName: drug.drugName,
        dosageNote: drug.dosageNote,
        scheduledTime: drug.time,
        recordedTime,
        scheduledAt: `${date}T${drug.time}:00+05:00`,
        recordedAt: recordedTime ? `${date}T${recordedTime}:00+05:00` : null,
        status,
      });
    });
  });

  return {
    reportId: `NAMUNA-${period.from.replace(/-/g, '')}-${period.to.replace(/-/g, '')}`,
    generatedAt,
    timezone: 'Asia/Tashkent',
    period: { ...period, days: dates.length },
    patient,
    summary: finish(summary),
    byDrug: byDrug.map(finish),
    daily: daily.map(finish),
    calendar,
    log,
  };
}
