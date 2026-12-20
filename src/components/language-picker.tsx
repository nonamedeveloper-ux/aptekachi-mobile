import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { LanguageFlag } from '@/components/language-flag';
import { palette as c } from '@/constants/design';
import { LANGUAGES, t, type Language } from '@/i18n';
import { changeLanguage, useLanguage } from '@/i18n/use-language';

// Til tanlash kartochkalari — til tanlash ekranida ham, Sozlamalarda ham bir xil.
// Til nomlari va salomlashuv ataylab tarjima qilinmaydi: har kim o'z tilini o'z yozuvida topadi.
// Til almashganda ekran qayta chiziladi (_layout: key={language}), shuning uchun belgi ZoomIn bilan "chiqadi".

/** Ekrandagi tartib: asosiy til, keyin rus, keyin qoraqalpoq (dizayn bo'yicha) */
const ORDER: Language[] = ['uz', 'ru', 'kaa'];
const options = ORDER.map(id => LANGUAGES.find(item => item.id === id)!);

export function LanguagePicker({ compact = false }: { compact?: boolean }) {
  const language = useLanguage();
  return (
    <View accessibilityRole='radiogroup' accessibilityLabel={t('Ilova tili')} style={compact ? styles.listCompact : styles.list}>
      {options.map(item => (
        <LanguageCard
          key={item.id}
          id={item.id}
          label={item.label}
          greeting={item.greeting}
          active={item.id === language}
          compact={compact}
        />
      ))}
    </View>
  );
}

function LanguageCard({ id, label, greeting, active, compact }: {
  id: Language; label: string; greeting: string; active: boolean; compact: boolean;
}) {
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={pressStyle}>
      <Pressable
        accessibilityRole='radio'
        accessibilityState={{ checked: active }}
        accessibilityLabel={label}
        onPressIn={() => { scale.value = withSpring(0.97, { damping: 18, stiffness: 400 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 14, stiffness: 300 }); }}
        onPress={() => { if (!active) changeLanguage(id); }}
        style={[styles.card, compact && styles.cardCompact, active && styles.cardActive]}>
        <View style={[styles.flagWrap, active && styles.flagWrapActive]} aria-hidden>
          <LanguageFlag language={id} width={compact ? 40 : 52} />
        </View>
        <View style={styles.texts}>
          <Text style={[styles.label, compact && styles.labelCompact, active && styles.labelActive]} numberOfLines={1}>
            {label}
          </Text>
          {!compact && <Text style={[styles.greeting, active && styles.greetingActive]} numberOfLines={1}>{greeting}</Text>}
        </View>
        {active ? (
          <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.check}>
            <MaterialCommunityIcons name='check' size={compact ? 15 : 17} color='#fff' />
          </Animated.View>
        ) : (
          <View style={[styles.radio, compact && styles.radioCompact]} />
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14, width: '100%' },
  listCompact: { gap: 10, width: '100%' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 84,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#fff',
    shadowColor: '#1D3B66',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardCompact: { minHeight: 60, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, gap: 12 },
  cardActive: {
    borderColor: c.primary,
    backgroundColor: '#EAF2FF',
    shadowColor: c.primary,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 5,
  },
  flagWrap: { borderRadius: 9, padding: 2, backgroundColor: '#F2F6FB' },
  flagWrapActive: { backgroundColor: '#fff' },
  texts: { flex: 1, gap: 3 },
  label: { color: '#1C2B44', fontSize: 18, fontWeight: '700', letterSpacing: -0.2 },
  labelCompact: { fontSize: 16 },
  labelActive: { color: '#14315C' },
  greeting: { color: '#8A97A8', fontSize: 13.5, fontWeight: '500' },
  greetingActive: { color: '#4D78B3' },
  radio: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: '#C3CDD9', backgroundColor: '#fff' },
  radioCompact: { width: 24, height: 24, borderRadius: 12 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.primary,
  },
});
