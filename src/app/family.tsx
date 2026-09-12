import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, DemoNote, Empty, Field, Heading, Row, Screen, Section, ui } from '@/components/design-system';
import { useAppState } from '@/state/app-state';
import { artwork, palette as c } from '@/constants/design';

export default function Family() {
  const router = useRouter();

  const {
    members,
    setMembers,
    medicines,
  } = useAppState();

  const [selected, setSelected] = useState('self');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const member = members.find(m => m.id === selected);
  const current = selected === 'self' ? medicines : [];
  const taken = current.filter(m => m.status === 'taken').length;

  const add = () => {
    if (!name.trim() || !relation.trim())
      return;

    const id = String(Date.now());

    setMembers(m => [...m, {
      id,
      name: name.trim(),
      relation: relation.trim(),
    }]);

    setSelected(id);
    setName('');
    setRelation('');
    setAdding(false);
  };

  return (
    <Screen>
      <Heading title='Oila a’zolari' subtitle='Oilangiz profillarini bir joyda ko‘ring' back />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: 14,
        }}>
        {members.map(m => <Pressable
          key={m.id}
          accessibilityRole='button'
          accessibilityState={{
            selected: selected === m.id,
          }}
          onPress={() => setSelected(m.id)}
          style={{
            width: 80,
            alignItems: 'center',
            gap: 6,
          }}>
          <Image
            source={m.id === 'mother' ? artwork.mother : m.id === 'son' ? artwork.son : artwork.self}
            contentFit='contain'
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              backgroundColor: selected === m.id ? c.blueLight : c.card,
              borderWidth: 2,
              borderColor: selected === m.id ? c.primary : 'transparent',
            }} />
          <Text style={ui.label}>{m.name}</Text>
          <Text style={ui.muted}>{m.relation}</Text>
        </Pressable>)}
      </ScrollView>
      <Button
        secondary
        title={adding ? 'Bekor qilish' : 'Oila a’zosini qo‘shish'}
        icon='account-plus-outline'
        onPress={() => setAdding(!adding)} />
      {adding && <Card>
        <Field label='Ism' value={name} onChangeText={setName} />
        <Field label='Qarindoshlik' placeholder='Masalan: ona' value={relation} onChangeText={setRelation} />
        <Button title='Qo‘shish' disabled={!name.trim() || !relation.trim()} onPress={add} />
      </Card>}
      <Section title={(member?.name || 'Profil') + ' — ko‘rsatkichlar'} />
      <Card
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
        }}>
        {[{
          title: 'Dori soni',
          value: current.length,
          color: c.ink,
        }, {
          title: 'Qabul foizi',
          value: current.length ? Math.round(taken / current.length * 100) + '%' : '—',
          color: c.success,
        }, {
          title: 'O‘tkazilgan',
          value: current.filter(m => m.status === 'missed').length,
          color: c.danger,
        }].map(stat => <View
          key={stat.title}
          style={{
            alignItems: 'center',
            gap: 8,
          }}>
          <Text style={ui.muted}>{stat.title}</Text>
          <Text
            style={[ui.title, {
              color: stat.color,
            }]}>{stat.value}</Text>
        </View>)}
      </Card>
      <Section title='Bugungi dorilar' />
      {current.length ? current.map(m => <Row
        key={m.id}
        title={m.name}
        subtitle={m.time}
        image={artwork[m.color]}
        onPress={() => router.push({
          pathname: '/medicine/[id]',

          params: {
            id: m.id,
          },
        })} />) : <Empty title='Dori jadvali hali yo‘q' subtitle='Ushbu oila a’zosi uchun jadval kiritilmagan.' />}
      {selected === 'self' && <Button secondary title='Batafsil tahlil' onPress={() => router.push('/health')} />}
      <DemoNote />
    </Screen>
  );
}
