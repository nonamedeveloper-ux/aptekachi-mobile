import { getLanguage } from '@/i18n';
import { t } from '@/i18n';
import { API_ENABLED, apiClient, apiErrorMessage } from './client';

export type ConsentDocument = 'TERMS' | 'PRIVACY' | 'HEALTH_DATA';

export type DocumentConsent = {
  currentVersion: string;
  accepted: boolean;
  acceptedVersion: string | null;
  acceptedAt: string | null;
  withdrawnAt: string | null;
};

export type ConsentStatus = {
  documents: Record<ConsentDocument, DocumentConsent>;
  requiresAction: boolean;
  missing: ConsentDocument[];
};

type ApiResponse<T> = { success: boolean; message: string; data: T };

async function call<T>(request: () => Promise<{ data: ApiResponse<T> }>, fallback: string) {
  if (!API_ENABLED) throw new Error(t('Bu amal uchun internet va server ulanishi kerak.'));
  try {
    return (await request()).data.data;
  } catch (error) {
    throw new Error(apiErrorMessage(error, fallback));
  }
}

export function getConsentStatus() {
  return call(() => apiClient.get<ApiResponse<ConsentStatus>>('/consents'), t('Rozilik holatini olib bo‘lmadi.'));
}

/** Versiya va vaqtni server qo'yadi; ilova faqat qaysi hujjatlar va qaysi tilda ekanini yuboradi */
export function acceptConsents(documents: ConsentDocument[]) {
  return call(
    () => apiClient.post<ApiResponse<ConsentStatus>>('/consents', { documents, language: getLanguage(), source: 'MOBILE_APP' }),
    t('Rozilik saqlanmadi.'),
  );
}

export function withdrawHealthConsent() {
  return call(
    () => apiClient.post<ApiResponse<ConsentStatus>>('/consents/health-data/withdraw', { confirm: true }),
    t('Rozilikni qaytarib olib bo‘lmadi.'),
  );
}

/** Akkauntni butunlay o'chirish — faqat tizimga kirgan foydalanuvchining o'zi, parolni qayta kiritib */
export function deleteAccount(password: string) {
  return call(
    () => apiClient.delete<ApiResponse<null>>('/auth/account', { data: { password, confirm: true }, timeout: 70_000 }),
    t('Akkauntni o‘chirib bo‘lmadi.'),
  );
}
