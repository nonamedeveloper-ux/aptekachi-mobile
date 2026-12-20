import { t } from '@/i18n';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette as c } from '@/constants/design';
import { useMedicationReport } from '../hooks/useMedicationReport';
import type { ReportPeriod, ReportPreset, ReportSection } from '../types/report.types';
import {
  daysInclusive,
  formatDate,
  localIsoDate,
  maskDisplayDate,
  parseDisplayDate,
  presetPeriod,
  validatePeriod,
} from '../utils/reportFormat';

// Kontrast WCAG AA uchun: oq fonda #2465C4 (≈5.9:1), #536171 (≈6.4:1), #B4232C (≈6.5:1).
const tone = {
  action: '#2465C4',
  secondary: '#536171',
  danger: '#B4232C',
  sheet: '#FFFFFF',
};

const presets: ReportPreset[] = [7, 14, 30, 90];
type Choice = ReportPreset | 'custom';

const sectionOptions: { key: ReportSection; title: string; hint: string }[] = [
  { key: 'summary', title: 'Umumiy statistika', hint: 'Qabul intizomi va kunlik dinamika' },
  { key: 'byDrug', title: 'Dorilar bo‘yicha tahlil', hint: 'Har bir dori uchun reja va qabul' },
  { key: 'calendar', title: 'Qabul kalendari', hint: 'Kunlar kesimida holatlar jadvali' },
  { key: 'log', title: 'Batafsil qabul tarixi', hint: 'Har bir doza: reja va qayd vaqti' },
];

export function ReportBottomSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { generate, loading, error, clearError } = useMedicationReport();
  const [choice, setChoice] = useState<Choice>(30);
  const [sections, setSections] = useState<ReportSection[]>(sectionOptions.map(s => s.key));
  const today = localIsoDate();
  const [customFrom, setCustomFrom] = useState(() => formatDate(presetPeriod(30, today).from));
  const [customTo, setCustomTo] = useState(() => formatDate(today));

  const period: ReportPeriod = useMemo(
    () => (choice === 'custom' ? { from: parseDisplayDate(customFrom), to: parseDisplayDate(customTo) } : presetPeriod(choice, today)),
    [choice, customFrom, customTo, today],
  );
  const periodError = choice === 'custom' ? validatePeriod(period.from, period.to, today) : null;
  const sectionError = sections.length === 0 ? t('Kamida bitta bo‘limni tanlang.') : null;
  const blocked = !!periodError || !!sectionError;

  const close = () => {
    if (loading) return;
    clearError();
    onClose();
  };

  const toggleSection = (key: ReportSection) =>
    setSections(list => (list.includes(key) ? list.filter(k => k !== key) : sectionOptions.map(s => s.key).filter(k => k === key || list.includes(k))));

  const submit = async () => {
    if (blocked || loading) return;
    const result = await generate(period, sections);
    if (!result) return;
    onClose();
    router.push({
      pathname: '/report-preview',
      params: {
        uri: result.uri,
        fileName: result.fileName,
        from: result.from,
        to: result.to,
        empty: result.empty ? '1' : '0',
        demo: result.demo ? '1' : '0',
      },
    });
  };

  return (
    <Modal visible={visible} transparent animationType='slide' statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole='button' accessibilityLabel={t('Oynani yopish')} onPress={close} />
        <KeyboardAvoidingView behavior='padding' style={styles.avoid} pointerEvents='box-none'>
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) + 12 }]} accessibilityViewIsModal>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={styles.flex}>
                <Text style={styles.title} accessibilityRole='header'>{t('Hisobot tayyorlash')}</Text>
                <Text style={styles.hint}>{t('PDF fayl faqat qurilmangizda yaratiladi')}</Text>
              </View>
              <Pressable accessibilityRole='button' accessibilityLabel={t('Yopish')} onPress={close} disabled={loading} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
                <MaterialCommunityIcons name='close' size={22} color={c.ink} />
              </Pressable>
            </View>

            <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps='handled'>
              <Text style={styles.label}>{t('Davr')}</Text>
              <View style={styles.chips} accessibilityRole='radiogroup'>
                {[...presets, 'custom' as const].map(item => {
                  const selected = choice === item;
                  return (
                    <Pressable
                      key={item}
                      accessibilityRole='radio'
                      accessibilityState={{ selected, disabled: loading }}
                      disabled={loading}
                      onPress={() => setChoice(item)}
                      style={({ pressed }) => [styles.chip, item === 'custom' && styles.chipWide, selected && styles.chipActive, pressed && styles.pressed]}>
                      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{item === 'custom' ? t('Maxsus davr') : t('{1} kun', item)}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {choice === 'custom' && (
                <View style={styles.dates}>
                  <DateInput label={t('Boshlanish')} value={customFrom} onChange={setCustomFrom} editable={!loading} />
                  <DateInput label={t('Tugash')} value={customTo} onChange={setCustomTo} editable={!loading} />
                </View>
              )}
              {periodError ? (
                <Text accessibilityRole='alert' style={styles.error}>{periodError}</Text>
              ) : (
                <Text style={styles.hint}>
                  {formatDate(period.from)} – {formatDate(period.to)} · {t('{1} kun', daysInclusive(period.from, period.to))}
                </Text>
              )}

              <Text style={[styles.label, styles.sectionLabel]}>{t('Hisobotga kiradigan bo‘limlar')}</Text>
              {sectionOptions.map(option => {
                const checked = sections.includes(option.key);
                return (
                  <Pressable
                    key={option.key}
                    accessibilityRole='checkbox'
                    accessibilityState={{ checked, disabled: loading }}
                    accessibilityHint={t(option.hint)}
                    disabled={loading}
                    onPress={() => toggleSection(option.key)}
                    style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
                    <MaterialCommunityIcons name={checked ? 'checkbox-marked' : 'checkbox-blank-outline'} size={26} color={checked ? tone.action : tone.secondary} />
                    <View style={styles.flex}>
                      <Text style={styles.optionTitle}>{t(option.title)}</Text>
                      <Text style={styles.hint}>{t(option.hint)}</Text>
                    </View>
                  </Pressable>
                );
              })}
              {sectionError && <Text accessibilityRole='alert' style={styles.error}>{sectionError}</Text>}

              {error && (
                <View style={styles.errorCard} accessibilityRole='alert'>
                  <MaterialCommunityIcons name={error.kind === 'offline' ? 'wifi-off' : 'alert-circle-outline'} size={22} color={tone.danger} />
                  <Text style={[styles.error, styles.flex]}>{error.message}</Text>
                </View>
              )}
            </ScrollView>

            <Pressable
              accessibilityRole='button'
              accessibilityState={{ disabled: blocked || loading, busy: loading }}
              accessibilityLabel={loading ? t('PDF tayyorlanmoqda') : error ? t('Qayta urinish') : t('PDF tayyorlash')}
              disabled={blocked || loading}
              onPress={submit}
              style={({ pressed }) => [styles.primary, (blocked || loading) && styles.primaryDisabled, pressed && styles.pressed]}>
              {loading ? <ActivityIndicator color='#fff' /> : <MaterialCommunityIcons name={error ? 'refresh' : 'file-pdf-box'} size={22} color='#fff' />}
              <Text style={styles.primaryText}>{loading ? t('Tayyorlanmoqda…') : error ? t('Qayta urinish') : t('PDF tayyorlash')}</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function DateInput({ label, value, onChange, editable }: { label: string; value: string; onChange: (value: string) => void; editable: boolean }) {
  return (
    <View style={styles.flex}>
      <Text style={styles.dateLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={t('{1} sanasi', label)}
        value={value}
        onChangeText={text => onChange(maskDisplayDate(text))}
        placeholder={t('KK.OO.YYYY')}
        placeholderTextColor={tone.secondary}
        keyboardType='number-pad'
        maxLength={10}
        editable={editable}
        style={styles.dateInput}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 24, 40, 0.45)', justifyContent: 'flex-end' },
  avoid: { justifyContent: 'flex-end', maxHeight: '92%' },
  sheet: { backgroundColor: tone.sheet, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 8, maxHeight: '100%' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.border, marginBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 8 },
  title: { fontSize: 20, lineHeight: 27, fontWeight: '700', color: c.ink },
  close: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: 10, paddingBottom: 16 },
  label: { fontSize: 16, lineHeight: 24, fontWeight: '600', color: c.ink },
  sectionLabel: { marginTop: 8 },
  hint: { fontSize: 14, lineHeight: 20, color: tone.secondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 48, flexGrow: 1, flexBasis: '22%', borderRadius: 13, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  chipWide: { flexBasis: '100%' },
  chipActive: { backgroundColor: tone.action, borderColor: tone.action },
  chipText: { fontSize: 15, fontWeight: '600', color: c.ink },
  chipTextActive: { color: '#fff' },
  dates: { flexDirection: 'row', gap: 12 },
  dateLabel: { fontSize: 14, lineHeight: 20, color: tone.secondary, marginBottom: 4 },
  dateInput: { minHeight: 52, borderRadius: 13, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, paddingHorizontal: 14, fontSize: 16, color: c.ink },
  option: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  optionTitle: { fontSize: 16, lineHeight: 22, fontWeight: '500', color: c.ink },
  error: { fontSize: 14, lineHeight: 20, color: tone.danger },
  errorCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 13, backgroundColor: '#FDECEC' },
  primary: { minHeight: 52, borderRadius: 14, backgroundColor: tone.action, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, marginTop: 4 },
  primaryDisabled: { opacity: 0.45 },
  primaryText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  pressed: { opacity: 0.7 },
  flex: { flex: 1 },
});
