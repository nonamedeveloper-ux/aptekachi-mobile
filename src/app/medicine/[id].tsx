import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { Button, Card, DemoNote, Empty, Heading, Row, Screen, Segments, ui } from '@/components/design-system';
import { artwork, palette as c } from '@/constants/design';
import { initialMedicines, useAppState } from '@/state/app-state';

export function generateStaticParams() {
  return initialMedicines.map(medicine => ({
    id: medicine.id,
  }));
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
  } = useAppState();

  const [tab, setTab] = useState('Tafsilot');
  const m = medicines.find(x => x.id === id);

  if (!m) return (
    <Screen>
      <Heading title='Dori tafsilotlari' back />
      <Empty title='Dori topilmadi' />
      <Button title='Dorilarga qaytish' onPress={() => router.replace('/medicines')} />
    </Screen>
  );

  return (
    <Screen>
      <Heading title={m.name} subtitle={m.category} back />
      <Card
        style={{
          backgroundColor: c.blueLight,
          alignItems: 'center',
        }}>
        <Image
          source={artwork.medicine}
          style={{
            height: 154,
            width: 220,
          }}
          contentFit='contain' />
      </Card>
      <Row
        title='O‘zaro ta’sir tekshiruvi'
        subtitle='Tekshiruv hali bajarilmagan'
        icon='shield-search'
        onPress={() => router.push('/interactions')} />
      <Segments items={['Tafsilot', 'Yo‘riqnoma', 'Yon ta’sirlar']} value={tab} onChange={setTab} />
      {tab === 'Tafsilot' ? <><Row title='Qabul qilish tartibi' subtitle='Shifokor retsepti bo‘yicha' icon='clock-outline' /><Row title='Jadvaldagi doza' subtitle={m.dose} icon='clipboard-text-outline' /><Row title='Keyingi eslatma' subtitle={'Bugun ' + m.time} icon='bell-outline' /></> : <Card>
        <Text style={ui.sectionTitle}>{tab}</Text>
        <Text style={ui.muted}>{tab === 'Yo‘riqnoma' ? 'Tasdiqlangan yo‘riqnoma hali yuklanmagan. Dori qutisidagi rasmiy yo‘riqnomaga yoki shifokor retseptiga murojaat qiling.' : 'Bu dori uchun tekshirilgan yon ta’sirlar ma’lumoti hali mavjud emas. Rasmiy yo‘riqnomani tekshiring.'}</Text>
      </Card>}
      <Button
        title={m.status === 'taken' ? 'Qabul belgisini bekor qilish' : 'Qabul qildim'}
        onPress={() => markMedicine(m.id, m.status === 'taken' ? 'pending' : 'taken')} />
      <DemoNote text='Namuna jadval · doza va vaqt davolash tavsiyasi emas' />
    </Screen>
  );
}
