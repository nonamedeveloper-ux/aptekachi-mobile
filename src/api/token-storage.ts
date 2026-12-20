import AsyncStorage from "@react-native-async-storage/async-storage";
export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn?: string;
  /** Sessiya egasining telefon raqami — lokal ma'lumot shu kalit bilan saqlanadi. */
  account?: string;
};
const TOKENS_KEY = "aptekachi.auth.tokens.v1";
export async function getTokens(): Promise<AuthTokens | null> {
  try {
    const value = JSON.parse(
      (await AsyncStorage.getItem(TOKENS_KEY)) ?? "null",
    ) as Partial<AuthTokens> | null;
    return value &&
      typeof value.accessToken === "string" &&
      typeof value.refreshToken === "string"
      ? (value as AuthTokens)
      : null;
  } catch {
    return null;
  }
}
export async function saveTokens(tokens: AuthTokens) {
  // Token yangilanganda (refresh) akkaunt raqami yo'qolmasin.
  const account = tokens.account ?? (await getTokens())?.account;
  await AsyncStorage.setItem(TOKENS_KEY, JSON.stringify({ ...tokens, account }));
}
export async function clearTokens() {
  await AsyncStorage.removeItem(TOKENS_KEY);
}

// Server sessiyani rad etganda (refresh token yaroqsiz/bekor qilingan) ilova holati ham
// tozalanishi kerak — aks holda chiqib ketgan sessiyaning dorilari va eslatmalari qolib ketadi.
const expiredListeners = new Set<() => void>();

export function onSessionExpired(listener: () => void) {
  expiredListeners.add(listener);
  return () => {
    expiredListeners.delete(listener);
  };
}

export async function expireSession() {
  await clearTokens();
  for (const listener of [...expiredListeners]) listener();
}
