import { formatDate } from '@/features/reports/utils/reportFormat';
import { getLanguage, t } from '@/i18n';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, DemoNote, Empty, Heading, Icon, Screen, Segments, ui } from '@/components/design-system';
import { statusColor, statusLabel } from '@/components/medicine-card';
import { palette as c } from '@/constants/design';
import { ReportAction } from '@/features/reports/components/ReportAction';
import { useAppState } from '@/state/app-state';
import { addDays, localIsoDate, dayEntries, parseIsoDate, type EntryStatus } from '@/state/dose-history';

const HISTORY_SPAN = 14;
const monthsShort = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

const filters = ['Barchasi', 'Qabul qilingan', 'O‘tkazilgan'] as const;

const matches = (filter: string, status: EntryStatus) =>
  filter === 'Barchasi'
  || (filter === 'Qabul qilingan' && status === 'taken')
  || (filter === 'O‘tkazilgan' && (status === 'missed' || status === 'unrecorded'));

const statusIcon: Record<EntryStatus, 'check-circle' | 'minus-circle-outline' | 'help-circle-outline' | 'clock-outline' | 'calendar-clock-outline'> = {
  taken: 'check-circle',
  missed: 'minus-circle-outline',
  unrecorded: 'help-circle-outline',
  pending: 'clock-outline',
  planned: 'calendar-clock-outline',
};

export default function History() {
  const { medicines, history, today, loadMonthHistory } = useAppState();
  const [filter, setFilter] = useState<string>('Barchasi');

  // Oxirgi 2 hafta ikki oyga to'g'ri kelishi mumkin — ikkalasining tarixini so'raymiz.
  useEffect(() => {
    const now = parseIsoDate(today);
    const from = parseIsoDate(addDays(today, -(HISTORY_SPAN - 1)));
    loadMonthHistory(now.getFullYear(), now.getMonth());
    loadMonthHistory(from.getFullYear(), from.getMonth());
  }, [today, loadMonthHistory]);

  const days = useMemo(() => Array.from({ length: HISTORY_SPAN }, (_, i) => {
    const iso = addDays(today, -i);
    return { iso, entries: dayEntries(parseIsoDate(iso), medicines, history, today) };
  }).filter(day => day.entries.length > 0), [medicines, history, today]);

  const visible = days
    .map(day => ({ ...day, items: day.entries.filter(e => matches(filter, e.status)) }))
    .filter(day => day.items.length > 0);

  const all = days.flatMap(d => d.entries);
  const taken = all.filter(e => e.status === 'taken').length;
  const missed = all.filter(e => e.status === 'missed' || e.status === 'unrecorded').length;

  const dayTitle = (iso: string) => {
    if (iso === today) return t('Bugun');
    if (iso === addDays(today, -1)) return t('Kecha');
    const date = parseIsoDate(iso);
    return getLanguage() === 'uz'
      ? `${date.getDate()}-${monthsShort[date.getMonth()]}`
      : formatDate(localIsoDate(date)).slice(0, 5);
  };

  return (
    <Screen>
      <Heading title={t('Qabul tarixi')} subtitle={t('Oxirgi {1} kun', HISTORY_SPAN)} back />

      {all.length > 0 && <Card style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: c.success }]}>{taken}</Text>
          <Text style={ui.muted}>{t('Qabul qilingan')}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: c.danger }]}>{missed}</Text>
          <Text style={ui.muted}>{t('O‘tkazilgan')}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: c.primary }]}>{taken + missed ? Math.round(taken / (taken + missed) * 100) : 0}%</Text>
          <Text style={ui.muted}>{t('Bajarilish')}</Text>
        </View>
      </Card>}

      <ReportAction />

      <Segments items={[...filters]} value={filter} onChange={setFilter} />

      {visible.map(day => <View key={day.iso} style={styles.day}>
        <Text style={ui.sectionTitle}>{dayTitle(day.iso)}</Text>
        <Card style={styles.list}>
          {day.items.map((entry, index) => {
            const tone = statusColor[entry.status];
            return (
              <View key={entry.medicine.id} style={[styles.item, index > 0 && styles.itemBorder]}>
                <View style={[styles.itemIcon, { backgroundColor: tone + '1F' }]}>
                  <Icon name={statusIcon[entry.status]} color={tone} size={20} />
                </View>
                <View style={ui.flex}>
                  <Text style={styles.itemName} numberOfLines={1}>{entry.medicine.name}</Text>
                  <Text style={ui.muted} numberOfLines={1}>
                    {t(entry.medicine.dose)} · {entry.medicine.schedule.times.join(', ')}{entry.removed ? ` ${t('· o‘chirilgan')}` : ''}
                  </Text>
                </View>
                <Text style={[styles.itemStatus, { color: tone }]}>
                  {t(statusLabel[entry.status])}{entry.at ? `\n${entry.at}` : ''}
                </Text>
              </View>
            );
          })}
        </Card>
      </View>)}

      {!visible.length && <Empty
        title={t('Bu bo‘limda yozuv yo‘q')}
        subtitle={all.length ? t('Boshqa filtrni tanlab ko‘ring.') : t('Dori qo‘shib, qabulni belgilasangiz tarix shu yerda ko‘rinadi.')} />}
      <DemoNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  summaryDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: c.border,
  },
  day: {
    gap: 8,
  },
  list: {
    paddingVertical: 4,
    gap: 0,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  itemBorder: {
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: c.ink,
  },
  itemStatus: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
});
