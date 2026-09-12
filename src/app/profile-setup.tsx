import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Card, Field, Heading, Screen, Segments, ui } from '@/components/design-system';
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

  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState('');

  const update = (key: keyof typeof draft) => (value: string) => setDraft(p => ({
    ...p,
    [key]: value,
  }));

  const save = () => {
    if (!validProfileMetrics(draft.age, draft.weight, draft.height) || !draft.gender || (edit && !draft.name.trim())) {
      setError('Yosh, vazn, bo‘y va jinsni to‘g‘ri kiriting.');
      return;
    }

    setProfile(draft);
    router.replace(edit ? '/profile' : '/home');
  };

  return (
    <Screen>
      <Heading title='Profil ma’lumotlari' subtitle='Asosiy ma’lumotlaringizni to‘ldiring' back />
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
        {!!edit && <Field label='Ism va familiya' value={draft.name} onChangeText={update('name')} />}
        <Field
          label='Yoshingiz'
          placeholder='25'
          suffix='yosh'
          keyboardType='numeric'
          value={draft.age}
          onChangeText={update('age')} />
        <Field
          label='Vazningiz'
          placeholder='75'
          suffix='kg'
          keyboardType='decimal-pad'
          value={draft.weight}
          onChangeText={update('weight')} />
        <Field
          label='Bo‘yingiz'
          placeholder='180'
          suffix='sm'
          keyboardType='numeric'
          value={draft.height}
          onChangeText={update('height')} />
        <Text style={ui.label}>Jinsingiz</Text>
        <Segments items={['Erkak', 'Ayol']} value={draft.gender} onChange={update('gender')} />
      </Card>
      {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
      <Button title={edit ? 'Saqlash' : 'Davom etish'} onPress={save} />
      {!edit && <Button secondary title='Hozircha o‘tkazib yuborish' onPress={() => router.replace('/home')} />}
    </Screen>
  );
}
