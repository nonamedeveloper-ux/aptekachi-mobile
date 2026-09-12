import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, DemoNote, Empty, Heading, IconButton, Screen, ui } from '@/components/design-system';
import { MedicineCard } from '@/components/medicine-card';
import { palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';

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

export default function Calendar() {
  const router = useRouter();

  const {
    medicines,
  } = useAppState();

  const [today] = useState(() => new Date());
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(() => today.getDate());
  const sameMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const isToday = sameMonth && selected === today.getDate();
  const offset = (month.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  const shift = (amount: number) => {
    setMonth(m => new Date(m.getFullYear(), m.getMonth() + amount, 1));
    setSelected(1);
  };

  return (
    <Screen>
      <Heading title='Dori kalendari' subtitle='Qabul qilish jadvali va tarixi' />
      <Card>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <IconButton label='Oldingi oy' icon='chevron-left' onPress={() => shift(-1)} />
          <Text style={ui.sectionTitle}>{months[month.getMonth()]} {month.getFullYear()}</Text>
          <IconButton label='Keyingi oy' icon='chevron-right' onPress={() => shift(1)} />
        </View>
        <View
          style={{
            flexDirection: 'row',
          }}>
          {['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'].map(d => <Text
            key={d}
            style={[ui.muted, {
              width: '14.285%',
              textAlign: 'center',
            }]}>{d}</Text>)}
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
          }}>
          {Array.from({
            length: offset + count,
          }, (_, i) => i < offset ? <View
            key={'blank' + i}
            style={{
              width: '14.285%',
              height: 44,
            }} /> : <Pressable
            key={i}
            accessibilityRole='button'
            accessibilityLabel={(i - offset + 1) + ' ' + months[month.getMonth()]}
            accessibilityState={{
              selected: selected === i - offset + 1,
            }}
            onPress={() => setSelected(i - offset + 1)}
            style={{
              width: '14.285%',
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: selected === i - offset + 1 ? c.primary : sameMonth && today.getDate() === i - offset + 1 ? c.mint : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text
                style={[ui.label, selected === i - offset + 1 && {
                  color: '#fff',
                }]}>{i - offset + 1}</Text>
            </View>
          </Pressable>)}
        </View>
        <Button
          secondary
          title='Bugun'
          onPress={() => {
            setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
            setSelected(today.getDate());
          }} />
      </Card>
      <Text style={ui.sectionTitle}>{selected}-{months[month.getMonth()].toLowerCase()}, {month.getFullYear()}</Text>
      {isToday ? medicines.slice().sort((a, b) => a.time.localeCompare(b.time)).map(m => <MedicineCard key={m.id} medicine={m} action />) : <Empty title='Bu kun uchun jadval yo‘q' subtitle='Namuna dorilar bugungi sana uchun ko‘rsatilgan.' />}
      <Button title='Dori qo‘shish' icon='plus' onPress={() => router.push('/add-medicine')} />
      <DemoNote />
    </Screen>
  );
}
