import { palette as c } from '@/constants/design';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './design-system';

function TabButton(
  {
    label,
    icon,
    isFocused,
    ...props
  }: TabTriggerSlotProps & {
    label: string;
    icon: IconName;
  },
) {
  return (
    <Pressable
      {...props}
      accessibilityRole='tab'
      accessibilityLabel={label}
      accessibilityState={{
        selected: isFocused,
      }}
      style={styles.tab}>
      <View
        style={[styles.symbol, isFocused && {
          backgroundColor: c.blueLight,
        }]}>
        <Icon name={icon} color={isFocused ? c.primary : c.muted} />
      </View>
      <Text
        numberOfLines={1}
        style={[styles.label, isFocused && {
          color: c.primary,
          fontWeight: '700',
        }]}>{label}</Text>
    </Pressable>
  );
}

export default function ProductTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot
        style={{
          flex: 1,
        }} />
      <TabList asChild>
        <View
          // expo-router's Slot clones this child and requires a single style object.
          style={StyleSheet.flatten([styles.bar, {
            paddingBottom: Math.max(insets.bottom, 8),
          }])}>
          <TabTrigger name='home' href='/home' asChild>
            <TabButton label='Bosh sahifa' icon='home-outline' />
          </TabTrigger>
          <TabTrigger name='medicines' href='/medicines' asChild>
            <TabButton label='Dorilar' icon='pill' />
          </TabTrigger>
          <TabTrigger name='calendar' href='/calendar' asChild>
            <TabButton label='Kalendar' icon='calendar-blank-outline' />
          </TabTrigger>
          <TabTrigger name='notifications' href='/notifications' asChild>
            <TabButton label='Bildirishlar' icon='bell-outline' />
          </TabTrigger>
          <TabTrigger name='profile' href='/profile' asChild>
            <TabButton label='Profil' icon='account-outline' />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: c.card,
    borderTopWidth: 1,
    borderColor: c.border,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    minHeight: 52,
  },

  symbol: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },

  label: {
    fontSize: 10,
    color: c.muted,
  },
});
