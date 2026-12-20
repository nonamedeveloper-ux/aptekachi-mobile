import { API_ENABLED } from '@/api/client';
import { deleteAccount } from '@/api/legal';
import { Card, Heading, Icon, Screen, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { openLegal } from '@/features/legal';
import { t } from '@/i18n';
import { useAppState } from '@/state/app-state';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

/**
 * Akkauntni ilova ichida butunlay o'chirish. Faqat tizimga kirgan foydalanuvchining o'z akkaunti
 * (server tokendagi ID bo'yicha o'chiradi), parol qayta so'raladi va ikki marta tasdiqlanadi.
 */
export default function DeleteAccount() {
  const router = useRouter();
  const { mode, account, signOut } = useAppState();
  const signedIn = API_ENABLED && mode === 'account' && !!account;
  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const erase = async () => {
    setBusy(true);
    setError('');
    try {
      await deleteAccount(password);
      // Server ma'lumotlarni o'chirdi — qurilmadagi nusxa, tokenlar va eslatmalar ham tozalanadi
      await signOut();
      Alert.alert(t('Akkaunt o‘chirildi'), t('Akkauntingiz va unga bog‘liq ma’lumotlar butunlay o‘chirildi.'));
      router.replace('/welcome');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : t('Akkauntni o‘chirib bo‘lmadi.'));
    } finally {
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!password) {
      setError(t('Parolni kiriting.'));
      return;
    }
    if (!understood) {
      setError(t('Bu amal qaytarib bo‘lmasligini tasdiqlang.'));
      return;
    }
    Alert.alert(
      t('Akkaunt butunlay o‘chirilsinmi?'),
      t('Bu amalni ortga qaytarib bo‘lmaydi.'),
      [
        { text: t('Bekor qilish'), style: 'cancel' },
        { text: t('O‘chirish'), style: 'destructive', onPress: () => { void erase(); } },
      ],
    );
  };

  if (!signedIn) {
    return (
      <Screen>
        <Heading title={t('Akkauntni o‘chirish')} back />
        <Card>
          <Text style={ui.muted}>
            {mode === 'demo'
              ? t('Namuna rejimida akkaunt yo‘q: ma’lumotlar faqat shu seansda turadi va chiqishda o‘chadi.')
              : t('Akkauntni o‘chirish uchun tizimga kiring yoki veb-sahifadan foydalaning.')}
          </Text>
          <Pressable accessibilityRole='link' onPress={() => { void openLegal('delete-account'); }}>
            <Text style={styles.link}>{t('Veb-sahifa orqali o‘chirish')} ↗</Text>
          </Pressable>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <Heading title={t('Akkauntni o‘chirish')} back />
      <Card>
        <Text style={ui.sectionTitle}>{t('Nimalar o‘chiriladi')}</Text>
        {[
          t('Akkaunt: telefon raqami, ism va parol'),
          t('Serverdagi dori jadvallari va qabul tarixi'),
          t('Rozilik yozuvlari va kirish sessiyalari'),
          t('Shu qurilmadagi akkaunt ma’lumotlari va eslatmalar'),
        ].map(item => <View key={item} style={styles.bullet}>
          <Icon name='close-circle-outline' color={c.danger} size={16} />
          <Text style={[ui.muted, styles.flex]}>{item}</Text>
        </View>)}
        <Text style={ui.muted}>{t('O‘chirilgan ma’lumotlarni tiklab bo‘lmaydi. Kerak bo‘lsa, avval hisobotni PDF qilib saqlab oling.')}</Text>
      </Card>
      <Card>
        <Text style={styles.label}>{t('Parolingizni kiriting')}</Text>
        <TextInput
          accessibilityLabel={t('Parol')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize='none'
          autoComplete='current-password'
          editable={!busy}
          placeholder={t('Parol')}
          placeholderTextColor='#9AA7B9'
          style={styles.input} />
        <Pressable
          accessibilityRole='checkbox'
          accessibilityState={{ checked: understood }}
          onPress={() => setUnderstood(value => !value)}
          style={styles.check}>
          <View style={[styles.box, understood && styles.boxChecked]}>
            {understood && <Icon name='check' color='#fff' size={15} />}
          </View>
          <Text style={[styles.label, styles.flex]}>{t('Akkauntim va ma’lumotlarim qaytarib bo‘lmaydigan tarzda o‘chirilishini tushunaman.')}</Text>
        </Pressable>
        {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
        <Pressable
          accessibilityRole='button'
          disabled={busy}
          onPress={confirm}
          style={[styles.danger, busy && { opacity: 0.55 }]}>
          <Text style={styles.dangerText}>{busy ? t('Kutilmoqda…') : t('Akkauntni butunlay o‘chirish')}</Text>
        </Pressable>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bullet: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  label: { color: '#263B5D', fontSize: 14, lineHeight: 20 },
  input: {
    backgroundColor: '#fff',
    borderColor: '#DCE6F2',
    borderRadius: 12,
    borderWidth: 1,
    color: '#263B5D',
    fontSize: 15,
    minHeight: 46,
    paddingHorizontal: 13,
  },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#9AB3D6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxChecked: { backgroundColor: c.danger, borderColor: c.danger },
  danger: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.danger,
    borderRadius: 12,
    minHeight: 48,
  },
  dangerText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  link: { color: c.primary, fontSize: 14, fontWeight: '600', textDecorationLine: 'underline', marginTop: 8 },
});
