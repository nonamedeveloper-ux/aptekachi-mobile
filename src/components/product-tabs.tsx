import { useAppState } from '@/state/app-state';
import { useRouter } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Bell, Bot, Home, User, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BAR_HEIGHT, CurvedBottomBar, NAVIGATION_BLUE } from './curved-bottom-bar';

function TabButton({ label, icon: Icon, badge = false, isFocused, ...props }: TabTriggerSlotProps & {
  label: string;
  icon: LucideIcon;
  badge?: boolean;
}) {
  return (
    <Pressable {...props} accessibilityRole='tab'
      accessibilityLabel={badge ? label + ', o‘qilmagan xabarlar bor' : label}
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
      <View style={styles.symbol}>
        <Icon size={25} strokeWidth={isFocused ? 2.3 : 1.8} color={isFocused ? NAVIGATION_BLUE : '#7D8187'} />
        {badge && <View style={styles.badge} />}
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.label, isFocused && styles.activeLabel]}>{label}</Text>
    </Pressable>
  );
}

export default function ProductTabs() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { medicines, readNotices } = useAppState();
  const hasUnread = medicines.some(medicine => !readNotices.includes(medicine.id));
  const bottomInset = Math.max(insets.bottom, 12);
  return (
    <Tabs>
      <View style={{ flex: 1, paddingBottom: BAR_HEIGHT + bottomInset }}>
        <TabSlot style={{ flex: 1 }} />
      </View>
      <TabList style={{ display: 'none' }}>
        <TabTrigger name='home' href='/home' />
        <TabTrigger name='chat' href='/chat' />
        <TabTrigger name='profile' href='/profile' />
        <TabTrigger name='notifications' href='/notifications' />
        <TabTrigger name='medicines' href='/medicines' />
        <TabTrigger name='calendar' href='/calendar' />
      </TabList>
      <CurvedBottomBar bottomInset={bottomInset} onAdd={() => router.push('/add-medicine')}>
        <TabTrigger name='home' asChild><TabButton label='Bosh sahifa' icon={Home} /></TabTrigger>
        <TabTrigger name='chat' asChild><TabButton label='Ai chat' icon={Bot} /></TabTrigger>
        <View style={{ width: 88 }} />
        <TabTrigger name='profile' asChild><TabButton label='Profil' icon={User} /></TabTrigger>
        <TabTrigger name='notifications' asChild><TabButton label='Bildirishnomalar' icon={Bell} badge={hasUnread} /></TabTrigger>
      </CurvedBottomBar>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 56 },
  symbol: { width: 36, height: 34, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11, lineHeight: 16, textAlign: 'center', color: '#747D87', width: '100%' },
  activeLabel: { color: NAVIGATION_BLUE },
  badge: {
    position: 'absolute', top: 3, right: 2, width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#FF2525', borderWidth: 2, borderColor: '#FFFFFF',
  },
  pressed: { opacity: 0.7 },
});
