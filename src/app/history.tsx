import { useState } from 'react';
import { DemoNote, Empty, Heading, Screen, Segments } from '@/components/design-system';
import { MedicineCard } from '@/components/medicine-card';
import { useAppState } from '@/state/app-state';

export default function History() {
  const {
    medicines,
  } = useAppState();

  const [filter, setFilter] = useState('Barchasi');
  const items = medicines.filter(m => filter === 'Barchasi' || m.status === (filter === 'Qabul qilingan' ? 'taken' : 'missed'));

  return (
    <Screen>
      <Heading title='Qabul tarixi' subtitle='Bugungi dori qabul qilish holati' back />
      <Segments items={['Barchasi', 'Qabul qilingan', 'O‘tkazilgan']} value={filter} onChange={setFilter} />
      {items.map(m => <MedicineCard key={m.id} medicine={m} />)}
      {!items.length && <Empty title='Bu bo‘limda yozuv yo‘q' />}
      <DemoNote />
    </Screen>
  );
}
