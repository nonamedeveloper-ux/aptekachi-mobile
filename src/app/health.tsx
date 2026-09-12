import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Card, DemoNote, Empty, Heading, Screen, Segments, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';

export default function Health() {
  const router = useRouter();

  const {
    medicines,
  } = useAppState();

  const [period, setPeriod] = useState('Bugun');

  const counts = {
    taken: medicines.filter(m => m.status === 'taken').length,
    missed: medicines.filter(m => m.status === 'missed').length,
    pending: medicines.filter(m => m.status === 'pending').length,
  };

  const percentage = Math.round(counts.taken / Math.max(medicines.length, 1) * 100);

  return (
    <Screen>
      <Heading title='Salomatlik ko‘rsatkichlari' subtitle='Dori jadvali bajarilishi' back />
      <Segments items={['Bugun', '7 kun', '30 kun']} value={period} onChange={setPeriod} />
      {period === 'Bugun' ? <>
        <Card>
          <Text style={ui.sectionTitle}>Bugungi qabul holati</Text>
          <View
            style={{
              height: 220,
              flexDirection: 'row',
              gap: 28,
              justifyContent: 'center',
              alignItems: 'flex-end',
              paddingTop: 16,
            }}>
            {[{
              name: 'Qabul qilindi',
              value: counts.taken,
              color: c.primary,
            }, {
              name: 'Kutilmoqda',
              value: counts.pending,
              color: c.cyan,
            }, {
              name: 'O‘tkazilgan',
              value: counts.missed,
              color: c.danger,
            }].map(stat => <View
              key={stat.name}
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 8,
              }}>
              <Text style={ui.label}>{stat.value}</Text>
              <View
                style={{
                  width: 36,
                  height: 150,
                  backgroundColor: '#DFEFF9',
                  borderRadius: 18,
                  justifyContent: 'flex-end',
                  overflow: 'hidden',
                }}>
                <View
                  style={{
                    height: Math.max(stat.value / Math.max(medicines.length, 1) * 150, stat.value ? 8 : 0),
                    backgroundColor: stat.color,
                    borderRadius: 18,
                  }} />
              </View>
              <Text
                style={[ui.muted, {
                  fontSize: 10,
                  textAlign: 'center',
                }]}>{stat.name}</Text>
            </View>)}
          </View>
        </Card>
        <Card
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View
            style={{
              gap: 8,
            }}>
            <Text style={ui.label}>Rejalashtirilgan: {medicines.length}</Text>
            <Text
              style={[ui.label, {
                color: c.success,
              }]}>Qabul qilingan: {counts.taken}</Text>
            <Text
              style={[ui.label, {
                color: c.danger,
              }]}>O‘tkazilgan: {counts.missed}</Text>
          </View>
          <View
            style={{
              height: 104,
              width: 104,
              borderWidth: 8,
              borderColor: c.primary,
              borderRadius: 52,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text style={ui.title}>{percentage}%</Text>
            <Text
              style={[ui.muted, {
                fontSize: 10,
              }]}>Bajarish</Text>
          </View>
        </Card>
      </> : <Empty title='Tarixiy ma’lumotlar yo‘q' subtitle='Namuna rejimida faqat bugungi qabul holati mavjud.' />}
      <Button secondary title='Qabul tarixini ko‘rish' onPress={() => router.push('/history')} />
      <DemoNote />
    </Screen>
  );
}
