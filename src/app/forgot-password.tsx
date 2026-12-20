import { t } from '@/i18n';
import { Button, Field, Heading, Screen, ui } from '@/components/design-system';
import { forgotPassword } from '@/api/auth';
import { formatUzPhone, normalizeUzPhone, UZ_PHONE_PLACEHOLDER, UZ_PHONE_PREFIX } from '@/features/phone';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

export default function ForgotPassword() {
  const router = useRouter();
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const phone = normalizeUzPhone(contact);
    if (!phone) {
      setError(t('Telefon raqamini to‘liq kiriting: +998 90 123 45 67.'));
      setMessage('');
      return;
    }
    setError('');
    setSubmitting(true);
    try { setMessage(await forgotPassword(phone)); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : t('So‘rov yuborilmadi.')); }
    finally { setSubmitting(false); }
  };
  return (
    <Screen>
      <Heading
        back
        title={t('Parolni tiklash')}
        subtitle={t('Hisobingizga kirishni qayta tiklang')} />
      <Field
        label={t('Telefon raqami')}
        prefix={UZ_PHONE_PREFIX}
        placeholder={UZ_PHONE_PLACEHOLDER}
        value={contact}
        onChangeText={text => setContact(formatUzPhone(text))}
        keyboardType='phone-pad'
        textContentType='telephoneNumber'
        autoComplete='tel'
        error={error} />
      <Button title={submitting ? t('Yuborilmoqda…') : t('Tiklash havolasini yuborish')} disabled={submitting} onPress={() => { void submit(); }} />
      {!!message && <Text accessibilityRole='alert' style={ui.muted}>{message}</Text>}
      <Button secondary title={t('Kirishga qaytish')} onPress={() => router.replace('/login')} />
    </Screen>
  );
}
