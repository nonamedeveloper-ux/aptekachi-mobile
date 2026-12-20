import { formatDate } from '@/features/reports/utils/reportFormat';
import { getLanguage, t } from '@/i18n';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, DemoNote, Empty, Heading, Icon, IconButton, Screen, ui } from '@/components/design-system';
import { MedicineCard } from '@/components/medicine-card';
import { palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';
import { dayEntries, localIsoDate, parseIsoDate, summarizeDay, type DaySummary } from '@/state/dose-history';

const months = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

const weekdays = ['Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha', 'Ya'];

// Kun katagi ranglari: fon (yumshoq) + raqam rangi + pastdagi nuqta.
const dayTone: Record<DaySummary, { bg: string; fg: string; dot: string | null; label: string }> = {
  done: { bg: c.success + '2B', fg: '#1E8A47', dot: c.success, label: 'Hammasi ichilgan' },
  partial: { bg: c.warning + '33', fg: '#A86A00', dot: c.warning, label: 'Qisman ichilgan' },
  missed: { bg: c.danger + '24', fg: '#C8302C', dot: c.danger, label: 'Ichilmagan' },
  pending: { bg: 'transparent', fg: c.ink, dot: c.primary, label: 'Kutilmoqda' },
  planned: { bg: 'transparent', fg: c.ink, dot: '#A9B8CC', label: 'Rejada' },
  none: { bg: 'transparent', fg: c.ink, dot: null, label: 'Jadval yo‘q' },
};

const legend: DaySummary[] = ['done', 'partial', 'missed', 'planned'];

export default function Calendar() {
  const router = useRouter();
  const { medicines, history, today, markMedicine, loadMonthHistory } = useAppState();

  const todayDate = parseIsoDate(today);
  const [month, setMonth] = useState(() => new Date(todayDate.getFullYear(), todayDate.getMonth(), 1));
  const [selected, setSelected] = useState(today);

  // Oy ochilganda shu oy tarixini serverdan olamiz (akkaunt rejimida, har sessiyada bir marta).
  useEffect(() => {
    loadMonthHistory(month.getFullYear(), month.getMonth());
  }, [month, loadMonthHistory]);

  const offset = (month.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  const days = useMemo(() => Array.from({ length: count }, (_, i) => {
    const date = new Date(month.getFullYear(), month.getMonth(), i + 1);
    const iso = localIsoDate(date);
    return { day: i + 1, iso, summary: summarizeDay(dayEntries(date, medicines, history, today), iso, today) };
  }), [count, month, medicines, history, today]);

  const stats = useMemo(() => ({
    done: days.filter(d => d.summary === 'done').length,
    partial: days.filter(d => d.summary === 'partial').length,
    missed: days.filter(d => d.summary === 'missed').length,
  }), [days]);

  const selectedDate = parseIsoDate(selected);
  const entries = dayEntries(selectedDate, medicines, history, today);
  const selectedSummary = summarizeDay(entries, selected, today);
  const isFuture = selected > today;
  const isToday = selected === today;
  const takenCount = entries.filter(e => e.status === 'taken').length;

  const shift = (amount: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    setMonth(next);
    const sameAsToday = next.getFullYear() === todayDate.getFullYear() && next.getMonth() === todayDate.getMonth();
    setSelected(sameAsToday ? today : localIsoDate(next));
  };

  const goToday = () => {
    setMonth(new Date(todayDate.getFullYear(), todayDate.getMonth(), 1));
    setSelected(today);
  };

  const selectedTitle = getLanguage() === 'uz'
    ? `${selectedDate.getDate()}-${months[selectedDate.getMonth()].toLowerCase()}, ${selectedDate.getFullYear()}`
    : formatDate(localIsoDate(selectedDate));
  const viewingCurrentMonth = month.getFullYear() === todayDate.getFullYear() && month.getMonth() === todayDate.getMonth();
  const hasStats = stats.done + stats.partial + stats.missed > 0;

  return (
    <Screen>
      <Heading title={t('Dori kalendari')} subtitle={t('Qabul qilish jadvali va tarixi')} />
      <Card>
        <View style={styles.monthRow}>
          <IconButton label={t('Oldingi oy')} icon='chevron-left' onPress={() => shift(-1)} />
          <Text style={ui.sectionTitle}>{t(months[month.getMonth()])} {month.getFullYear()}</Text>
          <IconButton label={t('Keyingi oy')} icon='chevron-right' onPress={() => shift(1)} />
        </View>

        <View style={styles.row}>
          {weekdays.map(d => <Text key={d} style={[ui.muted, styles.weekday]}>{t(d)}</Text>)}
        </View>

        <View style={styles.grid}>
          {Array.from({ length: offset }, (_, i) => <View key={'blank' + i} style={styles.cell} />)}
          {days.map(({ day, iso, summary }) => {
            const tone = dayTone[summary];
            const active = iso === selected;
            const current = iso === today;
            return (
              <Pressable
                key={iso}
                accessibilityRole='button'
                accessibilityLabel={`${day} ${t(months[month.getMonth()])}${current ? `, ${t('Bugun').toLowerCase()}` : ''}. ${t(tone.label)}`}
                accessibilityState={{ selected: active }}
                onPress={() => setSelected(iso)}
                style={styles.cell}>
                <View style={[
                  styles.dayCircle,
                  { backgroundColor: active ? c.primary : tone.bg },
                  current && !active && styles.todayRing,
                ]}>
                  <Text style={[styles.dayText, { color: active ? '#fff' : tone.fg }, (current || summary !== 'none') && styles.dayTextStrong]}>{day}</Text>
                </View>
                <View style={[styles.dot, { backgroundColor: tone.dot ?? 'transparent' }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          {legend.map(key => <View key={key} style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: dayTone[key].dot ?? 'transparent' }]} />
            <Text style={styles.legendText}>{t(dayTone[key].label)}</Text>
          </View>)}
        </View>

        {hasStats && <Text style={[ui.muted, styles.stats]}>
          {t('Bu oy:')}{' '}{stats.done}{' '}{t('kun to‘liq ·')}{' '}{stats.partial}{' '}{t('kun qisman ·')}{' '}{stats.missed}{' '}{t('kun ichilmagan')}
        </Text>}

        {!(viewingCurrentMonth && isToday) && <Button secondary title={t('Bugunga qaytish')} onPress={goToday} />}
      </Card>

      <View style={styles.dayHeader}>
        <Text style={ui.sectionTitle}>{isToday ? `${t('Bugun')}, ${selectedTitle}` : selectedTitle}</Text>
        {entries.length > 0 && !isFuture && <View style={[styles.summaryPill, { backgroundColor: dayTone[selectedSummary].dot + '22' }]}>
          <Icon
            name={selectedSummary === 'done' ? 'check-circle' : selectedSummary === 'missed' ? 'close-circle-outline' : 'progress-check'}
            color={dayTone[selectedSummary].dot ?? c.muted}
            size={16} />
          <Text style={[styles.summaryText, { color: dayTone[selectedSummary].fg }]}>{t('{1}/{2} ichildi', takenCount, entries.length)}</Text>
        </View>}
      </View>

      {!isToday && !isFuture && entries.some(e => e.status === 'unrecorded') && <Text style={ui.muted}>
        {t('Belgilanmagan dozalarni hozir ham qayd etishingiz mumkin.')}
      </Text>}
      {isFuture && entries.length > 0 && <Text style={ui.muted}>{t('Kelajak kun — dozalarni o‘sha kuni belgilaysiz.')}</Text>}

      {entries.length ? entries.map(entry => <MedicineCard
        key={entry.medicine.id}
        medicine={entry.medicine}
        status={entry.status}
        statusAt={entry.at}
        removed={entry.removed}
        action={!isFuture}
        onMark={status => markMedicine(entry.medicine.id, status, selected)} />) : <Empty title={t('Bu kun uchun jadval yo‘q')} subtitle={t('Ushbu sanada qabul qilinadigan dori rejalashtirilmagan.')} />}

      <Button title={t('Dori qo‘shish')} icon='plus' onPress={() => router.push('/add-medicine')} />
      <DemoNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    width: '14.285%',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.285%',
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayRing: {
    borderWidth: 2,
    borderColor: c.primary,
  },
  dayText: {
    fontSize: 15,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  dayTextStrong: {
    fontWeight: '800',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 14,
    rowGap: 6,
    paddingTop: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    color: c.muted,
  },
  stats: {
    textAlign: 'center',
    fontSize: 13,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  summaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  summaryText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
