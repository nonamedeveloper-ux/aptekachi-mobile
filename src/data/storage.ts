import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DoseHistory, Medicine, Member, Profile } from '@/state/app-state';

export type PersistedState = {
  profile: Profile;
  medicines: Medicine[];
  members: Member[];
  readNotices: string[];
  reminders: boolean;
  /** Kunlik qabul tarixi (kalendar uchun). Eski saqlanmalarda bo‘lmasligi mumkin. */
  history?: DoseHistory;
};

// Har bir akkaunt ma'lumoti alohida kalitda: chiqib qayta kirganda yoki boshqa akkaunt bilan kirganda aralashmaydi.
// Kalitsiz eski 'aptekachi.state.v1' — namuna (demo) rejimida ishlatiladi. Haqiqiy akkaunt HECH QACHON
// bu umumiy kalitga qaytmaydi — aks holda yangi akkaunt oldingi akkaunt dorilarini (va ularning
// eslatmalarini) "meros" qilib olardi.
const STORAGE_KEY = 'aptekachi.state.v1';
const keyFor = (account: string | null) => account ? `${STORAGE_KEY}:${account}` : STORAGE_KEY;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

// Yengil, sayoz tekshiruv: saqlangan JSON sintaktik to'g'ri bo'lsa-da, ilova
// kutgan shakldan boshqacha bo'lishi mumkin (masalan bo'sh obyekt) — bunday
// holatda uni ilova holatiga to'g'ridan-to'g'ri o'rnatib bo'lmaydi.
function isPersistedState(value: unknown): value is PersistedState {
  if (!isRecord(value)) return false;

  const {
    profile,
    medicines,
    members,
    readNotices,
    reminders,
  } = value;

  return isRecord(profile)
    && Array.isArray(medicines)
    && Array.isArray(members)
    && Array.isArray(readNotices)
    && typeof reminders === 'boolean'
    && (value.history === undefined || isRecord(value.history));
}

export async function loadState(account: string | null): Promise<PersistedState | null> {
  try {
    // Faqat shu akkauntning (yoki demo rejimining) kaliti. Haqiqiy akkaunt uchun umumiy kalitga
    // qaytilmaydi — bu boshqa akkaunt ma'lumotini yuklab, noto'g'ri eslatmalar chiqishiga sabab bo'lardi.
    const raw = await AsyncStorage.getItem(keyFor(account));
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    return isPersistedState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// Xato yashirilmaydi — chaqiruvchi (state/app-state.tsx) muvaffaqiyatsizlikni
// ko'rib, foydalanuvchiga bildirib, qayta urinish imkonini berishi kerak.
export async function saveState(account: string, state: PersistedState): Promise<void> {
  await AsyncStorage.setItem(keyFor(account), JSON.stringify(state));
  // Oldingi versiyadan qolgan umumiy holatni bir yo'la tozalaymiz — endi u o'qilmaydi.
  await AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
}

export async function clearState(account: string | null): Promise<void> {
  try {
    await AsyncStorage.removeItem(keyFor(account));
  } catch {
    // e'tiborsiz qoldiriladi — "Chiqish" oqimi baribir demo holatga qaytaradi.
  }
}
