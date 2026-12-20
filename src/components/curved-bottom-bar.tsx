import { t } from '@/i18n';
import { Plus } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export const NAVIGATION_BLUE = '#3B82F6';
export const BAR_HEIGHT = 104;
const CENTER_GAP = 88;

export function CurvedBottomBar({ left, right, bottomInset, onAdd }: {
  left: ReactNode;
  right: ReactNode;
  bottomInset: number;
  onAdd: () => void;
}) {
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number>();
  const width = measuredWidth ?? Math.min(windowWidth, 480);
  const center = width / 2;
  const height = BAR_HEIGHT + bottomInset;
  // Smooth tangent joins; the 64 px FAB ends at y=76, 8 px above the bowl.
  const outline = [
    'M 0 38 Q 0 24 14 24',
    `H ${center - 60}`,
    `C ${center - 48} 24 ${center - 40} 30 ${center - 40} 44`,
    `C ${center - 40} 66 ${center - 22} 84 ${center} 84`,
    `C ${center + 22} 84 ${center + 40} 66 ${center + 40} 44`,
    `C ${center + 40} 30 ${center + 48} 24 ${center + 60} 24`,
    `H ${width - 14} Q ${width} 24 ${width} 38`,
    `V ${height} H 0 Z`,
  ].join(' ');
  return (
    <View pointerEvents='box-none' style={[styles.dock, { height }]}
      onLayout={event => setMeasuredWidth(event.nativeEvent.layout.width)}>
      <Svg pointerEvents='none' width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={styles.background}>
        <Path d={outline} fill='none' stroke='#263248' strokeOpacity={0.035} strokeWidth={8} />
        <Path d={outline} fill='none' stroke='#263248' strokeOpacity={0.045} strokeWidth={4} />
        <Path d={outline} fill='#FFFFFF' stroke='#E5E9EF' strokeWidth={1} />
      </Svg>
      <View pointerEvents='box-none' style={[styles.items, { paddingBottom: bottomInset }]}>
        <View style={styles.side}>{left}</View>
        <View style={{ width: CENTER_GAP }} />
        <View style={styles.side}>{right}</View>
      </View>
      <Pressable accessibilityRole='button' accessibilityLabel={t('Dori qo‘shish')}
        onPress={onAdd} style={({ pressed }) => [styles.fab, pressed && styles.pressed]}>
        <Plus size={36} color='#FFFFFF' strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { position: 'absolute', bottom: 0, width: '100%', maxWidth: 480, alignSelf: 'center' },
  background: { position: 'absolute', bottom: 0 },
  items: { flex: 1, flexDirection: 'row', paddingTop: 40, paddingHorizontal: 6, alignItems: 'flex-start' },
  side: { flex: 1, flexDirection: 'row' },
  fab: {
    position: 'absolute', top: 12, left: '50%', marginLeft: -32,
    width: 64, height: 64, borderRadius: 32, backgroundColor: NAVIGATION_BLUE,
    alignItems: 'center', justifyContent: 'center',
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
});
