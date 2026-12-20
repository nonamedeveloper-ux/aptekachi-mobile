import { getLanguage, t } from '@/i18n';
import type { Medicine } from "@/state/app-state";
import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";
import * as Notifications from "./local-notifications";

/**
 * Tanlanadigan eslatma ovozlari. Fayllar app.json dagi expo-notifications `sounds` ro'yxatida ham
 * turishi shart; yangi fayl qo'shilsa ilova qayta yig'iladi. `file: null` — telefonning o'z ovozi.
 */
export const REMINDER_SOUNDS = [
  { id: "mirjalol", label: "Mirjalol", hint: "Erkak ovozi", file: "dori_vaqti.wav" },
  { id: "farruh", label: "Farruh", hint: "Erkak ovozi", file: "dori_farruh.wav" },
  { id: "dilzoda", label: "Dilzoda", hint: "Ayol ovozi", file: "dori_dilzoda.wav" },
  { id: "signal", label: "Faqat signal", hint: "So‘zsiz qisqa ohang", file: "dori_signal.wav" },
  { id: "phone", label: "Telefon ovozi", hint: "Telefoningizdagi odatiy bildirishnoma ovozi", file: null },
] as const;

export type ReminderSoundId = (typeof REMINDER_SOUNDS)[number]["id"];
/** `enabled` va `id` alohida: ovoz o'chirib yoqilganda oldingi tanlov qaytadi. */
export type ReminderSound = { enabled: boolean; id: ReminderSoundId };
export const DEFAULT_REMINDER_SOUND: ReminderSound = { enabled: true, id: "mirjalol" };

// iOS va Android 8 dan eski telefonlarda ovoz shu maydondan olinadi.
function contentSound(sound: ReminderSound): string | false {
  if (!sound.enabled) return false;
  return REMINDER_SOUNDS.find((item) => item.id === sound.id)?.file ?? "default";
}

// Android yaratilgan kanal ovozini o'zgartirmaydi, shuning uchun har bir ovozning o'z kanali bor.
// Fayl almashtirilsa (nomi o'sha bo'lsa ham) kanal ID'si ham yangilanishi kerak.
const CHANNEL_PREFIX = "medicine-reminders-";
const SILENT_CHANNEL_ID = CHANNEL_PREFIX + "silent";
const LEGACY_CHANNEL_IDS = ["medicine-reminders", "medicine-reminders-voice"];
const channelIdFor = (sound: ReminderSound) =>
  sound.enabled ? CHANNEL_PREFIX + sound.id : SILENT_CHANNEL_ID;
// Kategoriya ID'sida ':' va '-' ishlatilmaydi (expo-notifications talabi).
const CATEGORY_ID = "medicine_reminder";
const ACTION_TAKEN = "taken";
const ACTION_SKIP = "skip";
let readyChannelId: string | null = null;
let categoryLanguage: string | null = null;

// SDK 57's channel manager may exist in Expo Go even when its provider is
// missing. Checking the manager alone does not prevent the native null cast.
export const supportsMedicineReminders =
  Platform.OS !== "web" &&
  (Platform.OS !== "android" ||
    Number(Platform.Version) < 26 ||
    requireOptionalNativeModule("NotificationsChannelsProvider") !== null);

export type ReminderData = { medicineId?: unknown; account?: unknown; test?: unknown; demo?: unknown };

// Ilova ochiq paytida kelgan eslatmani ko'rsatish-ko'rsatmaslikni ilova holati hal qiladi:
// boshqa (chiqilgan) akkaunt yoki bugun allaqachon belgilangan dori uchun banner chiqmaydi.
let reminderFilter: ((data: ReminderData) => boolean) | null = null;

export function setReminderFilter(filter: ((data: ReminderData) => boolean) | null) {
  reminderFilter = filter;
}

if (supportsMedicineReminders) {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const data = (notification?.request?.content?.data ?? {}) as ReminderData;
      const show = data.test === true || !reminderFilter || reminderFilter(data);
      return {
        shouldShowBanner: show,
        shouldShowList: show,
        shouldPlaySound: show,
        shouldSetBadge: false,
      };
    },
  });
}

// Tanlangan ovoz kanalini yaratadi va qolganlarini o'chiradi: telefon sozlamalarida bitta
// "Dori eslatmalari" turadi. Faqat syncQueue ichida chaqiriladi.
async function ensureAndroidChannel(sound: ReminderSound): Promise<string> {
  const channelId = channelIdFor(sound);
  // Kanal nomi ham tarjima qilinadi: til almashsa, kanal qayta e'lon qilinadi.
  const readyKey = `${getLanguage()}:${channelId}`;
  if (Platform.OS !== "android" || readyChannelId === readyKey) return channelId;

  const file = contentSound(sound);
  await Notifications.setNotificationChannelAsync(channelId, {
    name: t('Dori eslatmalari'),
    importance: Notifications.AndroidImportance.MAX,
    enableVibrate: true,
    // null — ovozsiz; `sound` umuman berilmasa, telefonning odatiy ovozi.
    ...(file === "default" ? {} : { sound: file || null }),
  });
  readyChannelId = readyKey;

  const others = [
    ...LEGACY_CHANNEL_IDS,
    SILENT_CHANNEL_ID,
    ...REMINDER_SOUNDS.map((item) => CHANNEL_PREFIX + item.id),
  ].filter((id) => id !== channelId);
  for (const id of others)
    await Notifications.deleteNotificationChannelAsync(id).catch(() => {});

  return channelId;
}

// Eslatma ostidagi ikki tugma. Ilova ochilmaydi — holat fonda belgilanadi.
async function ensureCategory() {
  if (categoryLanguage === getLanguage()) return;
  await Notifications.setNotificationCategoryAsync(CATEGORY_ID, [
    {
      identifier: ACTION_TAKEN,
      buttonTitle: t('✓ Ichdim'),
      options: { opensAppToForeground: false },
    },
    {
      identifier: ACTION_SKIP,
      buttonTitle: t('O‘tkazib yuborish'),
      options: { opensAppToForeground: false },
    },
  ]);
  categoryLanguage = getLanguage();
}

export type MedicineAction = "taken" | "missed";

// Qayta ishlangan javoblar — xotira cheksiz o'smasligi uchun oxirgi 100 tasi saqlanadi.
const handledResponses = new Set<string>();
const MAX_HANDLED = 100;
function rememberHandled(id: string) {
  handledResponses.add(id);
  if (handledResponses.size > MAX_HANDLED) {
    const oldest = handledResponses.values().next().value;
    if (oldest !== undefined) handledResponses.delete(oldest);
  }
}

/**
 * Eslatmadagi "Ichdim" / "O'tkazib yuborish" tugmalarini tinglaydi. Ilova yopiq paytda bosilgan
 * tugma ilova keyingi ochilganda qo'llanadi. Obunani bekor qiluvchi funksiya qaytaradi.
 */
export function listenMedicineActions(
  onAction: (medicineId: string, action: MedicineAction, account: string | null, demo: boolean) => void,
): () => void {
  if (!supportsMedicineReminders) return () => {};

  const handle = (response: Notifications.NotificationResponse | null) => {
    if (!response) return;
    const { actionIdentifier, notification } = response;
    const id =
      notification.request.identifier +
      ":" +
      notification.date +
      ":" +
      actionIdentifier;
    if (handledResponses.has(id)) return;
    if (actionIdentifier !== ACTION_TAKEN && actionIdentifier !== ACTION_SKIP)
      return;
    const data = notification.request.content.data as ReminderData | null;
    const medicineId = data?.medicineId;
    const isTest = data?.test === true;
    if (typeof medicineId !== "string" && !isTest) return;

    rememberHandled(id);
    // Sinov eslatmasi hech qaysi doriga tegishli emas: tugma bosilsa faqat paneldan olinadi.
    if (!isTest && typeof medicineId === "string") {
      onAction(
        medicineId,
        actionIdentifier === ACTION_TAKEN ? "taken" : "missed",
        typeof data?.account === "string" ? data.account : null,
        data?.demo === true,
      );
    }
    void Notifications.dismissNotificationAsync(
      notification.request.identifier,
    ).catch(() => {});
    void Notifications.clearLastNotificationResponseAsync().catch(() => {});
  };

  const subscription =
    Notifications.addNotificationResponseReceivedListener(handle);
  void Notifications.getLastNotificationResponseAsync()
    .then(handle)
    .catch(() => {});
  return () => subscription.remove();
}

const parseIsoDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

/** Tanlangan ovozni haqiqiy bildirishnoma orqali eshittiradi — eslatma ham aynan shunday keladi. */
export function sendTestNotification(
  sound: ReminderSound = DEFAULT_REMINDER_SOUND,
): Promise<"sent" | "unsupported" | "denied"> {
  return enqueue(async () => {
    if (!supportsMedicineReminders) return "unsupported";

    const channelId = await ensureAndroidChannel(sound);
    const permission = await Notifications.requestPermissionsAsync();
    if (permission.status !== "granted") return "denied";

    await Notifications.scheduleNotificationAsync({
      // Bir xil ID: ovozlar ketma-ket tinglanganda panelda xabarlar to'planmaydi.
      identifier: TEST_NOTIFICATION_ID,
      content: {
        title: t('Aptekachi — sinov bildirishnomasi'),
        body: t('Bildirishnomalar ishlayapti. Bu faqat sinov xabari.'),
        sound: contentSound(sound),
        data: { test: true },
      },
      trigger: Platform.OS === "android" ? { channelId } : null,
    });
    return "sent";
  });
}

const TEST_NOTIFICATION_ID = "aptekachi-test";
export const TEST_REMINDER_DELAY_SECONDS = 10;

/**
 * Haqiqiy dori eslatmasi bilan bir xil ko'rinishdagi ("Ichdim" / "O'tkazib yuborish" tugmali) sinov
 * eslatmasini bir necha soniyadan keyinga rejalashtiradi — ilovani yopib tekshirish uchun.
 */
export function scheduleTestReminder(
  sound: ReminderSound = DEFAULT_REMINDER_SOUND,
): Promise<"scheduled" | "unsupported" | "denied"> {
  return enqueue(async () => {
    if (!supportsMedicineReminders) return "unsupported";

    const channelId = await ensureAndroidChannel(sound);
    await ensureCategory();
    const permission = await Notifications.requestPermissionsAsync();
    if (permission.status !== "granted") return "denied";

    await Notifications.scheduleNotificationAsync({
      content: {
        title: t('Sinov dorisi'),
        body: t('1 tabletka — bu faqat sinov, dori ichmang'),
        sound: contentSound(sound),
        categoryIdentifier: CATEGORY_ID,
        data: { test: true },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        channelId,
        seconds: TEST_REMINDER_DELAY_SECONDS,
      },
    });
    return "scheduled";
  });
}

export type ReminderStatus = {
  permission: "granted" | "denied" | "undetermined";
  /** Telefonda hozir rejalashtirilgan dori eslatmalari (sinov xabarlari hisobga kirmaydi). */
  scheduled: { medicineId: string; count: number }[];
};

/** Telefonning haqiqiy holati: ruxsat va OS'da turgan eslatmalar. Ruxsat so'ramaydi. */
export async function getReminderStatus(): Promise<ReminderStatus | null> {
  if (!supportsMedicineReminders) return null;
  // Ketayotgan sinxronlash tugashini kutamiz — aks holda yarim yozilgan ro'yxat ko'rinadi.
  await syncQueue;
  // Android ruxsat hali so'ralmaganda ham "denied" qaytaradi; yana so'rash mumkin bo'lsa, bu rad etish emas.
  const { status, canAskAgain } = await Notifications.getPermissionsAsync();
  const counts = new Map<string, number>();
  for (const request of await Notifications.getAllScheduledNotificationsAsync()) {
    const data = request.content.data as ReminderData | null;
    if (data?.test === true) continue;
    const id = typeof data?.medicineId === "string" ? data.medicineId : "";
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return {
    permission: status === "denied" && canAskAgain ? "undetermined" : status,
    scheduled: [...counts].map(([medicineId, count]) => ({ medicineId, count })),
  };
}

// Muddatsiz ("Doimiy") rejalar uchun hech qachon tugamaydi. Muddatli rejalar uchun
// kurs oxirgi kunidan keyin haqiqatan ham tugaganini bildiradi.
function hasTreatmentEnded(schedule: Medicine["schedule"]) {
  if (schedule.durationDays == null) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = parseIsoDate(schedule.startDate);
  const end = new Date(start);
  end.setDate(end.getDate() + schedule.durationDays - 1);
  return today.getTime() > end.getTime();
}

// Muddatli reja qamrab oladigan barcha kunlarni (bugundan — yoki kelajakdagi
// boshlanish sanasidan — kurs oxirigacha) hafta-kun filtri bilan sanab beradi.
function datesInWindow(schedule: Medicine["schedule"]): Date[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = parseIsoDate(schedule.startDate);
  const from = today.getTime() > start.getTime() ? today : start;

  const end = new Date(start);
  end.setDate(end.getDate() + (schedule.durationDays ?? 0) - 1);

  const dates: Date[] = [];
  for (
    const cursor = new Date(from);
    cursor.getTime() <= end.getTime();
    cursor.setDate(cursor.getDate() + 1)
  ) {
    if (schedule.days.length === 0 || schedule.days.includes(cursor.getDay()))
      dates.push(new Date(cursor));
  }

  return dates;
}

// Namuna dorisining yaqin 24 soat ichidagi navbatdagi vaqti (bo'lmasa null).
function nextDemoOccurrence(
  schedule: Medicine["schedule"],
  hour: number,
  minute: number,
): Date | null {
  const at = new Date();
  at.setHours(hour, minute, 0, 0);
  if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);

  const day = new Date(at);
  day.setHours(0, 0, 0, 0);
  const start = parseIsoDate(schedule.startDate);
  if (day.getTime() < start.getTime()) return null;
  if (schedule.durationDays != null) {
    const end = new Date(start);
    end.setDate(end.getDate() + schedule.durationDays - 1);
    if (day.getTime() > end.getTime()) return null;
  }
  if (schedule.days.length > 0 && !schedule.days.includes(day.getDay()))
    return null;
  return at;
}

// Har safar to'liq qayta hisoblanadi (diff qilish o'rniga) — dorilar soni kam bo'lgani
// uchun bu ancha sodda va xatoga chidamli.
async function syncReminders(
  medicines: Medicine[],
  remindersEnabled: boolean,
  account: string | null,
  demo: boolean,
  sound: ReminderSound,
): Promise<void> {
  if (!supportsMedicineReminders) return;

  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!remindersEnabled) return;

  // Android 13+ needs a channel before the notification permission prompt.
  const channelId = await ensureAndroidChannel(sound);
  await ensureCategory();
  const permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== "granted") return;

  // iOS taxminan 64 ta rejalashtirilgan bildirishnomani cheklaydi — muddatli
  // (bir martalik, har biri o'z sanasiga bog'langan) eslatmalarni shu budjet
  // ichida, eng yaqinidan boshlab qoldirish uchun avval yig'ib, saralanadi.
  const MAX_FINITE_OCCURRENCES = 60;
  const finiteOccurrences: {
    at: Date;
    content: {
      title: string;
      body: string;
      sound: string | false;
      categoryIdentifier: string;
      data: { medicineId: string; account?: string; demo?: true };
    };
  }[] = [];

  for (const medicine of medicines) {
    if (!medicine.schedule.reminder) continue;
    if (hasTreatmentEnded(medicine.schedule)) continue;

    for (const time of medicine.schedule.times) {
      const [hour, minute] = time.split(":").map(Number);

      const content = {
        title: demo ? `[${t('Namuna')}] ${medicine.name}` : medicine.name,
        body: `${t(medicine.dose)} — ${time}`,
        sound: contentSound(sound),
        categoryIdentifier: CATEGORY_ID,
        // Eslatma qaysi akkauntga tegishli — boshqa akkaunt bilan kirilganda e'tiborsiz qoldiriladi.
        data: {
          medicineId: medicine.id,
          ...(account ? { account } : {}),
          ...(demo ? { demo: true as const } : {}),
        },
      };

      if (demo) {
        // Namuna: faqat yaqin 24 soat uchun bir martalik eslatma. Takrorlanuvchi trigger
        // ishlatilmaydi — ilova yopib tashlansa ham namuna eslatmalari o'zi tugaydi.
        const at = nextDemoOccurrence(medicine.schedule, hour, minute);
        if (at) finiteOccurrences.push({ at, content });
        continue;
      }

      if (medicine.schedule.durationDays == null) {
        // Doimiy reja — tabiiy ravishda takrorlanadigan trigger, muddati yo'q.
        if (medicine.schedule.days.length === 0) {
          await Notifications.scheduleNotificationAsync({
            content,
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              channelId,
              hour,
              minute,
            },
          });
        } else {
          for (const day of medicine.schedule.days) {
            await Notifications.scheduleNotificationAsync({
              content,
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
                channelId,
                weekday: day + 1,
                hour,
                minute,
              },
            });
          }
        }
      } else {
        // Muddatli reja — har bir kun/vaqt uchun alohida, o'zi tugaydigan
        // bildirishnoma: kurs tugagach OS darajasida hech narsa qolmaydi.
        for (const date of datesInWindow(medicine.schedule)) {
          const at = new Date(date);
          at.setHours(hour, minute, 0, 0);
          if (at.getTime() > Date.now())
            finiteOccurrences.push({ at, content });
        }
      }
    }
  }

  finiteOccurrences.sort((a, b) => a.at.getTime() - b.at.getTime());

  for (const occurrence of finiteOccurrences.slice(0, MAX_FINITE_OCCURRENCES)) {
    await Notifications.scheduleNotificationAsync({
      content: occurrence.content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        channelId,
        date: occurrence.at,
      },
    });
  }
}

// Serialize updates so an older sync cannot restore reminders after disabling them.
let syncQueue: Promise<void> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = syncQueue.then(task);
  syncQueue = next.then(() => undefined, () => undefined);
  return next;
}

export function syncMedicineReminders(
  medicines: Medicine[],
  remindersEnabled: boolean,
  account: string | null = null,
  demo = false,
  sound: ReminderSound = DEFAULT_REMINDER_SOUND,
): Promise<void> {
  return enqueue(() => syncReminders(medicines, remindersEnabled, account, demo, sound));
}

// Chiqishda (logout) chaqiriladi: rejalashtirilgan barcha eslatmalarni bekor qiladi va
// panelda turgan (allaqachon ko'rsatilgan) bildirishnomalarni ham tozalaydi. Navbat orqali
// o'tadi — shu bilan bir vaqtda ketayotgan sync uni qayta rejalashtirib yubora olmaydi.
export function cancelAllMedicineReminders(): Promise<void> {
  if (!supportsMedicineReminders) return Promise.resolve();
  return enqueue(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.dismissAllNotificationsAsync().catch(() => {});
  });
}
