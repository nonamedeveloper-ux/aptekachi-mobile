import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { artwork, palette as c } from '@/constants/design';
import { useAppState, type Medicine } from '@/state/app-state';
import { Card, Icon, ui } from './design-system';

export const statusLabel = {
  pending: 'Kutilmoqda',
  taken: 'Qabul qilindi',
  missed: 'O‘tkazib yuborildi',
};

export const statusColor = {
  pending: c.warning,
  taken: c.success,
  missed: c.danger,
};

export function MedicineCard(
  {
    medicine,
    action = false,
  }: {
    medicine: Medicine;
    action?: boolean;
  },
) {
  const router = useRouter();

  const {
    markMedicine,
  } = useAppState();

  return (
    <Card
      style={{
        padding: 12,
        gap: 10,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}>
        <Pressable
          accessibilityRole='button'
          accessibilityLabel={medicine.name + ' tafsilotlari'}
          onPress={() => router.push({
            pathname: '/medicine/[id]',

            params: {
              id: medicine.id,
            },
          })}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <Image
            source={artwork[medicine.color]}
            contentFit='contain'
            style={{
              width: 46,
              height: 46,
            }} />
          <View style={ui.flex}>
            <Text style={ui.label}>{medicine.name}</Text>
            <Text style={ui.muted}>{medicine.time}· {medicine.dose}</Text>
          </View>
        </Pressable>
        {action ? <Pressable
          accessibilityRole='button'
          accessibilityLabel={medicine.status === 'taken' ? 'Qabul belgisini bekor qilish' : 'Ichdim'}
          onPress={() => markMedicine(medicine.id, medicine.status === 'taken' ? 'pending' : 'taken')}
          style={{
            backgroundColor: medicine.status === 'taken' ? c.mint : c.primary,
            paddingHorizontal: 12,
            paddingVertical: 13,
            borderRadius: 12,
          }}>
          {medicine.status === 'taken' ? <Icon name='check' color={c.success} /> : <Text style={ui.buttonText}>Ichdim</Text>}
        </Pressable> : <Icon
          name={medicine.status === 'taken' ? 'check-circle' : medicine.status === 'missed' ? 'close-circle' : 'clock-outline'}
          color={statusColor[medicine.status]} />}
      </View>
      <Text
        style={[ui.muted, {
          color: statusColor[medicine.status],
          fontSize: 11,
        }]}>{statusLabel[medicine.status]}</Text>
    </Card>
  );
}
