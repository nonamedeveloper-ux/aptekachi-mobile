import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { Button, Card, DemoNote, Field, Heading, Screen, Segments, ui } from '@/components/design-system';
import { useAppState } from '@/state/app-state';
import { validTime } from '@/features/validation';

export default function AddMedicine() {
  const router = useRouter();

  const {
    setMedicines,
  } = useAppState();

  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [time, setTime] = useState('');
  const [category, setCategory] = useState('Boshqa');
  const [error, setError] = useState('');

  const save = () => {
    if (!name.trim() || !dose.trim() || !validTime(time)) {
      setError('Dori nomi, retseptdagi doza va vaqtni (masalan, 08:30) kiriting.');
      return;
    }

    setMedicines(items => [...items, {
      id: String(Date.now()),
      name: name.trim(),
      dose: dose.trim(),
      time,
      category,
      color: 'blue',
      status: 'pending',
    }]);

    router.replace('/medicines');
  };

  return (
    <Screen>
      <Heading title='Dori qo‘shish' subtitle='Retseptdagi ma’lumotlarni kiriting' back />
      <Button secondary title='Retseptni skanerlash' icon='qrcode-scan' onPress={() => router.push('/scanner')} />
      <Card>
        <Field label='Dori nomi' value={name} onChangeText={setName} placeholder='Dori nomi va kuchi' />
        <Field label='Retseptdagi doza' value={dose} onChangeText={setDose} placeholder='Shifokor belgilagan doza' />
        <Field
          label='Qabul qilish vaqti'
          value={time}
          onChangeText={setTime}
          placeholder='08:30'
          keyboardType='numbers-and-punctuation' />
        <Segments items={['Boshqa', 'Og‘riq', 'Antibiotik', 'Vitamin']} value={category} onChange={setCategory} />
      </Card>
      {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
      <Button title='Jadvalga qo‘shish' onPress={save} />
      <DemoNote />
    </Screen>
  );
}
