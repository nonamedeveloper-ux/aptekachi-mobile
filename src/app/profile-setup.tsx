import { t } from '@/i18n';
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Card, Field, Heading, Screen, ui } from '@/components/design-system';
import { BmiCard, GenderPicker, NumberWheel, WeightWheel } from '@/components/metric-input';
import { useAppState } from '@/state/app-state';
import { palette as c } from '@/constants/design';
import { validProfileMetrics } from '@/features/validation';

export default function Setup() {
  const router = useRouter();

  const {
    edit,
  } = useLocalSearchParams();

  const {
    profile,
    setProfile,
  } = useAppState();

  // Barabanlar doim biror qiymatni ko'rsatadi, shuning uchun bo'sh maydonlar ko'rinayotgan qiymat bilan to'ldiriladi.
  const [draft, setDraft] = useState(() => ({
    ...profile,
    age: profile.age || '25',
    weight: profile.weight || '70',
    height: profile.height || '170',
  }));
  const [error, setError] = useState('');

  const update = (key: keyof typeof draft) => (value: string) => setDraft(p => ({
    ...p,
    [key]: value,
  }));

  const save = () => {
    if (!validProfileMetrics(draft.age, draft.weight, draft.height) || !draft.gender || (edit && !draft.name.trim())) {
      setError(t('Yosh, vazn, bo‘y va jinsni to‘g‘ri kiriting.'));
      return;
    }

    setProfile(draft);
    router.replace(edit ? '/profile' : '/home');
  };

  return (
    <Screen>
      <Heading title={t('Profil ma’lumotlari')} subtitle={t('Asosiy ma’lumotlaringizni to‘ldiring')} back />
      <View
        style={{
          height: 6,
          borderRadius: 4,
          backgroundColor: c.border,
        }}>
        <View
          style={{
            height: 6,
            width: edit ? '100%' : '25%',
            backgroundColor: c.primary,
            borderRadius: 4,
          }} />
      </View>
      <Card>
        {!!edit && <Field label={t('Ism va familiya')} value={draft.name} onChangeText={update('name')} />}
        <Text style={ui.label}>{t('Jinsingiz')}</Text>
        <GenderPicker value={draft.gender} onChange={update('gender')} />
        <WeightWheel value={draft.weight} onChange={update('weight')} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <NumberWheel title={t('Yoshingiz')} unit='yosh' min={1} max={120} value={draft.age} onChange={update('age')} />
          <NumberWheel title={t('Bo‘yingiz')} unit='sm' min={40} max={250} value={draft.height} onChange={update('height')} />
        </View>
        <BmiCard weight={draft.weight} height={draft.height} />
      </Card>
      {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
      <Button title={edit ? t('Saqlash') : t('Davom etish')} onPress={save} />
      {!edit && <Button secondary title={t('Hozircha o‘tkazib yuborish')} onPress={() => router.replace('/home')} />}
    </Screen>
  );
}
