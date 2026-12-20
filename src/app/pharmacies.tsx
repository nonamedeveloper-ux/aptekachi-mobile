import { t } from '@/i18n';
import * as Location from 'expo-location';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Empty, Heading, Icon, Screen, Search, Segments, ui } from '@/components/design-system';
import { PharmacyMap, type MapData } from '@/components/pharmacy-map';
import { palette as c } from '@/constants/design';
import {
  TASHKENT_CENTER,
  callPharmacy,
  distanceMeters,
  fetchNearbyPharmacies,
  formatDistance,
  openDirections,
  openState,
  type LatLng,
  type Pharmacy,
} from '@/data/pharmacies';

type LocState = 'loading' | 'granted' | 'fallback';

const toneOf = (open: boolean | null) => open === null ? c.muted : open ? c.success : c.danger;

const filters = ['Barchasi', 'Hozir ochiq', 'Kecha-kunduz'];

// GPS javob bermasa (bino ichi, internetsiz) shuncha kutib, oxirgi ma'lum joyga o'tamiz.
const GPS_WAIT_MS = 8000;

export default function Pharmacies() {
  const [user, setUser] = useState<LatLng | null>(null);
  const [locState, setLocState] = useState<LocState>('loading');
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(filters[0]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fitKey, setFitKey] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [loadingList, setLoadingList] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const retry = () => { setLocState('loading'); setAttempt(a => a + 1); };

  useEffect(() => {
    let cancelled = false;

    (async () => {
      let here: LatLng | null = null;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          // Yaqinda aniqlangan joy bo'lsa darhol ishlatiladi: aniq GPS bino ichida 20+ soniya olishi mumkin.
          const pos = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000, requiredAccuracy: 200 })
            ?? await Promise.race([
              Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null),
              new Promise<null>(resolve => setTimeout(() => resolve(null), GPS_WAIT_MS)),
            ])
            ?? await Location.getLastKnownPositionAsync();
          if (pos) here = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        }
      } catch {
        // joylashuv aniqlanmadi — Toshkent markazi ishlatiladi
      }
      if (cancelled) return;
      setUser(here);
      setLocState(here ? 'granted' : 'fallback');
      setLoadError(false);
      setLoadingList(true);
      try {
        const found = await fetchNearbyPharmacies(here ?? TASHKENT_CENTER);
        if (cancelled) return;
        setPharmacies(found);
        setFitKey(k => k + 1);
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const origin = user ?? TASHKENT_CENTER;

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pharmacies
      .map(p => ({ ...p, distance: distanceMeters(origin, p.location), state: openState(p) }))
      .filter(p => !q || (p.name + ' ' + (p.address ?? '')).toLowerCase().includes(q))
      .filter(p => filter === 'Barchasi' || (filter === 'Hozir ochiq' ? p.state.open === true : p.hours?.trim() === '24/7'))
      .sort((a, b) => a.distance - b.distance);
  }, [pharmacies, query, filter, origin]);

  const selected = items.find(p => p.id === selectedId) ?? null;

  const mapData = useMemo<MapData>(() => ({
    user,
    center: origin,
    pins: items.map(p => ({ id: p.id, name: p.name, latitude: p.location.latitude, longitude: p.location.longitude, open: p.state.open, verified: p.verified })),
    selectedId,
    fitKey,
  }), [user, origin, items, selectedId, fitKey]);

  return (
    <Screen>
      <Heading title={t('Yaqin dorixonalar')} subtitle={t('Masofa bo‘yicha saralangan')} back />
      <Search value={query} onChangeText={setQuery} placeholder={t('Dorixona nomi yoki manzil...')} />

      <View style={styles.mapCard}>
        {locState === 'loading'
          ? <View style={styles.mapLoading}>
            <ActivityIndicator color={c.primary} />
            <Text style={ui.muted}>{t('Joylashuv aniqlanmoqda…')}</Text>
          </View>
          : <PharmacyMap data={mapData} onSelect={setSelectedId} />}
        {locState !== 'loading' && <Pressable
          accessibilityRole='button'
          accessibilityLabel={t('Barcha dorixonalarni ko‘rsatish')}
          onPress={() => { setSelectedId(null); setFitKey(k => k + 1); }}
          style={({ pressed }) => [styles.recenter, pressed && ui.pressed]}>
          <Icon name='crosshairs-gps' color={c.primary} size={20} />
        </Pressable>}
      </View>

      {locState === 'fallback' && <Pressable accessibilityRole='button' onPress={retry} style={styles.notice}>
        <Icon name='map-marker-off-outline' color='#B57400' size={18} />
        <Text style={styles.noticeText}>{t('Joylashuv aniqlanmadi — Toshkent markazi ko‘rsatilmoqda. Qayta urinish')}</Text>
      </Pressable>}

      <Segments items={filters} value={filter} onChange={setFilter} />

      {items.map(p => {
        const active = p.id === selected?.id;
        return (
          <Pressable
            key={p.id}
            accessibilityRole='button'
            accessibilityState={{ selected: active }}
            onPress={() => setSelectedId(active ? null : p.id)}
            style={[styles.card, active && styles.cardActive]}>
            <View style={styles.cardHead}>
              <View style={[styles.cardIcon, { backgroundColor: (p.state.open ? c.success : c.muted) + '1A' }]}>
                <Icon name='hospital-box-outline' color={p.state.open ? c.success : c.muted} size={24} />
              </View>
              <View style={ui.flex}>
                <View style={styles.nameRow}>
                  <Text style={styles.name} numberOfLines={1}>{p.name}</Text>
                  {p.verified && <Icon name='check-decagram' color={c.primary} size={16} />}
                </View>
                {!!p.address && <Text style={ui.muted} numberOfLines={1}>{p.address}</Text>}
              </View>
              <Text style={styles.distance}>{formatDistance(p.distance)}</Text>
            </View>
            <View style={styles.metaRow}>
              <View style={[styles.statusPill, { backgroundColor: toneOf(p.state.open) + '1A' }]}>
                <View style={[styles.dot, { backgroundColor: toneOf(p.state.open) }]} />
                <Text style={[styles.statusText, { color: toneOf(p.state.open) }]}>{p.state.label}</Text>
              </View>
            </View>
            {active && <View style={styles.actions}>
              <Pressable
                accessibilityRole='button'
                onPress={() => { void openDirections(p.location, user ?? undefined); }}
                style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && ui.pressed]}>
                <Icon name='navigation-variant-outline' color='#fff' size={20} />
                <Text style={[styles.btnText, { color: '#fff' }]}>{t('Yo‘nalish')}</Text>
              </Pressable>
              {!!p.phone && <Pressable
                accessibilityRole='button'
                onPress={() => { void callPharmacy(p.phone!); }}
                style={({ pressed }) => [styles.btn, styles.btnGhost, pressed && ui.pressed]}>
                <Icon name='phone-outline' color={c.primary} size={20} />
                <Text style={[styles.btnText, { color: c.primary }]}>{t('Qo‘ng‘iroq')}</Text>
              </Pressable>}
            </View>}
          </Pressable>
        );
      })}
      {loadingList && !loadError && <View style={styles.listLoading}><ActivityIndicator color={c.primary} /><Text style={ui.muted}>{t('Yaqin dorixonalar qidirilmoqda…')}</Text></View>}
      {loadError && <Pressable accessibilityRole='button' onPress={retry} style={styles.notice}>
        <Icon name='wifi-off' color='#B57400' size={18} />
        <Text style={styles.noticeText}>{t('Dorixonalarni yuklab bo‘lmadi. Internetni tekshirib, qayta urinish uchun bosing.')}</Text>
      </Pressable>}
      {!loadingList && !loadError && !items.length && <Empty title={t('Dorixona topilmadi')} subtitle={t('Qidiruv yoki filtrni o‘zgartiring.')} />}

      <Text style={styles.sample}>{t('Ma’lumotlar: OpenStreetMap hamjamiyati. Ish vaqti va telefon ba’zan eskirgan bo‘lishi mumkin.')}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapCard: {
    height: 300,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#E8EEF5',
  },
  mapLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  recenter: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2A4A7A',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 14,
    backgroundColor: c.warning + '1F',
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    color: '#8A5A00',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 14,
    gap: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  cardActive: {
    borderColor: c.primary,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '800',
    color: c.ink,
  },
  distance: {
    fontSize: 14,
    fontWeight: '700',
    color: c.primary,
  },
  metaRow: {
    flexDirection: 'row',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnPrimary: {
    backgroundColor: c.primary,
  },
  btnGhost: {
    backgroundColor: c.blueLight,
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  listLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  sample: {
    fontSize: 12,
    color: c.muted,
    textAlign: 'center',
  },
});
