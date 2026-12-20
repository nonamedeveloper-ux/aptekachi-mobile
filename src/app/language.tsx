import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LanguagePicker } from '@/components/language-picker';
import { palette as c } from '@/constants/design';
import { getLanguage, t } from '@/i18n';
import { changeLanguage } from '@/i18n/use-language';

// Til tanlash ekrani: birinchi ishga tushirishda (index.tsx) va welcome ekranidagi til tugmasidan ochiladi.
// Kartochka bosilishi bilan BUTUN ekran (sarlavha, tugma) shu tilga o'tadi — foydalanuvchi tanlovini darhol ko'radi.

const BUBBLES = [
  { text: 'Uz', top: 4, left: -34, delay: 0 },
  { text: 'Ру', top: 66, left: 100, delay: 500 },
  { text: 'Qq', top: -14, left: 82, delay: 1000 },
];

export default function LanguageScreen() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();

  const finish = () => {
    changeLanguage(getLanguage()); // standart (o'zbek) tilni tanlagan bo'lsa ham saqlanadi — ekran qayta chiqmaydi
    if (next === 'back' && router.canGoBack()) router.back();
    else router.replace('/welcome');
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#F6FAFF', '#E2ECFA']} style={StyleSheet.absoluteFill} />
      <View style={[styles.blob, styles.blobTop]} />
      <View style={[styles.blob, styles.blobBottom]} />

      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} bounces={false} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <GlobeBadge />
            <Text accessibilityRole='header' style={styles.title}>{t('Tilni tanlang')}</Text>
            <Text style={styles.subtitle}>{t('Aptekachi ilovasidan qaysi tilda foydalanasiz?')}</Text>
          </View>

          {/* Kirish animatsiyasi yo'q: til almashganda ekran qayta chiziladi va har safar "sakrab" ketardi */}
          <View style={styles.options}>
            <LanguagePicker />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole='button'
            accessibilityLabel={t('Davom etish')}
            onPress={finish}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.buttonText}>{t('Davom etish')}</Text>
            <MaterialCommunityIcons name='arrow-right' size={22} color='#fff' />
          </Pressable>
          <Text style={styles.hint}>{t('Tilni keyinroq Sozlamalarda o‘zgartirishingiz mumkin.')}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

/** Yengil tebranuvchi globus va atrofida "suzib yuruvchi" til belgilari */
function GlobeBadge() {
  const sway = useSharedValue(0);
  useEffect(() => {
    sway.value = withRepeat(withSequence(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      withTiming(-1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
    ), -1, true);
  }, [sway]);
  const globeStyle = useAnimatedStyle(() => ({ transform: [{ rotate: sway.value * 8 + 'deg' }] }));

  return (
    <View style={styles.badgeArea} aria-hidden>
      <View style={styles.badgeHalo} />
      <View style={styles.badge}>
        <Animated.View style={globeStyle}>
          <MaterialCommunityIcons name='web' size={44} color={c.primary} />
        </Animated.View>
      </View>
      {BUBBLES.map(bubble => <Bubble key={bubble.text} {...bubble} />)}
    </View>
  );
}

function Bubble({ text, top, left, delay }: (typeof BUBBLES)[number]) {
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [float, delay]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -5 * float.value }], opacity: 0.75 + 0.25 * float.value }));
  return (
    <Animated.View style={[styles.bubble, { top, left }, style]}>
      <Text style={styles.bubbleText}>{text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EEF4FC' },
  safe: { flex: 1 },
  blob: { position: 'absolute', borderRadius: 999, backgroundColor: c.primary },
  blobTop: { width: 260, height: 260, top: -110, right: -90, opacity: 0.07 },
  blobBottom: { width: 220, height: 220, bottom: 60, left: -120, opacity: 0.05 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingTop: 28, paddingBottom: 24 },
  header: { alignItems: 'center', marginBottom: 34 },
  badgeArea: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  badgeHalo: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: '#fff', opacity: 0.55 },
  badge: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCE9FD',
    borderWidth: 1,
    borderColor: '#C9DCFA',
  },
  bubble: {
    position: 'absolute',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: '#1D3B66',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  bubbleText: { color: c.primary, fontSize: 12, fontWeight: '800' },
  title: { color: '#152238', fontSize: 32, fontWeight: '800', letterSpacing: -0.8, textAlign: 'center' },
  subtitle: { marginTop: 10, color: '#74839A', fontSize: 16.5, lineHeight: 24, textAlign: 'center', maxWidth: 320 },
  options: { width: '100%' },
  footer: { paddingHorizontal: 22, paddingBottom: 18, paddingTop: 8, gap: 12 },
  button: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: c.primary,
    shadowColor: c.primary,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  hint: { color: '#8A97A8', fontSize: 13, textAlign: 'center' },
});
