import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Button, DemoNote, Empty, Heading, Screen, Search, Segments, Section } from '@/components/design-system';
import { MedicineCard } from '@/components/medicine-card';
import { useAppState } from '@/state/app-state';

export default function Medicines() {
  const router = useRouter();

  const {
    medicines,
  } = useAppState();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Barchasi');

  const items = medicines.filter(
    m => (category === 'Barchasi' || m.category === category) && m.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Screen>
      <Heading title='Dorilarim' subtitle='Dori jadvalingiz bir joyda' />
      <Search value={query} onChangeText={setQuery} />
      <Section title='Kategoriyalar' />
      <Segments items={['Barchasi', 'Og‘riq', 'Antibiotik', 'Vitamin']} value={category} onChange={setCategory} />
      <Section title='Dorilar ro‘yxati' action='Qabul tarixi' onPress={() => router.push('/history')} />
      {items.map(m => <MedicineCard key={m.id} medicine={m} action />)}
      {!items.length && <Empty title='Dori topilmadi' subtitle='Filtrni o‘zgartiring yoki yangi dori qo‘shing.' />}
      <Button title='Dori qo‘shish' icon='plus' onPress={() => router.push('/add-medicine')} />
      <DemoNote />
    </Screen>
  );
}
