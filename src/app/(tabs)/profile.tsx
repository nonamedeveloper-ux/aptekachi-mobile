import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, DemoNote, Heading, Row, Screen, ui } from '@/components/design-system';
import { artwork, palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';

export default function Profile() {
  const router = useRouter();

  const {
    profile,
    reset,
  } = useAppState();

  return (
    <Screen>
      <Heading title='Profil' />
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
        <Text style={ui.muted}>{profile.contact || 'Namuna hisob'}</Text>
      </View>
      <Row
        title='Profil ma’lumotlari'
        icon='account-outline'
        onPress={() => router.push({
          pathname: '/profile-setup',

          params: {
            edit: '1',
          },
        })} />
      <Row title='Dorilarim' icon='pill' color={c.success} onPress={() => router.push('/medicines')} />
      <Row
        title='Eslatmalarim'
        icon='bell-outline'
        color={c.warning}
        onPress={() => router.push('/notifications')} />
      <Row
        title='Oila a’zolarim'
        icon='account-group-outline'
        color='#B354D0'
        onPress={() => router.push('/family')} />
      <Row title='Salomatlik ko‘rsatkichlari' icon='chart-bar' onPress={() => router.push('/health')} />
      <Row title='Sozlamalar' icon='cog-outline' onPress={() => router.push('/settings')} />
      <Row
        title='Yordam va qo‘llab-quvvatlash'
        icon='help-circle-outline'
        color='#B354D0'
        onPress={() => router.push('/help')} />
      <Button
        secondary
        icon='logout'
        title='Chiqish'
        onPress={() => {
          reset();
          router.replace('/welcome');
        }} />
      <DemoNote />
    </Screen>
  );
}
