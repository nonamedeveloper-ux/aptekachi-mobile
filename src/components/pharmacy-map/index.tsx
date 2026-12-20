import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { mapHtml, type MapData, type MapMessage } from './map-html';
import { MAP_PROVIDER, yandexWidgetUrl } from './yandex';

export type { MapData, MapPin } from './map-html';

type Props = { data: MapData; onSelect: (id: string) => void };

export function PharmacyMap(props: Props) {
  return MAP_PROVIDER === 'yandex' ? <YandexMap data={props.data} /> : <VectorMap {...props} />;
}

function YandexMap({ data }: { data: MapData }) {
  const uri = useMemo(() => yandexWidgetUrl(data), [data]);

  return (
    <View style={styles.wrap}>
      <WebView
        source={{ uri }}
        nestedScrollEnabled
        // Vidjet ichidagi "Yandex Xaritada ochish" kabi havolalar tashqi ilovada ochiladi.
        onShouldStartLoadWithRequest={request => {
          if (request.url.startsWith('https://yandex.uz/map-widget/') || request.url === 'about:blank') return true;
          void Linking.openURL(request.url);
          return false;
        }}
        style={styles.map} />
    </View>
  );
}

function VectorMap({ data, onSelect }: Props) {
  const web = useRef<WebView>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) web.current?.injectJavaScript(`window.__update(${JSON.stringify(data)}); true;`);
  }, [data, ready]);

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data) as MapMessage;
      if (msg.type === 'ready') setReady(true);
      else if (msg.type === 'select') onSelect(msg.id);
    } catch {
      // xaritadan noma'lum xabar — e'tiborsiz
    }
  };

  return (
    <View style={styles.wrap}>
      <WebView
        ref={web}
        source={{ html: mapHtml }}
        originWhitelist={['*']}
        onMessage={onMessage}
        nestedScrollEnabled
        style={styles.map} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, overflow: 'hidden' },
  map: { flex: 1, backgroundColor: '#E8EEF5' },
});
