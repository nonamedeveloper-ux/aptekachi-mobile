import { t } from '@/i18n';
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  useEffect,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type ImageStyle,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { artwork, palette as c } from "@/constants/design";
import { useAppState } from "@/state/app-state";
import { SafeAreaView } from "react-native-safe-area-context";
export type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export function Icon({
  name,
  color = c.primary,
  size = 22,
}: {
  name: IconName;
  color?: string;
  size?: number;
}) {
  return <MaterialCommunityIcons name={name} color={color} size={size} />;
}

export function Badge({
  text,
  color = c.warning,
}: {
  text: string;
  color?: string;
}) {
  return (
    <View
      style={[
        ui.badge,
        {
          backgroundColor: color,
        },
      ]}
    >
      <Text style={ui.badgeText}>{text}</Text>
    </View>
  );
}

export function Screen({
  children,
  dark = false,
}: PropsWithChildren<{
  dark?: boolean;
}>) {
  return (
    <SafeAreaView
      style={[
        ui.safe,
        dark && {
          backgroundColor: c.ink,
        },
      ]}
      edges={["top", "left", "right", "bottom"]}
    >
      <KeyboardAwareScrollView
        style={ui.flex}
        bottomOffset={24}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          ui.screen,
          dark && {
            backgroundColor: c.ink,
          },
        ]}
      >
        {children}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

export function Card({
  children,
  style,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>) {
  return <View style={[ui.card, style]}>{children}</View>;
}

export function Heading({
  title,
  subtitle,
  back = false,
  action,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  action?: ReactNode;
}) {
  const router = useRouter();

  return (
    <View style={ui.header}>
      {back && (
        <IconButton
          icon="arrow-left"
          label={t('Orqaga')}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/home")
          }
        />
      )}
      <View style={ui.flex}>
        <Text style={ui.title}>{title}</Text>
        {subtitle && <Text style={ui.muted}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [ui.iconButton, pressed && ui.pressed]}
    >
      <Icon name={icon} />
    </Pressable>
  );
}

export function Button({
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
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{
        disabled,
      }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        secondary && ui.secondaryButton,
        disabled && {
          opacity: 0.45,
        },
        pressed && ui.pressed,
      ]}
    >
      {icon && <Icon name={icon} color={secondary ? c.primary : "#fff"} />}
      <Text
        style={[
          ui.buttonText,
          secondary && {
            color: c.primary,
          },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  error,
  suffix,
  prefix,
  ...props
}: TextInputProps & {
  label: string;
  error?: string;
  suffix?: string;
  prefix?: string;
}) {
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <View
        style={[
          ui.inputWrap,
          error && {
            borderColor: c.danger,
          },
        ]}
      >
        {prefix && (
          <Text style={[ui.label, { marginRight: 10 }]}>{prefix}</Text>
        )}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={c.muted}
          style={ui.input}
          {...props}
        />
        {suffix &&<Text style={ui.muted}>{suffix}</Text>}
      </View>
      {error && (
        <Text accessibilityRole="alert" style={ui.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

export function PasswordField({
  label,
  ...props
}: TextInputProps & {
  label: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <View style={ui.inputWrap}>
        <TextInput
          accessibilityLabel={label}
          placeholder={t('Kamida 8 belgi')}
          placeholderTextColor={c.muted}
          autoCapitalize="none"
          secureTextEntry={!show}
          style={ui.input}
          {...props}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={show ? t('Parolni yashirish') : t('Parolni ko‘rsatish')}
          onPress={() => setShow(!show)}
          style={ui.eye}
        >
          <Icon
            name={show ? "eye-off-outline" : "eye-outline"}
            color={c.muted}
            size={20}
          />
        </Pressable>
      </View>
    </View>
  );
}

export function Search({
  value,
  onChangeText,
  placeholder = t('Dori nomi bo‘yicha qidiring...'),
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={ui.inputWrap}>
      <Icon name="magnify" color={c.muted} />
      <TextInput
        accessibilityLabel={placeholder}
        style={ui.input}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        value={value}
        onChangeText={onChangeText}
      />
      {value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Qidiruvni tozalash')}
          onPress={() => onChangeText("")}
          style={ui.eye}
        >
          <Icon name="close" size={18} />
        </Pressable>
      )}
    </View>
  );
}

export function Segments({
  items,
  value,
  onChange,
  style,
  disabledItems,
  icons,
}: {
  items: string[];
  value: string;
  onChange: (value: string) => void;
  style?: StyleProp<ViewStyle>;
  disabledItems?: string[];
  /** Har bir band uchun ixtiyoriy ikonka (bandlar tartibida). Berilmasa, faqat matn. */
  icons?: IconName[];
}) {
  const [containerWidth, setContainerWidth] = useState(0);
  const activeIndex = Math.max(0, items.indexOf(value));
  const [animIndex] = useState(() => new Animated.Value(activeIndex));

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
  const itemWidth =
    containerWidth > 0 ? (containerWidth - padding * 2 - (n - 1) * gap) / n : 0;
  const step = itemWidth + gap;
  const inputRange = items.length > 1 ? items.map((_, i) => i) : [0, 1];
  const outputRange = items.length > 1 ? items.map((_, i) => i * step) : [0, 0];

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      style={[ui.segments, style]}
    >
      {itemWidth > 0 && (
        <Animated.View
          pointerEvents="none"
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
      {items.map((item, index) => {
        const isSelected = item === value;
        const isDisabled = disabledItems?.includes(item) ?? false;
        const icon = icons?.[index];

        return (
          <Pressable
            key={item}
            disabled={isDisabled}
            accessibilityRole="tab"
            accessibilityState={{
              selected: isSelected,
              disabled: isDisabled,
            }}
            onPress={() => onChange(item)}
            style={[ui.segment, isDisabled && ui.segmentDisabled]}
          >
            <View style={ui.segmentInner}>
              {icon && (
                <Icon
                  name={icon}
                  size={17}
                  color={isSelected ? "#fff" : "#606E80"}
                />
              )}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={[ui.segmentText, isSelected && ui.segmentTextActive]}
              >
                {t(item)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  format,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  label?: string;
}) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <View style={ui.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? t('{1}ni kamaytirish', label) : t('Kamaytirish')}
        disabled={atMin}
        onPress={() => onChange(clamp(value - step))}
        style={({ pressed }) => [
          ui.stepperButton,
          atMin && ui.stepperButtonDisabled,
          pressed && ui.pressed,
        ]}
      >
        <Icon name="minus" size={18} color={atMin ? c.muted : c.primary} />
      </Pressable>
      <Text style={ui.stepperValue}>
        {format ? format(value) : String(value)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? t('{1}ni oshirish', label) : t('Oshirish')}
        disabled={atMax}
        onPress={() => onChange(clamp(value + step))}
        style={({ pressed }) => [
          ui.stepperButton,
          atMax && ui.stepperButtonDisabled,
          pressed && ui.pressed,
        ]}
      >
        <Icon name="plus" size={18} color={atMax ? c.muted : c.primary} />
      </Pressable>
    </View>
  );
}

const weekdays: {
  label: string;
  value: number;
}[] = [
  {
    label: "Du",
    value: 1,
  },
  {
    label: "Se",
    value: 2,
  },
  {
    label: "Chor",
    value: 3,
  },
  {
    label: "Pay",
    value: 4,
  },
  {
    label: "Ju",
    value: 5,
  },
  {
    label: "Sha",
    value: 6,
  },
  {
    label: "Ya",
    value: 0,
  },
];

export function WeekdayPicker({
  selected,
  onChange,
}: {
  selected: number[];
  onChange: (days: number[]) => void;
}) {
  const allSelected = selected.length === 7;

  const toggleDay = (day: number) =>
    onChange(
      selected.includes(day)
        ? selected.filter((d) => d !== day)
        : [...selected, day].sort(),
    );

  const toggleAll = () =>
    onChange(allSelected ? [] : weekdays.map((day) => day.value));

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {weekdays.map((day) => {
          const isOn = selected.includes(day.value);

          return (
            <Pressable
              key={day.value}
              accessibilityRole="button"
              accessibilityState={{ selected: isOn }}
              accessibilityLabel={t(day.label)}
              onPress={() => toggleDay(day.value)}
              style={[ui.weekdayChip, isOn && ui.weekdayChipActive]}
            >
              <Text
                style={[ui.weekdayChipText, isOn && ui.weekdayChipTextActive]}
              >
                {t(day.label)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={toggleAll}
        style={{ alignSelf: "flex-start" }}
      >
        <Text style={ui.link}>{allSelected ? t('Hech biri') : t('Har kuni')}</Text>
      </Pressable>
    </View>
  );
}

export function Section({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={ui.section}>
      <Text style={ui.sectionTitle}>{title}</Text>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={{
            paddingVertical: 10,
          }}
        >
          <Text style={ui.link}>{action}›</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Row({
  title,
  subtitle,
  icon,
  onPress,
  color = c.primary,
  image,
  soon = false,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  onPress?: () => void;
  color?: string;
  image?: number;
  /** Bo'lim hali tayyor emas: o'chirilgan holatda "Tez orada" belgisi bilan ko'rsatiladi. */
  soon?: boolean;
}) {
  const active = !!onPress && !soon;

  return (
    <Pressable
      disabled={!active}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={soon ? { disabled: true } : undefined}
      accessibilityHint={soon ? t('Tez orada') : undefined}
      onPress={onPress}
      style={[ui.menuRow, soon && { opacity: 0.6 }]}
    >
      {image ? (
        <Image source={image} style={ui.rowImage} contentFit="contain" />
      ) : icon ? (
        <View
          style={[
            ui.iconTile,
            {
              backgroundColor: color + "18",
            },
          ]}
        >
          <Icon name={icon} color={color} />
        </View>
      ) : null}
      <View style={ui.flex}>
        <Text style={ui.label}>{title}</Text>
        {subtitle && <Text style={ui.muted}>{subtitle}</Text>}
      </View>
      {soon ? (
        <View style={ui.soonBadge}>
          <Text style={ui.soonBadgeText}>{t('Tez orada')}</Text>
        </View>
      ) : (
        active && <Icon name="chevron-right" color={c.muted} />
      )}
    </Pressable>
  );
}

export function Empty({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <Card
      style={{
        alignItems: "center",
        paddingVertical: 32,
      }}
    >
      <Icon name="clipboard-text-outline" size={36} />
      <Text style={ui.sectionTitle}>{title}</Text>
      {subtitle && (
        <Text
          style={[
            ui.muted,
            {
              textAlign: "center",
            },
          ]}
        >
          {subtitle}
        </Text>
      )}
    </Card>
  );
}

const demoNoteText = "Namuna rejimi · ma’lumotlar ushbu seans uchun";

export function DemoNote({ extra }: { extra?: string }) {
  const { mode } = useAppState();
  if (mode !== "demo") return null;

  return (
    <Text style={ui.demo}>
      {extra ? `${t(demoNoteText)}. ${extra}` : t(demoNoteText)}
    </Text>
  );
}

export function MedicineToast({
  visible,
  title,
  message,
  tone = "info",
  onHide,
}: {
  visible: boolean;
  title: string;
  message: string;
  tone?: "info" | "success" | "danger";
  onHide: () => void;
}) {
  const [progress] = useState(() => new Animated.Value(0));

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

  const toneColor =
    tone === "success" ? c.success : tone === "danger" ? c.danger : c.primary;
  const icon =
    tone === "success"
      ? "check-circle"
      : tone === "danger"
        ? "alert-circle"
        : "pill";

  return (
    <Animated.View
      style={[
        toastStyles.container,
        {
          borderLeftColor: toneColor,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [-18, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={[toastStyles.icon, { backgroundColor: toneColor + "18" }]}>
        <Icon name={icon} color={toneColor} size={21} />
      </View>
      <View style={ui.flex}>
        <Text style={toastStyles.title}>{title}</Text>
        <Text style={toastStyles.message}>{message}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Bildirishnomani yopish')}
        onPress={onHide}
        style={toastStyles.close}
      >
        <Icon name="close" color={c.muted} size={17} />
      </Pressable>
    </Animated.View>
  );
}

const toastStyles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderLeftWidth: 4,
    borderRadius: 16,
    flexDirection: "row",
    gap: 11,
    marginBottom: 4,
    paddingHorizontal: 12,
    paddingVertical: 11,
    width: "100%",
    zIndex: 10,
  },
  icon: {
    alignItems: "center",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  title: {
    color: c.ink,
    fontSize: 15,
    fontWeight: "700",
  },
  message: {
    color: c.muted,
    fontSize: 13,
    marginTop: 2,
  },
  close: {
    padding: 5,
  },
});

export function Logo({
  size = 40,
  style,
}: {
  size?: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={artwork.logo}
      accessibilityLabel={t('Aptekachi logotipi')}
      style={[{ width: size, height: size }, style]}
      contentFit="contain"
    />
  );
}

export function Brand({
  size = 36,
  subtitle,
  style,
}: {
  size?: number;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
} = {}) {
  return (
    <View style={[ui.brand, style]}>
      <Logo size={size} />
      <View style={{ justifyContent: "center" }}>
        <Text style={ui.brandName}>{t('Aptekachi')}</Text>
        {subtitle ? <Text style={ui.brandSub}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

// Yumaloq teg (status belgisi): ixtiyoriy ikonka + matn, rangga mos yumshoq fon.
export function Pill({
  text,
  icon,
  color = c.success,
}: {
  text: string;
  icon?: IconName;
  color?: string;
}) {
  return (
    <View style={[dsx.pill, { backgroundColor: color + "1F" }]}>
      {icon && <Icon name={icon} color={color} size={15} />}
      <Text style={[dsx.pillText, { color }]}>{text}</Text>
    </View>
  );
}

// Sahifa boshidagi "qahramon" kartasi: chapda rasm plitkasi, o'ngda sarlavha, izoh va ixtiyoriy status teg.
export function HeroCard({
  image,
  title,
  subtitle,
  badge,
  badgeIcon,
  badgeColor = c.success,
  tint = c.blueLight,
}: {
  image: number;
  title: string;
  subtitle?: string;
  badge?: string;
  badgeIcon?: IconName;
  badgeColor?: string;
  tint?: string;
}) {
  return (
    <View style={[dsx.hero, { backgroundColor: tint }]}>
      <View style={dsx.heroTile}>
        <Image source={image} style={dsx.heroImage} contentFit="contain" />
      </View>
      <View style={ui.flex}>
        <Text style={dsx.heroTitle} numberOfLines={2}>
          {title}
        </Text>
        {subtitle && (
          <Text style={ui.muted} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
        {badge && (
          <View style={{ alignSelf: "flex-start", marginTop: 8 }}>
            <Pill text={badge} icon={badgeIcon} color={badgeColor} />
          </View>
        )}
      </View>
    </View>
  );
}

// Ikkita ustunli to'rdagi bitta ma'lumot plitkasi: ikonka + izoh (muted) + qalin qiymat.
export function InfoTile({
  icon,
  label,
  value,
  color = c.primary,
}: {
  icon: IconName;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View style={dsx.infoTile}>
      <View style={[ui.iconTile, { backgroundColor: color + "18" }]}>
        <Icon name={icon} color={color} />
      </View>
      <Text style={dsx.infoLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={dsx.infoValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

// InfoTile'larni ikki ustunli to'rga joylaydi (telefon enida ham bir xil).
export function InfoGrid({ children }: PropsWithChildren) {
  return <View style={dsx.infoGrid}>{children}</View>;
}

// Karta-qatorida sozlamani yoqish/o'chirish: ikonka + sarlavha + holat tegi + Switch.
export function ToggleRow({
  icon,
  label,
  value,
  onValueChange,
  color = c.primary,
  onText = t('Yoqilgan'),
  offText = t('O‘chirilgan'),
}: {
  icon: IconName;
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  color?: string;
  onText?: string;
  offText?: string;
}) {
  return (
    <View style={dsx.toggleRow}>
      <View style={[ui.iconTile, { backgroundColor: color + "18" }]}>
        <Icon name={icon} color={color} />
      </View>
      <View style={ui.flex}>
        <Text style={ui.label}>{label}</Text>
        <View style={{ alignSelf: "flex-start", marginTop: 4 }}>
          <Pill
            text={value ? onText : offText}
            color={value ? c.success : c.muted}
          />
        </View>
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: c.success, false: c.border }}
      />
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
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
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
    borderColor: "#FFFFFF",
  },

  title: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: "700",
    color: c.ink,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: c.ink,
  },

  muted: {
    fontSize: 14,
    lineHeight: 21,
    color: c.muted,
  },

  label: {
    fontSize: 16,
    fontWeight: "500",
    color: c.ink,
    lineHeight: 24,
  },

  link: {
    fontSize: 14,
    fontWeight: "600",
    color: c.primary,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 6,
    marginTop: 8,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  brandName: {
    color: c.primary,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
  },

  brandSub: {
    color: c.muted,
    fontSize: 13,
    marginTop: 1,
  },

  button: {
    minHeight: 48,
    backgroundColor: c.primary,
    borderRadius: 13,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },

  secondaryButton: {
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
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
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: c.ink,
    paddingVertical: 13,
    minWidth: 0,
  },

  eye: {
    padding: 10,
  },

  error: {
    color: c.danger,
    fontSize: 14,
    lineHeight: 20,
  },

  iconButton: {
    height: 44,
    width: 44,
    borderRadius: 14,
    backgroundColor: c.card,
    alignItems: "center",
    justifyContent: "center",
  },

  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  segments: {
    flexDirection: "row",
    backgroundColor: "#DDE6F1",
    borderRadius: 14,
    padding: 4,
    gap: 4,
    position: "relative",
  },

  segmentThumb: {
    position: "absolute",
    left: 4,
    top: 4,
    bottom: 4,
    backgroundColor: c.primary,
    borderRadius: 11,
  },

  segment: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 5,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 11,
    zIndex: 1,
  },

  segmentInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  segmentDisabled: {
    opacity: 0.4,
  },

  segmentActive: {
    backgroundColor: c.primary,
  },

  segmentText: {
    fontSize: 14,
    color: "#606E80",
    fontWeight: "600",
    textAlign: "center",
  },

  segmentTextActive: {
    color: "#fff",
    fontWeight: "700",
  },

  section: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  menuRow: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    backgroundColor: c.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#fff",
  },

  soonBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: c.warning + "22",
  },

  soonBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#B57400",
  },

  rowImage: {
    width: 45,
    height: 45,
  },

  demo: {
    fontSize: 12,
    color: c.muted,
    textAlign: "center",
    lineHeight: 18,
  },

  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  stepperButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: "center",
    justifyContent: "center",
  },

  stepperButtonDisabled: {
    opacity: 0.4,
  },

  stepperValue: {
    minWidth: 34,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: c.ink,
    fontVariant: ["tabular-nums"],
  },

  weekdayChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
  },

  weekdayChipActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },

  weekdayChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: c.muted,
  },

  weekdayChipTextActive: {
    color: "#fff",
  },

  badge: {
    position: "absolute",
    top: 6,
    right: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    zIndex: 1,
  },

  badgeText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});

// Mockup asosidagi yangi primitivlar uchun stillar (Pill, HeroCard, InfoTile/Grid, ToggleRow).
const dsx = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },

  pillText: {
    fontSize: 13,
    fontWeight: "700",
  },

  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  heroTile: {
    width: 86,
    height: 86,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF80",
  },

  heroImage: {
    width: 62,
    height: 62,
  },

  heroTitle: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: "800",
    color: c.ink,
  },

  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  infoTile: {
    flexGrow: 1,
    flexBasis: "47%",
    minWidth: 150,
    backgroundColor: c.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    padding: 16,
    gap: 10,
  },

  infoLabel: {
    fontSize: 14,
    color: c.muted,
  },

  infoValue: {
    fontSize: 17,
    fontWeight: "800",
    color: c.ink,
  },

  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: c.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    padding: 16,
  },
});
