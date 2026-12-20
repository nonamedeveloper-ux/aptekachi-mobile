import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_REMINDER_SOUND, REMINDER_SOUNDS, type ReminderSound } from '@/data/notifications';

// Ovoz tanlovi telefonga tegishli, akkauntga emas: chiqib qayta kirganda ham saqlanib qoladi.
const KEY = 'aptekachi.reminder-sound.v1';

export async function loadReminderSound(): Promise<ReminderSound> {
  try {
    const saved = JSON.parse(await AsyncStorage.getItem(KEY) ?? 'null') as Partial<ReminderSound> | null;
    return {
      enabled: typeof saved?.enabled === 'boolean' ? saved.enabled : DEFAULT_REMINDER_SOUND.enabled,
      // Keyingi versiyada olib tashlangan ovoz saqlangan bo'lsa, standart ovozga qaytamiz.
      id: REMINDER_SOUNDS.find(item => item.id === saved?.id)?.id ?? DEFAULT_REMINDER_SOUND.id,
    };
  } catch {
    return DEFAULT_REMINDER_SOUND;
  }
}

export async function saveReminderSound(sound: ReminderSound): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(sound));
}
