import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { mapHtml, type MapData, type MapMessage } from './map-html';
import { MAP_PROVIDER, yandexWidgetUrl } from './yandex';

export type { MapData, MapPin } from './map-html';

type Props = { data: MapData; onSelect: (id: string) => void };

// Web: react-native-webview ishlamaydi, shuning uchun xarita iframe ichida ochiladi.
export function PharmacyMap(props: Props) {
  return MAP_PROVIDER === 'yandex' ? <YandexMap data={props.data} /> : <VectorMap {...props} />;
}

function YandexMap({ data }: { data: MapData }) {
  const src = useMemo(() => yandexWidgetUrl(data), [data]);

  return (
    <View style={styles.wrap}>
      {createElement('iframe', {
        src,
        title: 'Dorixonalar xaritasi',
        loading: 'lazy',
        sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
        referrerPolicy: 'no-referrer-when-downgrade',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}

function VectorMap({ data, onSelect }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const selectRef = useRef(onSelect);

  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || typeof event.data !== 'string') return;
      try {
        const msg = JSON.parse(event.data) as MapMessage;
        if (msg.type === 'ready') setReady(true);
        else if (msg.type === 'select') selectRef.current(msg.id);
      } catch {
        // e'tiborsiz
      }
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, []);

  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage(JSON.stringify({ type: 'update', data }), '*');
  }, [data, ready]);

  return (
    <View style={styles.wrap}>
      {createElement('iframe', {
        ref: frame,
        srcDoc: mapHtml,
        title: 'Dorixonalar xaritasi',
        style: { border: 0, width: '100%', height: '100%' },
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, overflow: 'hidden' },
});
