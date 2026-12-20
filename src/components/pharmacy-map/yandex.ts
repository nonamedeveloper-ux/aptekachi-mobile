import type { MapData } from './map-html';

// Xarita: 'vector' (standart — MapLibre + MapTiler, OpenStreetMap asosida) yoki 'yandex' (kalitsiz Yandex vidjeti).
export const MAP_PROVIDER = process.env.EXPO_PUBLIC_MAP_PROVIDER === 'yandex' ? 'yandex' : 'vector';

// Yandex belgi uslublari: pm2 + rang + o'lcham (m/l). gn — yashil, gr — kulrang, lb — havorang, rd — qizil, bl — ko'k.
const pinStyle = (open: boolean | null, selected: boolean) =>
  selected ? 'pm2rdl' : open === null ? 'pm2lbm' : open ? 'pm2gnm' : 'pm2grm';

const lngLat = (p: { latitude: number; longitude: number }) => `${p.longitude.toFixed(6)},${p.latitude.toFixed(6)}`;

/** Nuqtalar sig'adigan taxminiy zoom darajasi. */
function zoomFor(points: { latitude: number; longitude: number }[]) {
  if (points.length < 2) return 15;
  const lats = points.map(p => p.latitude);
  const lngs = points.map(p => p.longitude);
  const span = Math.max(Math.max(...lats) - Math.min(...lats), (Math.max(...lngs) - Math.min(...lngs)) * 0.75, 0.002);
  return Math.max(11, Math.min(16, Math.floor(Math.log2(180 / span)) - 1));
}

/** Yandex xarita vidjeti manzili (https://yandex.uz/map-widget/v1). Bir sahifaga 100 tagacha belgi. */
export function yandexWidgetUrl(data: MapData) {
  const selected = data.pins.find(p => p.id === data.selectedId);
  const points = [...data.pins, ...(data.user ? [data.user] : [])];
  const center = selected ?? (points.length
    ? {
      latitude: (Math.min(...points.map(p => p.latitude)) + Math.max(...points.map(p => p.latitude))) / 2,
      longitude: (Math.min(...points.map(p => p.longitude)) + Math.max(...points.map(p => p.longitude))) / 2,
    }
    : data.center);

  const pins = data.pins
    .slice(0, data.user ? 99 : 100)
    .map(p => `${lngLat(p)},${pinStyle(p.open, p.id === data.selectedId)}`);
  if (data.user) pins.push(`${lngLat(data.user)},pm2blm`);

  const params = [
    `ll=${encodeURIComponent(lngLat(center))}`,
    `z=${selected ? 17 : zoomFor(points)}`,
    `pt=${pins.map(encodeURIComponent).join('~')}`,
    'lang=uz_UZ',
    // 🎯 tugmasi bosilganda vidjet qayta yuklanib, barcha nuqtalarga moslanadi.
    `v=${data.fitKey}`,
  ];
  return `https://yandex.uz/map-widget/v1/?${params.join('&')}`;
}
