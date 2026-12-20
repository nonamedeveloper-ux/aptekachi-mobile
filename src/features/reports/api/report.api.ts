import { apiClient } from '@/api/client';
import type { MedicationReport, ReportPeriod } from '../types/report.types';

const REPORT_TIMEOUT_MS = 70_000;

export type MedicationReportQuery = ReportPeriod & {
  familyMemberId?: string;
  subjectId?: string;
};

/** BEMOR roli uchun hisobot statistikasi — backend hisoblaydi, ilova faqat ko'rsatadi. */
export async function fetchMedicationReport(query: MedicationReportQuery) {
  const params: Record<string, string> = { from: query.from, to: query.to };
  if (query.familyMemberId) params.familyMemberId = query.familyMemberId;
  else if (query.subjectId) params.subjectId = query.subjectId;
  // Bepul hostingda server uxlab qolsa birinchi javob ~40–60 s keladi; umumiy 8 s GET timeout'i
  // bilan so'rov "internet yo'q" deb tugardi. 15000 dan farqli qiymat interceptor'da almashtirilmaydi.
  const response = await apiClient.get<{ success: boolean; message?: string; data: MedicationReport }>(
    '/reports/medication',
    { params, timeout: REPORT_TIMEOUT_MS },
  );
  return response.data.data;
}
