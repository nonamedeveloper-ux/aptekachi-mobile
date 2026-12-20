import { t } from '@/i18n';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { artwork, palette as c } from '@/constants/design';
import { useAppState, type Medicine } from '@/state/app-state';
import type { EntryStatus } from '@/state/dose-history';
import { Icon, ui, type IconName } from './design-system';

export const statusLabel: Record<EntryStatus, string> = {
  pending: 'Kutilmoqda',
  taken: 'Qabul qilindi',
  missed: 'O‘tkazib yuborildi',
  unrecorded: 'Belgilanmagan',
  planned: 'Rejada',
};

export const statusColor: Record<EntryStatus, string> = {
  pending: c.warning,
  taken: c.success,
  missed: c.danger,
  unrecorded: c.danger,
  planned: c.primary,
};

const statusIcon: Record<EntryStatus, IconName> = {
  pending: 'clock-outline',
  taken: 'check-circle',
  missed: 'minus-circle-outline',
  unrecorded: 'help-circle-outline',
  planned: 'calendar-clock-outline',
};

// Rasm plitkasi foni: dori rangining yumshoq (och) varianti.
const tileColor: Record<Medicine['color'], string> = {
  green: '#E4F6EA',
  blue: '#E3F1FF',
  yellow: '#FFF1DC',
  red: '#FDE7E7',
};

export function MedicineCard(
  {
    medicine,
    action = false,
    showStatus = true,
    status: statusOverride,
    statusAt: statusAtOverride,
    onMark,
    removed = false,
  }: {
    medicine: Medicine;
    /** Belgilash tugmalari ko‘rsatilsinmi. */
    action?: boolean;
    showStatus?: boolean;
    /** Kalendardagi tanlangan kun holati (berilmasa — dorining bugungi holati). */
    status?: EntryStatus;
    statusAt?: string;
    /** Belgilash (berilmasa — bugun uchun markMedicine). */
    onMark?: (status: Medicine['status']) => void;
    /** Dori ro‘yxatdan o‘chirilgan, faqat tarixda qolgan — tafsilot ochilmaydi, belgilab bo‘lmaydi. */
    removed?: boolean;
  },
) {
  const router = useRouter();
  const { markMedicine } = useAppState();
  const status: EntryStatus = statusOverride ?? medicine.status;
  const statusAt = statusOverride ? statusAtOverride : medicine.statusAt;
  const tone = statusColor[status];
  const resolved = status === 'taken' || status === 'missed';
  // "Kutilmoqda" va "Belgilanmagan" — hali belgilash mumkin bo‘lgan holatlar.
  const markable = action && !removed && (status === 'pending' || status === 'unrecorded');
  const mark = onMark ?? ((next: Medicine['status']) => markMedicine(medicine.id, next));

  return (
    <View style={[styles.card, removed && { opacity: 0.75 }]}>
      <Pressable
        accessibilityRole='button'
        accessibilityLabel={medicine.name + ' tafsilotlari'}
        disabled={removed}
        onPress={() => router.push({ pathname: '/medicine/[id]', params: { id: medicine.id } })}
        style={({ pressed }) => [styles.head, pressed && ui.pressed]}>
        <View style={[styles.tile, { backgroundColor: tileColor[medicine.color] }]}>
          <Image source={artwork[medicine.color]} contentFit='contain' style={styles.pill} />
        </View>
        <View style={ui.flex}>
          <Text style={styles.name} numberOfLines={1}>{medicine.name}</Text>
          <Text style={styles.dose} numberOfLines={1}>{removed ? `${t('Ro‘yxatdan o‘chirilgan ·')} ` : ''}{t(medicine.dose)}</Text>
        </View>
        {!removed && <Icon name='chevron-right' color={c.muted} size={24} />}
      </Pressable>

      <View style={styles.divider} />

      <View style={styles.meta}>
        <View style={styles.times}>
          <Icon name='clock-outline' color={c.muted} size={20} />
          <Text style={styles.time} numberOfLines={1}>{medicine.schedule.times.join(' · ')}</Text>
        </View>
        {showStatus && <Pressable
          accessibilityRole={resolved && action ? 'button' : undefined}
          accessibilityLabel={resolved && action ? t('{1}. Belgini bekor qilish', t(statusLabel[status])) : t(statusLabel[status])}
          disabled={!resolved || !action || removed}
          onPress={() => mark('pending')}
          style={({ pressed }) => [styles.status, { backgroundColor: tone + '1F' }, pressed && ui.pressed]}>
          <Icon name={statusIcon[status]} color={tone} size={18} />
          <Text style={[styles.statusText, { color: tone }]}>
            {t(statusLabel[status])}{resolved && statusAt ? ` · ${statusAt}` : ''}
          </Text>
          {resolved && action && !removed && <Icon name='undo-variant' color={tone} size={15} />}
        </Pressable>}
      </View>

      {showStatus && markable && <>
        <View style={styles.divider} />
        <View style={styles.actions}>
          <Pressable
            accessibilityRole='button'
            onPress={() => mark('taken')}
            style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && ui.pressed]}>
            <Icon name='check' color='#fff' size={22} />
            <Text style={[styles.btnText, { color: '#fff' }]}>{t('Qabul qildim')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole='button'
            onPress={() => mark('missed')}
            style={({ pressed }) => [styles.btn, styles.btnGhost, pressed && ui.pressed]}>
            <Icon name='minus-circle-outline' color={c.primary} size={22} />
            <Text style={[styles.btnText, { color: c.primary }]}>{t('O‘tkazish')}</Text>
          </Pressable>
        </View>
      </>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
    shadowColor: '#2A4A7A',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  tile: {
    width: 60,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    width: 42,
    height: 42,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: c.ink,
  },
  dose: {
    fontSize: 14,
    color: c.muted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: c.border,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  times: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  time: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '600',
    color: c.ink,
    fontVariant: ['tabular-nums'],
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnPrimary: {
    backgroundColor: c.primary,
    shadowColor: c.primary,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  btnGhost: {
    backgroundColor: c.blueLight + '80',
    borderWidth: 1.5,
    borderColor: c.primary + '66',
  },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
