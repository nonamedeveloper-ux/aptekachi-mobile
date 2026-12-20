// PDF yaratish, ko'rish, saqlash va ulashish. PDF faqat qurilmada yaratiladi va serverga yuborilmaydi.
import { t } from '@/i18n';
import { Directory, File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { buildMedicationReportHtml } from '../templates/medicationReport.template';
import type { MedicationReport, ReportTemplateOptions } from '../types/report.types';
import { reportFileName } from '../utils/reportFormat';

// A4: 210 × 297 mm = 595 × 842 pt (72 PPI).
const A4 = { width: 595, height: 842 };
// 16 mm ≈ 45 pt. Android'da maydonlar CSS @page orqali beriladi, iOS'da — margins parametri bilan.
const IOS_MARGINS = { top: 45, right: 45, bottom: 45, left: 45 };
const PDF_MIME = 'application/pdf';

// Fayl har doim kesh papkasi + nom orqali ochiladi. Expo Go keshi yo'lida kodlangan belgilar
// (%40, %2F) bor: uri satridan qayta ochilgan File boshqa yo'lga ishora qilib, ruxsat xatosini beradi.
function cacheFile(fileName: string) {
  return new File(Paths.cache, fileName);
}

export type GeneratedReport = { uri: string; fileName: string };

/** HTML → PDF (keshda, `Aptekachi_Hisobot_<from>_<to>.pdf` nomi bilan). */
export async function createReportPdf(report: MedicationReport, options: ReportTemplateOptions): Promise<GeneratedReport> {
  const html = buildMedicationReportHtml(report, options);
  // base64 orqali yoziladi: expo-print chiqargan faylni ko'chirish ba'zi muhitlarda
  // (masalan, Expo Go) ruxsat xatosini beradi, o'z kesh faylimizga yozish esa doim ruxsat etilgan.
  const result = await Print.printToFileAsync({
    html,
    base64: true,
    ...A4,
    ...(Platform.OS === 'ios' ? { margins: IOS_MARGINS } : {}),
  });
  if (!result.base64) throw new Error('PDF_EMPTY');
  const fileName = reportFileName(report.period.from, report.period.to);
  const target = cacheFile(fileName);
  target.create({ overwrite: true });
  target.write(result.base64, { encoding: 'base64' });
  try {
    new File(result.uri).delete();
  } catch {
    // expo-print vaqtinchalik fayli — o'chirilmasa ham kesh tozalanadi.
  }
  return { uri: target.uri, fileName };
}

/** Tizimning PDF ko'rish/chop etish oynasini ochadi. */
export async function viewReportPdf(fileName: string) {
  const file = cacheFile(fileName);
  // Android'da expo-print `file://` manzilni URL.openStream() bilan ochadi va yo'ldagi
  // kodlangan belgilarda (%40, %2F — Expo Go keshi) faylni topa olmaydi; xatoda modul
  // ilovani yiqitadi. Shuning uchun Android'da PDF data URI ko'rinishida uzatiladi.
  if (Platform.OS === 'android') {
    const base64 = await file.base64();
    await Print.printAsync({ uri: `data:${PDF_MIME};base64,${base64}` });
    return;
  }
  await Print.printAsync({ uri: file.uri });
}

/**
 * Saqlash. Android — foydalanuvchi tanlagan papkaga (SAF). iOS — ulashish oynasi ("Fayllarga saqlash").
 * Foydalanuvchi bekor qilsa `false` qaytaradi.
 */
export async function saveReportPdf(fileName: string): Promise<boolean> {
  if (Platform.OS !== 'android') {
    await shareReportPdf(fileName);
    return true;
  }
  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync();
  } catch (error) {
    if (isCancel(error)) return false;
    throw error;
  }
  const bytes = await cacheFile(fileName).bytes();
  const target = directory.createFile(fileName, PDF_MIME);
  target.write(bytes);
  return true;
}

export async function shareReportPdf(fileName: string) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('SHARING_UNAVAILABLE');
  await Sharing.shareAsync(cacheFile(fileName).uri, { mimeType: PDF_MIME, UTI: 'com.adobe.pdf', dialogTitle: t('Hisobotni ulashish') });
}

/** Vaqtinchalik faylni o'chiradi (ko'rish ekrani yopilganda). Xato bo'lsa e'tiborsiz qoldiriladi. */
export function deleteReportPdf(fileName: string) {
  try {
    const file = cacheFile(fileName);
    if (file.exists) file.delete();
  } catch {
    // Kesh baribir tizim tomonidan tozalanadi.
  }
}

function isCancel(error: unknown) {
  const text = String((error as { message?: string } | null)?.message ?? error).toLowerCase();
  return text.includes('cancel');
}
