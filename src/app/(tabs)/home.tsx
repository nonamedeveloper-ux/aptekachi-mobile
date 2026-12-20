import { t } from '@/i18n';
import { DrugSuggestions } from '@/components/drug-suggestions';
import { CATEGORY_SEGMENT, skeleton } from '@/data/drug-search';
import { Button, DemoNote, Empty, Icon, IconButton, Screen, Search, Section, ui, type IconName } from '@/components/design-system';
import { MedicineCard } from '@/components/medicine-card';
import { artwork, palette as c } from '@/constants/design';
import { features } from '@/constants/features';
import { appliesOnDate, useAppState, type Medicine } from '@/state/app-state';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const pad = (n: number) => String(n).padStart(2, '0');

type Service = {
  title: string;
  subtitle: string;
  icon: IconName;
  color: string;
  path: '/scanner' | '/chat' | '/pharmacies' | '/interactions' | '/calendar' | '/history' | '/health' | '/medicines';
  /** `features` flagida yashirilgan xizmatlar ko'rinmaydi — scale rejasida qayta yoqiladi. */
  hidden?: boolean;
};

// Bosh sahifadagi xizmatlar — faqat haqiqatan ishlayotganlari. OCR, AI va o'zaro ta'sir tekshiruvi
// tashqi xizmatlar ulanmaguncha yashirilgan; bu yerda tegishli joy dorixonalar, kalendar,
// tarix va salomatlik grafiklariga berildi. features flagini `true`ga qaytarsangiz avtomatik qaytadi.
const services: Service[] = [{
  title: 'Dorixonalar',
  subtitle: 'Yaqin atrofda',
  icon: 'map-marker-plus-outline',
  color: '#E99122',
  path: '/pharmacies',
}, {
  title: 'Kalendar',
  subtitle: 'Oylik qabul',
  icon: 'calendar-month-outline',
  color: c.primary,
  path: '/calendar',
}, {
  title: 'Qabul tarixi',
  subtitle: 'Oxirgi 14 kun',
  icon: 'history',
  color: '#A645CE',
  path: '/history',
}, {
  title: 'Salomatlik',
  subtitle: 'Bajarilish foizi',
  icon: 'chart-bar',
  color: c.success,
  path: '/health',
}, {
  title: 'Skaner',
  subtitle: 'Retsept va QR',
  icon: 'line-scan',
  color: c.primary,
  path: '/scanner',
  hidden: !features.ocrScanner,
}, {
  title: 'AI yordamchi',
  subtitle: 'Savol-javob',
  icon: 'robot-outline',
  color: '#A645CE',
  path: '/chat',
  hidden: !features.aiChat,
}, {
  title: 'O‘zaro ta’sir',
  subtitle: 'Dorilarni tekshirish',
  icon: 'shield-check-outline',
  color: c.success,
  path: '/interactions',
  hidden: !features.interactions,
}];

const visibleServices = services.filter(s => !s.hidden);

const greeting = (hour: number) =>
  hour >= 5 && hour < 11 ? t('Xayrli tong') : hour >= 11 && hour < 17 ? t('Xayrli kun') : hour >= 17 && hour < 22 ? t('Xayrli kech') : t('Xayrli tun');

const firstTime = (m: Medicine) => [...m.schedule.times].sort()[0] ?? '';

export default function Home() {
  const router = useRouter();
  const { profile, medicines } = useAppState();
  const [query, setQuery] = useState('');

  const now = new Date();
  const nowTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const today = medicines
    .filter(m => appliesOnDate(m, now))
    .sort((a, b) => Number(a.status !== 'pending') - Number(b.status !== 'pending') || firstTime(a).localeCompare(firstTime(b)));
  const taken = today.filter(m => m.status === 'taken').length;
  const progress = today.length ? taken / today.length : 0;

  const upcoming = today
    .filter(m => m.status === 'pending')
    .flatMap(m => m.schedule.times.map(time => ({ medicine: m, time })))
    .sort((a, b) => a.time.localeCompare(b.time));
  const next = upcoming.find(item => item.time >= nowTime) ?? upcoming[0];

  // Lotin/kirill va yozilish farqlarini kechiradi ("парацетамол" → "Paracetamol 500 mg")
  const q = skeleton(query);
  const found = medicines.filter(m => skeleton(m.name).includes(q));

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable accessibilityRole='button' accessibilityLabel={t('Profilni ochish')} onPress={() => router.push('/profile')}>
          <Image source={artwork.avatar} style={styles.avatar} />
        </Pressable>
        <View style={ui.flex}>
          <Text style={[ui.sectionTitle, { fontSize: 16 }]}>{greeting(now.getHours())}, {profile.name.split(' ')[0] || t('do‘stim')}!</Text>
          <Text style={ui.muted}>{t('Bugun o‘zingizni qanday his qilyapsiz?')}</Text>
        </View>
        <IconButton icon='bell-outline' label={t('Bildirishnomalar')} onPress={() => router.push('/notifications')} />
      </View>
      <Search value={query} onChangeText={setQuery} />

      {query ? <>
        <Section title={t('Qidiruv natijalari')} />
        {found.map(m => <MedicineCard key={m.id} medicine={m} action />)}
        {!found.length && <Text style={ui.muted}>{t('Jadvalingizda bunday dori yo‘q.')}</Text>}
        <Section title={t('Dorilar katalogi')} />
        <DrugSuggestions
          query={query}
          visible
          onPick={item => router.push({ pathname: '/add-medicine', params: { name: item.label, category: CATEGORY_SEGMENT[item.category] } })} />
        <Text style={ui.muted}>{t('Katalogdan tanlang — dori qo‘shish oynasi nomi bilan ochiladi.')}</Text>
      </> : <>
        <Pressable accessibilityRole='button' accessibilityLabel={t('Bugungi qabul holati')} onPress={() => router.push('/health')}>
          <LinearGradient colors={[c.primary, '#4E9BF5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <ProgressRing progress={progress} label={today.length ? `${Math.round(progress * 100)}%` : '—'} />
            <View style={[ui.flex, { gap: 4 }]}>
              <Text style={styles.heroEyebrow}>{t('Bugungi reja')}</Text>
              <Text style={styles.heroTitle}>
                {today.length ? t('{1} / {2} qabul qilindi', taken, today.length) : t('Bugun dori yo‘q')}
              </Text>
              <View style={styles.nextPill}>
                <Icon name={next ? 'clock-outline' : today.length ? 'check-all' : 'calendar-blank-outline'} color='#fff' size={15} />
                <Text style={styles.nextText} numberOfLines={1}>
                  {next ? t('Keyingi: {1} · {2}', next.time, next.medicine.name) : !today.length ? t('Jadval bo‘sh') : taken === today.length ? t('Hammasi bajarildi') : t('Bugungi dozalar ko‘rib chiqildi')}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </Pressable>

        <Section title={t('Xizmatlar')} />
        <View style={styles.services}>
          {visibleServices.map(s => <Pressable
            key={s.title}
            accessibilityRole='button'
            accessibilityLabel={t(s.title)}
            onPress={() => router.push(s.path)}
            style={({ pressed }) => [styles.service, pressed && ui.pressed]}>
            <View style={[ui.iconTile, { backgroundColor: s.color + '20' }]}>
              <Icon name={s.icon} color={s.color} />
            </View>
            <Text style={styles.serviceTitle} numberOfLines={1}>{t(s.title)}</Text>
            <Text style={styles.serviceSub} numberOfLines={1}>{t(s.subtitle)}</Text>
          </Pressable>)}
        </View>

        <Section title={t('Bugungi dorilar')} action={t('Barchasi')} onPress={() => router.push('/medicines')} />
        {today.map(m => <MedicineCard key={m.id} medicine={m} action />)}
        {!today.length && <>
          <Empty title={t('Bugun uchun dori yo‘q')} subtitle={t('Dori qo‘shsangiz, qabul vaqtlari shu yerda ko‘rinadi.')} />
          <Button title={t('Dori qo‘shish')} icon='plus' onPress={() => router.push('/add-medicine')} />
        </>}
      </>}
      <DemoNote />
    </Screen>
  );
}

function ProgressRing({ progress, label }: { progress: number; label: string }) {
  const size = 76;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke='rgba(255,255,255,0.28)' strokeWidth={stroke} fill='none' />
        {progress > 0 && <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke='#fff'
          strokeWidth={stroke}
          fill='none'
          strokeLinecap='round'
          strokeDasharray={`${length * progress} ${length}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} />}
      </Svg>
      <Text style={styles.ringLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 24,
  },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DCEBFF',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#fff',
  },
  nextPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  nextText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  ringLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
  services: {
    flexDirection: 'row',
    gap: 8,
  },
  service: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 3,
    gap: 6,
    borderRadius: 16,
    backgroundColor: c.card,
  },
  serviceTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: c.ink,
    textAlign: 'center',
  },
  serviceSub: {
    fontSize: 9,
    color: c.muted,
    textAlign: 'center',
  },
});
