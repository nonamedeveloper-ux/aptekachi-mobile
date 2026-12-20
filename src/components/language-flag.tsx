import Svg, { Circle, ClipPath, Defs, G, Mask, Path, Rect } from 'react-native-svg';
import type { Language } from '@/i18n';

// Til tanlash kartochkalaridagi bayroqlar (vektor — har qanday zichlikda tiniq, rasm fayli kerak emas).
// Ranglar va tasmalar rasmiy ta'rif bo'yicha; kichik o'lchamda o'qilishi uchun yulduzlar soddalashtirilgan.
//  - O'zbekiston: ko'k / qizil / oq / qizil / yashil, yarim oy + 12 yulduz (3-4-5 qator).
//  - Qoraqalpog'iston: ko'k / oq / qizil / sariq / qizil / oq / yashil, yarim oy + 5 yulduz (2-3 qator).
//  - Rus tili: oq / ko'k / qizil.

const W = 60;
const H = 40;

/** 5 qirrali yulduz yo'li (markaz cx, cy; tashqi radius r) */
function star(cx: number, cy: number, r: number) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.42;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  });
  return `M${points.join('L')}Z`;
}

function Crescent({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  return (
    <>
      <Defs>
        <Mask id={id}>
          <Rect width={W} height={H} fill='#000' />
          <Circle cx={cx} cy={cy} r={r} fill='#fff' />
          <Circle cx={cx + r * 0.42} cy={cy - r * 0.08} r={r * 0.86} fill='#000' />
        </Mask>
      </Defs>
      <Rect width={W} height={H} fill='#fff' mask={'url(#' + id + ')'} />
    </>
  );
}

function Uzbekistan() {
  // qatorlar o'ng tomonga tekislangan: 3, 4, 5 yulduz
  const stars = [3, 4, 5].flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => star(37 - (count - 1 - i) * 4.4, 4.2 + row * 4.2, 1.45)));
  return (
    <>
      <Rect width={W} height={H} fill='#fff' />
      <Rect width={W} height={13} fill='#0099B5' />
      <Rect y={13} width={W} height={1.3} fill='#CE1126' />
      <Rect y={25.7} width={W} height={1.3} fill='#CE1126' />
      <Rect y={27} width={W} height={13} fill='#1EB53A' />
      <Crescent id='uz-crescent' cx={9} cy={6.6} r={4.6} />
      <Path d={stars.join('')} fill='#fff' />
    </>
  );
}

function Karakalpakstan() {
  const stars = [star(20, 3.6, 1.6), star(24.6, 3.6, 1.6), star(17.7, 8, 1.6), star(22.3, 8, 1.6), star(26.9, 8, 1.6)];
  return (
    <>
      <Rect width={W} height={H} fill='#fff' />
      <Rect width={W} height={13.4} fill='#008FB8' />
      <Rect y={13.7} width={W} height={0.8} fill='#DB2017' />
      <Rect y={14.5} width={W} height={10.9} fill='#F7BE24' />
      <Rect y={25.4} width={W} height={0.8} fill='#DB2017' />
      <Rect y={26.6} width={W} height={13.4} fill='#1A9D37' />
      <Crescent id='kaa-crescent' cx={8.4} cy={6.4} r={4.4} />
      <Path d={stars.join('')} fill='#fff' />
    </>
  );
}

function Russian() {
  return (
    <>
      <Rect width={W} height={H} fill='#fff' />
      <Rect y={13.33} width={W} height={13.34} fill='#0039A6' />
      <Rect y={26.67} width={W} height={13.33} fill='#D52B1E' />
    </>
  );
}

const flags: Record<Language, () => React.JSX.Element> = { uz: Uzbekistan, kaa: Karakalpakstan, ru: Russian };

export function LanguageFlag({ language, width = 48 }: { language: Language; width?: number }) {
  const Flag = flags[language];
  const id = 'clip-' + language;
  return (
    <Svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <ClipPath id={id}>
          <Rect width={W} height={H} rx={7} />
        </ClipPath>
      </Defs>
      <G clipPath={'url(#' + id + ')'}>
        <Flag />
        {/* yengil yorug'lik — bayroq "kartochka" kabi ko'rinadi */}
        <Rect width={W} height={H / 2} fill='#fff' opacity={0.08} />
      </G>
      <Rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={6.5} fill='none' stroke='#0F2747' strokeOpacity={0.12} />
    </Svg>
  );
}
