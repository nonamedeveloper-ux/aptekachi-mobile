import { loadLanguage } from '@/i18n/storage';
import { setLanguage } from '@/i18n';
import { useLanguage } from '@/i18n/use-language';
import { clearState, loadState, saveState } from '@/data/storage';
import { logout as apiLogout, me } from '@/api/auth';
import { API_ENABLED, warmUpApi } from '@/api/client';
import { createSchedule, listSchedules, listDoses, setScheduleDoseStatus, updateSchedule, deactivateSchedule, type ApiSchedule, type ApiDose, type ApiDoseStatus } from '@/api/core';
import { getTokens, onSessionExpired } from '@/api/token-storage';
import { cancelAllMedicineReminders, DEFAULT_REMINDER_SOUND, listenMedicineActions, setReminderFilter, syncMedicineReminders, type ReminderSound } from '@/data/notifications';
import { loadReminderSound, saveReminderSound } from '@/data/reminder-sound';
import {
  addDays,
  applyDosesToHistory,
  demoHistory,
  localIsoDate,
  pruneHistory,
  recordFor,
  renameInHistory,
  seedHistory,
  writeRecord,
  type DoseHistory,
} from '@/state/dose-history';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AppState as NativeAppState } from 'react-native';

export { appliesOnDate, localIsoDate } from '@/state/dose-history';
export type { DoseHistory, DoseRecord } from '@/state/dose-history';

export type Schedule = {
  times: string[];
  days: number[];
  startDate: string;
  durationDays: number | null;
  reminder: boolean;
};

export type Medicine = {
  id: string;
  name: string;
  category: string;
  color: 'green' | 'blue' | 'yellow' | 'red';
  dose: string;
  status: 'pending' | 'taken' | 'missed';
  /** Holat belgilangan vaqt (HH:MM), masalan "Qabul qilindi · 09:32" uchun. */
  statusAt?: string;
  /** Holat qaysi kunga tegishli (YYYY-MM-DD). Boshqa kun kelganda holat "pending"ga qaytariladi. */
  statusDate?: string;
  schedule: Schedule;
};

const todayIso = () => localIsoDate();

const nowHhmm = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

// Doza holati (Qabul qilindi/O'tkazildi) faqat belgilangan kun uchun amal qiladi. Yangi kun
// kelganda (ilova qayta ochilganda, fondan qaytganda yoki yarim tunda) eski holat "pending"ga
// qaytariladi — o'tgan kun holati esa tarixda (history) saqlanib qoladi.
const withFreshStatus = (medicine: Medicine): Medicine =>
  medicine.status !== 'pending' && medicine.statusDate !== todayIso()
    ? { ...medicine, status: 'pending', statusAt: undefined, statusDate: undefined }
    : medicine;

const withFreshStatuses = (medicines: Medicine[]): Medicine[] => medicines.map(withFreshStatus);

const everyDay = (times: string[]): Schedule => ({
  times,
  days: [],
  // Namuna tarixi kalendarda ko'rinishi uchun reja bir oy oldin boshlangan.
  startDate: addDays(todayIso(), -30),
  durationDays: null,
  reminder: true,
});

export const demoMedicines: Medicine[] = [{
  id: '1',
  name: 'Paratsetamol 500mg',
  category: 'Og‘riq',
  color: 'green',
  dose: '1 tabletka',
  status: 'pending',
  schedule: everyDay(['20:00']),
}, {
  id: '2',
  name: 'Amoksitsillin 500mg',
  category: 'Antibiotik',
  color: 'blue',
  dose: '1 kapsula',
  status: 'taken',
  schedule: everyDay(['09:30']),
}, {
  id: '3',
  name: 'Vitamin D3 1000 IU',
  category: 'Vitamin',
  color: 'yellow',
  dose: '1 tabletka',
  status: 'missed',
  schedule: everyDay(['14:00']),
}, {
  id: '4',
  name: 'Ibuprofen',
  category: 'Og‘riq',
  color: 'red',
  dose: 'Retsept bo‘yicha',
  status: 'pending',
  schedule: everyDay(['21:00']),
}];

export type Profile = {
  name: string;
  contact: string;
  age: string;
  weight: string;
  height: string;
  gender: string;
};

export type Member = {
  id: string;
  name: string;
  relation: string;
};

const emptyProfile: Profile = {
  name: '',
  contact: '',
  age: '',
  weight: '',
  height: '',
  gender: '',
};

const demoMembers: Member[] = [{
  id: 'self',
  name: 'Siz',
  relation: 'Siz',
}, {
  id: 'mother',
  name: 'Malika',
  relation: 'Ona',
}, {
  id: 'son',
  name: 'Eshmat',
  relation: 'O‘g‘il',
}];

const greeting = [{
  id: 'hello',
  role: 'assistant',
  text: 'Salom! Sizga qanday yordam bera olaman?',
}];

/** Bildirishnoma "o'qilgan" belgisi kunga bog'langan: ertangi eslatma yana yangi bo'lib chiqadi. */
export const noticeKey = (id: string, date = todayIso()) => `${date}:${id}`;
const todaysNotices = (keys: string[], date = todayIso()) => keys.filter(key => key.startsWith(`${date}:`));

const scheduleToMedicine = (schedule: ApiSchedule): Medicine => ({
  id: schedule.id,
  name: schedule.drugName,
  category: 'Dori',
  color: 'green',
  dose: schedule.dosageNote || 'Doza ko‘rsatilmagan',
  status: 'pending',
  schedule: {
    times: schedule.scheduleTimes,
    days: [],
    startDate: schedule.startDate.slice(0, 10),
    // endDate kurs oxirgi kunini o'z ichiga oladi (start + N-1), shuning uchun +1.
    durationDays: schedule.endDate ? Math.max(1, Math.round((new Date(schedule.endDate).getTime() - new Date(schedule.startDate).getTime()) / 86400000) + 1) : null,
    reminder: schedule.isActive,
  },
});

// Hali serverga yetib bormagan (optimistik qo'shilgan) dorilar shu prefiks bilan belgilanadi.
const PENDING_PREFIX = 'local-';

const endDateFor = (schedule: Schedule) => schedule.durationDays
  ? localIsoDate(new Date(new Date(`${schedule.startDate}T00:00:00`).getTime() + (schedule.durationDays - 1) * 86400000))
  : null;

const toScheduleInput = (medicine: Medicine) => {
  const endDate = endDateFor(medicine.schedule);
  return {
    drugName: medicine.name,
    dosageNote: medicine.dose,
    scheduleTimes: medicine.schedule.times,
    startDate: medicine.schedule.startDate,
    ...(endDate ? { endDate } : {}),
  };
};

// Server — qaysi dorilar mavjudligi uchun manba; server saqlamaydigan maydonlar
// (turkum, rang, holat, hafta kunlari, eslatma) lokal nusxadan olinadi.
const mergeSchedules = (schedules: ApiSchedule[], local: Medicine[]): Medicine[] => {
  const cached = new Map(local.map(m => [m.id, m]));
  const remote = [...schedules].reverse().filter(s => s.isActive).map(s => {
    const fromServer = scheduleToMedicine(s);
    const known = cached.get(s.id);
    return known ? {
      ...fromServer,
      category: known.category,
      color: known.color,
      status: known.status,
      statusAt: known.statusAt,
      statusDate: known.statusDate,
      schedule: { ...fromServer.schedule, days: known.schedule.days, durationDays: known.schedule.durationDays, reminder: known.schedule.reminder },
    } : fromServer;
  });
  return [...remote, ...local.filter(m => m.id.startsWith(PENDING_PREFIX))];
};

// Frontend kunlik (bitta dori = bitta holat) modeli ↔ backend DoseStatus moslik.
const toApiDoseStatus = (status: Medicine['status']): ApiDoseStatus =>
  status === 'taken' ? 'TAKEN' : status === 'missed' ? 'SKIPPED' : 'PENDING';

// Serverdagi bugungi doza holatlarini dorilarga qo'llaydi. Bugungi holat tarixdan olinadi
// (applyDosesToHistory avval chaqiriladi) — shu bilan ikkala manba bir xil bo'lib qoladi.
const applyTodayFromHistory = (medicines: Medicine[], history: DoseHistory, doses: ApiDose[]): Medicine[] => {
  const today = todayIso();
  const touched = new Set(doses.filter(d => localIsoDate(new Date(d.scheduledAt)) === today).map(d => d.scheduleId));
  const records = history[today] ?? {};
  return medicines.map(medicine => {
    if (!touched.has(medicine.id)) return medicine;
    const record = records[medicine.id];
    if (!record) return medicine.status === 'pending' ? medicine : { ...medicine, status: 'pending', statusAt: undefined, statusDate: undefined };
    if (medicine.status === record.status && medicine.statusAt === record.at && medicine.statusDate === today) return medicine;
    return { ...medicine, status: record.status, statusAt: record.at, statusDate: today };
  });
};

// Fondan qaytganda server bilan qayta sinxronlash oralig'i.
const FOREGROUND_REFRESH_MS = 60_000;

function useAppModel() {
  const [profile, setProfile] = useState(emptyProfile);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [history, setHistory] = useState<DoseHistory>({});
  const [members, setMembers] = useState<Member[]>([]);
  const [mode, setMode] = useState<'account' | 'demo'>('account');
  const [readNotices, setReadNotices] = useState<string[]>([]);
  const [reminders, setReminders] = useState(true);
  // Namuna dorilari uchun telefon eslatmasi: sukut bo'yicha o'chiq, faqat sinash uchun Sozlamalardan
  // yoqiladi. Saqlanmaydi — namuna rejimiga har kirishda yana o'chiq bo'ladi.
  const [demoReminders, setDemoReminders] = useState(false);
  // Eslatma ovozi (telefon bo'yicha, akkauntga bog'liq emas).
  const [reminderSound, setReminderSound] = useState<ReminderSound>(DEFAULT_REMINDER_SOUND);
  const [messages, setMessages] = useState(greeting);
  const [hydrated, setHydrated] = useState(false);
  // Joriy akkaunt (telefon raqami): lokal ma'lumot shu kalit ostida saqlanadi. Namuna rejimida null.
  const [account, setAccount] = useState<string | null>(null);
  // Bugungi sana — yarim tunda va fondan qaytganda yangilanadi, ekranlar shunga qarab qayta hisoblaydi.
  const [today, setToday] = useState(todayIso);
  // Server sessiyani rad etdi (token muddati tugadi) — foydalanuvchi kirish ekraniga yo'naltiriladi.
  const [sessionExpired, setSessionExpired] = useState(false);

  // Sessiya "avlodi": har kirish/chiqish/namuna rejimida oshadi. Fonda ketayotgan so'rov javob
  // qaytganda avlod o'zgargan bo'lsa natija tashlab yuboriladi — chiqilgan akkaunt dorilari
  // (va ularning eslatmalari) yangi sessiyaga qaytib kirmaydi.
  const sessionRef = useRef(0);
  const medicinesRef = useRef(medicines);
  const historyRef = useRef(history);
  const accountRef = useRef(account);
  const modeRef = useRef(mode);
  const demoRemindersRef = useRef(demoReminders);
  const todayRef = useRef(today);
  const pushing = useRef(new Set<string>());
  // Serverga yetib bormagan doza belgilari (`id|sana` → holat): keyingi sinxronlashda qayta yuboriladi
  // va server javobi ularning ustidan yozmaydi.
  const unsyncedDoses = useRef(new Map<string, Medicine['status']>());
  const loadedMonths = useRef(new Set<string>());
  const lastRefresh = useRef(0);

  useEffect(() => {
    medicinesRef.current = medicines;
    historyRef.current = history;
    accountRef.current = account;
    modeRef.current = mode;
    demoRemindersRef.current = demoReminders;
  }, [medicines, history, account, mode, demoReminders]);

  const isAccountSession = () => modeRef.current === 'account' && !!accountRef.current;

  const sendDoseStatus = (id: string, date: string, status: Medicine['status']) => {
    if (!API_ENABLED || id.startsWith(PENDING_PREFIX) || !isAccountSession()) return;
    const key = `${id}|${date}`;
    const generation = sessionRef.current;
    unsyncedDoses.current.set(key, status);
    void setScheduleDoseStatus(id, date, toApiDoseStatus(status))
      .then(() => {
        if (generation === sessionRef.current && unsyncedDoses.current.get(key) === status) unsyncedDoses.current.delete(key);
      })
      .catch(error => console.warn('Doza holati serverga yuborilmadi, keyingi sinxronlashda qayta yuboriladi:', error));
  };

  const retryUnsyncedDoses = () => {
    for (const [key, status] of [...unsyncedDoses.current]) {
      const [id, date] = key.split('|');
      sendDoseStatus(id, date, status);
    }
  };

  // Optimistik qo'shilgan dorilarni serverga yuboradi; muvaffaqiyatli bo'lsa lokal
  // ID server ID'siga almashtiriladi. Xato bo'lsa keyingi sinxronlashda qayta urinadi.
  const pushPending = (items: Medicine[]) => {
    if (!API_ENABLED) return;
    const generation = sessionRef.current;
    for (const medicine of items.filter(m => m.id.startsWith(PENDING_PREFIX) && !pushing.current.has(m.id))) {
      pushing.current.add(medicine.id);
      createSchedule(toScheduleInput(medicine))
        .then(remote => {
          if (generation !== sessionRef.current) return;
          setMedicines(list => list.some(m => m.id === remote.id)
            ? list.filter(m => m.id !== medicine.id)
            : list.map(m => m.id === medicine.id ? { ...m, id: remote.id } : m));
          setHistory(h => renameInHistory(h, medicine.id, remote.id));
          // Server ID'si paydo bo'lishidan oldin belgilangan bugungi holat ham serverga yetkaziladi.
          const current = medicinesRef.current.find(m => m.id === medicine.id);
          if (current && current.status !== 'pending' && current.statusDate === todayIso()) {
            setTimeout(() => sendDoseStatus(remote.id, todayIso(), current.status), 0);
          }
        })
        .catch(error => console.warn('Dori serverga saqlanmadi, keyinroq qayta yuboriladi:', error))
        .finally(() => pushing.current.delete(medicine.id));
    }
  };

  const isUnsynced = (id: string, date: string) => unsyncedDoses.current.has(`${id}|${date}`);

  // Serverdan yangi ro'yxatni fonda oladi; xato bo'lsa keshdagi ro'yxat qoladi.
  const refreshFromServer = () => {
    if (!API_ENABLED || !isAccountSession()) return;
    const generation = sessionRef.current;
    const stale = () => generation !== sessionRef.current;
    lastRefresh.current = Date.now();

    void me().then(user => {
      if (!stale()) setProfile(profileValue => ({ ...profileValue, name: user.fullName, contact: user.phone }));
    }).catch(() => undefined);
    retryUnsyncedDoses();

    const day = todayIso();
    listSchedules()
      .then(schedules => {
        if (stale()) return undefined;
        setMedicines(items => withFreshStatuses(mergeSchedules(schedules, items)));
        pushPending(medicinesRef.current);
        // Jadvallar yangilangach bugungi doza holatlarini serverdan tiklaymiz (tartib muhim:
        // avval jadvallar, keyin ularning ustiga doza holati).
        return listDoses(`${day}T00:00:00`, `${day}T23:59:59`);
      })
      .then(doses => {
        if (!doses || stale()) return;
        // applyDosesToHistory deterministik: updater ichida ham, bugungi holat uchun ham bir xil natija beradi.
        const now = todayIso();
        setHistory(h => applyDosesToHistory(h, doses, medicinesRef.current, now, isUnsynced));
        const todayHistory = applyDosesToHistory({ [now]: historyRef.current[now] ?? {} }, doses, medicinesRef.current, now, isUnsynced);
        setMedicines(items => applyTodayFromHistory(items, todayHistory, doses.filter(d => !isUnsynced(d.scheduleId, day))));
      })
      .catch(() => undefined);
  };

  /** Kalendar oyini ochganda o'sha oy tarixini serverdan oladi (har sessiyada bir marta). */
  const loadMonthHistory = useCallback((year: number, month: number) => {
    if (!API_ENABLED || !isAccountSession()) return;
    const first = new Date(year, month, 1);
    if (localIsoDate(first) > todayIso()) return;
    const key = `${year}-${month}`;
    if (loadedMonths.current.has(key)) return;
    loadedMonths.current.add(key);

    const generation = sessionRef.current;
    const last = new Date(year, month + 1, 0);
    listDoses(`${localIsoDate(first)}T00:00:00`, `${localIsoDate(last)}T23:59:59`)
      .then(doses => {
        if (generation !== sessionRef.current) return;
        setHistory(h => applyDosesToHistory(h, doses.filter(d => localIsoDate(new Date(d.scheduledAt)) !== todayIso()), medicinesRef.current, todayIso(), isUnsynced));
      })
      .catch(() => {
        loadedMonths.current.delete(key);
      });
  }, []);

  // Yangi sessiya boshlanishi: oldingi sessiyaning fondagi barcha natijalari bekor bo'ladi.
  const beginSession = () => {
    sessionRef.current += 1;
    unsyncedDoses.current.clear();
    loadedMonths.current.clear();
    pushing.current.clear();
  };

  useEffect(() => {
    let cancelled = false;
    warmUpApi();

    // Ilova serverni kutmasdan keshdagi ma'lumot bilan darhol ochiladi.
    getTokens().then(async tokens => {
      const [saved, sound, language] = await Promise.all([
        tokens ? loadState(tokens.account ?? null) : null,
        loadReminderSound(),
        loadLanguage(),
      ]);
      if (cancelled) return;
      setLanguage(language);
      setReminderSound(sound);
      const owner = tokens?.account ?? null;
      setAccount(owner);
      accountRef.current = owner;

      if (saved && tokens) {
        const savedMedicines = saved.medicines;
        setProfile(saved.profile);
        setHistory(pruneHistory(seedHistory(saved.history, savedMedicines), todayIso()));
        setMedicines(withFreshStatuses(savedMedicines));
        medicinesRef.current = withFreshStatuses(savedMedicines);
        setMembers(saved.members);
        setReadNotices(todaysNotices(saved.readNotices));
        setReminders(saved.reminders);
      } else {
        setMedicines([]);
        setMembers([]);
        setHistory({});
      }
      setHydrated(true);
      if (tokens) refreshFromServer();
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [saveError, setSaveError] = useState(false);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const persist = () => {
    // Namuna rejimi va akkauntsiz holat saqlanmaydi.
    if (mode !== 'account' || !account) return;
    const owner = account;
    const generation = sessionRef.current;
    saveState(owner, {
      profile,
      medicines,
      members,
      readNotices: todaysNotices(readNotices),
      reminders,
      history: pruneHistory(history, todayIso()),
    }).then(() => setSaveError(false)).catch(() => {
      if (generation === sessionRef.current) setSaveError(true);
    });
  };

  useEffect(() => {
    if (!hydrated) return;

    clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(persist, 400);

    return () => clearTimeout(saveTimeout.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, account, mode, profile, medicines, members, readNotices, reminders, history]);

  // Eslatmalar faqat jadvalga ta'sir qiluvchi maydonlar o'zgarganda qayta yoziladi:
  // "Qabul qildim" kabi holat o'zgarishi telefondagi barcha eslatmalarni qayta yaratmasin.
  const reminderKey = JSON.stringify(medicines.map(m => [m.id, m.name, m.dose, m.schedule]));
  // Telefon eslatmalari haqiqiy akkaunt sessiyasida ishlaydi. Namuna rejimida faqat foydalanuvchi
  // sinash uchun ataylab yoqsa; akkauntsiz holatda barcha rejalashtirilgan eslatmalar bekor qilinadi.
  const isDemo = mode === 'demo';
  const remindersActive = isDemo ? demoReminders : reminders && !!account;

  /** Ovozni o'zgartiradi va saqlaydi; eslatmalar yangi ovoz bilan qayta tuziladi (quyidagi effekt). */
  const changeReminderSound = (next: ReminderSound) => {
    setReminderSound(next);
    void saveReminderSound(next).catch(error => console.warn('Ovoz tanlovi saqlanmadi:', error));
  };

  /** Telefondagi eski eslatmalarni o'chirib, joriy dorilar bo'yicha qaytadan tuzadi. */
  const language = useLanguage();
  const resyncReminders = useCallback(
    () => syncMedicineReminders(medicinesRef.current, remindersActive, account, isDemo, reminderSound),
    // Bildirishnoma matni rejalashtirilayotgan paytda yoziladi: til almashsa qayta rejalashtiriladi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [remindersActive, account, isDemo, reminderSound, language],
  );

  useEffect(() => {
    if (!hydrated) return;
    void resyncReminders().catch(error => {
      console.warn('Dori eslatmalarini sozlash amalga oshmadi:', error);
    });
  }, [hydrated, reminderKey, resyncReminders]);

  // Ilova ochiq paytida kelgan eslatma: boshqa akkauntniki, o'chirilgan dori yoki bugun
  // allaqachon belgilangan bir martalik doza bo'lsa banner ko'rsatilmaydi.
  useEffect(() => {
    setReminderFilter(data => {
      if (data.demo === true) {
        if (modeRef.current !== 'demo' || !demoRemindersRef.current) return false;
      } else if (!isAccountSession()) return false;
      if (typeof data.account === 'string' && data.account !== accountRef.current) return false;
      const medicine = medicinesRef.current.find(m => m.id === data.medicineId);
      if (!medicine || !medicine.schedule.reminder) return false;
      const doneToday = medicine.status !== 'pending' && medicine.statusDate === todayIso();
      return !(doneToday && medicine.schedule.times.length === 1);
    });
    return () => setReminderFilter(null);
  }, []);

  const retrySave = () => {
    clearTimeout(saveTimeout.current);
    persist();
  };

  /**
   * Dozani belgilaydi. `date` berilmasa — bugun. O'tgan kun uchun ham belgilash mumkin
   * (masalan kecha ichib, belgilashni unutgan bo'lsa); kelajak kunlar belgilanmaydi.
   * Faqat ref'lardan o'qiydi — eslatma tugmasi tinglovchisi eski closure bilan qolsa ham to'g'ri ishlaydi.
   */
  const markMedicine = (id: string, status: Medicine['status'], date: string = todayIso()) => {
    const day = todayIso();
    if (date > day) return;
    const medicine = medicinesRef.current.find(m => m.id === id);
    const existing = historyRef.current[date]?.[id];
    if (!medicine && !existing) return;

    const at = date === day && status !== 'pending' ? nowHhmm() : undefined;

    if (date === day && medicine) {
      // Optimistik: UI darhol yangilanadi.
      setMedicines(items => items.map(m => m.id === id ? {
        ...m,
        status,
        statusAt: at,
        statusDate: status === 'pending' ? undefined : day,
      } : m));
    }

    const record = status === 'pending'
      ? null
      : medicine ? recordFor(medicine, status, at) : { ...existing!, status, ...(at ? { at } : {}) };
    setHistory(h => writeRecord(h, date, id, record));

    // Fonda serverga yoziladi (bloklamaydi, oflaynda ham ilova ishlashda davom etadi). Serverga hali
    // yetib bormagan (local-) dorilar o'tkazib yuboriladi — ular avval jadval sifatida yuboriladi.
    sendDoseStatus(id, date, status);
  };

  // Eslatmadagi "Ichdim" / "O'tkazib yuborish" tugmalari. Boshqa akkaunt (yoki boshqa rejim)
  // uchun kelgan javob e'tiborsiz qoldiriladi — chiqilgan sessiya holatiga ta'sir qilmaydi.
  useEffect(() => {
    if (!hydrated) return;
    return listenMedicineActions((id, action, owner, demo) => {
      if (demo ? modeRef.current !== 'demo' : !isAccountSession()) return;
      if (owner && owner !== accountRef.current) return;
      if (!medicinesRef.current.some(m => m.id === id)) return;
      markMedicine(id, action);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // Yangi kun: holatlar "pending"ga qaytadi (kechagisi tarixda qoladi), o'qilgan belgilar tozalanadi.
  const checkDayChange = () => {
    const day = todayIso();
    if (todayRef.current === day) return false;
    todayRef.current = day;
    setToday(day);
    setMedicines(items => withFreshStatuses(items));
    setReadNotices(keys => todaysNotices(keys, day));
    return true;
  };

  useEffect(() => {
    const subscription = NativeAppState.addEventListener('change', state => {
      if (state !== 'active') return;
      const newDay = checkDayChange();
      if (newDay || Date.now() - lastRefresh.current > FOREGROUND_REFRESH_MS) refreshFromServer();
    });
    // Ilova ochiq turganda yarim tun o'tishini ham sezish uchun.
    const timer = setInterval(() => {
      if (checkDayChange()) refreshFromServer();
    }, 60_000);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lokal holatni tozalaydi: eslatmalar darhol bekor qilinadi (reaktiv effektga tayanmay),
  // fondagi so'rovlar natijasi bekor bo'ladi. Server rejimida lokal nusxa o'chiriladi.
  const clearSession = () => {
    const leaving = accountRef.current;
    beginSession();
    void cancelAllMedicineReminders();
    if (API_ENABLED && leaving) void clearState(leaving);
    accountRef.current = null;
    modeRef.current = 'account';
    medicinesRef.current = [];
    historyRef.current = {};
    setAccount(null);
    setProfile(emptyProfile);
    setMedicines([]);
    setHistory({});
    setMembers([]);
    setMode('account');
    setReadNotices([]);
    setMessages(greeting);
    setReminders(true);
    setDemoReminders(false);
    setSaveError(false);
  };

  /** Chiqish: avval qurilmadagi sessiya yopiladi, keyin server fonda xabardor qilinadi. */
  const signOut = async () => {
    clearSession();
    await apiLogout().catch(() => undefined);
  };

  // Server sessiyani rad etdi — xuddi chiqishdagidek hammasi tozalanadi.
  useEffect(() => onSessionExpired(() => {
    if (!isAccountSession()) return;
    clearSession();
    setSessionExpired(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  // Sog'liq ma'lumotlari roziligi qaytarib olinganda server jadvallar va qabul tarixini o'chiradi —
  // qurilmadagi nusxa va rejalashtirilgan eslatmalar ham shu zahoti tozalanadi.
  const forgetHealthData = () => {
    void cancelAllMedicineReminders();
    medicinesRef.current = [];
    historyRef.current = {};
    setMedicines([]);
    setHistory({});
    setReadNotices([]);
  };

  const enterDemo = () => {
    beginSession();
    void cancelAllMedicineReminders();
    accountRef.current = null;
    modeRef.current = 'demo';
    medicinesRef.current = demoMedicines;
    setMode('demo');
    setDemoReminders(false);
    setAccount(null);
    setProfile({ ...emptyProfile, name: 'Omonjon' });
    setMedicines(demoMedicines.map(m => m.status === 'pending' ? m : { ...m, statusDate: todayIso(), statusAt: m.schedule.times[0] }));
    setHistory(demoHistory(demoMedicines, todayIso()));
    setMembers(demoMembers);
    setReadNotices([]);
    setMessages(greeting);
  };

  // Kirish/ro'yxatdan o'tishdan keyin chaqiriladi: shu akkauntning saqlangan ma'lumoti tiklanadi
  // (bo'lmasa bo'sh holat), boshqa akkaunt yoki namuna ma'lumoti aralashmaydi; server rejimida serverdan yangilanadi.
  const enterAccount = async (user: { phone: string; fullName: string }) => {
    beginSession();
    const generation = sessionRef.current;
    const saved = await loadState(user.phone);
    if (generation !== sessionRef.current) return;
    const savedMedicines = saved?.medicines ?? [];
    const fresh = withFreshStatuses(savedMedicines);
    const nextHistory = pruneHistory(seedHistory(saved?.history, savedMedicines), todayIso());

    accountRef.current = user.phone;
    modeRef.current = 'account';
    medicinesRef.current = fresh;
    historyRef.current = nextHistory;
    setSessionExpired(false);
    setMode('account');
    setAccount(user.phone);
    setProfile({ ...(saved?.profile ?? emptyProfile), name: user.fullName, contact: user.phone });
    setMedicines(fresh);
    setHistory(nextHistory);
    setMembers(saved?.members ?? []);
    setReadNotices(todaysNotices(saved?.readNotices ?? []));
    setReminders(saved?.reminders ?? true);
    setMessages(greeting);
    refreshFromServer();
  };

  // Dori ro'yxatga darhol qo'shiladi; akkaunt rejimida serverga fonda yuboriladi.
  const addMedicine = (medicine: Omit<Medicine, 'id'>) => {
    const item = { ...medicine, id: `${PENDING_PREFIX}${Date.now()}` };
    medicinesRef.current = [...medicinesRef.current, item];
    setMedicines(items => [...items, item]);
    if (isAccountSession()) pushPending([item]);
  };

  // Dori ma'lumotlarini tahrirlaydi: UI darhol yangilanadi, bugungi doza holati saqlanadi;
  // akkaunt rejimida server jadvali fonda yangilanadi (hali sinxronlanmagan local- dorilar faqat lokal).
  const updateMedicine = (id: string, next: Omit<Medicine, 'id'>) => {
    setMedicines(items => items.map(m => m.id === id
      ? { ...next, id, status: m.status, statusAt: m.statusAt, statusDate: m.statusDate }
      : m));
    if (isAccountSession() && API_ENABLED && !id.startsWith(PENDING_PREFIX)) {
      void updateSchedule(id, {
        drugName: next.name,
        dosageNote: next.dose,
        scheduleTimes: next.schedule.times,
        startDate: next.schedule.startDate,
        endDate: endDateFor(next.schedule),
      }).catch(error => console.warn('Dori serverda yangilanmadi, keyingi sinxronlashda tiklanadi:', error));
    }
  };

  // Dorini o'chiradi: ro'yxatdan darhol olib tashlanadi (eslatmalari ham), qabul tarixi saqlanadi;
  // akkaunt rejimida server jadvali nofaollashtiriladi (soft-delete).
  const removeMedicine = (id: string) => {
    setMedicines(items => items.filter(m => m.id !== id));
    if (isAccountSession() && API_ENABLED && !id.startsWith(PENDING_PREFIX)) {
      void deactivateSchedule(id).catch(error => console.warn('Dori serverdan o‘chirilmadi, keyingi sinxronlashda tiklanadi:', error));
    }
  };

  return {
    profile,
    setProfile,
    medicines,
    addMedicine,
    updateMedicine,
    removeMedicine,
    markMedicine,
    history,
    loadMonthHistory,
    today,
    members,
    setMembers,
    readNotices,
    setReadNotices,
    reminders,
    setReminders,
    demoReminders,
    setDemoReminders,
    reminderSound,
    changeReminderSound,
    remindersActive,
    reminderKey,
    resyncReminders,
    messages,
    setMessages,
    signOut,
    sessionExpired,
    hydrated,
    saveError,
    retrySave,
    mode,
    account,
    enterDemo,
    enterAccount,
    forgetHealthData,
    refreshFromServer,
  };
}

const AppContext = createContext<ReturnType<typeof useAppModel> | null>(null);

export function AppProvider(
  {
    children,
  }: PropsWithChildren,
) {
  const model = useAppModel();

  return (
    <AppContext.Provider value={model}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppContext);

  if (!value)
    throw new Error('AppProvider is required');

  return value;
}
