import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LanguageFlag } from '@/components/language-flag';
import { LANGUAGES, t } from '@/i18n';
import { useLanguage } from '@/i18n/use-language';
import { artwork, palette } from '@/constants/design';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Welcome() {
  const router = useRouter();
  const language = useLanguage();
  const languageLabel = LANGUAGES.find(item => item.id === language)?.label ?? '';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <Image
        accessibilityIgnoresInvertColors
        source={require('../../assets/images/welcome_page_gradient_image.png')}
        style={styles.gradient}
        contentFit='fill' />

      <View style={styles.content}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t('Ilova tili')}
            accessibilityHint={languageLabel}
            onPress={() => router.push({ pathname: '/language', params: { next: 'back' } })}
            style={({ pressed }) => [styles.languageChip, pressed && styles.pressed]}>
            <LanguageFlag language={language} width={26} />
            <Text style={styles.languageChipText}>{languageLabel}</Text>
            <MaterialCommunityIcons name='chevron-down' size={18} color='#5B6E89' />
          </Pressable>
        </View>
        <View style={styles.hero}>
          <Image
            accessibilityLabel={t('Aptekachi logotipi')}
            source={artwork.logo}
            style={styles.logo}
            contentFit='contain' />
          <Text style={styles.title}>{t('Aptekachi')}</Text>
          <Text style={styles.subtitle}>
            {t('Dorilaringiz tartibda.')}{`\n`}{t('Ko‘nglingiz xotirjam.')}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.indicators} accessibilityLabel={t('{1}-bosqich, jami {2} bosqich', 1, 2)}>
            <View style={[styles.dot, styles.activeDot]} />
            <View style={[styles.dot, styles.lastDot]} />
          </View>
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t('Davom etish')}
            onPress={() => router.replace('/welcome_2')}
            style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}>
            <Text style={styles.startButtonText}>{t('Davom etish →')}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  gradient: {
    position: 'absolute',
    right: 0,
    bottom: 100,
    left: 0,
    width: '100%',
    height: 240,
    opacity: 0.72,
  },
  topBar: {
    width: '100%',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  languageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingLeft: 8,
    paddingRight: 10,
    borderRadius: 22,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DAE5F3',
    shadowColor: '#1D3B66',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  languageChipText: {
    color: '#203452',
    fontSize: 14,
    fontWeight: '700',
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    width: '100%',
    paddingTop: 18,
  },
  logo: {
    width: 108,
    height: 108,
    marginBottom: 24,
  },
  title: {
    color: '#203452',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1.2,
    lineHeight: 50,
  },
  subtitle: {
    marginTop: 22,
    color: '#70829D',
    fontSize: 25,
    fontWeight: '400',
    lineHeight: 39,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    width: '100%',
    paddingBottom: 48,
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 27,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#A9C5EA',
  },
  activeDot: {
    backgroundColor: palette.primary,
  },
  lastDot: {
    backgroundColor: '#D6E3F3',
  },
  startButton: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 15,
    justifyContent: 'center',
    minHeight: 55,
    width: '100%',
  },
  pressed: {
    opacity: 0.8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
