import { t } from '@/i18n';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button, Card, IconButton, Screen, Segments, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { features } from '@/constants/features';
import { OcrUnavailableError, recognizePrescription } from '@/data/ocr';

const GENERIC_ERROR = 'Yorug‘roq joyda va aniq suratga oling, so‘ng qayta urining. Yoki dorini qo‘lda kiriting.';
const PERMISSION_ERROR = 'Ruxsat berilmadi. Sozlamalarda kamera/galereyaga ruxsat bering yoki dorini qo‘lda kiriting.';
const UNAVAILABLE_ERROR = 'OCR xizmati hali ulanmagan — bu haqiqiy tanib olish emas. Dorini qo‘lda kiriting.';

export default function Scanner() {
  // OCR xizmati ulanmagan — ekran yashirilgan.
  if (!features.ocrScanner) return <Redirect href='/add-medicine' />;
  return <ScannerScreen />;
}

function ScannerScreen() {
  const router = useRouter();

  const [tab, setTab] = useState('Retsept');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState(GENERIC_ERROR);

  const analyze = async (uri: string) => {
    setImageUri(uri);
    setStatus('loading');

    try {
      const result = await recognizePrescription(uri);

      router.push({
        pathname: '/add-medicine',

        params: {
          ocr: JSON.stringify(result),
        },
      });
    } catch (error) {
      setErrorMessage(error instanceof OcrUnavailableError ? UNAVAILABLE_ERROR : GENERIC_ERROR);
      setStatus('error');
    }
  };

  const pick = async (source: 'camera' | 'gallery') => {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setErrorMessage(PERMISSION_ERROR);
      setStatus('error');
      return;
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({
        quality: 0.6,
      })
      : await ImagePicker.launchImageLibraryAsync({
        quality: 0.6,
      });

    if (!result.canceled && result.assets[0])
      void analyze(result.assets[0].uri);
  };

  return (
    <Screen dark>
      <StatusBar style='light' />
      <IconButton
        icon='close'
        label={t('Skanerni yopish')}
        onPress={() => router.canGoBack() ? router.back() : router.replace('/home')} />
      <Text
        style={[ui.title, {
          color: '#fff',
          textAlign: 'center',
        }]}>{tab === 'QR kod' ? t('QR kodni skanerlang') : t('Retseptni aniqlash')}</Text>
      <Text
        style={[ui.muted, {
          color: '#D3DDEB',
          textAlign: 'center',
        }]}>{t('Retsept yoki chekning suratini oling — ma’lumotlar avtomatik tanib olinadi')}</Text>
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
          {imageUri ? <Image
            source={{
              uri: imageUri,
            }}
            style={{
              width: '100%',
              height: '100%',
            }}
            contentFit='cover' /> : <Text
            style={[ui.muted, {
              textAlign: 'center',
              color: '#B8C8DC',
              padding: 24,
            }]}>{t('Retseptni ramka ichiga joylang')}</Text>}
          {status === 'loading' && <View
            style={{
              position: 'absolute',
              alignItems: 'center',
              gap: 10,
              backgroundColor: 'rgba(19,30,48,0.72)',
              width: '100%',
              height: '100%',
              justifyContent: 'center',
            }}>
            <ActivityIndicator color={c.cyan} size='large' />
            <Text style={[ui.muted, {
              color: '#fff',
            }]}>{t('Tahlil qilinmoqda...')}</Text>
          </View>}
        </View>
      </View>
      <Segments items={['QR kod', 'Retsept']} value={tab} onChange={setTab} disabledItems={['QR kod']} />
      <Text style={[ui.muted, { color: '#D3DDEB', textAlign: 'center' }]}>{t('QR orqali skanerlash vaqtincha o‘chirilgan.')}</Text>
      {status === 'error' && <Card>
        <Text style={ui.label}>{t('Tasvirni tanib bo‘lmadi')}</Text>
        <Text style={ui.muted}>{t(errorMessage)}</Text>
      </Card>}
      <Button title={t('Rasmga olish')} icon='camera-outline' onPress={() => pick('camera')} />
      <Button secondary title={t('Galereyadan tanlash')} icon='image-outline' onPress={() => pick('gallery')} />
      <Button secondary title={t('Dorini qo‘lda qo‘shish')} onPress={() => router.replace('/add-medicine')} />
    </Screen>
  );
}
