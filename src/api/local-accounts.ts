import { t } from '@/i18n';
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

// Server o'chiq paytda (EXPO_PUBLIC_API_ENABLED=false) ishlatiladigan lokal akkauntlar:
// ro'yxatdan o'tgan raqam va parol qurilmada saqlanadi, kirishda haqiqatan tekshiriladi.
// Parol ochiq saqlanmaydi — tasodifiy "tuz" bilan SHA-256 xeshi saqlanadi.
// Server ulanganda bu fayl ishlatilmaydi (tekshiruvni backend qiladi).

type LocalAccount = { phone: string; fullName: string; salt: string; hash: string };

const KEY = "aptekachi.local-accounts.v1";

async function readAll(): Promise<Record<string, LocalAccount>> {
  try {
    return JSON.parse((await AsyncStorage.getItem(KEY)) ?? "{}") as Record<string, LocalAccount>;
  } catch {
    return {};
  }
}

const hashPassword = (salt: string, password: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

export async function registerLocal(phone: string, password: string, fullName: string) {
  const accounts = await readAll();
  if (accounts[phone]) throw new Error(t('Bu raqam allaqachon ro‘yxatdan o‘tgan. Kirish bo‘limidan foydalaning.'));

  const salt = Crypto.randomUUID();
  accounts[phone] = { phone, fullName, salt, hash: await hashPassword(salt, password) };
  await AsyncStorage.setItem(KEY, JSON.stringify(accounts));
  return { phone, fullName };
}

export async function loginLocal(phone: string, password: string) {
  const account = (await readAll())[phone];
  if (!account) throw new Error(t('Bu raqam ro‘yxatdan o‘tmagan. Avval ro‘yxatdan o‘ting.'));
  if ((await hashPassword(account.salt, password)) !== account.hash) throw new Error(t('Parol noto‘g‘ri.'));
  return { phone: account.phone, fullName: account.fullName };
}

export async function hasLocalAccount(phone: string) {
  return !!(await readAll())[phone];
}
