import { t } from '@/i18n';
import { isAxiosError } from 'axios';
import { useCallback, useRef, useState } from 'react';
import { useAppState } from '@/state/app-state';
import { fetchMedicationReport } from '../api/report.api';
import { buildSampleReport } from '../demo/sampleReport';
import { createReportPdf, type GeneratedReport } from '../services/report.service';
import type { ReportPeriod, ReportSection } from '../types/report.types';
import { isEmptyReport, localIsoDateTime } from '../utils/reportFormat';

export type ReportError = {
  kind: 'offline' | 'server' | 'pdf';
  message: string;
};

export type ReportResult = GeneratedReport & { empty: boolean; demo: boolean; from: string; to: string };

function toReportError(error: unknown, stage: 'fetch' | 'pdf'): ReportError {
  if (stage === 'pdf') return { kind: 'pdf', message: t('PDF faylni tayyorlab bo‘lmadi. Qayta urinib ko‘ring.') };
  if (isAxiosError(error)) {
    if (!error.response) return { kind: 'offline', message: t('Hisobot uchun internet kerak. Ulanishni tekshirib, qayta urinib ko‘ring.') };
    const status = error.response.status;
    const message = (error.response.data as { message?: string } | undefined)?.message;
    if (status === 401) return { kind: 'server', message: t('Sessiya muddati tugagan. Qaytadan kiring.') };
    if ((status === 400 || status === 404) && message) return { kind: 'server', message };
    return { kind: 'server', message: message ?? t('Server hisobotni tayyorlay olmadi. Keyinroq qayta urinib ko‘ring.') };
  }
  return { kind: 'server', message: t('Hisobotni olib bo‘lmadi. Qayta urinib ko‘ring.') };
}

/** Hisobot ma'lumotini oladi (yoki namuna rejimida lokal yaratadi) va PDF tayyorlaydi. */
export function useMedicationReport() {
  const { mode, profile } = useAppState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ReportError | null>(null);
  const busy = useRef(false);

  const generate = useCallback(async (period: ReportPeriod, sections: ReportSection[]): Promise<ReportResult | null> => {
    // Ikki marta bosilishdan himoya: state yangilanguncha ham ref darhol to'sadi.
    if (busy.current) return null;
    busy.current = true;
    setLoading(true);
    setError(null);
    const demo = mode === 'demo';
    let stage: 'fetch' | 'pdf' = 'fetch';
    try {
      const age = Number.parseInt(profile.age, 10);
      const report = demo
        ? buildSampleReport(period, { fullName: profile.name.trim() || t('Namuna foydalanuvchi'), age: Number.isFinite(age) ? age : null }, localIsoDateTime())
        : await fetchMedicationReport(period);
      stage = 'pdf';
      const file = await createReportPdf(report, { sections, demo });
      return { ...file, empty: isEmptyReport(report.summary), demo, from: report.period.from, to: report.period.to };
    } catch (err) {
      if (__DEV__) console.warn(`[report] ${stage}:`, err);
      setError(toReportError(err, stage));
      return null;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [mode, profile]);

  const clearError = useCallback(() => setError(null), []);

  return { generate, loading, error, clearError };
}
