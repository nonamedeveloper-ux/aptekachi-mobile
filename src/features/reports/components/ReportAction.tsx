import { t } from '@/i18n';
import { ChevronRight, FileText } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { ReportBottomSheet } from './ReportBottomSheet';

/**
 * Hisobot oynasini ochadigan kirish nuqtasi.
 * `row` — qabul tarixi ekrani uchun qator; `button` — salomatlik ekrani uchun tugma.
 */
export function ReportAction({ variant = 'row' }: { variant?: 'row' | 'button' }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === 'button' ? (
        <Button secondary icon='file-document-outline' title={t('Hisobot tayyorlash')} onPress={() => setOpen(true)} />
      ) : (
        <Pressable
          accessibilityRole='button'
          accessibilityLabel={t('Hisobot tayyorlash, PDF formatida')}
          onPress={() => setOpen(true)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
          <View style={styles.icon}>
            <FileText size={22} color='#2465C4' />
          </View>
          <View style={styles.text}>
            <Text style={styles.title}>{t('Hisobot tayyorlash')}</Text>
            <Text style={styles.subtitle}>{t('PDF formatida')}</Text>
          </View>
          <ChevronRight size={22} color='#536171' />
        </Pressable>
      )}
      <ReportBottomSheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  icon: { width: 44, height: 44, borderRadius: 14, backgroundColor: c.blueLight, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: c.ink },
  subtitle: { fontSize: 14, lineHeight: 20, color: '#536171' },
  pressed: { opacity: 0.7 },
});
