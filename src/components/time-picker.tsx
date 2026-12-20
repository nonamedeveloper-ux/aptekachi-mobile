import { t } from '@/i18n';
import { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type GestureResponderEvent,
} from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { Button, Icon, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';

const pad = (n: number) => String(n).padStart(2, '0');

const parse = (value: string) => {
  const [h, m] = value.split(':').map(Number);
  return {
    hour: Number.isInteger(h) && h >= 0 && h <= 23 ? h : 8,
    minute: Number.isInteger(m) && m >= 0 && m <= 59 ? m : 0,
  };
};

export function dayPeriod(hour: number) {
  if (hour >= 5 && hour < 12) return { label: t('Ertalab'), icon: 'weather-sunset-up' as const };
  if (hour >= 12 && hour < 17) return { label: t('Kunduzi'), icon: 'white-balance-sunny' as const };
  if (hour >= 17 && hour < 22) return { label: t('Kechqurun'), icon: 'weather-sunset-down' as const };
  return { label: t('Tunda'), icon: 'weather-night' as const };
}

const presets = [
  { label: 'Nonushta', value: '08:00' },
  { label: 'Tushlik', value: '13:00' },
  { label: 'Kechki ovqat', value: '19:00' },
  { label: 'Uyqu oldidan', value: '22:00' },
];

// Siferblat geometriyasi
const DIAL = 248;
const CENTER = DIAL / 2;
const OUTER = 100;
const INNER = 64;
const DOT = 36;

type Mode = 'hour' | 'minute';

/** Vaqtni tanlash maydoni: bosilganda soat siferblati + qo'lda kiritish oynasi ochiladi. */
export function TimeField(
  {
    value,
    onChange,
    label,
  }: {
    value: string;
    onChange: (value: string) => void;
    label?: string;
  },
) {
  const [open, setOpen] = useState(false);
  const { hour } = parse(value);
  const period = dayPeriod(hour);

  return (
    <>
      <Pressable
        accessibilityRole='button'
        accessibilityLabel={t('{1}: {2}. O‘zgartirish', label ?? 'Vaqt', value)}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.field, pressed && ui.pressed]}>
        <View style={styles.fieldIcon}>
          <Icon name={period.icon} color={c.primary} size={20} />
        </View>
        <View style={ui.flex}>
          <Text style={styles.fieldTime}>{value}</Text>
          <Text style={styles.fieldPeriod}>{t(period.label)}</Text>
        </View>
        <Icon name='clock-edit-outline' color={c.muted} size={20} />
      </Pressable>
      {open && <TimePickerModal
        initial={value}
        title={label}
        onCancel={() => setOpen(false)}
        onConfirm={next => {
          onChange(next);
          setOpen(false);
        }} />}
    </>
  );
}

function TimePickerModal(
  {
    initial,
    title,
    onCancel,
    onConfirm,
  }: {
    initial: string;
    title?: string;
    onCancel: () => void;
    onConfirm: (value: string) => void;
  },
) {
  const start = parse(initial);
  const [hour, setHour] = useState(start.hour);
  const [minute, setMinute] = useState(start.minute);
  const [hourText, setHourText] = useState(pad(start.hour));
  const [minuteText, setMinuteText] = useState(pad(start.minute));
  const [mode, setMode] = useState<Mode>('hour');
  const minuteInput = useRef<TextInput>(null);

  const hourValid = /^\d{1,2}$/.test(hourText) && Number(hourText) <= 23;
  const minuteValid = /^\d{1,2}$/.test(minuteText) && Number(minuteText) <= 59;
  const valid = hourValid && minuteValid;

  const pickHour = (next: number) => { setHour(next); setHourText(pad(next)); };
  const pickMinute = (next: number) => { setMinute(next); setMinuteText(pad(next)); };

  const typeHour = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 2);
    setHourText(digits);
    const n = Number(digits);
    if (digits && n <= 23) setHour(n);
    if (digits.length === 2 && n <= 23) minuteInput.current?.focus();
  };

  const typeMinute = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 2);
    setMinuteText(digits);
    const n = Number(digits);
    if (digits && n <= 59) setMinute(n);
  };

  const period = dayPeriod(hour);

  return (
    <Modal visible transparent animationType='fade' statusBarTranslucent onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <Pressable accessibilityLabel={t('Yopish')} onPress={onCancel} style={StyleSheet.absoluteFill} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={ui.flex}>
              <Text style={styles.sheetEyebrow}>{title ?? t('Qabul vaqti')}</Text>
              <Text style={ui.sectionTitle}>{t('Vaqtni belgilang')}</Text>
            </View>
            <View style={styles.periodPill}>
              <Icon name={period.icon} color={c.primary} size={16} />
              <Text style={styles.periodText}>{t(period.label)}</Text>
            </View>
          </View>

          <View style={styles.display}>
            <TextInput
              accessibilityLabel={t('Soat')}
              value={hourText}
              onChangeText={typeHour}
              onFocus={() => setMode('hour')}
              onBlur={() => hourValid && setHourText(pad(hour))}
              keyboardType='number-pad'
              maxLength={2}
              selectTextOnFocus
              style={[styles.digit, mode === 'hour' && styles.digitActive, !hourValid && styles.digitError]} />
            <Text style={styles.colon}>:</Text>
            <TextInput
              ref={minuteInput}
              accessibilityLabel={t('Daqiqa')}
              value={minuteText}
              onChangeText={typeMinute}
              onFocus={() => setMode('minute')}
              onBlur={() => minuteValid && setMinuteText(pad(minute))}
              keyboardType='number-pad'
              maxLength={2}
              selectTextOnFocus
              style={[styles.digit, mode === 'minute' && styles.digitActive, !minuteValid && styles.digitError]} />
          </View>
          <Text style={[ui.muted, styles.hint]}>
            {valid ? t('Raqamlarni yozing yoki siferblatda belgilang') : t('Soat 00–23, daqiqa 00–59 oralig‘ida bo‘lsin')}
          </Text>

          <ClockDial
            mode={mode}
            hour={hour}
            minute={minute}
            onHour={pickHour}
            onMinute={pickMinute}
            onHourDone={() => setMode('minute')} />

          <View style={styles.presets}>
            {presets.map(preset => {
              const active = valid && `${pad(hour)}:${pad(minute)}` === preset.value;
              const p = parse(preset.value);
              return (
                <Pressable
                  key={preset.value}
                  accessibilityRole='button'
                  onPress={() => { pickHour(p.hour); pickMinute(p.minute); }}
                  style={({ pressed }) => [styles.preset, active && styles.presetActive, pressed && ui.pressed]}>
                  <Text style={[styles.presetTime, active && styles.presetTextActive]}>{preset.value}</Text>
                  <Text style={[styles.presetLabel, active && styles.presetTextActive]} numberOfLines={1}>{t(preset.label)}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.actions}>
            <View style={ui.flex}>
              <Button secondary title={t('Bekor qilish')} onPress={onCancel} />
            </View>
            <View style={ui.flex}>
              <Button
                title={t('Tasdiqlash')}
                icon='check'
                disabled={!valid}
                onPress={() => onConfirm(`${pad(hour)}:${pad(minute)}`)} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ClockDial(
  {
    mode,
    hour,
    minute,
    onHour,
    onMinute,
    onHourDone,
  }: {
    mode: Mode;
    hour: number;
    minute: number;
    onHour: (hour: number) => void;
    onMinute: (minute: number) => void;
    onHourDone: () => void;
  },
) {
  const pick = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const dx = locationX - CENTER;
    const dy = locationY - CENTER;
    const angle = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;

    if (mode === 'minute') {
      onMinute(Math.round(angle / 6) % 60);
      return;
    }

    const index = Math.round(angle / 30) % 12;
    const inner = Math.hypot(dx, dy) < (OUTER + INNER) / 2;
    onHour(inner ? (index === 0 ? 0 : index + 12) : (index === 0 ? 12 : index));
  };

  const isInnerHour = hour === 0 || hour > 12;
  const handRadius = mode === 'minute' ? OUTER : isInnerHour ? INNER : OUTER;
  const handAngle = mode === 'minute' ? minute * 6 : (hour % 12) * 30;
  const rad = handAngle * Math.PI / 180;
  const tipX = CENTER + handRadius * Math.sin(rad);
  const tipY = CENTER - handRadius * Math.cos(rad);

  const at = (deg: number, radius: number) => ({
    left: CENTER + radius * Math.sin(deg * Math.PI / 180) - DOT / 2,
    top: CENTER - radius * Math.cos(deg * Math.PI / 180) - DOT / 2,
  });

  const outerLabels = mode === 'minute'
    ? Array.from({ length: 12 }, (_, i) => ({ value: i * 5, text: pad(i * 5) }))
    : Array.from({ length: 12 }, (_, i) => ({ value: i === 0 ? 12 : i, text: String(i === 0 ? 12 : i) }));
  const innerLabels = Array.from({ length: 12 }, (_, i) => ({ value: i === 0 ? 0 : i + 12, text: i === 0 ? '00' : String(i + 12) }));
  const selected = mode === 'minute' ? minute : hour;

  return (
    <View style={styles.dialWrap}>
      <View
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={pick}
        onResponderMove={pick}
        onResponderRelease={() => mode === 'hour' && onHourDone()}
        accessibilityLabel={mode === 'minute' ? t('Daqiqa siferblati') : t('Soat siferblati')}
        style={styles.dial}>
        <View pointerEvents='none' style={StyleSheet.absoluteFill}>
        <Svg width={DIAL} height={DIAL}>
          <Circle cx={CENTER} cy={CENTER} r={CENTER - 2} fill={c.blueLight} />
          {mode === 'minute' && Array.from({ length: 60 }, (_, i) => {
            if (i % 5 === 0) return null;
            const r = i * 6 * Math.PI / 180;
            return <Circle
              key={i}
              cx={CENTER + (OUTER + 16) * Math.sin(r)}
              cy={CENTER - (OUTER + 16) * Math.cos(r)}
              r={1.4}
              fill={i === minute ? c.primary : '#AFC3DD'} />;
          })}
          <Line x1={CENTER} y1={CENTER} x2={tipX} y2={tipY} stroke={c.primary} strokeWidth={2.5} strokeLinecap='round' />
          <Circle cx={CENTER} cy={CENTER} r={5} fill={c.primary} />
          <Circle cx={tipX} cy={tipY} r={DOT / 2} fill={c.primary} />
          {mode === 'minute' && minute % 5 !== 0 && <Circle cx={tipX} cy={tipY} r={4} fill='#fff' />}
        </Svg>
        </View>
        {outerLabels.map((item, i) => (
          <View key={`o${item.value}`} pointerEvents='none' style={[styles.dot, at(i * 30, OUTER)]}>
            <Text style={[styles.dotText, item.value === selected && styles.dotTextActive]}>{item.text}</Text>
          </View>
        ))}
        {mode === 'hour' && innerLabels.map((item, i) => (
          <View key={`i${item.value}`} pointerEvents='none' style={[styles.dot, at(i * 30, INNER)]}>
            <Text style={[styles.dotText, styles.dotTextInner, item.value === selected && styles.dotTextActive]}>{item.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: '#fff',
  },
  fieldIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: c.blueLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldTime: {
    fontSize: 22,
    fontWeight: '800',
    color: c.ink,
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },
  fieldPeriod: {
    fontSize: 12,
    color: c.muted,
    fontWeight: '600',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,22,31,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: c.card,
    borderRadius: 28,
    padding: 20,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sheetEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  periodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: c.blueLight,
  },
  periodText: {
    fontSize: 12,
    fontWeight: '700',
    color: c.primary,
  },
  display: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  digit: {
    width: 92,
    height: 76,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: c.border,
    textAlign: 'center',
    fontSize: 42,
    fontWeight: '800',
    color: c.ink,
    fontVariant: ['tabular-nums'],
    padding: 0,
  },
  digitActive: {
    borderColor: c.primary,
    backgroundColor: c.blueLight,
    color: c.primary,
  },
  digitError: {
    borderColor: c.danger,
  },
  colon: {
    fontSize: 40,
    fontWeight: '800',
    color: c.ink,
    marginTop: -6,
  },
  hint: {
    textAlign: 'center',
    fontSize: 13,
  },
  dialWrap: {
    alignItems: 'center',
  },
  dial: {
    width: DIAL,
    height: DIAL,
  },
  dot: {
    position: 'absolute',
    width: DOT,
    height: DOT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: {
    fontSize: 15,
    fontWeight: '600',
    color: c.ink,
    fontVariant: ['tabular-nums'],
  },
  dotTextInner: {
    fontSize: 13,
    color: c.muted,
  },
  dotTextActive: {
    color: '#fff',
    fontWeight: '800',
  },
  presets: {
    flexDirection: 'row',
    gap: 6,
  },
  preset: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: '#fff',
  },
  presetActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  presetTime: {
    fontSize: 14,
    fontWeight: '800',
    color: c.ink,
  },
  presetLabel: {
    fontSize: 10,
    color: c.muted,
    fontWeight: '600',
  },
  presetTextActive: {
    color: '#fff',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
