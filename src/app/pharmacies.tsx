import { Image } from 'expo-image';
import { useState } from 'react';
import { Text } from 'react-native';
import { Card, DemoNote, Empty, Heading, Row, Screen, Search, ui } from '@/components/design-system';
import { artwork, palette as c } from '@/constants/design';

const pharmacies = [{
  name: 'Dori-Darmon dorixonasi',
  address: 'Amir Temur ko‘chasi, 35',
  distance: '500 m',
  open: true,
}, {
  name: 'Salomat dorixonasi',
  address: 'Mustaqillik shoh ko‘chasi, 45',
  distance: '1,5 km',
  open: false,
}];

export default function Pharmacies() {
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState('');
  const items = pharmacies.filter(p => (p.name + p.address).toLowerCase().includes(query.toLowerCase()));

  return (
    <Screen>
      <Heading title='Yaqin dorixonalar' back />
      <Search value={query} onChangeText={setQuery} placeholder='Manzil yoki dorixona nomi...' />
      <Image
        source={artwork.map}
        style={{
          width: '100%',
          height: 290,
          borderRadius: 22,
        }}
        contentFit='cover'
        accessibilityLabel='PDF dizaynidan olingan namuna xarita' />
      <DemoNote text='Namuna xarita · masofa va ish holati jonli ma’lumot emas' />
      {items.map(p => <Row
        key={p.name}
        title={p.name}
        subtitle={p.address + ' · ' + p.distance + ' · ' + (p.open ? 'Ochiq' : 'Yopiq')}
        color={p.open ? c.success : c.muted}
        icon='hospital-box-outline'
        onPress={() => setDetail(p.name)} />)}
      {!items.length && <Empty title='Dorixona topilmadi' />}
      {!!detail && <Card>
        <Text style={ui.sectionTitle}>{detail}</Text>
        <Text style={ui.muted}>Bu dorixona dizayndagi namuna. Jonli manzil, ish vaqti va yo‘nalish xizmati hali ulanmagan.</Text>
      </Card>}
    </Screen>
  );
}
