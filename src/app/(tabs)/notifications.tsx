import { Button, DemoNote, Empty, Heading, MedicineToast, Screen, Segments, ui } from '@/components/design-system';
import { artwork, palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export default function Notifications() {
  const {
    medicines,
    readNotices,
    setReadNotices,
  } = useAppState();

  const [filter, setFilter] = useState('Barchasi');
  const [toast, setToast] = useState<{
    title: string;
    message: string;
    tone: 'info' | 'success' | 'danger';
  } | null>(null);
  const items = medicines.filter(m => filter === 'Barchasi' || !readNotices.includes(m.id));

  return (
    <Screen>
      <Heading title='Bildirishnomalar' subtitle='Dori eslatmalari va qabul holati' />
      <MedicineToast
        visible={toast !== null}
        title={toast?.title ?? ''}
        message={toast?.message ?? ''}
        tone={toast?.tone}
        onHide={() => setToast(null)} />
      <Segments items={['Barchasi', 'O‘qilmagan']} value={filter} onChange={setFilter} />
      {items.map(m => {
        const color = m.status === 'taken' ? c.success : m.status === 'missed' ? c.danger : c.primary;

        return (
          <Pressable
            key={m.id}
            accessibilityRole='button'
            accessibilityLabel={m.name + ' bildirishnomasini o‘qilgan deb belgilash'}
            onPress={() => {
              setReadNotices(ids => ids.includes(m.id) ? ids : [...ids, m.id]);
              setToast({
                title: m.status === 'taken' ? 'Dori qabul qilindi' : m.status === 'missed' ? 'Dori o‘tkazib yuborildi' : 'Dori eslatmasi',
                message: `${m.name} · ${m.time}`,
                tone: m.status === 'taken' ? 'success' : m.status === 'missed' ? 'danger' : 'info',
              });
            }}
            style={{
              padding: 15,
              borderRadius: 18,
              backgroundColor: c.card,
              borderLeftWidth: 5,
              borderLeftColor: color,
              gap: 8,
              opacity: readNotices.includes(m.id) ? 0.65 : 1,
            }}>
            <Text
              style={[ui.muted, {
                alignSelf: 'flex-end',
                color,
              }]}>{m.time}</Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
              }}>
              <Image
                source={m.status === 'taken' ? artwork.noticeGreen : m.status === 'missed' ? artwork.noticeRed : artwork.noticeBlue}
                style={{
                  width: 60,
                  height: 60,
                }}
                contentFit='contain' />
              <View style={ui.flex}>
                <Text style={ui.sectionTitle}>{m.status === 'taken' ? 'Qabul qildingiz' : m.status === 'missed' ? 'O‘tkazib yuborildi' : 'Dori eslatmasi'}</Text>
                <Text style={ui.muted}>{m.name}</Text>
                <Text style={ui.muted}>{m.time}· {readNotices.includes(m.id) ? 'O‘qilgan' : 'Yangi'}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
      {!items.length && <Empty title='Yangi bildirishnomalar yo‘q' />}
      <Button
        secondary
        title='Barchasini o‘qilgan deb belgilash'
        onPress={() => setReadNotices(medicines.map(m => m.id))} />
      <DemoNote text='Namuna bildirishnomalar · telefonga eslatma yuborilmaydi' />
    </Screen>
  );
}
