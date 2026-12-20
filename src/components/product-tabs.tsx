import { t } from '@/i18n';
import { useRouter } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Bot, Calendar, Home, MapPin, User, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { features } from '@/constants/features';
import { BAR_HEIGHT, CurvedBottomBar, NAVIGATION_BLUE } from './curved-bottom-bar';

function TabButton({ label, icon: Icon, badge = false, isFocused, ...props }: TabTriggerSlotProps & {
  label: string;
  icon: LucideIcon;
  badge?: boolean;
}) {
  return (
    <Pressable {...props} accessibilityRole='tab'
      accessibilityLabel={badge ? label + t(', o‘qilmagan xabarlar bor') : label}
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
  const bottomInset = Math.max(insets.bottom, 12);
  return (
    <Tabs>
      <View style={{ flex: 1, paddingBottom: BAR_HEIGHT + bottomInset }}>
        <TabSlot style={{ flex: 1 }} />
      </View>
      <TabList style={{ display: 'none' }}>
        <TabTrigger name='home' href='/home' />
        {features.aiChat && <TabTrigger name='chat' href='/chat' />}
        <TabTrigger name='profile' href='/profile' />
        <TabTrigger name='notifications' href='/notifications' />
        <TabTrigger name='medicines' href='/medicines' />
        <TabTrigger name='calendar' href='/calendar' />
      </TabList>
      <CurvedBottomBar
        bottomInset={bottomInset}
        onAdd={() => router.push('/add-medicine')}
        // AI chat yashirin bo'lsa uning joyi dorixonalarga beriladi — panelda ishlayotgan funksiyalar turadi.
        left={<>
          <TabTrigger name='home' asChild><TabButton label={t('Bosh sahifa')} icon={Home} /></TabTrigger>
          {features.aiChat
            ? <TabTrigger name='chat' asChild><TabButton label={t('AI yordamchi')} icon={Bot} /></TabTrigger>
            : <Pressable accessibilityRole='button' accessibilityLabel={t('Dorixonalar')}
                onPress={() => router.push('/pharmacies')}
                style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
                <View style={styles.symbol}><MapPin size={25} strokeWidth={1.8} color='#7D8187' /></View>
                <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.label}>{t('Dorixonalar')}</Text>
              </Pressable>}
        </>}
        right={<>
          <TabTrigger name='calendar' asChild><TabButton label={t('Kalendar')} icon={Calendar} /></TabTrigger>
          <TabTrigger name='profile' asChild><TabButton label={t('Profil')} icon={User} /></TabTrigger>
        </>} />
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
