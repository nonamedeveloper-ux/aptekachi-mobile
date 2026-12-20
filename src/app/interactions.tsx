import { t } from '@/i18n';
import { useState } from 'react';
import { Redirect } from 'expo-router';
import { Text } from 'react-native';
import { Button, Card, Heading, Row, Screen, ui } from '@/components/design-system';
import { features } from '@/constants/features';
import { useAppState } from '@/state/app-state';
import { artwork } from '@/constants/design';

export default function Interactions() {
  // O'zaro ta'sir ma'lumot bazasi ulanmagan — ekran yashirilgan.
  if (!features.interactions) return <Redirect href='/home' />;
  return <InteractionsScreen />;
}

function InteractionsScreen() {
  const {
    medicines,
  } = useAppState();

  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  return (
    <Screen>
      <Heading title={t('O‘zaro ta’sir tekshiruvi')} subtitle={t('Tekshirish uchun ikkita dori tanlang')} back />
      {medicines.map(m => <Row
        key={m.id}
        title={m.name}
        subtitle={selected.includes(m.id) ? t('Tanlandi') : t('Tanlash')}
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
          }]}>{t('Tekshiruv bajarilmadi')}</Text>
        <Text style={ui.muted}>{t('Dorilar o‘zaro ta’siri bazasi hali ulanmagan. Bu kombinatsiyaning xavfsizligi aniqlanmadi. Shifokor yoki farmatsevtga murojaat qiling.')}</Text>
      </Card>}
      <Button title={t('Tekshirish')} disabled={selected.length !== 2} onPress={() => setChecked(true)} />
      <Button
        secondary
        title={t('Tanlovni tozalash')}
        onPress={() => {
          setSelected([]);
          setChecked(false);
        }} />
    </Screen>
  );
}
