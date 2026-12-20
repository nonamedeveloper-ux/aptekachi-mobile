import { getLanguage, t } from '@/i18n';
import { isAxiosError } from "axios";
import { normalizeUzPhone } from "@/features/phone";
import { API_ENABLED, apiClient, apiErrorMessage } from "./client";
import { hasLocalAccount, loginLocal, registerLocal } from "./local-accounts";
import {
  clearTokens,
  getTokens,
  saveTokens,
  type AuthTokens,
} from "./token-storage";
export type ApiUser = {
  id: string;
  phone: string;
  fullName: string;
  role: string;
};
// Bepul hostingda server uxlab qolsa birinchi javob ~40–60 s keladi. Umumiy 15 s timeout bilan
// to'g'ri parol ham "Serverga ulanib bo'lmadi" deb tugardi.
const AUTH_TIMEOUT_MS = 70_000;
type ApiResponse<T> = { success: boolean; message: string; data: T };
type AuthPayload = { user: ApiUser; tokens: AuthTokens };
function phoneValue(value: string) {
  const phone = normalizeUzPhone(value);
  if (!phone)
    throw new Error(t('Telefon raqamini to‘liq kiriting: +998 90 123 45 67.'));
  return phone;
}
// API o'chiq paytida akkaunt qurilmada tekshiriladi (local-accounts.ts), so'ng lokal sessiya ochiladi.
async function offlineSession(phone: string, fullName: string): Promise<ApiUser> {
  await saveTokens({ accessToken: "offline", refreshToken: "offline", account: phone });
  return { id: "offline", phone, fullName, role: "user" };
}
async function persist(response: { data: ApiResponse<AuthPayload> }) {
  const { tokens, user } = response.data.data;
  await saveTokens({ ...tokens, account: user.phone });
  return user;
}
export async function login(phone: string, password: string) {
  if (!API_ENABLED) {
    const user = await loginLocal(phoneValue(phone), password);
    return offlineSession(user.phone, user.fullName);
  }
  try {
    return await persist(
      await apiClient.post<ApiResponse<AuthPayload>>("/auth/login", {
        phone: phoneValue(phone),
        password,
      }, { timeout: AUTH_TIMEOUT_MS }),
    );
  } catch (error) {
    if (!isAxiosError(error)) throw error;
    throw new Error(apiErrorMessage(error, t('Kirish amalga oshmadi.')));
  }
}
/** Ro'yxatdan o'tishdagi ikki alohida rozilik belgisi — ikkalasi ham foydalanuvchi o'zi belgilagan bo'lishi shart */
export type RegistrationConsents = { termsAndPrivacy: true; healthData: true };
export async function register(
  phone: string,
  password: string,
  fullName: string,
  consents: RegistrationConsents,
) {
  if (!API_ENABLED) {
    const user = await registerLocal(phoneValue(phone), password, fullName.trim());
    return offlineSession(user.phone, user.fullName);
  }
  try {
    return await persist(
      await apiClient.post<ApiResponse<AuthPayload>>("/auth/register", {
        phone: phoneValue(phone),
        password,
        fullName: fullName.trim(),
        consents: { ...consents, language: getLanguage() },
      }, { timeout: AUTH_TIMEOUT_MS }),
    );
  } catch (error) {
    if (!isAxiosError(error)) throw error;
    throw new Error(
      apiErrorMessage(error, t('Ro‘yxatdan o‘tish amalga oshmadi.')),
    );
  }
}
export async function me() {
  const response = await apiClient.get<ApiResponse<ApiUser>>("/auth/me");
  return response.data.data;
}
// Sessiya qurilmada DARHOL yopiladi (tokenlar o'chiriladi), serverga xabar fonda yuboriladi:
// server sekin javob bersa (Render "uyg'onishi") ham chiqish kutib qolmaydi va bu orada
// eski sessiya nomidan so'rov ketmaydi.
export async function logout() {
  const tokens = await getTokens();
  await clearTokens();
  if (API_ENABLED && tokens?.refreshToken && tokens.refreshToken !== "offline") {
    void apiClient
      .post(
        "/auth/logout",
        { refreshToken: tokens.refreshToken },
        { headers: { Authorization: `Bearer ${tokens.accessToken}` }, _retry: true } as never,
      )
      .catch(() => undefined);
  }
}
export async function forgotPassword(phone: string) {
  if (!API_ENABLED) {
    if (!(await hasLocalAccount(phoneValue(phone)))) throw new Error(t('Bu raqam ro‘yxatdan o‘tmagan.'));
    return t('Oflayn rejim: server ulanmagan, parolni tiklash kodi yuborilmadi.');
  }
  const response = await apiClient.post<ApiResponse<null>>(
    "/auth/forgot-password",
    { phone: phoneValue(phone) },
    { timeout: AUTH_TIMEOUT_MS },
  );
  return response.data.message;
}
