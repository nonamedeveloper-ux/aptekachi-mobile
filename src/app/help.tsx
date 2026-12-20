import { t } from '@/i18n';
import { useState } from 'react';
import { Text } from 'react-native';
import { Card, Heading, Row, Screen, ui } from '@/components/design-system';

const answers = [{
  q: 'Dorini qanday qo‘shaman?',
  a: 'Dorilar bo‘limidagi “Dori qo‘shish” tugmasini bosing. Retseptdagi nom, doza va vaqtni kiriting.',
}, {
  q: 'Qabulni qanday belgilayman?',
  a: 'Dori kartasidagi “Ichdim” tugmasini bosing. Belgi bosh sahifa, kalendar va statistikada yangilanadi. Qayta bosib belgini bekor qilishingiz mumkin.',
}, {
  q: 'Namuna rejimida nima saqlanadi?',
  a: 'Profil, dorilar, tanlovlar va suhbatlar faqat joriy seans xotirasida turadi. Ilovani qayta yuklash yoki chiqish ularni tiklaydi.',
}, {
  q: 'Namuna dorilari uchun eslatma keladimi?',
  a: 'Odatda yo‘q, chunki ular haqiqiy dorilar emas. Sinab ko‘rish uchun Sozlamalarda “Namuna eslatmalari”ni yoqing: yaqin 24 soat uchun “[Namuna]” belgili eslatmalar keladi.',
}, {
  q: 'Kamera va AI ishlaydimi?',
  a: 'Hozircha kamera, QR/OCR aniqlash va AI xizmati ulanmagan. Dorilarni qo‘lda kiritish mumkin.',
}];

export default function Help() {
  const [open, setOpen] = useState(0);

  return (
    <Screen>
      <Heading title={t('Yordam va qo‘llab-quvvatlash')} back />
      {answers.map((item, i) => <Card key={item.q}>
        <Row title={t(item.q)} icon='help-circle-outline' onPress={() => setOpen(open === i ? -1 : i)} />
        {open === i && <Text style={ui.muted}>{t(item.a)}</Text>}
      </Card>)}
    </Screen>
  );
}
