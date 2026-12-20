import { Icon } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { openLegal, type LegalPage } from '@/features/legal';
import { t } from '@/i18n';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export type ConsentValues = { termsAndPrivacy: boolean; healthData: boolean };

/**
 * Ikki ALOHIDA, boshlang'ich holatda belgilanmagan rozilik belgisi. Hujjat havolalari belgidan alohida
 * bosiladi (havolani bosish belgini o'zgartirmaydi) va tashqi brauzerda ochiladi — forma holati saqlanadi.
 */
export function ConsentCheckboxes({
  value,
  onChange,
  disabled = false,
}: {
  value: ConsentValues;
  onChange: (next: ConsentValues) => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.wrap}>
      <ConsentRow
        checked={value.termsAndPrivacy}
        disabled={disabled}
        label={t('Foydalanish shartlarini qabul qilaman va Maxfiylik siyosati bilan tanishdim.')}
        onToggle={() => onChange({ ...value, termsAndPrivacy: !value.termsAndPrivacy })}
        links={[['terms', t('Foydalanish shartlari')], ['privacy', t('Maxfiylik siyosati')]]}
      />
      <ConsentRow
        checked={value.healthData}
        disabled={disabled}
        label={t('Sog‘lig‘imga oid ma’lumotlarga Maxfiylik siyosatida ko‘rsatilgan maqsadlarda ishlov berilishiga rozilik bildiraman.')}
        onToggle={() => onChange({ ...value, healthData: !value.healthData })}
        links={[['privacy', t('Maxfiylik siyosati')]]}
      />
    </View>
  );
}

function ConsentRow({
  checked,
  disabled,
  label,
  onToggle,
  links,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
  links: [LegalPage, string][];
}) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole='checkbox'
        accessibilityState={{ checked, disabled }}
        accessibilityLabel={label}
        disabled={disabled}
        hitSlop={4}
        onPress={onToggle}
        style={styles.toggle}>
        <View style={[styles.box, checked && styles.boxChecked]}>
          {checked && <Icon name='check' color='#fff' size={15} />}
        </View>
        <Text style={styles.label}>{label}</Text>
      </Pressable>
      <View style={styles.links}>
        {links.map(([page, title]) => <Pressable
          key={page}
          accessibilityRole='link'
          accessibilityHint={t('Brauzerda ochiladi')}
          hitSlop={6}
          onPress={() => { void openLegal(page); }}>
          <Text style={styles.link}>{title} ↗</Text>
        </Pressable>)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
    marginTop: 4,
  },
  row: {
    gap: 6,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#9AB3D6',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxChecked: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  label: {
    flex: 1,
    color: '#263B5D',
    fontSize: 14,
    lineHeight: 20,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    paddingLeft: 32,
  },
  link: {
    color: c.primary,
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
