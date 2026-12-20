import { t } from '@/i18n';
import { useState } from 'react';
import { Redirect } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, Card, DemoNote, Field, Heading, Screen, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { features } from '@/constants/features';
import { useAppState } from '@/state/app-state';

export default function Chat() {
  // AI chat xizmati ulanmagan — ekran yashirilgan. Flagni `true`ga qaytarsangiz avtomatik qaytadi.
  if (!features.aiChat) return <Redirect href='/home' />;
  return <ChatScreen />;
}

function ChatScreen() {
  const {
    messages,
    setMessages,
  } = useAppState();

  const [draft, setDraft] = useState('');

  const send = () => {
    if (!draft.trim())  
      return;

    const id = String(Date.now());

    setMessages(items => [...items, {
      id,
      role: 'user',
      text: draft.trim(),
    }, {
      id: id + 'reply',
      role: 'assistant',
      text: 'AI xizmati hozircha ulanmagan. Savolingiz yuborilmadi. Dori qabul qilish bo‘yicha shifokor yoki farmatsevt bilan maslahatlashing.',
    }]);

    setDraft('');
  };

  return (
    <Screen>
      <Heading title='Aptekachi AI' subtitle={t('Sizning salomatlik yordamchingiz')} />
      <DemoNote extra={t('AI javoblari xizmati hali ulanmagan.')} />
      <View
        style={{
          flex: 1,
          gap: 16,
          paddingVertical: 16,
        }}>
        {messages.map(m => <Card
          key={m.id}
          style={{
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '88%',
            backgroundColor: m.role === 'user' ? c.blueLight : c.card,
            borderBottomRightRadius: m.role === 'user' ? 4 : 20,
            borderBottomLeftRadius: m.role === 'assistant' ? 4 : 20,
          }}>
          <Text
            style={[ui.label, {
              fontWeight: '400',
              color: m.role === 'user' ? c.primary : c.ink,
            }]}>{m.role === 'assistant' ? t(m.text) : m.text}</Text>
        </Card>)}
      </View>
      <Field
        label={t('Savolingiz')}
        placeholder={t('Savolingizni yozing...')}
        value={draft}
        onChangeText={setDraft}
        multiline
        maxLength={2000} />
      <Button title={t('Yuborish')} icon='send' disabled={!draft.trim()} onPress={send} />
    </Screen>
  );
}
