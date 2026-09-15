import { Button, Card, DemoNote, Empty, Icon, IconButton, Row, Screen, Search, Section, ui, type IconName } from '@/components/design-system';
import { MedicineCard } from '@/components/medicine-card';
import { artwork, palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export default function Home() {
  const router = useRouter();

  const {
    profile,
    medicines,
  } = useAppState();

  const [query, setQuery] = useState('');
  const filtered = medicines.filter(m => m.name.toLowerCase().includes(query.toLowerCase()));
  const taken = medicines.filter(m => m.status === 'taken').length;
  const percent = Math.round(taken / Math.max(medicines.length, 1) * 100);

  const services: {
    title: string;
    subtitle: string;
    icon: IconName;
    color: string;
    path: '/scanner' | '/chat' | '/pharmacies';
    mode?: string;
  }[] = [{
    title: 'dmed QR',
    subtitle: 'Retsept skaner',
    icon: 'qrcode-scan',
    color: c.primary,
    path: '/scanner',
    mode: 'qr',
  }, {
    title: 'Chek OCR',
    subtitle: 'Chekni o‘qish',
    icon: 'file-document-outline',
    color: c.success,
    path: '/scanner',
    mode: 'prescription',
  }, {
    title: 'Aptekachi AI',
    subtitle: 'AI bilan suhbat',
    icon: 'robot-outline',
    color: '#A645CE',
    path: '/chat',
  }, {
    title: 'Dorixonalar',
    subtitle: 'Yaqin dorixonalar',
    icon: 'map-marker-plus-outline',
    color: '#E99122',
    path: '/pharmacies',
  }];

  return (
    <Screen>
      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          alignItems: 'center',
        }}>
        <Pressable
          accessibilityRole='button'
          accessibilityLabel='Profilni ochish'
          onPress={() => router.push('/profile')}>
          <Image
            source={artwork.avatar}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
            }} />
        </Pressable>
        <View style={ui.flex}>
          <Text
            style={[ui.sectionTitle, {
              fontSize: 16,
            }]}>Xayrli kun, {profile.name.split(' ')[0]}!</Text>
          <Text style={ui.muted}>Bugun o‘zingizni qanday his qilyapsiz?</Text>
        </View>
        <IconButton icon='bell-outline' label='Bildirishnomalar' onPress={() => router.push('/notifications')} />
      </View>
      <Search value={query} onChangeText={setQuery} />
      {!query && <>
        <Card
          style={{
            backgroundColor: c.primary,
            padding: 18,
            overflow: 'hidden',
            gap: 20,
          }}>
          <Image
            source={artwork.scanBackground}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            contentFit='cover' />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 20,
            }}>
            <View
              style={{
                flex: 1,
                gap: 10,
              }}>
              <Text
                style={[ui.sectionTitle, {
                  color: '#fff',
                }]}>Retsept yoki chekni skanerlang</Text>
              <Text
                style={[ui.muted, {
                  color: '#EDF5FF',
                }]}>QR va OCR orqali dorilarni tez qo‘shing.</Text>
            </View>
            <Image
              source={artwork.scan}
              style={{
                width: 110,
                height: 118,
              }}
              contentFit='contain' />
          </View>
          <Button title='Skanerlash' icon='camera-outline' onPress={() => router.push('/scanner')} />
        </Card>
        <Section title='Xizmatlar' />
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
          }}>
          {services.map(s => <Pressable
            key={s.title}
            accessibilityRole='button'
            accessibilityLabel={s.title}
            onPress={() => router.push({
              pathname: s.path,

              params: s.mode ? {
                mode: s.mode,
              } : {},
            })}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 12,
              paddingHorizontal: 3,
              gap: 6,
              borderRadius: 16,
              backgroundColor: c.card,
            }}>
            <View
              style={[ui.iconTile, {
                backgroundColor: s.color + '20',
              }]}>
              <Icon name={s.icon} color={s.color} />
            </View>
            <Text
              style={[ui.label, {
                fontSize: 10,
                textAlign: 'center',
              }]}>{s.title}</Text>
            <Text
              style={[ui.muted, {
                fontSize: 9,
                textAlign: 'center',
                lineHeight: 12,
              }]}>{s.subtitle}</Text>
          </Pressable>)}
        </View>
      </>}
      <Section
        title={query ? 'Qidiruv natijalari' : 'Bugungi dorilar'}
        action='Barchasi'
        onPress={() => router.push('/medicines')} />
      {filtered.slice(0, query ? undefined : 2).map(m => <MedicineCard key={m.id} medicine={m} action />)}
      {!filtered.length && <Empty title='Dori topilmadi' subtitle='Boshqa nom bilan qidirib ko‘ring.' />}
      {!query && <>
        <Pressable accessibilityRole='button' onPress={() => router.push('/health')}>
          <Card
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: c.blueLight,
            }}>
            <View
              style={{
                width: 65,
                height: 65,
                borderRadius: 33,
                borderWidth: 5,
                borderColor: c.success,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text style={ui.sectionTitle}>{percent}%</Text>
            </View>
            <View style={ui.flex}>
              <Text style={ui.label}>Umumiy bajarish</Text>
              <Text style={ui.muted}>{taken}/ {medicines.length}qabul belgilangan</Text>
            </View>
            <Icon name='chevron-right' />
          </Card>
        </Pressable>
        <Row
          title='Yaqin dorixonalar'
          subtitle='Dorixonalarni xaritada ko‘ring'
          icon='map-marker-radius-outline'
          color='#E99122'
          onPress={() => router.push('/pharmacies')} />
        <Row
          title='AI bilan suhbat'
          subtitle='Salomatlik yordamchisi'
          icon='robot-outline'
          color='#A645CE'
          onPress={() => router.push('/chat')} />
        <Row
          title='O‘zaro ta’sir tekshiruvi'
          icon='shield-check-outline'
          onPress={() => router.push('/interactions')} />
      </>}
      <DemoNote />
    </Screen>
  );
}
