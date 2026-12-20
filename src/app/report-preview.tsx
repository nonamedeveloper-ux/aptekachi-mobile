import { t } from '@/i18n';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, Heading, Screen } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { deleteReportPdf, saveReportPdf, shareReportPdf, viewReportPdf } from '@/features/reports/services/report.service';
import { EMPTY_PERIOD_TEXT, daysInclusive, formatDate } from '@/features/reports/utils/reportFormat';

type Action = 'view' | 'save' | 'share';

const failText: Record<Action, string> = {
  view: 'Faylni ochib bo‘lmadi.',
  save: 'Faylni saqlab bo‘lmadi.',
  share: 'Faylni ulashib bo‘lmadi.',
};

export default function ReportPreview() {
  const router = useRouter();
  const { fileName, from, to, empty, demo } = useLocalSearchParams<{
    fileName: string;
    from: string;
    to: string;
    empty?: string;
    demo?: string;
  }>();
  const [busy, setBusy] = useState<Action | null>(null);
  const [failed, setFailed] = useState<{ action: Action; message: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const lock = useRef(false);

  // Vaqtinchalik PDF keshda turadi va ekran yopilganda o'chiriladi.
  useEffect(() => () => { if (fileName) deleteReportPdf(fileName); }, [fileName]);

  const run = async (action: Action) => {
    if (!fileName || lock.current) return;
    lock.current = true;
    setBusy(action);
    setFailed(null);
    setSaved(false);
    try {
      if (action === 'view') await viewReportPdf(fileName);
      if (action === 'share') await shareReportPdf(fileName);
      if (action === 'save' && (await saveReportPdf(fileName))) setSaved(true);
    } catch (error) {
      if (__DEV__) console.warn(`[report-preview] ${action}:`, error);
      const unavailable = (error as Error | null)?.message === 'SHARING_UNAVAILABLE';
      setFailed({ action, message: unavailable ? t('Bu qurilmada ulashish imkoniyati mavjud emas.') : t('{1} Qayta urinib ko‘ring.', t(failText[action])) });
    } finally {
      lock.current = false;
      setBusy(null);
    }
  };

  const back = () => (router.canGoBack() ? router.back() : router.replace('/history'));

  return (
    <Screen>
      <Heading title={t('Hisobot tayyor')} subtitle={t('PDF fayl qurilmangizda yaratildi')} back />
      <Card style={styles.file}>
        <View style={styles.fileIcon}>
          <MaterialCommunityIcons name='file-pdf-box' size={34} color='#B4232C' />
        </View>
        <View style={styles.flex}>
          <Text style={styles.fileName} numberOfLines={2}>{fileName}</Text>
          {!!from && !!to && <Text style={styles.secondary}>{formatDate(from)} – {formatDate(to)} · {t('{1} kun', daysInclusive(from, to))}</Text>}
          {demo === '1' && <Text style={styles.demo}>{t('NAMUNA HISOBOTI')}</Text>}
        </View>
      </Card>

      {empty === '1' && (
        <View style={styles.notice} accessibilityRole='alert'>
          <MaterialCommunityIcons name='information-outline' size={22} color='#805500' />
          <Text style={[styles.noticeText, styles.flex]}>{EMPTY_PERIOD_TEXT}</Text>
        </View>
      )}

      <View style={styles.actions}>
        <ActionButton primary icon='eye-outline' title={t('Ko‘rish')} busy={busy === 'view'} disabled={!!busy} onPress={() => run('view')} />
        <ActionButton icon='download-outline' title={t('Saqlash')} busy={busy === 'save'} disabled={!!busy} onPress={() => run('save')} />
        <ActionButton icon='share-variant-outline' title={t('Ulashish')} busy={busy === 'share'} disabled={!!busy} onPress={() => run('share')} />
        <ActionButton icon='arrow-left' title={t('Orqaga')} disabled={!!busy} onPress={back} />
      </View>

      {saved && <Text accessibilityRole='alert' style={styles.success}>{t('Fayl saqlandi.')}</Text>}
      {failed && (
        <View style={styles.errorCard} accessibilityRole='alert'>
          <Text style={[styles.error, styles.flex]}>{failed.message}</Text>
          <Pressable accessibilityRole='button' onPress={() => run(failed.action)} style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
            <Text style={styles.retryText}>{t('Qayta urinish')}</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.secondary}>
        {t('Fayl serverga yuborilmaydi. Ekrandan chiqqaningizda vaqtinchalik nusxa o‘chiriladi — kerak bo‘lsa, avval saqlang yoki ulashing.')}
      </Text>
    </Screen>
  );
}

function ActionButton({ title, icon, onPress, primary = false, busy = false, disabled = false }: {
  title: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
  primary?: boolean;
  busy?: boolean;
  disabled?: boolean;
}) {
  const color = primary ? '#fff' : '#2465C4';
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityState={{ disabled, busy }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary && styles.buttonPrimary, disabled && !busy && styles.disabled, pressed && styles.pressed]}>
      {busy ? <ActivityIndicator color={color} /> : <MaterialCommunityIcons name={icon} size={22} color={color} />}
      <Text style={[styles.buttonText, { color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  fileIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#FDECEC', alignItems: 'center', justifyContent: 'center' },
  fileName: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: c.ink },
  secondary: { fontSize: 14, lineHeight: 20, color: '#536171' },
  demo: { marginTop: 4, alignSelf: 'flex-start', fontSize: 12, fontWeight: '700', letterSpacing: 0.6, color: '#B4232C', borderWidth: 1.5, borderColor: '#B4232C', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  notice: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: 16, backgroundColor: '#FFF4DC' },
  noticeText: { fontSize: 15, lineHeight: 21, color: '#805500', fontWeight: '500' },
  actions: { gap: 10 },
  button: { minHeight: 52, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, paddingHorizontal: 16 },
  buttonPrimary: { backgroundColor: '#2465C4', borderColor: '#2465C4' },
  buttonText: { fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.7 },
  success: { fontSize: 15, lineHeight: 21, fontWeight: '600', color: '#176B39' },
  errorCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, backgroundColor: '#FDECEC' },
  error: { fontSize: 14, lineHeight: 20, color: '#B4232C' },
  retry: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
  retryText: { fontSize: 15, fontWeight: '700', color: '#2465C4' },
});
