import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type PropsWithChildren, type ReactNode } from 'react';

import {
    Animated,
    Easing,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    type ImageStyle,
    type StyleProp,
    type TextInputProps,
    type ViewStyle,
} from 'react-native';

import { artwork, palette as c } from '@/constants/design';
import { SafeAreaView } from 'react-native-safe-area-context';
export type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export function Icon(
  {
    name,
    color = c.primary,
    size = 22,
  }: {
    name: IconName;
    color?: string;
    size?: number;
  },
) {
  return <MaterialCommunityIcons name={name} color={color} size={size} />;
}

export function Screen(
  {
    children,
    dark = false,
  }: PropsWithChildren<{
    dark?: boolean;
  }>,
) {
  return (
    <SafeAreaView
      style={[ui.safe, dark && {
        backgroundColor: c.ink,
      }]}
      edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={ui.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps='handled'
          contentContainerStyle={[ui.screen, dark && {
            backgroundColor: c.ink,
          }]}>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Card(
  {
    children,
    style,
  }: PropsWithChildren<{
    style?: StyleProp<ViewStyle>;
  }>,
) {
  return (
    <View style={[ui.card, style]}>
      {children}
    </View>
  );
}

export function Heading(
  {
    title,
    subtitle,
    back = false,
    action,
  }: {
    title: string;
    subtitle?: string;
    back?: boolean;
    action?: ReactNode;
  },
) {
  const router = useRouter();

  return (
    <View style={ui.header}>
      {back && <IconButton
        icon='arrow-left'
        label='Orqaga'
        onPress={() => router.canGoBack() ? router.back() : router.replace('/home')} />}
      <View style={ui.flex}>
        <Text style={ui.title}>{title}</Text>
        {subtitle && <Text style={ui.muted}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

export function IconButton(
  {
    icon,
    label,
    onPress,
  }: {
    icon: IconName;
    label: string;
    onPress: () => void;
  },
) {
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityLabel={label}
      onPress={onPress}
      style={(
        {
          pressed,
        },
      ) => [ui.iconButton, pressed && ui.pressed]}>
      <Icon name={icon} />
    </Pressable>
  );
}

export function Button(
  {
    title,
    onPress,
    secondary = false,
    disabled = false,
    icon,
  }: {
    title: string;
    onPress: () => void;
    secondary?: boolean;
    disabled?: boolean;
    icon?: IconName;
  },
) {
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityState={{
        disabled,
      }}
      disabled={disabled}
      onPress={onPress}
      style={(
        {
          pressed,
        },
      ) => [ui.button, secondary && ui.secondaryButton, disabled && {
        opacity: 0.45,
      }, pressed && ui.pressed]}>
      {icon && <Icon name={icon} color={secondary ? c.primary : '#fff'} />}
      <Text
        style={[ui.buttonText, secondary && {
          color: c.primary,
        }]}>{title}</Text>
    </Pressable>
  );
}

export function Field(
  {
    label,
    error,
    suffix,
    ...props
  }: TextInputProps & {
    label: string;
    error?: string;
    suffix?: string;
  },
) {
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <View
        style={[ui.inputWrap, error && {
          borderColor: c.danger,
        }]}>
        <TextInput accessibilityLabel={label} placeholderTextColor={c.muted} style={ui.input} {...props} />
        {suffix && <Text style={ui.muted}>{suffix}</Text>}
      </View>
      {error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
    </View>
  );
}

export function PasswordField(
  {
    label,
    ...props
  }: TextInputProps & {
    label: string;
  },
) {
  const [show, setShow] = useState(false);

  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <View style={ui.inputWrap}>
        <TextInput
          accessibilityLabel={label}
          placeholder='Kamida 8 belgi'
          placeholderTextColor={c.muted}
          autoCapitalize='none'
          secureTextEntry={!show}
          style={ui.input}
          {...props} />
        <Pressable
          accessibilityRole='button'
          accessibilityLabel={show ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
          onPress={() => setShow(!show)}
          style={ui.eye}>
          <Icon name={show ? 'eye-off-outline' : 'eye-outline'} color={c.muted} size={20} />
        </Pressable>
      </View>
    </View>
  );
}

export function Search(
  {
    value,
    onChangeText,
    placeholder = 'Dori nomi bo‘yicha qidiring...',
  }: {
    value: string;
    onChangeText: (value: string) => void;
    placeholder?: string;
  },
) {
  return (
    <View style={ui.inputWrap}>
      <Icon name='magnify' color={c.muted} />
      <TextInput
        accessibilityLabel={placeholder}
        style={ui.input}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        value={value}
        onChangeText={onChangeText} />
      {value.length > 0 && <Pressable
        accessibilityRole='button'
        accessibilityLabel='Qidiruvni tozalash'
        onPress={() => onChangeText('')}
        style={ui.eye}>
        <Icon name='close' size={18} />
      </Pressable>}
    </View>
  );
}

export function Segments(
  {
    items,
    value,
    onChange,
    style,
  }: {
    items: string[];
    value: string;
    onChange: (value: string) => void;
    style?: StyleProp<ViewStyle>;
  },
) {
  const [containerWidth, setContainerWidth] = useState(0);
  const activeIndex = Math.max(0, items.indexOf(value));
  const animIndex = useRef(new Animated.Value(activeIndex)).current;

  useEffect(() => {
    Animated.timing(animIndex, {
      toValue: activeIndex,
      duration: 280,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      useNativeDriver: true,
    }).start();
  }, [activeIndex, animIndex]);

  const n = items.length;
  const gap = 4;
  const padding = 4;
  const itemWidth = containerWidth > 0 ? (containerWidth - padding * 2 - (n - 1) * gap) / n : 0;
  const step = itemWidth + gap;
  const inputRange = items.length > 1 ? items.map((_, i) => i) : [0, 1];
  const outputRange = items.length > 1 ? items.map((_, i) => i * step) : [0, 0];

  return (
    <View
      onLayout={e => setContainerWidth(e.nativeEvent.layout.width)}
      style={[ui.segments, style]}>
      {itemWidth > 0 && (
        <Animated.View
          pointerEvents='none'
          style={[
            ui.segmentThumb,
            {
              width: itemWidth,
              transform: [
                {
                  translateX: animIndex.interpolate({
                    inputRange,
                    outputRange,
                  }),
                },
              ],
            },
          ]}
        />
      )}
      {items.map(item => {
        const isSelected = item === value;
        return (
          <Pressable
            key={item}
            accessibilityRole='tab'
            accessibilityState={{
              selected: isSelected,
            }}
            onPress={() => onChange(item)}
            style={ui.segment}>
            <Text
              style={[
                ui.segmentText,
                isSelected && ui.segmentTextActive,
              ]}>
              {item}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Section(
  {
    title,
    action,
    onPress,
  }: {
    title: string;
    action?: string;
    onPress?: () => void;
  },
) {
  return (
    <View style={ui.section}>
      <Text style={ui.sectionTitle}>{title}</Text>
      {action && <Pressable
        accessibilityRole='button'
        onPress={onPress}
        style={{
          paddingVertical: 10,
        }}>
        <Text style={ui.link}>{action}›</Text>
      </Pressable>}
    </View>
  );
}

export function Row(
  {
    title,
    subtitle,
    icon,
    onPress,
    color = c.primary,
    image,
  }: {
    title: string;
    subtitle?: string;
    icon?: IconName;
    onPress?: () => void;
    color?: string;
    image?: number;
  },
) {
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={ui.menuRow}>
      {image ? <Image source={image} style={ui.rowImage} contentFit='contain' /> : icon ? <View
        style={[ui.iconTile, {
          backgroundColor: color + '18',
        }]}>
        <Icon name={icon} color={color} />
      </View> : null}
      <View style={ui.flex}>
        <Text style={ui.label}>{title}</Text>
        {subtitle && <Text style={ui.muted}>{subtitle}</Text>}
      </View>
      {onPress && <Icon name='chevron-right' color={c.muted} />}
    </Pressable>
  );
}

export function Empty(
  {
    title,
    subtitle,
  }: {
    title: string;
    subtitle?: string;
  },
) {
  return (
    <Card
      style={{
        alignItems: 'center',
        paddingVertical: 32,
      }}>
      <Icon name='clipboard-text-outline' size={36} />
      <Text style={ui.sectionTitle}>{title}</Text>
      {subtitle && <Text
        style={[ui.muted, {
          textAlign: 'center',
        }]}>{subtitle}</Text>}
    </Card>
  );
}

export function DemoNote(
  {
    text = 'Namuna rejimi · ma’lumotlar ushbu seans uchun',
  }: {
    text?: string;
  },
) {
  return <Text style={ui.demo}>{text}</Text>;
}

export function MedicineToast(
  {
    visible,
    title,
    message,
    tone = 'info',
    onHide,
  }: {
    visible: boolean;
    title: string;
    message: string;
    tone?: 'info' | 'success' | 'danger';
    onHide: () => void;
  },
) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      Animated.timing(progress, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start();
      return;
    }

    Animated.spring(progress, {
      toValue: 1,
      friction: 8,
      tension: 65,
      useNativeDriver: true,
    }).start();

    const timeout = setTimeout(onHide, 3200);
    return () => clearTimeout(timeout);
  }, [onHide, progress, visible]);

  if (!visible) return null;

  const toneColor = tone === 'success' ? c.success : tone === 'danger' ? c.danger : c.primary;
  const icon = tone === 'success' ? 'check-circle' : tone === 'danger' ? 'alert-circle' : 'pill';

  return (
    <Animated.View style={[toastStyles.container, {
      borderLeftColor: toneColor,
      opacity: progress,
      transform: [{
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-18, 0],
        }),
      }],
    }]}>
      <View style={[toastStyles.icon, { backgroundColor: toneColor + '18' }]}>
        <Icon name={icon} color={toneColor} size={21} />
      </View>
      <View style={ui.flex}>
        <Text style={toastStyles.title}>{title}</Text>
        <Text style={toastStyles.message}>{message}</Text>
      </View>
      <Pressable accessibilityRole='button' accessibilityLabel='Bildirishnomani yopish' onPress={onHide} style={toastStyles.close}>
        <Icon name='close' color={c.muted} size={17} />
      </Pressable>
    </Animated.View>
  );
}

const toastStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderLeftWidth: 4,
    borderRadius: 16,
    boxShadow: '0px 8px 20px rgba(38,50,72,0.12)',
    flexDirection: 'row',
    gap: 11,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 11,
    width: '100%',
    zIndex: 10,
  },
  icon: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  title: {
    color: c.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  message: {
    color: c.muted,
    fontSize: 11,
    marginTop: 2,
  },
  close: {
    padding: 5,
  },
});

export function Logo(
  {
    size = 40,
    style,
  }: {
    size?: number;
    style?: StyleProp<ImageStyle>;
  },
) {
  return (
    <Image
      source={artwork.logo}
      accessibilityLabel='Aptekachi logotipi'
      style={[{ width: size, height: size }, style]}
      contentFit='contain' />
  );
}

export function Brand(
  {
    size = 36,
    subtitle,
    style,
  }: {
    size?: number;
    subtitle?: string;
    style?: StyleProp<ViewStyle>;
  } = {},
) {
  return (
    <View style={[ui.brand, style]}>
      <Logo size={size} />
      <View style={{ justifyContent: 'center' }}>
        <Text style={ui.brandName}>Aptekachi</Text>
        {subtitle ? <Text style={ui.brandSub}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

export const ui = StyleSheet.create({
  flex: {
    flex: 1,
  },

  safe: {
    flex: 1,
    backgroundColor: c.background,
  },

  screen: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: 20,
    paddingBottom: 28,
    gap: 16,
  },

  card: {
    backgroundColor: c.card,
    borderRadius: 20,
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    boxShadow: '4px 5px 12px rgba(38,50,72,0.08), -3px -3px 9px rgba(255,255,255,0.9)',
  },

  title: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: '700',
    color: c.ink,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: c.ink,
  },

  muted: {
    fontSize: 12,
    lineHeight: 19,
    color: c.muted,
  },

  label: {
    fontSize: 14,
    fontWeight: '500',
    color: c.ink,
    lineHeight: 21,
  },

  link: {
    fontSize: 12,
    fontWeight: '600',
    color: c.primary,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 6,
    marginTop: 8,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  brandName: {
    color: c.primary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  brandSub: {
    color: c.muted,
    fontSize: 11,
    marginTop: 1,
  },

  button: {
    minHeight: 48,
    backgroundColor: c.primary,
    borderRadius: 13,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    boxShadow: '0px 4px 8px rgba(52,127,231,0.2)',
  },

  buttonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },

  secondaryButton: {
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
    boxShadow: 'none',
  },

  pressed: {
    opacity: 0.7,
  },

  field: {
    gap: 7,
  },

  inputWrap: {
    minHeight: 50,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.card,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: c.ink,
    paddingVertical: 13,
    minWidth: 0,
  },

  eye: {
    padding: 10,
  },

  error: {
    color: c.danger,
    fontSize: 12,
    lineHeight: 18,
  },

  iconButton: {
    height: 44,
    width: 44,
    borderRadius: 14,
    backgroundColor: c.card,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  segments: {
    flexDirection: 'row',
    backgroundColor: '#DDE6F1',
    borderRadius: 14,
    padding: 4,
    gap: 4,
    position: 'relative',
  },

  segmentThumb: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    backgroundColor: c.primary,
    borderRadius: 11,
    boxShadow: '0px 2px 8px rgba(52, 127, 231, 0.28)',
    elevation: 3,
  },

  segment: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 11,
    zIndex: 1,
  },

  segmentActive: {
    backgroundColor: c.primary,
  },

  segmentText: {
    fontSize: 12,
    color: '#606E80',
    fontWeight: '600',
    textAlign: 'center',
  },

  segmentTextActive: {
    color: '#fff',
    fontWeight: '700',
  },

  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  menuRow: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    backgroundColor: c.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#fff',
  },

  rowImage: {
    width: 45,
    height: 45,
  },

  demo: {
    fontSize: 10,
    color: c.muted,
    textAlign: 'center',
    lineHeight: 16,
  },
});
