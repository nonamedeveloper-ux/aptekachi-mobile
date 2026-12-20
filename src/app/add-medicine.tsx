import { t } from '@/i18n';
import { useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, Switch, Text, View } from 'react-native';
import { Button, Card, DemoNote, Field, Heading, Icon, Screen, Segments, Stepper, WeekdayPicker, ui } from '@/components/design-system';
import { TimeField } from '@/components/time-picker';
import { palette as c } from '@/constants/design';
import { features } from '@/constants/features';
import { localIsoDate, useAppState } from '@/state/app-state';
import type { OcrResult } from '@/data/ocr';
import { CATEGORY_SEGMENT } from '@/data/drug-search';
import { DrugSuggestions } from '@/components/drug-suggestions';

const allDays = [0, 1, 2, 3, 4, 5, 6];

const defaultTimesTable: Record<number, string[]> = {
  1: ['08:00'],
  2: ['08:00', '20:00'],
  3: ['08:00', '14:00', '20:00'],
  4: ['08:00', '12:00', '16:00', '20:00'],
};

const defaultTimesFor = (count?: number) => defaultTimesTable[Math.min(Math.max(count ?? 1, 1), 4)] ?? ['08:00'];

export default function AddMedicine() {
  const router = useRouter();

  const {
    ocr,
    edit,
    name: presetName,
    category: presetCategory,
  } = useLocalSearchParams<{
    ocr?: string;
    edit?: string;
    /** Bosh sahifa qidiruvidan katalog taklifi tanlanganda */
    name?: string;
    category?: string;
  }>();

  const ocrResult = useMemo<OcrResult | null>(() => {
    if (!ocr) return null;

    try {
      return JSON.parse(ocr) as OcrResult;
    } catch {
      return null;
    }
  }, [ocr]);

  const {
    addMedicine,
    updateMedicine,
    medicines,
  } = useAppState();

  // Tahrirlash rejimi: mavjud dori topilsa, forma uning qiymatlari bilan to'ldiriladi.
  const editing = useMemo(() => edit ? medicines.find(m => m.id === edit) ?? null : null, [edit, medicines]);

  const [name, setName] = useState(editing?.name ?? ocrResult?.name ?? presetName ?? '');
  const [dose, setDose] = useState(editing?.dose ?? ocrResult?.dose ?? '');
  const [times, setTimes] = useState(editing?.schedule.times ?? defaultTimesFor(ocrResult?.timesPerDay));
  const [category, setCategory] = useState(editing?.category ?? presetCategory ?? 'Boshqa');
  const [expanded, setExpanded] = useState(!!editing || !!ocrResult?.durationDays);
  const [days, setDays] = useState<number[]>(editing ? (editing.schedule.days.length === 0 ? allDays : editing.schedule.days) : allDays);
  const [durationMode, setDurationMode] = useState((editing ? editing.schedule.durationDays != null : !!ocrResult?.durationDays) ? 'Muddatli' : 'Doimiy');
  const [durationDays, setDurationDays] = useState(editing?.schedule.durationDays ?? ocrResult?.durationDays ?? 5);
  const [reminder, setReminder] = useState(editing?.schedule.reminder ?? true);
  const [error, setError] = useState('');
  const [nameFocused, setNameFocused] = useState(false);

  const addTime = () => setTimes(items => items.length >= 4 ? items : [...items, '08:00']);
  const removeTime = (index: number) => setTimes(items => items.filter((_, i) => i !== index));
  const updateTime = (index: number, value: string) => setTimes(items => items.map((item, i) => i === index ? value : item));

  // Serverni kutmaydi: dori darhol qo'shiladi/yangilanadi, serverga fonda yuboriladi (state/app-state.tsx).
  const save = () => {
    if (!name.trim() || !dose.trim()) { setError(t('Dori nomi va retseptdagi dozani kiriting.')); return; }
    setError('');
    // Tahrirlashda boshlanish sanasi saqlanadi (bugunga qaytarilmaydi); yangi qo'shishda bugun.
    const localSchedule = { times: [...times].sort(), days: days.length === 7 ? [] : days, startDate: editing ? editing.schedule.startDate : localIsoDate(), durationDays: durationMode === 'Muddatli' ? durationDays : null, reminder };
    if (editing) {
      updateMedicine(editing.id, { name: name.trim(), dose: dose.trim(), category, color: editing.color, status: editing.status, schedule: localSchedule });
    } else {
      addMedicine({ name: name.trim(), dose: dose.trim(), category, color: 'blue', status: 'pending', schedule: localSchedule });
    }
    router.replace('/medicines');
  };
  return (
    <Screen>
      <Heading title={editing ? t('Dorini tahrirlash') : t('Dori qo‘shish')} subtitle={editing ? t('Ma’lumotlarni yangilang') : t('Retseptdagi ma’lumotlarni kiriting')} back />
      {ocrResult && <Card
        style={{
          backgroundColor: c.blueLight,
          gap: 4,
        }}>
        <Text style={ui.label}>{t('OCR orqali oldindan to‘ldirildi')}</Text>
        <Text style={ui.muted}>{t('Ma’lumotlarni tekshiring — qabul vaqti va turkumni albatta o‘zingiz tanlang.')}</Text>
      </Card>}
      {features.ocrScanner && <Button secondary title={t('Retseptni skanerlash')} icon='qrcode-scan' onPress={() => router.push('/scanner')} />}
      <Card>
        <Field
          label={t('Dori nomi')}
          value={name}
          onChangeText={setName}
          placeholder={t('Dori nomi va kuchi')}
          autoCorrect={false}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)} />
        <DrugSuggestions
          query={name}
          visible={nameFocused}
          onPick={item => {
            setName(item.label);
            setCategory(CATEGORY_SEGMENT[item.category]);
          }} />
        <Field label={t('Retseptdagi doza')} value={dose} onChangeText={setDose} placeholder={t('Shifokor belgilagan doza')} />
        <View style={{ gap: 8 }}>
          <Text style={ui.label}>{t('Qabul qilish vaqti')}</Text>
          {times.map((time, index) => <View
            key={index}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}>
            <TimeField value={time} onChange={value => updateTime(index, value)} label={t('{1}-qabul vaqti', index + 1)} />
            {times.length > 1 && <Pressable
              accessibilityRole='button'
              accessibilityLabel={t('{1}-vaqtni o‘chirish', index + 1)}
              onPress={() => removeTime(index)}
              style={ui.eye}>
              <Icon name='close' color={c.muted} size={18} />
            </Pressable>}
          </View>)}
          {times.length < 4 && <Pressable accessibilityRole='button' onPress={addTime} style={{ alignSelf: 'flex-start' }}>
            <Text style={ui.link}>{t('+ Yana vaqt qo‘shish')}</Text>
          </Pressable>}
        </View>
        <View style={{ gap: 8 }}>
          <Text style={ui.label}>{t('Dori turi')}</Text>
          <Segments items={['Boshqa', 'Og‘riq', 'Antibiotik', 'Vitamin']} value={category} onChange={setCategory} />
        </View>
      </Card>

      <Pressable
        accessibilityRole='button'
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(value => !value)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingVertical: 4,
        }}>
        <Text style={ui.link}>{t('Kengaytirilgan sozlamalar')}</Text>
        <Icon name={expanded ? 'chevron-up' : 'chevron-down'} color={c.primary} size={20} />
      </Pressable>

      {expanded && <Card style={{ gap: 16 }}>
        <View style={{ gap: 8 }}>
          <Text style={ui.label}>{t('Qaysi kunlari ichiladi')}</Text>
          <WeekdayPicker selected={days} onChange={setDays} />
        </View>

        <View style={{ gap: 8 }}>
          <Text style={ui.label}>{t('Davolash muddati')}</Text>
          <Segments items={['Doimiy', 'Muddatli']} value={durationMode} onChange={setDurationMode} />
          {durationMode === 'Muddatli' && <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}>
            <Stepper value={durationDays} min={1} max={90} onChange={setDurationDays} label={t('Kun soni')} />
            <Text style={ui.muted}>{t('kun davom etadi')}</Text>
          </View>}
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 16,
          }}>
          <View style={ui.flex}>
            <Text style={ui.label}>{t('Ushbu dori uchun eslatma')}</Text>
            <Text style={ui.muted}>{t('Yoqilgan bo‘lsa, bu dori eslatmalar ro‘yxatida ko‘rinadi')}</Text>
          </View>
          <Switch
            accessibilityLabel={t('Ushbu dori uchun eslatma')}
            value={reminder}
            onValueChange={setReminder}
            trackColor={{
              true: c.primary,
              false: c.border,
            }} />
        </View>
      </Card>}

      {!!error && <Text accessibilityRole='alert' style={ui.error}>{error}</Text>}
      <Button title={editing ? t('O‘zgarishlarni saqlash') : t('Jadvalga qo‘shish')} onPress={save} />
      <DemoNote />
    </Screen>
  );
}
