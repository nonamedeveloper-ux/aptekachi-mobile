import { palette as c } from '@/constants/design';
import type { LatLng } from '@/data/pharmacies';

export type MapPin = { id: string; name: string; latitude: number; longitude: number; open: boolean | null; verified?: boolean };

export type MapData = {
  user: LatLng | null;
  center: LatLng;
  pins: MapPin[];
  selectedId: string | null;
  /** O'zgarganda xarita barcha nuqtalarni ko'rsatadigan qilib qayta moslanadi. */
  fitKey: number;
};

export type MapMessage = { type: 'ready' } | { type: 'select'; id: string };

// Vektorli xarita (MapLibre GL). Fon va yozuvlar dorixona ma'lumotlari bilan bir xil manbadan — OpenStreetMap,
// shuning uchun belgilar xaritadagi binolar va yozuvlar bilan mos tushadi. Kalit bo'lmasa — kalitsiz CARTO rastri.
const maptilerKey = process.env.EXPO_PUBLIC_MAPTILER_KEY;
const style = maptilerKey
  ? JSON.stringify(`https://api.maptiler.com/maps/streets-v2/style.json?key=${maptilerKey}`)
  : JSON.stringify({
    version: 8,
    sources: {
      carto: {
        type: 'raster',
        tiles: ['a', 'b', 'c', 'd'].map(s => `https://${s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png`),
        tileSize: 256,
        attribution: '© OpenStreetMap, © CARTO',
      },
    },
    layers: [{ id: 'carto', type: 'raster', source: 'carto' }],
  });

// Mobil ilovada WebView ichida, web'da iframe ichida ishlaydi; ikkalasi bir xil HTML'dan foydalanadi.
export const mapHtml = `<!doctype html>
<html><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" />
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>
  html, body, #map { margin: 0; height: 100%; background: #EEF1F4; font-family: -apple-system, system-ui, sans-serif; }
  .maplibregl-ctrl-attrib { font-size: 9px; }
  .pin { position: relative; display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 13px 13px 13px 3px;
    transform: rotate(-45deg); border: 2.5px solid #fff; box-shadow: 0 3px 10px rgba(20,40,80,.3); cursor: pointer; transition: transform .15s; }
  .pin span { transform: rotate(45deg); color: #fff; font-weight: 900; font-size: 14px; line-height: 1; }
  .pin.open { background: ${c.success}; }
  .pin.closed { background: #9AA5B4; }
  .pin.unknown { background: #6F8FB8; }
  .pin.selected { background: ${c.primary}; transform: rotate(-45deg) scale(1.3); }
  .pin.verified::after { content: ''; position: absolute; right: -3px; top: -3px; width: 10px; height: 10px; border-radius: 5px;
    background: #FFC233; border: 2px solid #fff; }
  .me { width: 16px; height: 16px; border-radius: 8px; background: ${c.primary}; border: 3px solid #fff; box-shadow: 0 0 0 7px rgba(52,127,231,.22); }
  .zoom { position: absolute; right: 12px; top: 12px; z-index: 5; display: flex; flex-direction: column; background: #fff;
    border-radius: 14px; box-shadow: 0 2px 10px rgba(20,40,80,.18); overflow: hidden; }
  .zoom button { width: 42px; height: 42px; border: 0; background: #fff; color: ${c.primary}; font-size: 24px; font-weight: 600;
    line-height: 1; cursor: pointer; padding: 0; }
  .zoom button:active { background: #EEF4FC; }
  .zoom button + button { border-top: 1px solid #E3EAF3; }
</style>
</head><body><div id="map"></div>
<div class="zoom">
  <button aria-label="Kattalashtirish" onclick="map.zoomIn()">+</button>
  <button aria-label="Kichraytirish" onclick="map.zoomOut()">&minus;</button>
</div>
<script>
  var map = new maplibregl.Map({
    container: 'map', style: ${style}, center: [69.2797, 41.3111], zoom: 14,
    attributionControl: false, dragRotate: false, pitchWithRotate: false, maxZoom: 19
  });
  map.touchZoomRotate.disableRotation();
  // O'ng pastki burchakda ilovaning "joylashuvim" tugmasi turadi — atributsiya chapda.
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

  // Yozuvlar imkon qadar o'zbek (lotin) tilida: name:uz → name:latin → asl nom.
  map.on('styledata', function () {
    map.getStyle().layers.forEach(function (l) {
      if (l.type === 'symbol' && l.layout && l.layout['text-field'] && !l.__uz) {
        try { map.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:uz'], ['get', 'name:latin'], ['get', 'name']]); } catch (e) {}
        l.__uz = true;
      }
    });
  });

  var markers = [], meMarker = null, lastFit = -1, lastSelected = null, pending = null, loaded = false;

  function send(msg) {
    var text = JSON.stringify(msg);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text);
    else if (window.parent !== window) window.parent.postMessage(text, '*');
  }

  function render(data) {
    markers.forEach(function (m) { m.remove(); });
    markers = [];
    var bounds = new maplibregl.LngLatBounds();
    data.pins.forEach(function (p) {
      // Tashqi element MapLibre tomonidan joylashtiriladi (transform), shuning uchun shakl ichki .pin'da.
      var el = document.createElement('div');
      var cls = 'pin ' + (p.id === data.selectedId ? 'selected' : p.open === null ? 'unknown' : p.open ? 'open' : 'closed') + (p.verified ? ' verified' : '');
      el.title = p.name;
      el.innerHTML = '<div class="' + cls + '"><span>+</span></div>';
      if (p.id === data.selectedId) el.style.zIndex = '10';
      el.addEventListener('click', function (e) { e.stopPropagation(); send({ type: 'select', id: p.id }); });
      var m = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, 4] }).setLngLat([p.longitude, p.latitude]).addTo(map);
      markers.push(m);
      bounds.extend([p.longitude, p.latitude]);
    });
    if (data.user) {
      var u = [data.user.longitude, data.user.latitude];
      if (!meMarker) {
        var me = document.createElement('div'); me.className = 'me';
        meMarker = new maplibregl.Marker({ element: me }).setLngLat(u).addTo(map);
      } else meMarker.setLngLat(u);
      bounds.extend(u);
    }
    if (data.fitKey !== lastFit) {
      lastFit = data.fitKey;
      if (!bounds.isEmpty() && data.pins.length) map.fitBounds(bounds, { padding: 48, maxZoom: 16, duration: 0 });
      else map.jumpTo({ center: [data.center.longitude, data.center.latitude], zoom: 15 });
    } else if (data.selectedId && data.selectedId !== lastSelected) {
      var s = data.pins.filter(function (p) { return p.id === data.selectedId; })[0];
      if (s) map.easeTo({ center: [s.longitude, s.latitude], zoom: Math.max(map.getZoom(), 16.5), duration: 450 });
    }
    lastSelected = data.selectedId;
  }

  window.__update = function (data) { if (loaded) render(data); else pending = data; };
  map.on('load', function () { loaded = true; if (pending) render(pending); });

  window.addEventListener('message', function (e) {
    try { var msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; if (msg && msg.type === 'update') window.__update(msg.data); } catch (err) {}
  });
  send({ type: 'ready' });
</script></body></html>`;
