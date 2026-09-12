import { Text, Switch, View } from 'react-native';
import { Card, DemoNote, Heading, Row, Screen, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';

export default function Settings() {
  const {
    reminders,
    setReminders,
  } = useAppState();

  return (
    <Screen>
      <Heading title='Sozlamalar' back />
      <Card>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
          }}>
          <View style={ui.flex}>
            <Text style={ui.label}>Dori eslatmalari</Text>
            <Text style={ui.muted}>Eslatmalar uchun tanlovingiz</Text>
          </View>
          <Switch
            accessibilityLabel='Dori eslatmalari'
            value={reminders}
            onValueChange={setReminders}
            trackColor={{
              true: c.primary,
              false: c.border,
            }} />
        </View>
        <Text style={ui.muted}>Tanlov seans davomida saqlanadi. Telefonga bildirishnoma yuborish hali ulanmagan.</Text>
      </Card>
      <Row title='Ilova tili' subtitle='O‘zbekcha' icon='translate' />
      <Row title='Ko‘rinish' subtitle='Yorug‘ dizayn' icon='white-balance-sunny' />
      <Row title='Ilova versiyasi' subtitle='1.0.0' icon='information-outline' />
      <DemoNote />
    </Screen>
  );
}
