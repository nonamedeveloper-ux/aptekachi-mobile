import { acceptConsents, getConsentStatus, type ConsentDocument } from '@/api/legal';
import { ConsentCheckboxes, type ConsentValues } from '@/components/consent-checkboxes';
import { Button, Card, Heading, Row, Screen, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { t } from '@/i18n';
import { useAppState } from '@/state/app-state';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

/**
 * Mavjud foydalanuvchidan (ro'yxatdan o'tishda belgilar bo'lmagan yoki hujjat yangilangan) yoki rozilikni
 * qaytarib olgandan keyin rozilik so'raladi. Rad etish yo'llari ham bor: chiqish yoki akkauntni o'chirish.
 */
export default function Consent() {
  const router = useRouter();
  const { signOut, refreshFromServer } = useAppState();
  const [consents, setConsents] = useState<ConsentValues>({ termsAndPrivacy: false, healthData: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const accept = async () => {
    if (!consents.termsAndPrivacy || !consents.healthData) {
      setError(t('Davom etish uchun ikkala rozilik belgisini belgilang.'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const status = await getConsentStatus();
      const documents: ConsentDocument[] = ['TERMS', 'PRIVACY', 'HEALTH_DATA'];
      await acceptConsents(documents.filter(document => !status.documents[document].accepted));
      refreshFromServer();
      router.replace('/home');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t('Rozilik saqlanmadi.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Heading title={t('Rozilik kerak')} />
      <Card>
        <Text style={ui.muted}>
          {t('Aptekachi dori jadvalingiz va qabul tarixingizni serverda saqlaydi. Bu sog‘liqqa oid maxsus ma’lumot, shuning uchun unga ishlov berish uchun alohida roziligingiz kerak. Hujjatlar bilan tanishib, qaroringizni belgilang.')}
        </Text>
        <ConsentCheckboxes value={consents} onChange={setConsents} disabled={busy} />
        {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
        <Button title={busy ? t('Kutilmoqda…') : t('Rozilik berish va davom etish')} disabled={busy} onPress={() => { void accept(); }} />
      </Card>
      <Card>
        <Text style={ui.muted}>{t('Rozilik bermasangiz, ilovaning dori va eslatmalar qismidan foydalana olmaysiz. Hisobdan chiqishingiz yoki akkauntni o‘chirishingiz mumkin.')}</Text>
        <Row title={t('Hisobdan chiqish')} icon='logout' onPress={() => { void signOut().then(() => router.replace('/welcome')); }} />
        <Row title={t('Akkauntni o‘chirish')} icon='account-remove-outline' color={c.danger} onPress={() => router.push('/delete-account')} />
        <Row title={t('Huquqiy ma’lumotlar')} icon='scale-balance' onPress={() => router.push('/legal')} />
      </Card>
    </Screen>
  );
}
