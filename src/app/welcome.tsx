import { artwork, palette } from '@/constants/design';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Welcome() {
  const router = useRouter();
  const dotAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    const animations = dotAnimations.map((value, index) => Animated.loop(
      Animated.sequence([
        Animated.delay(index * 150),
        Animated.timing(value, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 0,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.delay((2 - index) * 150),
      ]),
    ));

    animations.forEach(animation => animation.start());

    return () => animations.forEach(animation => animation.stop());
  }, [dotAnimations]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <Image
        accessibilityIgnoresInvertColors
        source={require('../../assets/images/welcome_page_gradient_image.png')}
        style={styles.gradient}
        contentFit='fill' />

      <Pressable
        accessibilityLabel='Aptekachi welcome sahifasi. Davom etish uchun bosing.'
        accessibilityRole='button'
        onPress={() => router.replace('/welcome_2')}
        style={styles.content}>
        <View style={styles.hero}>
          <Image
            accessibilityLabel='Aptekachi logotipi'
            source={artwork.logo}
            style={styles.logo}
            contentFit='contain' />
          <Text style={styles.title}>Aptekachi</Text>
          <Text style={styles.subtitle}>
            Dorilaringiz tartibda.{`\n`}Ko‘nglingiz xotirjam.
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.indicators} accessibilityLabel='1-bosqich'>
            {dotAnimations.map((animation, index) => <Animated.View
              key={index}
              style={[styles.dot, index === 0 && styles.activeDot, index === 2 && styles.lastDot, {
                transform: [{
                  translateY: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -6],
                  }),
                }],
              }]} />)}
          </View>
          <View style={styles.loadingRow} accessibilityLabel='Tayyorlanmoqda'>
            <Text style={styles.loading}>Tayyorlanmoqda...</Text>
            <ActivityIndicator
              accessibilityLabel='Yuklanmoqda'
              color={palette.primary}
              size='small' />
          </View>
        </View>
      </Pressable>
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
  loading: {
    color: '#71829D',
    fontSize: 23,
    lineHeight: 30,
  },
  loadingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
  },
});
