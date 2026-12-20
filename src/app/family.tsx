import { t } from '@/i18n';
import { Image } from 'expo-image';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, DemoNote, Empty, Field, Heading, Row, Screen, Section, ui } from '@/components/design-system';
import { features } from '@/constants/features';
import { useAppState } from '@/state/app-state';
import { artwork, palette as c } from '@/constants/design';

export default function Family() {
  // Oila a'zolari funksiyasi haqiqiy rejimda ulanmagan — ekran yashirilgan.
  if (!features.family) return <Redirect href='/home' />;
  return <FamilyScreen />;
}

function FamilyScreen() {
  const router = useRouter();

  const {
    members,
    setMembers,
    medicines,
    mode,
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

  // Ota-ona nazorati hali to'liq ishlanmagan: faqat namuna rejimida ko'rsatiladi.
  if (mode !== 'demo') return <Redirect href='/profile' />;

  return (
    <Screen>
      <Heading title={t('Oila a’zolari')} subtitle={t('Oilangiz profillarini bir joyda ko‘ring')} back />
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
          <Text style={ui.label}>{m.id === 'self' ? t(m.name) : m.name}</Text>
          <Text style={ui.muted}>{t(m.relation)}</Text>
        </Pressable>)}
      </ScrollView>
      <Button
        secondary
        title={adding ? t('Bekor qilish') : t('Oila a’zosini qo‘shish')}
        icon='account-plus-outline'
        onPress={() => setAdding(!adding)} />
      {adding && <Card>
        <Field label={t('Ism')} value={name} onChangeText={setName} />
        <Field label={t('Qarindoshlik')} placeholder={t('Masalan: ona')} value={relation} onChangeText={setRelation} />
        <Button title={t('Qo‘shish')} disabled={!name.trim() || !relation.trim()} onPress={add} />
      </Card>}
      <Section title={`${member ? (member.id === 'self' ? t(member.name) : member.name) : t('Profil')} ${t('— ko‘rsatkichlar')}`} />
      <Card
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
        }}>
        {[{
          title: t('Dori soni'),
          value: current.length,
          color: c.ink,
        }, {
          title: t('Qabul foizi'),
          value: current.length ? Math.round(taken / current.length * 100) + '%' : '—',
          color: c.success,
        }, {
          title: t('O‘tkazilgan'),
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
      <Section title={t('Bugungi dorilar')} />
      {current.length ? current.map(m => <Row
        key={m.id}
        title={m.name}
        subtitle={m.schedule.times.join(', ')}
        image={artwork[m.color]}
        onPress={() => router.push({
          pathname: '/medicine/[id]',

          params: {
            id: m.id,
          },
        })} />) : <Empty title={t('Dori jadvali hali yo‘q')} subtitle={t('Ushbu oila a’zosi uchun jadval kiritilmagan.')} />}
      {selected === 'self' && <Button secondary title={t('Batafsil tahlil')} onPress={() => router.push('/health')} />}
      <DemoNote />
    </Screen>
  );
}
