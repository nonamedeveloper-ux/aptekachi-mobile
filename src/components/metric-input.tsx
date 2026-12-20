import { t } from '@/i18n';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native';

import { Icon, ui, type IconName } from '@/components/design-system';
import { palette as c } from '@/constants/design';

const toNumber = (value: string) => Number(value.replace(',', '.'));

const ITEM = 44;
const range = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i);
const tenths = range(0, 9);

/** Barabanli tanlagich: o'rtadagi qiymat ikki chiziq orasida, qo'shnilari xiralashadi. */
export function WheelPicker(
  {
    values,
    index,
    onIndex,
    format = String,
    width = 84,
    label,
  }: {
    values: number[];
    index: number;
    onIndex: (index: number) => void;
    format?: (value: number) => string;
    width?: number;
    label: string;
  },
) {
  const scroll = useRef<ScrollView>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [scrollY] = useState(() => new Animated.Value(index * ITEM));
  const last = values.length - 1;

  const goTo = (next: number, animated = true) => scroll.current?.scrollTo({ y: next * ITEM, animated });

  // Platformadan qat'i nazar: aylantirish to'xtagach eng yaqin qiymatga "yopishadi".
  const settle = (y: number) => {
    const next = Math.min(last, Math.max(0, Math.round(y / ITEM)));
    if (Math.abs(y - next * ITEM) > 1) goTo(next);
    if (next !== index) onIndex(next);
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y;
    scrollY.setValue(y);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => settle(y), 120);
  };

  return (
    <View
      accessible
      accessibilityRole='adjustable'
      accessibilityLabel={label}
      accessibilityValue={{ text: format(values[index]) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={event => {
        const next = Math.min(last, Math.max(0, index + (event.nativeEvent.actionName === 'increment' ? 1 : -1)));
        goTo(next);
        onIndex(next);
      }}
      style={[styles.wheel, { width }]}>
      <View pointerEvents='none' style={styles.wheelLines} />
      <Animated.ScrollView
        ref={scroll}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate='fast'
        scrollEventThrottle={16}
        contentOffset={{ x: 0, y: index * ITEM }}
        onLayout={() => goTo(index, false)}
        onScroll={onScroll}
        contentContainerStyle={{ paddingVertical: ITEM }}>
        {values.map((value, i) => {
          const inputRange = [(i - 2) * ITEM, (i - 1) * ITEM, i * ITEM, (i + 1) * ITEM, (i + 2) * ITEM];
          return (
            <Pressable key={value} onPress={() => goTo(i)} style={styles.wheelItem}>
              <Animated.Text
                style={[styles.wheelText, {
                  opacity: scrollY.interpolate({ inputRange, outputRange: [0.12, 0.28, 1, 0.28, 0.12], extrapolate: 'clamp' }),
                  transform: [{ scale: scrollY.interpolate({ inputRange, outputRange: [0.8, 0.88, 1, 0.88, 0.8], extrapolate: 'clamp' }) }],
                }]}>
                {format(value)}
              </Animated.Text>
            </Pressable>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
}

function WheelCard({ title, unit, children }: { title: string; unit: string; children: React.ReactNode }) {
  return (
    <View style={styles.wheelCard}>
      <Text style={styles.wheelTitle}>{title}</Text>
      <Text style={styles.wheelUnit}>{unit}</Text>
      <View style={styles.wheelRow}>{children}</View>
    </View>
  );
}

/** Butun sonli ko'rsatkich (yosh, bo'y) uchun baraban. */
export function NumberWheel(
  {
    title,
    unit,
    value,
    onChange,
    min,
    max,
  }: {
    title: string;
    unit: string;
    value: string;
    onChange: (value: string) => void;
    min: number;
    max: number;
  },
) {
  const values = range(min, max);
  const n = Math.round(toNumber(value));
  const index = Number.isFinite(n) ? Math.min(values.length - 1, Math.max(0, n - min)) : 0;

  return (
    <WheelCard title={title} unit={unit}>
      <WheelPicker label={`${title}, ${unit}`} values={values} index={index} onIndex={i => onChange(String(values[i]))} />
    </WheelCard>
  );
}

/** Vazn uchun ikki barabanli tanlagich: butun kg va o'ndan bir qismi (65.0). */
export function WeightWheel(
  {
    value,
    onChange,
    min = 2,
    max = 300,
  }: {
    value: string;
    onChange: (value: string) => void;
    min?: number;
    max?: number;
  },
) {
  const kgValues = range(min, max);
  const n = toNumber(value);
  const tenthsTotal = Number.isFinite(n) ? Math.round(n * 10) : min * 10;
  const kg = Math.min(max, Math.max(min, Math.floor(tenthsTotal / 10)));
  const tenth = ((tenthsTotal % 10) + 10) % 10;
  const compose = (nextKg: number, nextTenth: number) => onChange(nextTenth ? `${nextKg}.${nextTenth}` : String(nextKg));

  return (
    <WheelCard title={t('Vazningiz')} unit='kg'>
      <WheelPicker label={t('Vazn, kilogramm')} values={kgValues} index={kg - min} width={92} onIndex={i => compose(kgValues[i], tenth)} />
      <Text style={styles.wheelDot}>.</Text>
      <WheelPicker label={t('Vazn, kilogrammning o‘ndan bir qismi')} values={tenths} index={tenth} width={52} onIndex={i => compose(kg, i)} />
    </WheelCard>
  );
}

const genders: { value: string; icon: IconName; tint: string }[] = [
  { value: 'Erkak', icon: 'gender-male', tint: c.primary },
  { value: 'Ayol', icon: 'gender-female', tint: '#E5609A' },
];

export function GenderPicker(
  {
    value,
    onChange,
  }: {
    value: string;
    onChange: (value: string) => void;
  },
) {
  return (
    <View style={styles.genders}>
      {genders.map(item => {
        const active = item.value === value;
        return (
          <Pressable
            key={item.value}
            accessibilityRole='radio'
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.value)}
            style={({ pressed }) => [
              styles.gender,
              active && { borderColor: item.tint, backgroundColor: item.tint + '14' },
              pressed && ui.pressed,
            ]}>
            <View style={[styles.genderIcon, { backgroundColor: active ? item.tint : item.tint + '1A' }]}>
              <Icon name={item.icon} color={active ? '#fff' : item.tint} size={24} />
            </View>
            <Text style={[styles.genderText, active && { color: item.tint }]}>{t(item.value)}</Text>
            {active && <View style={[styles.check, { backgroundColor: item.tint }]}>
              <Icon name='check' color='#fff' size={12} />
            </View>}
          </Pressable>
        );
      })}
    </View>
  );
}

const bmiZones = [
  { max: 18.5, label: 'Vazn yetishmaydi', color: c.cyan },
  { max: 25, label: 'Me’yorda', color: c.success },
  { max: 30, label: 'Ortiqcha vazn', color: c.warning },
  { max: Infinity, label: 'Semizlik', color: c.danger },
];

/** Vazn va bo'y kiritilganda tana massasi indeksini jonli ko'rsatadi. */
export function BmiCard({ weight, height }: { weight: string; height: string }) {
  const w = toNumber(weight);
  const h = toNumber(height) / 100;
  if (!(w > 0 && h > 0.5 && h < 2.6)) return null;

  const bmi = w / (h * h);
  if (!Number.isFinite(bmi) || bmi < 8 || bmi > 70) return null;

  const zone = bmiZones.find(item => bmi < item.max) ?? bmiZones[3];
  // Shkala 15..35 oralig'ida
  const position = Math.min(1, Math.max(0, (bmi - 15) / 20));

  return (
    <View style={styles.bmi}>
      <View style={styles.bmiHead}>
        <View style={ui.flex}>
          <Text style={styles.label}>{t('Tana massasi indeksi')}</Text>
          <Text style={[styles.bmiZone, { color: zone.color }]}>{t(zone.label)}</Text>
        </View>
        <Text style={styles.bmiValue}>{bmi.toFixed(1)}</Text>
      </View>
      <View>
        <LinearGradient
          colors={[c.cyan, c.success, c.warning, c.danger]}
          locations={[0.1, 0.35, 0.6, 0.9]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.bmiBar} />
        <View style={[styles.bmiMarker, { left: `${position * 100}%`, borderColor: zone.color }]} />
      </View>
      <Text style={styles.bmiNote}>{t('Ma’lumot uchun. Tibbiy tashxis emas.')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wheelCard: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 6,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: c.border,
  },
  wheelTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: c.muted,
  },
  wheelUnit: {
    fontSize: 20,
    fontWeight: '700',
    color: c.ink,
  },
  wheelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wheel: {
    height: ITEM * 3,
    overflow: 'hidden',
  },
  wheelLines: {
    position: 'absolute',
    top: ITEM,
    left: 8,
    right: 8,
    height: ITEM,
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: c.ink + '55',
  },
  wheelItem: {
    height: ITEM,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelText: {
    fontSize: 26,
    fontWeight: '600',
    color: c.ink,
    letterSpacing: 1.5,
    fontVariant: ['tabular-nums'],
  },
  wheelDot: {
    fontSize: 26,
    fontWeight: '600',
    color: c.ink,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: c.muted,
  },
  genders: {
    flexDirection: 'row',
    gap: 10,
  },
  gender: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: c.border,
    backgroundColor: '#fff',
  },
  genderIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderText: {
    fontSize: 15,
    fontWeight: '700',
    color: c.ink,
  },
  check: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bmi: {
    gap: 10,
    padding: 14,
    borderRadius: 18,
    backgroundColor: c.blueLight,
  },
  bmiHead: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bmiZone: {
    fontSize: 16,
    fontWeight: '800',
  },
  bmiValue: {
    fontSize: 30,
    fontWeight: '800',
    color: c.ink,
    fontVariant: ['tabular-nums'],
  },
  bmiBar: {
    height: 8,
    borderRadius: 4,
  },
  bmiMarker: {
    position: 'absolute',
    top: -5,
    width: 18,
    height: 18,
    marginLeft: -9,
    borderRadius: 9,
    borderWidth: 4,
    backgroundColor: '#fff',
  },
  bmiNote: {
    fontSize: 11,
    color: c.muted,
  },
});
