import { useState } from 'react';
import { Text } from 'react-native';
import { Button, Card, Heading, Row, Screen, ui } from '@/components/design-system';
import { useAppState } from '@/state/app-state';
import { artwork } from '@/constants/design';

export default function Interactions() {
  const {
    medicines,
  } = useAppState();

  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  return (
    <Screen>
      <Heading title='O‘zaro ta’sir tekshiruvi' subtitle='Tekshirish uchun ikkita dori tanlang' back />
      {medicines.map(m => <Row
        key={m.id}
        title={m.name}
        subtitle={selected.includes(m.id) ? 'Tanlandi' : 'Tanlash'}
        image={artwork[m.color]}
        onPress={() => {
          setChecked(false);
          setSelected(s => s.includes(m.id) ? s.filter(id => id !== m.id) : s.length < 2 ? [...s, m.id] : [s[1], m.id]);
        }} />)}
      {checked && <Card
        style={{
          backgroundColor: '#FFF4E3',
        }}>
        <Text
          style={[ui.sectionTitle, {
            color: '#A86A0C',
          }]}>Tekshiruv bajarilmadi</Text>
        <Text style={ui.muted}>Dorilar o‘zaro ta’siri bazasi hali ulanmagan. Bu kombinatsiyaning xavfsizligi aniqlanmadi. Shifokor yoki farmatsevtga murojaat qiling.</Text>
      </Card>}
      <Button title='Tekshirish' disabled={selected.length !== 2} onPress={() => setChecked(true)} />
      <Button
        secondary
        title='Tanlovni tozalash'
        onPress={() => {
          setSelected([]);
          setChecked(false);
        }} />
    </Screen>
  );
}
