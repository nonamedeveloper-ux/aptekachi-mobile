import { Button, Field, Heading, Screen, ui } from '@/components/design-system';
import { validContact } from '@/features/validation';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

export default function ForgotPassword() {
  const router = useRouter();
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!validContact(contact)) {
      setError('To‘g‘ri email yoki telefon raqamini kiriting.');
      setMessage('');
      return;
    }

    setError('');
    setMessage('Parolni tiklash bo‘yicha ko‘rsatma yuborildi.');
  };

  return (
    <Screen>
      <Heading
        back
        title='Parolni tiklash'
        subtitle='Hisobingizga kirishni qayta tiklang' />
      <Field
        label='Email yoki telefon'
        placeholder='Email yoki telefon raqamingiz'
        value={contact}
        onChangeText={setContact}
        autoCapitalize='none'
        autoComplete='email'
        error={error} />
      <Button title='Tiklash havolasini yuborish' onPress={submit} />
      {!!message && <Text accessibilityRole='alert' style={ui.muted}>{message}</Text>}
      <Button secondary title='Kirishga qaytish' onPress={() => router.replace('/login')} />
    </Screen>
  );
}
