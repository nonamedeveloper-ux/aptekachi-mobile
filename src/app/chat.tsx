import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, DemoNote, Field, Heading, Screen, ui } from '@/components/design-system';
import { palette as c } from '@/constants/design';
import { useAppState } from '@/state/app-state';

export default function Chat() {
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
      <Heading title='Aptekachi AI' subtitle='Sizning salomatlik yordamchingiz' back />
      <DemoNote text='Namuna suhbat · AI javoblari xizmati ulanmagan' />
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
            }]}>{m.text}</Text>
        </Card>)}
      </View>
      <Field
        label='Savolingiz'
        placeholder='Savolingizni yozing...'
        value={draft}
        onChangeText={setDraft}
        multiline
        maxLength={2000} />
      <Button title='Yuborish' icon='send' disabled={!draft.trim()} onPress={send} />
    </Screen>
  );
}
