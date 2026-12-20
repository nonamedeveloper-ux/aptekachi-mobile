import { t } from '@/i18n';
import { DemoNote, Empty, Icon, Screen, ui, type IconName } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { appliesOnDate, noticeKey, useAppState, type Medicine } from '@/state/app-state';
import { parseIsoDate } from '@/state/dose-history';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const tone: Record<Medicine['status'], { title: string; icon: IconName; color: string }> = {
  pending: { title: 'Dori qabul qilish vaqti', icon: 'bell-outline', color: c.primary },
  taken: { title: 'Qabul qayd etildi', icon: 'check-circle-outline', color: c.success },
  missed: { title: 'Qabul o‘tkazib yuborildi', icon: 'clock-alert-outline', color: c.danger },
};

const noticeTime = (m: Medicine) => m.status !== 'pending' && m.statusAt ? m.statusAt : [...m.schedule.times].sort()[0] ?? '';

export default function Notifications() {
  const router = useRouter();
  const { medicines, readNotices, setReadNotices, today: todayIso } = useAppState();
  const [onlyUnread, setOnlyUnread] = useState(false);

  // Bildirishnomalar bugungi jadvaldan hosil qilinadi. "O'qilgan" belgisi kunga bog'langan —
  // ertangi eslatma yana yangi bo'lib chiqadi. O'tgan kunlar holati kalendar va tarixda.
  const today = medicines.filter(m => appliesOnDate(m, parseIsoDate(todayIso)));
  const isRead = (m: Medicine) => readNotices.includes(noticeKey(m.id, todayIso));
  const unread = today.filter(m => !isRead(m)).length;
  const items = today
    .filter(m => !onlyUnread || !isRead(m))
    .sort((a, b) => Number(isRead(a)) - Number(isRead(b)) || noticeTime(a).localeCompare(noticeTime(b)));

  const markRead = (id: string) => {
    const key = noticeKey(id, todayIso);
    setReadNotices(keys => keys.includes(key) ? keys : [...keys, key]);
  };
  const markAll = () => setReadNotices(keys => [...new Set([...keys, ...today.map(m => noticeKey(m.id, todayIso))])]);
  const open = (m: Medicine) => {
    markRead(m.id);
    if (m.status === 'missed') router.push('/history');
    else router.push({ pathname: '/medicine/[id]', params: { id: m.id } });
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={ui.flex}>
          <Text style={styles.title}>{t('Bildirishnomalar')}</Text>
          <Text style={styles.subtitle}>{unread ? t('{1} ta yangi xabar', unread) : t('Yangi xabar yo‘q')}</Text>
        </View>
        <Pressable
          accessibilityRole='button'
          accessibilityLabel={t('Eslatma sozlamalari')}
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [styles.settings, pressed && ui.pressed]}>
          <Icon name='tune-variant' color={c.ink} size={24} />
        </Pressable>
      </View>

      <View style={styles.tabs}>
        {[false, true].map(value => {
          const active = onlyUnread === value;
          return (
            <Pressable
              key={String(value)}
              accessibilityRole='tab'
              accessibilityState={{ selected: active }}
              onPress={() => setOnlyUnread(value)}
              style={[styles.tab, active && styles.tabActive]}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{value ? t('O‘qilmagan') : t('Barchasi')}</Text>
              {value && unread > 0 && <View style={styles.count}>
                <Text style={styles.countText}>{unread}</Text>
              </View>}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.section}>{t('Bugun')}</Text>
        {unread > 0 && <Pressable accessibilityRole='button' onPress={markAll} hitSlop={8}>
          <Text style={ui.link}>{t('Hammasini o‘qilgan qilish')}</Text>
        </Pressable>}
      </View>

      {items.map(m => {
        const look = tone[m.status];
        const read = isRead(m);
        const highlight = !read && m.status === 'pending';

        return (
          <Pressable
            key={m.id}
            accessibilityRole='button'
            accessibilityLabel={`${t(look.title)}: ${m.name}${read ? '' : `, ${t('yangi')}`}`}
            onPress={() => open(m)}
            style={({ pressed }) => [styles.card, highlight && styles.cardHighlight, pressed && ui.pressed]}>
            <View style={[styles.iconTile, { backgroundColor: look.color + (highlight ? '24' : '17') }]}>
              <Icon name={look.icon} color={look.color} size={28} />
            </View>
            <View style={[ui.flex, { gap: 3 }]}>
              <Text style={styles.cardTitle}>{t(look.title)}</Text>
              <Text style={styles.line} numberOfLines={1}>{m.name}</Text>
              {m.status === 'pending' && <Text style={styles.line} numberOfLines={1}>{t(m.dose)}{' '}{t('· Qabulni qayd eting')}</Text>}
              {m.status === 'taken' && <Text style={styles.line} numberOfLines={1}>{t(m.dose)}{' '}{t('qabul qilindi')}</Text>}
              {m.status === 'missed' && <View style={styles.inlineLink}>
                <Text style={ui.link}>{t('Qabul tarixini ko‘rish')}</Text>
                <Icon name='arrow-right' color={c.primary} size={16} />
              </View>}
              <View style={styles.footer}>
                <View style={styles.time}>
                  <Icon name='clock-outline' color={c.muted} size={18} />
                  <Text style={styles.timeText}>{noticeTime(m)}</Text>
                </View>
                {m.status === 'pending' && <View style={styles.inlineLink}>
                  <Text style={ui.link}>{t('Tafsilotlar')}</Text>
                  <Icon name='arrow-right' color={c.primary} size={16} />
                </View>}
              </View>
            </View>
            {!read && <View style={styles.unreadDot} />}
          </Pressable>
        );
      })}

      {!items.length && <Empty
        title={onlyUnread ? t('O‘qilmagan xabar yo‘q') : t('Bugun bildirishnoma yo‘q')}
        subtitle={onlyUnread ? t('Barcha xabarlarni ko‘rib chiqdingiz.') : t('Dori qo‘shsangiz, eslatmalar shu yerda ko‘rinadi.')} />}
      <DemoNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: c.ink,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: c.muted,
    marginTop: 2,
  },
  settings: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 5,
    gap: 5,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tabActive: {
    backgroundColor: c.blueLight,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: c.muted,
  },
  tabTextActive: {
    color: c.primary,
    fontWeight: '700',
  },
  count: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  section: {
    fontSize: 19,
    fontWeight: '800',
    color: c.ink,
  },
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  cardHighlight: {
    backgroundColor: '#F0F6FF',
    borderColor: c.primary + '33',
  },
  iconTile: {
    width: 54,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: c.ink,
    paddingRight: 14,
  },
  line: {
    fontSize: 14,
    color: c.muted,
  },
  inlineLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: c.muted,
    fontVariant: ['tabular-nums'],
  },
  unreadDot: {
    position: 'absolute',
    top: 18,
    right: 16,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: c.primary,
  },
});
