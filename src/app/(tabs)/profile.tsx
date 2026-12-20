import { t } from '@/i18n';
import { Button, Card, DemoNote, Heading, Icon, Row, Screen, ui } from '@/components/design-system';
import { API_ENABLED } from '@/api/client';
import { artwork, palette as c } from '@/constants/design';
import { features } from '@/constants/features';
import { useAppState } from '@/state/app-state';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

export default function Profile() {
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const {
    profile,
    signOut,
    mode,
  } = useAppState();

  return (
    <Screen>
      <Heading title={t('Profil')} />
      <View
        style={{
          alignItems: 'center',
          gap: 8,
          paddingBottom: 16,
        }}>
        <Image
          source={artwork.avatar}
          style={{
            width: 94,
            height: 94,
            borderRadius: 47,
          }} />
        <Text style={ui.title}>{profile.name}</Text>
        <Text style={ui.muted}>{profile.contact || t('Namuna hisob')}</Text>
      </View>
      <Row
        title={t('Profil ma’lumotlari')}
        icon='account-outline'
        onPress={() => router.push({
          pathname: '/profile-setup',

          params: {
            edit: '1',
          },
        })} />
      <Row title={t('Dorilarim')} icon='pill' color={c.success} onPress={() => router.push('/medicines')} />
      <Row
        title={t('Eslatmalarim')}
        icon='bell-outline'
        color={c.warning}
        onPress={() => router.push('/notifications')} />
      {features.family && <Row
        title={t('Oila a’zolarim')}
        icon='account-group-outline'
        color='#B354D0'
        soon={mode !== 'demo'}
        onPress={() => router.push('/family')} />}
      <Row title={t('Salomatlik ko‘rsatkichlari')} icon='chart-bar' onPress={() => router.push('/health')} />
      <Row title={t('Sozlamalar')} icon='cog-outline' onPress={() => router.push('/settings')} />
      <Row
        title={t('Yordam va qo‘llab-quvvatlash')}
        icon='help-circle-outline'
        color='#B354D0'
        onPress={() => router.push('/help')} />
      <Button
        secondary
        icon='logout'
        title={t('Chiqish')}
        onPress={() => setConfirmLogout(true)} />
      <DemoNote />

      <Modal
        visible={confirmLogout}
        transparent
        animationType='fade'
        statusBarTranslucent
        onRequestClose={() => setConfirmLogout(false)}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15,22,31,0.2)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}>
          <Pressable
            accessibilityLabel={t('Yopish')}
            onPress={() => setConfirmLogout(false)}
            style={StyleSheet.absoluteFill} />
          <View
            style={{
              width: '100%',
              maxWidth: 380,
            }}>
            <Card style={{ gap: 12 }}>
              <Text style={ui.label}>{t('Rostdan ham chiqmoqchimisiz?')}</Text>
              <Text style={ui.muted}>{mode === 'demo'
                ? t('Namuna rejimidagi ma’lumotlar o‘chib ketadi.')
                : API_ENABLED
                  ? t('Ma’lumotlaringiz serverda saqlanadi — qayta kirganingizda tiklanadi.')
                  : t('Profil va dorilaringiz shu qurilmada saqlanib qoladi — shu raqam bilan qayta kirganingizda tiklanadi.')}</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Button secondary title={t('Bekor qilish')} onPress={() => setConfirmLogout(false)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Pressable
                    accessibilityRole='button'
                    onPress={() => {
                      setConfirmLogout(false);
                      // Sessiya va eslatmalar darhol tozalanadi; server fonda xabardor qilinadi.
                      void signOut();
                      router.replace('/welcome');
                    }}
                    style={({ pressed }) => [ui.button, {
                      backgroundColor: c.danger,
                    }, pressed && ui.pressed]}>
                    <Icon name='logout' color='#fff' />
                    <Text style={ui.buttonText}>{t('Ha, chiqish')}</Text>
                  </Pressable>
                </View>
              </View>
            </Card>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
