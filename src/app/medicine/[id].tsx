import { t } from '@/i18n';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button, Card, DemoNote, Empty, Heading, HeroCard, Icon, InfoGrid, InfoTile, Screen, Segments, ToggleRow, ui } from '@/components/design-system';
import { artwork, palette as c } from '@/constants/design';
import { appliesOnDate, useAppState } from '@/state/app-state';
import { parseIsoDate } from '@/state/dose-history';

const weekdayLabels: Record<number, string> = {
  1: 'Du',
  2: 'Se',
  3: 'Chor',
  4: 'Pay',
  5: 'Ju',
  6: 'Sha',
  0: 'Ya',
};

const weekdayRank = (day: number) => day === 0 ? 7 : day;

export function generateStaticParams() {
  return [];
}

export default function MedicineDetail() {
  const {
    id,
  } = useLocalSearchParams<{
    id: string;
  }>();

  const router = useRouter();

  const {
    medicines,
    markMedicine,
    updateMedicine,
    removeMedicine,
    today,
  } = useAppState();

  const [tab, setTab] = useState('Tafsilot');
  const m = medicines.find(x => x.id === id);

  const daysText = m && (m.schedule.days.length === 0 ? t('Har kuni') : m.schedule.days
    .slice()
    .sort((a, b) => weekdayRank(a) - weekdayRank(b))
    .map(day => t(weekdayLabels[day]))
    .join(', '));

  const durationText = m && (m.schedule.durationDays == null ? t('Doimiy') : t('{1} kun', m.schedule.durationDays));

  if (!m) return (
    <Screen>
      <Heading title={t('Dori tafsilotlari')} back />
      <Empty title={t('Dori topilmadi')} />
      <Button title={t('Dorilarga qaytish')} onPress={() => router.replace('/medicines')} />
    </Screen>
  );

  const goEdit = () => router.push({ pathname: '/add-medicine', params: { edit: m.id } });

  const confirmDelete = () => Alert.alert(
    t('Dorini o‘chirish'),
    t('"{1}" dori jadvalingizdan o‘chiriladi. Qabul tarixi saqlanadi.', m.name),
    [
      { text: t('Bekor qilish'), style: 'cancel' },
      { text: t('O‘chirish'), style: 'destructive', onPress: () => { removeMedicine(m.id); router.replace('/medicines'); } },
    ],
  );

  // Eslatmani yoqish/o'chirish — butun dorini yangilaydi (bugungi qabul holati saqlanadi).
  const toggleReminder = (value: boolean) => {
    const { id: _id, ...rest } = m;
    updateMedicine(m.id, { ...rest, schedule: { ...m.schedule, reminder: value } });
  };

  return (
    <Screen>
      <Heading title={t('Qabul tafsilotlari')} back />

      <Segments
        items={['Tafsilot', 'Yo‘riqnoma', 'Yon ta’sirlar']}
        icons={['format-list-bulleted', 'book-open-variant', 'alert-outline']}
        value={tab}
        onChange={setTab} />

      {tab === 'Tafsilot' ? <>
        <HeroCard
          image={artwork[m.color]}
          title={m.name}
          subtitle={t(m.category)}
          badge={t('Retsept asosida')}
          badgeIcon='shield-check'
          badgeColor={c.success} />

        <InfoGrid>
          <InfoTile icon='pill' label={t('Jadvaldagi doza')} value={t(m.dose)} />
          <InfoTile icon='clock-outline' label={t('Qabul vaqtlari')} value={m.schedule.times.join(', ')} />
          <InfoTile icon='calendar-month-outline' label={t('Qaysi kunlari')} value={daysText as string} />
          <InfoTile
            icon={m.schedule.durationDays == null ? 'infinity' : 'calendar-range-outline'}
            label={t('Davolash muddati')}
            value={durationText as string} />
        </InfoGrid>

        <ToggleRow
          icon={m.schedule.reminder ? 'bell-ring-outline' : 'bell-off-outline'}
          label={t('Eslatma')}
          value={m.schedule.reminder}
          onValueChange={toggleReminder} />

        {appliesOnDate(m, parseIsoDate(today)) ? <Button
          title={m.status === 'taken' ? t('Qabul belgisini bekor qilish') : t('Qabul qildim')}
          onPress={() => markMedicine(m.id, m.status === 'taken' ? 'pending' : 'taken')} /> : <Text style={[ui.muted, { textAlign: 'center' }]}>{t('Bugun bu dori jadvalda yo‘q.')}</Text>}

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={ui.flex}>
            <Button secondary title={t('Tahrirlash')} icon='pencil-outline' onPress={goEdit} />
          </View>
          <View style={ui.flex}>
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={t('{1} dorisini o‘chirish', m.name)}
              onPress={confirmDelete}
              style={({ pressed }) => [ui.button, { backgroundColor: c.danger + '14', borderWidth: 1, borderColor: c.danger + '55' }, pressed && ui.pressed]}>
              <Icon name='trash-can-outline' color={c.danger} />
              <Text style={[ui.buttonText, { color: c.danger }]}>{t('O‘chirish')}</Text>
            </Pressable>
          </View>
        </View>
      </> : <Card>
        <Text style={ui.sectionTitle}>{tab}</Text>
        <Text style={ui.muted}>{tab === 'Yo‘riqnoma' ? t('Tasdiqlangan yo‘riqnoma hali yuklanmagan. Dori qutisidagi rasmiy yo‘riqnomaga yoki shifokor retseptiga murojaat qiling.') : t('Bu dori uchun tekshirilgan yon ta’sirlar ma’lumoti hali mavjud emas. Rasmiy yo‘riqnomani tekshiring.')}</Text>
      </Card>}

      <DemoNote extra={t('Doza va vaqt davolash tavsiyasi emas.')} />
    </Screen>
  );
}
