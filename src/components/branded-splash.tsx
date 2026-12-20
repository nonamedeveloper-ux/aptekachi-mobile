import { t } from '@/i18n';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function BrandedSplash({ onFinish }: { onFinish: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [opacity] = useState(() => new Animated.Value(1));
  const [progress] = useState(() => new Animated.Value(0));
  const size = Math.min(width * 0.3, height * 0.23, 184);
  const started = useRef(false);

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.timing(progress, {
        toValue: 1, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true,
      }),
      Animated.timing(opacity, { toValue: 0, duration: 280, useNativeDriver: true }),
    ]);
    animation.start(({ finished }) => { if (finished) onFinish(); });
    return () => animation.stop();
  }, [onFinish, opacity, progress]);

  return (
    <Animated.View
      style={[styles.overlay, { opacity }]}
      accessibilityViewIsModal
      onLayout={() => {
        if (!started.current) {
          started.current = true;
          void SplashScreen.hideAsync().catch(() => {});
        }
      }}>
      <LinearGradient colors={['#4BA4FF', '#2784F8', '#0962EC']} style={StyleSheet.absoluteFill} />
      <View style={styles.center}>
        <View style={[styles.markArea, { width: size * 1.8, height: size * 1.8 }]}>
          <View style={[styles.ring, { width: size * 1.75, height: size * 1.75, borderRadius: size }]} />
          <View style={[styles.ring, { width: size * 1.42, height: size * 1.42, borderRadius: size }]} />
          <LinearGradient
            colors={['#3DB6FF', '#218FFF', '#0760F6']}
            style={[styles.mark, { width: size, height: size, borderRadius: size * 0.27 }]}>
            <View style={[styles.cross, { width: size * 0.19, height: size * 0.51, borderRadius: size * 0.035 }]} />
            <View style={[styles.cross, { width: size * 0.51, height: size * 0.19, borderRadius: size * 0.035 }]} />
          </LinearGradient>
        </View>
        <Text style={[styles.title, { fontSize: Math.min(width * 0.105, 48) }]}>{t('Aptekachi')}</Text>
        <Text style={styles.subtitle}>{t('Sog‘lig‘ingiz doimo yoningizda')}</Text>
      </View>
      <View style={[styles.footer, { bottom: Math.max(insets.bottom + 28, height * 0.075) }]}>
        <View style={styles.track} accessibilityLabel={t('Ilova ochilmoqda')}>
          <Animated.View style={[styles.progress, {
            transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-56, 160] }) }],
          }]} />
        </View>
        <Text style={styles.tagline}>{t('YAXSHIROQ HAYOT UCHUN')}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 10000, backgroundColor: '#2784F8' },
  center: { position: 'absolute', top: '22%', width: '100%', alignItems: 'center', paddingHorizontal: 20 },
  markArea: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(190,235,255,0.18)' },
  mark: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(185,242,255,0.65)' },
  cross: { position: 'absolute', backgroundColor: '#FFFFFF' },
  title: { color: '#FFFFFF', fontWeight: '700', letterSpacing: -0.8, marginTop: -4 },
  subtitle: { color: '#C7E5FF', fontSize: 15, letterSpacing: 1.1, marginTop: 10, textAlign: 'center' },
  footer: { position: 'absolute', width: '100%', alignItems: 'center', gap: 32 },
  track: { width: 160, height: 6, borderRadius: 3, backgroundColor: 'rgba(211,239,255,0.3)', overflow: 'hidden' },
  progress: { width: 56, height: 6, borderRadius: 3, backgroundColor: '#C8EDFF' },
  tagline: { color: '#BFDDFF', fontSize: 10, letterSpacing: 2.2, textAlign: 'center' },
});
