export const palette = {
  primary: '#347FE7',
  cyan: '#19C9E8',
  warning: '#F2A71E',
  ink: '#263248',
  success: '#2FBF61',
  mint: '#BAECD3',
  danger: '#EE423E',
  muted: '#747D87',
  background: '#EAF0F7',
  card: '#F7FAFD',
  border: '#DAE3EE',
  blueLight: '#E1EDFF',
};

// Ilovada ishlatiladigan rasmlar. Kichraytirilgan nusxalar assets/images/app/ da (displey o'lchamining ~3 barobari);
// asl dizayn fayllari assets/images/design/ da o'zgarmasdan saqlanadi (scripts/check-assets.mjs).
// Bu yerga faqat haqiqatan ishlatiladigan rasmni qo'shing: har bir require ilova hajmiga qo'shiladi.
export const artwork = {
  logo: require('../../assets/images/app/logo.png'),
  avatar: require('../../assets/images/app/avatar.png'),
  medicine: require('../../assets/images/app/medicine-hero.png'),
  green: require('../../assets/images/app/pill-green.png'),
  blue: require('../../assets/images/app/pill-blue.png'),
  red: require('../../assets/images/app/pill-red.png'),
  yellow: require('../../assets/images/app/pill-yellow.png'),
  self: require('../../assets/images/app/family-self.png'),
  mother: require('../../assets/images/app/family-mother.png'),
  son: require('../../assets/images/app/family-son.png'),
};
