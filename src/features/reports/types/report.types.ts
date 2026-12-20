// Dori qabuli hisoboti — backend `GET /reports/medication` javobi tuzilmasi.
export type ReportDoseStatus = 'TAKEN' | 'SKIPPED' | 'UNMARKED' | 'PENDING';

export interface ReportCounts {
  planned: number;
  taken: number;
  skipped: number;
  unmarked: number;
  pending: number;
  adherencePercent: number | null;
}

export interface MedicationReport {
  reportId: string;
  generatedAt: string;
  timezone: string;
  period: { from: string; to: string; days: number };
  patient: { fullName: string; age: number | null };
  summary: ReportCounts;
  byDrug: (ReportCounts & { drugName: string; dosageNote: string | null })[];
  daily: (ReportCounts & { date: string })[];
  calendar: {
    drugName: string;
    dosageNote: string | null;
    time: string;
    cells: Record<string, ReportDoseStatus>;
  }[];
  log: {
    date: string;
    drugName: string;
    dosageNote: string | null;
    scheduledTime: string;
    recordedTime: string | null;
    scheduledAt: string;
    recordedAt: string | null;
    status: ReportDoseStatus;
  }[];
}

export type ReportSection = 'summary' | 'byDrug' | 'calendar' | 'log';

export type ReportPeriod = { from: string; to: string };

export type ReportPreset = 7 | 14 | 30 | 90;

export type ReportTemplateOptions = {
  sections: ReportSection[];
  demo?: boolean;
};
