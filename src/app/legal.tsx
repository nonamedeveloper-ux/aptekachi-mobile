import { API_ENABLED } from '@/api/client';
import { getConsentStatus, withdrawHealthConsent, type ConsentStatus } from '@/api/legal';
import { Button, Card, Heading, Row, Screen, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { LEGAL_VERSIONS, openLegal } from '@/features/legal';
import { t } from '@/i18n';
import { useAppState } from '@/state/app-state';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';

/** Profil → Sozlamalar → Huquqiy ma'lumotlar. Kirishdan oldin ham (login ekranidan) ochiladi. */
export default function Legal() {
  const router = useRouter();
  const { mode, account, forgetHealthData } = useAppState();
  const signedIn = API_ENABLED && mode === 'account' && !!account;
  const [status, setStatus] = useState<ConsentStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    getConsentStatus().then(value => { if (!cancelled) setStatus(value); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [signedIn]);

  const health = status?.documents.HEALTH_DATA;

  const withdraw = () => {
    Alert.alert(
      t('Rozilikni qaytarib olasizmi?'),
      t('Serverdagi dori jadvallaringiz, qabul tarixi va retseptlaringiz o‘chiriladi, eslatmalar to‘xtaydi. Qayta rozilik bermaguningizcha ilovaning asosiy qismidan foydalana olmaysiz.'),
      [
        { text: t('Bekor qilish'), style: 'cancel' },
        {
          text: t('Qaytarib olish'),
          style: 'destructive',
          onPress: () => {
            setBusy(true);
            setMessage('');
            withdrawHealthConsent()
              .then(() => {
                forgetHealthData();
                router.replace('/consent');
              })
              .catch(error => setMessage(error instanceof Error ? error.message : t('Rozilikni qaytarib olib bo‘lmadi.')))
              .finally(() => setBusy(false));
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <Heading title={t('Huquqiy ma’lumotlar')} back />
      <Card>
        <Row title={t('Maxfiylik siyosati')} subtitle={t('Versiya {1}', LEGAL_VERSIONS.privacy)} icon='shield-account-outline' onPress={() => { void openLegal('privacy'); }} />
        <Row title={t('Foydalanish shartlari')} subtitle={t('Versiya {1}', LEGAL_VERSIONS.terms)} icon='file-document-outline' onPress={() => { void openLegal('terms'); }} />
        <Row
          title={t('Akkauntni o‘chirish')}
          subtitle={signedIn ? t('Akkaunt va unga bog‘liq ma’lumotlarni butunlay o‘chirish') : t('Ilovaga kira olmasangiz — veb-sahifa orqali')}
          icon='account-remove-outline'
          color={c.danger}
          onPress={() => (signedIn ? router.push('/delete-account') : void openLegal('delete-account'))} />
      </Card>
      {signedIn && <Card>
        <Text style={ui.sectionTitle}>{t('Sog‘liq ma’lumotlariga rozilik')}</Text>
        <Text style={ui.muted}>
          {!health
            ? t('Yuklanmoqda…')
            : health.accepted
              ? t('Rozilik berilgan: {1} (versiya {2})', formatDate(health.acceptedAt), health.currentVersion)
              : t('Rozilik berilmagan yoki qaytarib olingan.')}
        </Text>
        {health?.accepted && <Button title={t('Rozilikni qaytarib olish')} secondary disabled={busy} onPress={withdraw} />}
        {!!message && <Text accessibilityRole='alert' style={ui.error}>{message}</Text>}
      </Card>}
      <Text style={ui.muted}>{t('Aptekachi tibbiy maslahat bermaydi va shifokor o‘rnini bosmaydi. Favqulodda holatda 103 raqamiga qo‘ng‘iroq qiling.')}</Text>
    </Screen>
  );
}

function formatDate(value: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}
