import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

export function AnimatedIcon() {
  return (
    <Animated.View entering={FadeIn.duration(250)} style={styles.container}>
      <Image
        source={require('../../assets/images/design/logo.png')}
        accessibilityLabel='Aptekachi logotipi'
        contentFit='contain'
        style={styles.image}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 160,
    height: 160,
  },
  image: {
    width: 160,
    height: 160,
  },
});

// The native splash is configured in app.json and fades out in the root layout.
export function AnimatedSplashOverlay() {
  return null;
}
