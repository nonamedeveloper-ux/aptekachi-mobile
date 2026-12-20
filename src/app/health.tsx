import { t } from '@/i18n';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, DemoNote, Empty, Heading, Screen, Segments, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { ReportAction } from '@/features/reports/components/ReportAction';
import { useAppState } from '@/state/app-state';
import { addDays, adherence, parseIsoDate, type DaySummary } from '@/state/dose-history';

const periods = { 'Bugun': 1, '7 kun': 7, '30 kun': 30 } as const;
type Period = keyof typeof periods;

const weekdayShort = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];

const barColor: Record<DaySummary, string> = {
  done: c.success,
  partial: c.warning,
  missed: c.danger,
  pending: c.primary,
  planned: c.border,
  none: c.border,
};

export default function Health() {
  const router = useRouter();
  const { medicines, history, today, loadMonthHistory } = useAppState();
  const [period, setPeriod] = useState<Period>('Bugun');
  const span = periods[period];

  useEffect(() => {
    const now = parseIsoDate(today);
    const from = parseIsoDate(addDays(today, -29));
    loadMonthHistory(now.getFullYear(), now.getMonth());
    loadMonthHistory(from.getFullYear(), from.getMonth());
  }, [today, loadMonthHistory]);

  const stats = useMemo(() => adherence(span, medicines, history, today), [span, medicines, history, today]);
  const max = Math.max(stats.total, 1);

  return (
    <Screen>
      <Heading title={t('Salomatlik ko‘rsatkichlari')} subtitle={t('Dori jadvali bajarilishi')} back />
      <Segments items={Object.keys(periods)} value={period} onChange={value => setPeriod(value as Period)} />

      {stats.total === 0 ? <Empty
        title={t('Ma’lumot yo‘q')}
        subtitle={period === 'Bugun' ? t('Bugun uchun rejalashtirilgan dori yo‘q.') : t('Bu davrda rejalashtirilgan dori yoki qayd etilgan qabul yo‘q.')} /> : <>
        <Card>
          <Text style={ui.sectionTitle}>{period === 'Bugun' ? t('Bugungi qabul holati') : t('Oxirgi {1} kun', span)}</Text>
          {period === 'Bugun' ? <View style={styles.bars}>
            {[{
              name: t('Qabul qilindi'),
              value: stats.taken,
              color: c.success,
            }, {
              name: t('Kutilmoqda'),
              value: stats.pending,
              color: c.primary,
            }, {
              name: t('O‘tkazilgan'),
              value: stats.missed,
              color: c.danger,
            }].map(stat => <View key={stat.name} style={styles.barColumn}>
              <Text style={ui.label}>{stat.value}</Text>
              <View style={styles.barTrack}>
                <View style={{ height: Math.max(stat.value / max * 150, stat.value ? 8 : 0), backgroundColor: stat.color, borderRadius: 18 }} />
              </View>
              <Text style={[ui.muted, styles.barLabel]}>{stat.name}</Text>
            </View>)}
          </View> : <View style={[styles.daily, { gap: span > 7 ? 3 : 10 }]}>
            {stats.perDay.map(day => {
              const ratio = day.total ? day.taken / day.total : 0;
              return (
                <View key={day.date} style={styles.dailyColumn}>
                  <View style={styles.dailyTrack}>
                    <View style={{
                      height: day.total ? Math.max(ratio * 120, 6) : 0,
                      backgroundColor: barColor[day.summary],
                      borderRadius: 6,
                    }} />
                  </View>
                  {span <= 7 && <Text style={[ui.muted, styles.barLabel]}>{t(weekdayShort[parseIsoDate(day.date).getDay()])}</Text>}
                </View>
              );
            })}
          </View>}
          {span > 1 && <Text style={[ui.muted, { textAlign: 'center', fontSize: 12 }]}>
            {t('Ustun balandligi — o‘sha kuni ichilgan dozalar ulushi')}
          </Text>}
        </Card>

        <Card style={styles.summary}>
          <View style={{ gap: 8 }}>
            <Text style={ui.label}>{t('Rejalashtirilgan:')}{' '}{stats.total}</Text>
            <Text style={[ui.label, { color: c.success }]}>{t('Qabul qilingan:')}{' '}{stats.taken}</Text>
            <Text style={[ui.label, { color: c.danger }]}>{t('O‘tkazilgan:')}{' '}{stats.missed}</Text>
            {stats.pending > 0 && <Text style={[ui.label, { color: c.primary }]}>{t('Kutilmoqda:')}{' '}{stats.pending}</Text>}
          </View>
          <View style={styles.ring}>
            <Text style={ui.title}>{stats.percent}%</Text>
            <Text style={[ui.muted, { fontSize: 10 }]}>{t('Bajarish')}</Text>
          </View>
        </Card>
      </>}

      <ReportAction variant='button' />
      <Button secondary title={t('Qabul tarixini ko‘rish')} onPress={() => router.push('/history')} />
      <DemoNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bars: {
    height: 220,
    flexDirection: 'row',
    gap: 28,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingTop: 16,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  barTrack: {
    width: 36,
    height: 150,
    backgroundColor: '#DFEFF9',
    borderRadius: 18,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
  daily: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 12,
  },
  dailyColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  dailyTrack: {
    width: '100%',
    maxWidth: 28,
    height: 120,
    backgroundColor: '#EEF3F9',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ring: {
    height: 104,
    width: 104,
    borderWidth: 8,
    borderColor: c.primary,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
