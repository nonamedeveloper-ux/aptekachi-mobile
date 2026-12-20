import { LanguagePicker } from '@/components/language-picker';
import { t } from '@/i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState as NativeAppState, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, DemoNote, Heading, Icon, Row, Screen, ToggleRow, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import {
  getReminderStatus,
  REMINDER_SOUNDS,
  scheduleTestReminder,
  sendTestNotification,
  supportsMedicineReminders,
  TEST_REMINDER_DELAY_SECONDS,
  type ReminderSound,
  type ReminderStatus,
} from '@/data/notifications';
import { useAppState } from '@/state/app-state';
import { useRouter } from 'expo-router';

const DENIED_TEXT = 'Bildirishnoma ruxsati berilmagan. Telefon sozlamalarida Aptekachi uchun bildirishnomalarni yoqing.';
const UNSUPPORTED_TEXT = 'Bu ilova nusxasida telefon bildirishnomasi ishlamaydi. Aptekachi APK nusxasini o‘rnating.';

const permissionText: Record<ReminderStatus['permission'], string> = {
  granted: 'Berilgan',
  denied: 'Berilmagan. Eslatmalar kelmaydi',
  undetermined: 'Hali berilmagan. Eslatma yoqilganda so‘raladi',
};

export default function Settings() {
  const router = useRouter();
  const {
    mode,
    medicines,
    reminders,
    setReminders,
    demoReminders,
    setDemoReminders,
    reminderSound,
    changeReminderSound,
    remindersActive,
    reminderKey,
    resyncReminders,
  } = useAppState();
  const isDemo = mode === 'demo';

  const [busy, setBusy] = useState(false);
  const [testFeedback, setTestFeedback] = useState('');
  const [planFeedback, setPlanFeedback] = useState('');
  const [soundFeedback, setSoundFeedback] = useState('');
  const [status, setStatus] = useState<ReminderStatus | null>(null);
  const inFlight = useRef(false);

  const refreshStatus = useCallback(
    () => getReminderStatus().then(setStatus).catch(() => setStatus(null)),
    [],
  );

  // Sozlama yoki dorilar o'zgarganda va telefon sozlamalaridan qaytganda holat qayta o'qiladi.
  useEffect(() => {
    // Bu effekt AppProvider'dagi sinxronlashdan oldin ishlaydi — u navbatga turgach o'qiymiz.
    const timer = setTimeout(() => { void refreshStatus(); }, 0);
    const subscription = NativeAppState.addEventListener('change', state => {
      if (state === 'active') void refreshStatus();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [refreshStatus, remindersActive, reminderKey, reminderSound]);

  const run = async (
    action: () => Promise<string>,
    setFeedback: (text: string) => void,
    failure: string,
  ) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFeedback('');
    try {
      setFeedback(await action());
    } catch {
      setFeedback(failure);
    } finally {
      inFlight.current = false;
      setBusy(false);
      void refreshStatus();
    }
  };

  // Tanlov har doim darhol saqlanadi, so'ng haqiqiy bildirishnoma bilan eshittiriladi. Ketma-ket
  // bosilganda hech bir tanlov yo'qolmasligi uchun `run` dagi bandlik tekshiruvi bu yerda yo'q.
  const chooseSound = async (next: ReminderSound) => {
    changeReminderSound(next);
    setSoundFeedback('');
    if (!next.enabled) return;
    try {
      const result = await sendTestNotification(next);
      if (result === 'denied') setSoundFeedback(t(DENIED_TEXT));
    } catch {
      setSoundFeedback(t('Ovoz saqlandi, lekin hozir eshittirib bo‘lmadi.'));
    }
    void refreshStatus();
  };

  const testNow = () => run(async () => {
    const result = await sendTestNotification(reminderSound);
    if (result === 'denied') return t(DENIED_TEXT);
    if (result === 'unsupported') return t(UNSUPPORTED_TEXT);
    return t('Sinov xabari yuborildi. Telefonning bildirishnomalar panelini tekshiring.');
  }, setTestFeedback, t('Sinov xabarini yuborib bo‘lmadi.'));

  const testDelayed = () => run(async () => {
    const result = await scheduleTestReminder(reminderSound);
    if (result === 'denied') return t(DENIED_TEXT);
    if (result === 'unsupported') return t(UNSUPPORTED_TEXT);
    return t('Eslatma taxminan {1} soniyadan keyin keladi. Hozir ilovani yopib yoki ekranni o‘chirib tekshiring.', TEST_REMINDER_DELAY_SECONDS);
  }, setTestFeedback, t('Sinov eslatmasini rejalashtirib bo‘lmadi.'));

  const rebuild = () => run(async () => {
    await resyncReminders();
    return t('Eski eslatmalar o‘chirildi va ro‘yxat joriy sozlamalar bo‘yicha yangilandi.');
  }, setPlanFeedback, t('Eslatmalarni yangilab bo‘lmadi.'));

  const openPhoneSettings = () => {
    void Linking.openSettings().catch(() => setPlanFeedback(t('Telefon sozlamalarini ochib bo‘lmadi. Uni qo‘lda oching.')));
  };

  const total = status?.scheduled.reduce((sum, item) => sum + item.count, 0) ?? 0;

  return (
    <Screen>
      <Heading title={t('Sozlamalar')} back />

      <Card>
        <Text style={ui.label}>{t('Ilova tili')}</Text>
        <LanguagePicker compact />
      </Card>

      <Card>
        {!supportsMedicineReminders ? <>
          <Text style={ui.label}>{t('Dori eslatmalari')}</Text>
          <Text style={ui.muted}>{t('Bu muhitda telefon eslatmalari ishlamaydi. Aptekachi APK nusxasini o‘rnating.')}</Text>
        </> : isDemo ? <>
          <ToggleRow
            icon='bell-outline'
            label={t('Namuna eslatmalari')}
            value={demoReminders}
            onValueChange={setDemoReminders} />
          <Text style={ui.muted}>{t('Namuna dorilari haqiqiy emas, shuning uchun eslatmalari odatda o‘chiq. Yoqsangiz, yaqin 24 soat uchun “[Namuna]” belgili eslatmalar keladi.')}</Text>
        </> : <>
          <ToggleRow
            icon='bell-outline'
            label={t('Dori eslatmalari')}
            value={reminders}
            onValueChange={setReminders} />
          <Text style={ui.muted}>{t('Barcha dorilar uchun umumiy tugma. Bitta dori eslatmasini o‘sha dori sahifasida o‘chirish mumkin.')}</Text>
        </>}
      </Card>

      {supportsMedicineReminders && <Card>
        <ToggleRow
          icon={reminderSound.enabled ? 'volume-high' : 'volume-off'}
          label={t('Eslatma ovozi')}
          value={reminderSound.enabled}
          onValueChange={enabled => { void chooseSound({ ...reminderSound, enabled }); }} />
        {reminderSound.enabled ? <>
          <Text style={ui.muted}>{t('Ovozni bosing: u tanlanadi va darhol eshittiriladi.')}</Text>
          <View accessibilityRole='radiogroup'>
            {REMINDER_SOUNDS.map(item => {
              const active = item.id === reminderSound.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole='radio'
                  accessibilityLabel={`${t(item.label)}. ${t(item.hint)}`}
                  accessibilityState={{ checked: active }}
                  onPress={() => { void chooseSound({ enabled: true, id: item.id }); }}
                  style={({ pressed }) => [styles.sound, active && styles.soundActive, pressed && ui.pressed]}>
                  <Icon name={active ? 'radiobox-marked' : 'radiobox-blank'} color={active ? c.primary : c.muted} />
                  <View style={ui.flex}>
                    <Text style={ui.label}>{t(item.label)}</Text>
                    <Text style={ui.muted}>{t(item.hint)}</Text>
                  </View>
                  <Icon name='play-circle-outline' color={c.primary} />
                </Pressable>
              );
            })}
          </View>
          <Text style={ui.muted}>{t('Eshitilmasa, telefon ovozsiz rejimda emasligini va bildirishnoma ovozi balandligini tekshiring.')}</Text>
        </> : <Text style={ui.muted}>{t('Eslatmalar ovozsiz keladi: ekranda ko‘rinadi va telefon tebranadi. Dori vaqtini o‘tkazib yubormaslik uchun ovozni yoqib qo‘ygan ma’qul.')}</Text>}
        {!!soundFeedback && <Text accessibilityLiveRegion='polite' style={ui.muted}>{soundFeedback}</Text>}
      </Card>}

      {supportsMedicineReminders && <Card>
        <Text style={ui.label}>{t('Telefondagi holat')}</Text>
        <Row
          title={t('Bildirishnoma ruxsati')}
          subtitle={status ? t(permissionText[status.permission]) : t('Tekshirilmoqda…')}
          icon='shield-check-outline'
          color={status?.permission === 'denied' ? c.danger : c.primary} />
        <Row
          title={t('Rejalashtirilgan eslatmalar')}
          subtitle={!status ? t('Tekshirilmoqda…') : total ? t('{1} ta', total) : t('Yo‘q')}
          icon='calendar-clock' />
        {status?.scheduled.map(item => {
          const medicine = medicines.find(m => m.id === item.medicineId);
          return (
            <Text key={item.medicineId} style={ui.muted}>
              {medicine
                ? `• ${medicine.name}: ${medicine.schedule.times.join(', ')}`
                : t('• Ro‘yxatda yo‘q dori: {1} ta eslatma', item.count)}
            </Text>
          );
        })}
        <Button title={t('Eslatmalarni yangilash')} icon='refresh' secondary disabled={busy} onPress={() => { void rebuild(); }} />
        <Button title={t('Telefon sozlamalarini ochish')} icon='cog-outline' secondary onPress={openPhoneSettings} />
        {!!planFeedback && <Text accessibilityLiveRegion='polite' style={ui.muted}>{planFeedback}</Text>}
      </Card>}

      {supportsMedicineReminders && <Card>
        <Text style={ui.label}>{t('Bildirishnomani sinash')}</Text>
        <Text style={ui.muted}>{t('Sinov dorilaringiz va qabul tarixingizga ta’sir qilmaydi.')}</Text>
        <Button title={t('Hozir yuborish')} disabled={busy} onPress={() => { void testNow(); }} />
        <Button
          title={t('{1} soniyadan keyin eslatish', TEST_REMINDER_DELAY_SECONDS)}
          secondary
          disabled={busy}
          onPress={() => { void testDelayed(); }} />
        {!!testFeedback && <Text accessibilityLiveRegion='polite' style={ui.muted}>{testFeedback}</Text>}
      </Card>}

      <Card>
        <Row title={t('Huquqiy ma’lumotlar')} subtitle={t('Maxfiylik siyosati, Foydalanish shartlari, akkauntni o‘chirish')} icon='scale-balance' onPress={() => router.push('/legal')} />
      </Card>

      <Row title={t('Ko‘rinish')} subtitle={t('Yorug‘ dizayn')} icon='white-balance-sunny' />
      <Row title={t('Ilova versiyasi')} subtitle='1.0.0' icon='information-outline' />
      <DemoNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sound: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  soundActive: {
    borderColor: c.primary,
    backgroundColor: c.blueLight,
  },
});
