import type { DrugForm } from '@/data/drug-catalog';
import { searchDrugs, type DrugSuggestion } from '@/data/drug-search';
import { palette as c } from '@/constants/design';
import { t } from '@/i18n';
import { useDeferredValue, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export function formLabel(form: DrugForm): string {
  switch (form) {
    case 'tab': return t('tabletka');
    case 'caps': return t('kapsula');
    case 'syrup': return t('sirop');
    case 'susp': return t('suspenziya');
    case 'inj': return t('in’eksiya');
    case 'drops': return t('tomchi');
    case 'eye': return t('ko‘z tomchisi');
    case 'nasal': return t('burun uchun');
    case 'cream': return t('krem');
    case 'oint': return t('malham');
    case 'gel': return t('gel');
    case 'supp': return t('sham');
    case 'spray': return t('sprey');
    case 'powder': return t('kukun');
    case 'inhal': return t('ingalyator');
    case 'loz': return t('so‘rib ichiladigan tabletka');
    case 'sol': return t('eritma');
  }
}

/**
 * "Dori nomi" maydoni ostidagi takliflar: nom to'liq yozilmasdan chiqadi. Katalog qurilmada —
 * internet kerak emas. Tanlanganda `onPick` nom+kuch va turkumni beradi.
 */
export function DrugSuggestions({
  query,
  visible,
  onPick,
}: {
  query: string;
  visible: boolean;
  onPick: (suggestion: DrugSuggestion) => void;
}) {
  const deferred = useDeferredValue(query);
  const items = useMemo(() => (visible ? searchDrugs(deferred, 6) : []), [deferred, visible]);
  // Tanlangan taklif maydonda turgan bo'lsa, ro'yxat yopiladi
  if (!visible || items.length === 0 || items.some(item => item.label === query.trim())) return null;

  return (
    <View style={styles.list} accessibilityRole='list' accessibilityLabel={t('Dori nomi takliflari')}>
      {items.map((item, index) => (
        <Pressable
          key={`${item.label}|${item.form}`}
          accessibilityRole='button'
          accessibilityLabel={`${item.label}, ${formLabel(item.form)}`}
          onPress={() => onPick(item)}
          style={({ pressed }) => [styles.row, index > 0 && styles.divider, pressed && styles.pressed]}>
          <Text style={styles.name} numberOfLines={1}>{item.label}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            {formLabel(item.form)}{item.inn !== item.name ? ` · ${item.inn}` : ''}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: -6,
    borderWidth: 1,
    borderColor: '#DCE6F4',
    borderRadius: 14,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 2,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: '#EEF3FA',
  },
  pressed: {
    backgroundColor: c.blueLight,
  },
  name: {
    color: '#1D2940',
    fontSize: 15,
    fontWeight: '600',
  },
  meta: {
    color: c.muted,
    fontSize: 13,
  },
});
