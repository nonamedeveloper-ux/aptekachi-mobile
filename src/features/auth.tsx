import { t } from '@/i18n';
import { Brand, Icon, Screen, Segments, ui } from '@/components/design-system';
import { login, register as registerUser } from '@/api/auth';
import { ConsentCheckboxes, type ConsentValues } from '@/components/consent-checkboxes';
import { openLegal } from '@/features/legal';
import { formatUzPhone, normalizeUzPhone, UZ_PHONE_PLACEHOLDER, UZ_PHONE_PREFIX } from '@/features/phone';
import { useAppState } from '@/state/app-state';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';

export function AuthScreen(
  {
    register = false,
  }: {
    register?: boolean;
  },
) {
  const router = useRouter();
  const { expired } = useLocalSearchParams<{ expired?: string }>();

  const {
    enterDemo,
    enterAccount,
  } = useAppState();

  const [isRegister, setIsRegister] = useState(register);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [slow, setSlow] = useState(false);
  // Ikkala rozilik belgisi ham boshida belgilanmagan; tab almashganda ham qiymat saqlanadi
  const [consents, setConsents] = useState<ConsentValues>({ termsAndPrivacy: false, healthData: false });
  const [previousRegister, setPreviousRegister] = useState(register);
  if (previousRegister !== register) {
    setPreviousRegister(register);
    setIsRegister(register);
  }

  const toggleTab = (toRegister: boolean) => {
    if (toRegister === isRegister) return;
    setIsRegister(toRegister);
    setError('');

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.history.replaceState(null, '', toRegister ? '/register' : '/login');
    }
  };

  const submit = async () => {
    if (isRegister && !name.trim()) {
      setError(t('Ism va familiyangizni kiriting.'));
      return;
    }
    const phone = normalizeUzPhone(contact);
    if (!phone) {
      setError(t('Telefon raqamini to‘liq kiriting: +998 90 123 45 67.'));
      return;
    }
    if (password.length < 8) {
      setError(t('Parol kamida 8 belgidan iborat bo‘lsin.'));
      return;
    }
    if (isRegister && password !== confirm) {
      setError(t('Parollar mos kelmadi.'));
      return;
    }
    if (isRegister && (!consents.termsAndPrivacy || !consents.healthData)) {
      setError(t('Ro‘yxatdan o‘tish uchun ikkala rozilik belgisini belgilang.'));
      return;
    }
    setSubmitting(true);
    setError('');
    // Server uxlab qolgan bo'lsa kutish bir daqiqagacha cho'ziladi — ilova qotib qolgandek tuyulmasin.
    const slowTimer = setTimeout(() => setSlow(true), 5000);
    try {
      const user = isRegister
        ? await registerUser(phone, password, name, { termsAndPrivacy: true, healthData: true })
        : await login(phone, password);
      await enterAccount(user);
      router.replace(isRegister ? '/profile-setup' : { pathname: '/', params: { fromAuth: 'user' } });
    } catch (error) {
      setError(error instanceof Error ? error.message : t('Server bilan bog‘lanib bo‘lmadi.'));
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setSubmitting(false);
    }
  };
  return (
    <Screen>
      <Brand style={authStyles.brand} />
      <Text style={authStyles.title}>{isRegister ? t('Hisob yarating') : t('Hisobingizga kiring')}</Text>
      <Text style={authStyles.subtitle}>
        {isRegister ? t('Sog‘lig‘ingizga e’tibor berishni bugundan boshlang.') : t('Davolanish jadvalingizni davom ettiring.')}
      </Text>
      <Segments
        items={['Kirish', 'Ro‘yxatdan o‘tish']}
        value={isRegister ? 'Ro‘yxatdan o‘tish' : 'Kirish'}
        onChange={val => { if (!submitting) toggleTab(val === 'Ro‘yxatdan o‘tish'); }}
        style={{ marginTop: 20 }}
      />
      <View style={authStyles.form}>
        {isRegister && <AuthField
          label={t('Ism va familiya')}
          placeholder={t('Ismingizni kiriting')}
          value={name}
          onChangeText={setName}
          autoComplete='name' />}
        <AuthField
          label={t('Telefon raqami')}
          prefix={UZ_PHONE_PREFIX}
          placeholder={UZ_PHONE_PLACEHOLDER}
          value={contact}
          onChangeText={text => setContact(formatUzPhone(text))}
          autoCapitalize='none'
          keyboardType='phone-pad'
          textContentType='telephoneNumber'
          autoComplete='tel' />
        <AuthPasswordField label={t('Parol')} placeholder={t('Parolingizni kiriting')} value={password} onChangeText={setPassword} show={showPassword} onToggle={() => setShowPassword(value => !value)} />
        {isRegister && <AuthPasswordField label={t('Parolni tasdiqlang')} placeholder={t('Parolni qayta kiriting')} value={confirm} onChangeText={setConfirm} show={showPassword} onToggle={() => setShowPassword(value => !value)} />}
        {isRegister && <ConsentCheckboxes value={consents} onChange={setConsents} disabled={submitting} />}
        {expired === '1' && !error && <Text accessibilityRole='alert' style={ui.error}>{t('Sessiya muddati tugadi. Iltimos, qayta kiring.')}</Text>}
        {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
        {slow && <Text accessibilityLiveRegion='polite' style={authStyles.subtitle}>{t('Server ishga tushmoqda. Bu bir daqiqagacha vaqt olishi mumkin, kutib turing.')}</Text>}
        {!isRegister && <Pressable
          onPress={() => router.push('/forgot-password')}
          accessibilityRole='button'
          style={authStyles.forgotButton}>
          <Text style={authStyles.forgot}>{t('Parolni unutdingizmi?')}</Text>
        </Pressable>}
        <View style={{
          backgroundColor: '#EAF0F8',
          padding: 1,
          borderRadius: 12,
        }}>
          <Pressable accessibilityRole='button' disabled={submitting} onPress={() => { void submit(); }} style={[authStyles.primaryButton, submitting && { opacity: 0.55 }]}>
            <Text style={authStyles.primaryButtonText}>{submitting ? t('Kutilmoqda…') : isRegister ? t('Ro‘yxatdan o‘tish') : t('Kirish')}</Text>
          </Pressable>
        </View>
      </View>
      {!isRegister && <>
        <View style={authStyles.divider}>
          <View style={authStyles.dividerLine} />
          <Text style={authStyles.or}>{t('yoki')}</Text>
          <View style={authStyles.dividerLine} />
        </View>
        <View style={authStyles.socials}>
          {(['Google', 'Apple'] as const).map(provider => <View key={provider} style={authStyles.socialWrap}>
            <Pressable
              accessibilityRole='button'
              // Google va Apple orqali kirish serverda hali yo'q — tayyor bo'lguncha o'chirib qo'yilgan.
              disabled
              accessibilityState={{ disabled: true }}
              accessibilityHint={t('Tez orada')}
              style={[authStyles.socialButton, { opacity: 0.45 }]}>
              {provider === 'Google' ? <Image accessibilityLabel='Google' source={require('../../assets/images/google-logo.svg')} style={authStyles.socialIcon} contentFit='contain' /> : <FontAwesome name='apple' color='#101828' size={19} />}
              <Text style={authStyles.socialText}>{provider}</Text>
            </Pressable>
          </View>)}
        </View>
      </>}
      <Pressable
        accessibilityRole='button'
        onPress={() => {
          enterDemo();
          router.replace({
          pathname: '/',
          params: {
            fromAuth: 'demo',
          },
          });
        }}
        style={authStyles.demoButton}>
        <Text style={authStyles.demoButtonText}>{t('Namuna rejimida ko‘rish')}</Text>
      </Pressable>
      <View style={authStyles.legalLinks}>
        <Pressable accessibilityRole='link' hitSlop={6} onPress={() => { void openLegal('terms'); }}>
          <Text style={authStyles.legal}>{t('Foydalanish shartlari')}</Text>
        </Pressable>
        <Text style={authStyles.legal}>·</Text>
        <Pressable accessibilityRole='link' hitSlop={6} onPress={() => { void openLegal('privacy'); }}>
          <Text style={authStyles.legal}>{t('Maxfiylik siyosati')}</Text>
        </Pressable>
        <Text style={authStyles.legal}>·</Text>
        <Pressable accessibilityRole='link' hitSlop={6} onPress={() => router.push('/legal')}>
          <Text style={authStyles.legal}>{t('Huquqiy ma’lumotlar')}</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function AuthField(
  props: React.ComponentProps<typeof TextInput> & {
    label: string;
    prefix?: string;
  },
) {
  const { label, prefix, ...inputProps } = props;

  return (
    <View style={authStyles.field}>
      <Text style={authStyles.fieldLabel}>{label}</Text>
      {prefix ? <View style={authStyles.inputWrap}>
        <Text style={authStyles.prefix}>{prefix}</Text>
        <View style={authStyles.prefixDivider} />
        <TextInput
          accessibilityLabel={label}
          {...inputProps}
          placeholderTextColor='#9AA7B9'
          style={authStyles.inputInline} />
      </View> : <TextInput
        accessibilityLabel={label}
        {...inputProps}
        placeholderTextColor='#9AA7B9'
        style={authStyles.input} />}
    </View>
  );
}

function AuthPasswordField(
  {
    label,
    show,
    onToggle,
    ...inputProps
  }: React.ComponentProps<typeof TextInput> & {
    label: string;
    show: boolean;
    onToggle: () => void;
  },
) {
  return (
    <View style={authStyles.field}>
      <Text style={authStyles.fieldLabel}>{label}</Text>
      <View style={authStyles.inputWrap}>
        <TextInput
          accessibilityLabel={label}
          {...inputProps}
          placeholderTextColor='#9AA7B9'
          secureTextEntry={!show}
          style={authStyles.inputInline} />
        <Pressable accessibilityRole='button' accessibilityLabel={show ? t('Parolni yashirish') : t('Parolni ko‘rsatish')} onPress={onToggle} style={authStyles.eye}>
          <Icon name={show ? 'eye-off-outline' : 'eye-outline'} color='#71829D' size={15} />
        </Pressable>
      </View>
    </View>
  );
}

const authStyles = {
  brand: {
    marginBottom: 22,
  },
  title: {
    color: '#263B5D',
    fontSize: 29,
    fontWeight: '800' as const,
    lineHeight: 35,
  },
  subtitle: {
    color: '#8190A7',
    fontSize: 15,
    marginTop: 7,
  },

  form: {
    gap: 11,
    marginTop: 18,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    color: '#263B5D',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  inputWrap: {
    alignItems: 'center' as const,
    backgroundColor: '#fff',
    borderColor: '#DCE6F2',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row' as const,
    minHeight: 46,
    paddingLeft: 13,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#DCE6F2',
    borderRadius: 12,
    borderWidth: 1,
    color: '#263B5D',
    fontSize: 15,
    minHeight: 46,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  inputInline: {
    color: '#263B5D',
    flex: 1,
    fontSize: 15,
    minHeight: 44,
    paddingVertical: 10,
  },
  prefix: {
    color: '#263B5D',
    fontSize: 15,
    fontWeight: '600' as const,
  },
  prefixDivider: {
    backgroundColor: '#DCE6F2',
    height: 22,
    marginHorizontal: 10,
    width: 1,
  },
  eye: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  primaryButton: {
    alignItems: 'center' as const,
    backgroundColor: '#347FE7',
    borderRadius: 12,
    justifyContent: 'center' as const,
    minHeight: 46,
    marginTop: 3,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700' as const,
  },
  forgotButton: {
    alignSelf: 'flex-end' as const,
    paddingVertical: 1,
  },
  forgot: {
    color: '#347FE7',
    fontSize: 14,
  },
  divider: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    marginVertical: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#DCE6F2',
  },
  or: {
    color: '#9AA7B9',
    fontSize: 13,
    textAlign: 'center' as const,
  },
  socials: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  socialWrap: {
    flex: 1,
  },
  socialButton: {
    alignItems: 'center' as const,
    backgroundColor: '#fff',
    borderColor: '#DCE6F2',
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row' as const,
    gap: 8,
    minHeight: 48,
    justifyContent: 'center' as const,
  },
  socialText: {
    color: '#263B5D',
    fontSize: 15,
    fontWeight: '600' as const,
  },
  socialIcon: {
    height: 20,
    width: 20,
  },
  legalLinks: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'center' as const,
    columnGap: 8,
    marginTop: 14,
  },
  legal: {
    color: '#71829D',
    fontSize: 12,
    lineHeight: 18,
    textDecorationLine: 'underline' as const,
    textAlign: 'center' as const,
  },
  demoButton: {
    alignItems: 'center' as const,
    backgroundColor: '#fff',
    borderColor: '#AFCDF8',
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: 'center' as const,
    marginTop: 14,
  },
  demoButtonText: {
    color: '#347FE7',
    fontSize: 15,
    fontWeight: '600' as const,
  },
};
