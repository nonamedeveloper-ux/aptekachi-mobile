import { Brand, Icon, Screen, Segments, ui } from '@/components/design-system';
import { useAppState } from '@/state/app-state';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { validContact } from './validation';

export function AuthScreen(
  {
    register = false,
  }: {
    register?: boolean;
  },
) {
  const router = useRouter();

  const {
    setProfile,
  } = useAppState();

  const [isRegister, setIsRegister] = useState(register);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    setIsRegister(register);
  }, [register]);

  const toggleTab = (toRegister: boolean) => {
    if (toRegister === isRegister) return;
    setIsRegister(toRegister);
    setError('');

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.history.replaceState(null, '', toRegister ? '/register' : '/login');
    }
  };

  const submit = () => {
    if (isRegister && !name.trim()) {
      setError('Ism va familiyangizni kiriting.');
      return;
    }

    if (!validContact(contact)) {
      setError('To‘g‘ri email yoki telefon raqamini kiriting.');
      return;
    }

    if (password.length < 8) {
      setError('Parol kamida 8 belgidan iborat bo‘lsin.');
      return;
    }

    if (isRegister && password !== confirm) {
      setError('Parollar mos kelmadi.');
      return;
    }

    setError('');

    setProfile(p => ({
      ...p,
      name: name.trim() || p.name,
      contact: contact.trim(),
    }));

    router.replace(isRegister ? '/profile-setup' : {
      pathname: '/',
      params: {
        fromAuth: 'user',
      },
    });
  };

  return (
    <Screen>
      <Brand style={authStyles.brand} />
      <Text style={authStyles.title}>{isRegister ? 'Hisob yarating' : 'Hisobingizga kiring'}</Text>
      <Text style={authStyles.subtitle}>
        {isRegister ? 'Sog‘lig‘ingizga e\'tibor berishni bugundan boshlang.' : 'Davolanish jadvalingizni davom ettiring.'}
      </Text>
      <Segments
        items={['Kirish', 'Ro‘yxatdan o‘tish']}
        value={isRegister ? 'Ro‘yxatdan o‘tish' : 'Kirish'}
        onChange={val => toggleTab(val === 'Ro‘yxatdan o‘tish')}
        style={{ marginTop: 20 }}
      />
      <View style={authStyles.form}>
        {isRegister && <AuthField
          label='Ism va familiya'
          placeholder='Ismingizni kiriting'
          value={name}
          onChangeText={setName}
          autoComplete='name' />}
        <AuthField
          label='Email yoki telefon'
          placeholder='Email yoki +998 telefon raqami'
          value={contact}
          onChangeText={setContact}
          autoCapitalize='none'
          autoComplete='email' />
        <AuthPasswordField label='Parol' placeholder='Parolingizni kiriting' value={password} onChangeText={setPassword} show={showPassword} onToggle={() => setShowPassword(value => !value)} />
        {isRegister && <AuthPasswordField label='Parolni tasdiqlang' value={confirm} onChangeText={setConfirm} show={showPassword} onToggle={() => setShowPassword(value => !value)} />}
        {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
        {!isRegister && <Pressable
          onPress={() => router.push('/forgot-password')}
          accessibilityRole='button'
          style={authStyles.forgotButton}>
          <Text style={authStyles.forgot}>Parolni unutdingizmi?</Text>
        </Pressable>}
        <View style={{
          backgroundColor: '#EAF0F8',
          padding: 1,
          borderRadius: 12,
        }}>
          <Pressable accessibilityRole='button' onPress={submit} style={authStyles.primaryButton}>
            <Text style={authStyles.primaryButtonText}>{isRegister ? 'Ro‘yxatdan o‘tish' : 'Kirish'}</Text>
          </Pressable>
        </View>
        {isRegister && <Text style={authStyles.terms}>Ro‘yxatdan o‘tish orqali foydalanish shartlariga rozilik bildirasiz.</Text>}
      </View>
      {!isRegister && <>
        <View style={authStyles.divider}>
          <View style={authStyles.dividerLine} />
          <Text style={authStyles.or}>yoki</Text>
          <View style={authStyles.dividerLine} />
        </View>
        <View style={authStyles.socials}>
          {(['Google', 'Apple'] as const).map(provider => <View key={provider} style={authStyles.socialWrap}>
            <Pressable
              accessibilityRole='button'
              onPress={() => setNotice(provider + ' orqali kirish hozircha mavjud emas. Namuna rejimida davom etishingiz mumkin.')}
              style={authStyles.socialButton}>
              {provider === 'Google' ? <Image accessibilityLabel='Google' source={require('../../assets/images/google-logo.svg')} style={authStyles.socialIcon} contentFit='contain' /> : <FontAwesome name='apple' color='#101828' size={19} />}
              <Text style={authStyles.socialText}>{provider}</Text>
            </Pressable>
          </View>)}
        </View>
        {!!notice && <Text accessibilityRole='alert' style={authStyles.notice}>{notice}</Text>}
      </>}
      <Pressable
        accessibilityRole='button'
        onPress={() => router.replace({
          pathname: '/',
          params: {
            fromAuth: 'demo',
          },
        })}
        style={authStyles.demoButton}>
        <Text style={authStyles.demoButtonText}>Namuna rejimida ko‘rish</Text>
      </Pressable>
      {!register && <Text style={authStyles.legal}>Davom etish orqali Foydalanish shartlari va{`\n`}Maxfiylik siyosatiga rozilik bildirasiz.</Text>}
    </Screen>
  );
}

function AuthField(
  props: React.ComponentProps<typeof TextInput> & {
    label: string;
  },
) {
  const { label, ...inputProps } = props;

  return (
    <View style={authStyles.field}>
      <Text style={authStyles.fieldLabel}>{label}</Text>
      <TextInput
        {...inputProps}
        placeholderTextColor='#9AA7B9'
        style={authStyles.input} />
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
          {...inputProps}
          placeholderTextColor='#9AA7B9'
          secureTextEntry={!show}
          style={authStyles.inputInline} />
        <Pressable accessibilityRole='button' accessibilityLabel={show ? 'Parolni yashirish' : 'Parolni ko‘rsatish'} onPress={onToggle} style={authStyles.eye}>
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
  terms: {
    color: '#9AA6B4',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center' as const,
    marginTop: 10,
  },
  notice: {
    color: '#8190A7',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center' as const,
  },
  legal: {
    color: '#9AA7B9',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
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
