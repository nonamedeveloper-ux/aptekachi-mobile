import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, IconButton, Screen, Segments, ui } from '@/components/design-system';
import { artwork, palette as c } from '@/constants/design';

export default function Scanner() {
  const router = useRouter();

  const {
    mode,
  } = useLocalSearchParams();

  const [tab, setTab] = useState(mode === 'prescription' ? 'Retsept' : 'QR kod');
  const [preview, setPreview] = useState(false);

  return (
    <Screen dark>
      <StatusBar style='light' />
      <IconButton
        icon='close'
        label='Skanerni yopish'
        onPress={() => router.canGoBack() ? router.back() : router.replace('/home')} />
      <Text
        style={[ui.title, {
          color: '#fff',
          textAlign: 'center',
        }]}>{tab === 'QR kod' ? 'QR kodni skanerlang' : 'Retseptni aniqlash'}</Text>
      <Text
        style={[ui.muted, {
          color: '#D3DDEB',
          textAlign: 'center',
        }]}>Retsept yoki QR kodni ramka ichiga joylang</Text>
      <View
        style={{
          height: 320,
          backgroundColor: '#131E30',
          borderRadius: 24,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 28,
        }}>
        <View
          style={{
            width: '100%',
            height: '100%',
            borderWidth: 3,
            borderColor: c.cyan,
            borderRadius: 22,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {preview ? <Image
            source={tab === 'QR kod' ? artwork.qr : artwork.prescription}
            style={{
              width: '100%',
              height: '100%',
            }}
            contentFit='contain' /> : <Text
            style={[ui.muted, {
              textAlign: 'center',
              color: '#B8C8DC',
              padding: 24,
            }]}>Kamera xizmati hozircha mavjud emas</Text>}
          <View
            style={{
              position: 'absolute',
              left: 12,
              right: 12,
              top: '50%',
              height: 2,
              backgroundColor: c.cyan,
            }} />
        </View>
      </View>
      <Segments items={['QR kod', 'Retsept']} value={tab} onChange={setTab} />
      <Card>
        <Text style={ui.label}>{preview ? 'Namuna tasviri' : 'Skanerlash haqida'}</Text>
        <Text style={ui.muted}>Bu ekranda jonli kamera, QR aniqlash va OCR hali ulanmagan. Dorini qo‘lda kiritishingiz mumkin.</Text>
      </Card>
      <Button
        secondary
        title={preview ? 'Namunani yashirish' : 'Namuna tasvirini ko‘rish'}
        onPress={() => setPreview(!preview)} />
      <Button title='Dorini qo‘lda qo‘shish' onPress={() => router.replace('/add-medicine')} />
    </Screen>
  );
}
