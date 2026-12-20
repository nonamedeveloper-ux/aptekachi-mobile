import { t } from '@/i18n';
import {
  create,
  isAxiosError,
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { Platform } from "react-native";
import {
  expireSession,
  getTokens,
  saveTokens,
  type AuthTokens,
} from "./token-storage";
import { notifyConsentRequired } from "./consent-events";
const host = Platform.OS === "android" ? "10.0.2.2" : "localhost";
const baseURL = process.env.EXPO_PUBLIC_API_URL ?? `http://${host}:3001/api/v1`;
// UI ustida ishlash davomida server bilan aloqa o'chirilgan: ilova to'liq lokal ishlaydi.
// Qayta ulash uchun .env faylida EXPO_PUBLIC_API_ENABLED=true qiling.
export const API_ENABLED = process.env.EXPO_PUBLIC_API_ENABLED === "true";
// GET so'rovlar idempotent: server ba'zan javob bermay osilib qoladi, shuning uchun
// uzoq kutish o'rniga qisqa timeout bilan qayta yuboriladi. POST'lar qayta yuborilmaydi.
const GET_TIMEOUT_MS = 8000;
const GET_RETRIES = 2;
// Access token muddati tugashiga shuncha qolganda oldindan yangilanadi — 401 olib,
// keyin refresh qilib, so'rovni qayta yuborishdan (3 ta so'rov) tejaydi.
const REFRESH_SKEW_MS = 60_000;
export const apiClient = create({
  baseURL,
  timeout: 15000,
  headers: { Accept: "application/json" },
});
const refreshClient = create({ baseURL, timeout: 15000 });
let refreshPromise: Promise<AuthTokens | null> | null = null;
type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _attempt?: number;
};
function refreshTokens(refreshToken: string) {
  refreshPromise ??= refreshClient
    .post<{ data: { tokens: AuthTokens } }>("/auth/refresh", { refreshToken })
    .then(async (response) => {
      const next = response.data.data.tokens;
      // Javob kelguncha foydalanuvchi chiqib, boshqa akkauntga kirgan bo‘lishi mumkin —
      // eski sessiya tokeni yangi sessiya ustiga yozilmasin.
      if ((await getTokens())?.refreshToken !== refreshToken) return null;
      await saveTokens(next);
      return next;
    })
    .catch(async (error: unknown) => {
      // Faqat server tokenni rad etsa chiqariladi; tarmoq xatosida sessiya saqlanadi.
      // Rad etilgan token hali joriy sessiyaniki bo‘lsagina sessiya yopiladi.
      if (isAxiosError(error) && error.response && (await getTokens())?.refreshToken === refreshToken)
        await expireSession();
      return null;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}
function expiresAt(accessToken: string) {
  try {
    const part = accessToken.split(".")[1];
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
    ) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}
// Ilova ochilganda DNS/TLS ulanishini oldindan o'rnatadi, birinchi haqiqiy so'rov
// handshake kutmasligi uchun. Natija muhim emas.
export function warmUpApi() {
  if (!API_ENABLED) return;
  const healthUrl = baseURL.replace(/\/api\/v\d+\/?$/, "") + "/health";
  void fetch(healthUrl).catch(() => undefined);
}
apiClient.interceptors.request.use(async (config: RetryConfig) => {
  // Himoya: API o'chiq bo'lsa hech qanday so'rov tarmoqqa chiqmaydi.
  if (!API_ENABLED) throw new Error("API o‘chirilgan (oflayn rejim).");
  if (config.method === "get" && config.timeout === 15000)
    config.timeout = GET_TIMEOUT_MS;
  let tokens = await getTokens();
  const exp = tokens ? expiresAt(tokens.accessToken) : null;
  if (tokens && exp !== null && exp - Date.now() < REFRESH_SKEW_MS) {
    tokens = (await refreshTokens(tokens.refreshToken)) ?? (await getTokens());
    config._retry = true;
  }
  if (tokens?.accessToken)
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  return config;
});
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    if (
      error.response?.status === 403 &&
      (error.response.data as { data?: { code?: string } } | undefined)?.data?.code === "HEALTH_CONSENT_REQUIRED"
    )
      notifyConsentRequired();
    if (
      !error.response &&
      original?.method === "get" &&
      (original._attempt ?? 0) < GET_RETRIES
    ) {
      original._attempt = (original._attempt ?? 0) + 1;
      return apiClient(original);
    }
    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      original.url?.endsWith("/auth/refresh")
    )
      return Promise.reject(error);
    original._retry = true;
    const current = await getTokens();
    if (!current?.refreshToken) {
      await expireSession();
      return Promise.reject(error);
    }
    const next = await refreshTokens(current.refreshToken);
    if (!next) return Promise.reject(error);
    original.headers.Authorization = `Bearer ${next.accessToken}`;
    return apiClient(original);
  },
);
export function apiErrorMessage(
  error: unknown,
  fallback = t('Server bilan bog‘lanib bo‘lmadi.'),
) {
  if (isAxiosError(error)) {
    const message = (error.response?.data as { message?: string } | undefined)
      ?.message;
    return (
      message ??
      (error.response
        ? fallback
        : t('Serverga ulanib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.'))
    );
  }
  return fallback;
}
