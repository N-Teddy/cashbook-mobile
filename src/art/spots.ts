// Ported from cashbook-design/art.js spot() and corner(), and screens.js wreath: the illustrations of sign-in and setup.
// The grain texture filter is dropped (react-native-svg has no feTurbulence).
import { ICON_PATHS } from '@/components/icon-paths';
import { coin, defs, sparkle, sprig, stack } from './scenes';

export const stitch = 'fill="none" stroke="#90b396" stroke-width="1.4" stroke-dasharray="4 4"';
const SPOTS = {
  mail: `<rect x="50" y="82" width="100" height="68" rx="11" fill="#0d392e"/>
  <g transform="rotate(-5 100 84)"><rect x="63" y="42" width="74" height="88" rx="7" fill="#fff7dc"/>
  <g fill="#478765"><circle cx="80" cy="62" r="4.6"/><circle cx="93.5" cy="62" r="4.6"/><circle cx="107" cy="62" r="4.6"/><circle cx="120.5" cy="62" r="4.6"/></g>
  <path d="M76 78h48M76 89h32" stroke="#ecd39b" stroke-width="4.5" stroke-linecap="round"/></g>
  <path d="M50 95L100 128L150 95V139Q150 150 139 150H61Q50 150 50 139Z" fill="url(#jade)"/>
  <path d="M55 146L90 122M145 146L110 122" ${stitch}/>
  ${coin(100, 131, 0.4, -8)}${coin(156, 136, 0.46, 14)}`,
  key: `<g transform="rotate(36 84 80)">
  <rect x="100" y="75" width="72" height="16" rx="5" fill="#c37227"/><rect x="100" y="72" width="72" height="13" rx="5" fill="#f4a83f"/>
  <path fill="#db8226" d="M140 84h11v15h-11ZM156 84h11v10h-11Z"/><path stroke="#ffdf86" stroke-width="2.4" stroke-linecap="round" d="M108 76h52"/>
  <circle cx="80" cy="82" r="27" fill="#c37227"/><circle cx="80" cy="78" r="27" fill="#ffca62"/><circle cx="80" cy="78" r="20" fill="#f4a83f" stroke="#ffdf86" stroke-width="2"/>
  <circle class="stage" cx="80" cy="78" r="8.5"/></g>${sparkle(150, 70, 0.5)}`,
  lock: `<path d="M78 96V74a22 22 0 0 1 44 0v22" fill="none" stroke="#5f9778" stroke-width="12" stroke-linecap="round"/>
  <path d="M74 90V74a26 26 0 0 1 14-23" fill="none" stroke="#b0c798" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="60" y="92" width="80" height="60" rx="15" fill="#0d392e"/><rect x="60" y="88" width="80" height="60" rx="15" fill="url(#jade)"/>
  <rect x="67" y="95" width="66" height="46" rx="10" ${stitch}/>
  <path fill="#ffcf70" d="M100 104a8.5 8.5 0 0 1 4.6 15.6L107 132H93l2.4-12.4A8.5 8.5 0 0 1 100 104"/>
  ${coin(154, 138, 0.44, 14)}`,
  user: `<g transform="rotate(-7 100 100)"><rect x="46" y="66" width="108" height="80" rx="13" fill="#0d392e"/><rect x="46" y="61" width="108" height="80" rx="13" fill="url(#jade)"/>
  <rect x="53" y="68" width="94" height="66" rx="8" ${stitch}/>
  <circle cx="80" cy="97" r="17" fill="#fff2cd"/><circle cx="80" cy="92" r="6.5" fill="#f4a83f"/><path fill="#f4a83f" d="M68 109a12 9 0 0 1 24 0a17 17 0 0 1-24 0"/>
  <path d="M106 89h30M106 101h20" stroke="#bcd6a7" stroke-width="5" stroke-linecap="round"/>
  <g transform="translate(106 112) scale(.5)" fill="#bcd6a7"><path d="M0 0q10 0 16 6v19Q10 19 0 19ZM19 6Q27 0 35 0V19Q25 19 19 25Z"/></g></g>
  <circle cx="146" cy="60" r="16" fill="#c37227"/><circle cx="146" cy="57" r="16" fill="#ffca62"/><circle cx="146" cy="57" r="12" fill="#f4a83f" stroke="#ffdf86" stroke-width="1.6"/>
  <path d="M140 57l4.5 5 8-9.5" fill="none" stroke="#fff1b8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  clock: `<path d="M76 134l-9 15M124 134l9 15" stroke="#174e3d" stroke-width="7" stroke-linecap="round"/>
  <circle cx="68" cy="62" r="13" fill="#db8226"/><circle cx="132" cy="62" r="13" fill="#db8226"/><circle cx="67" cy="60" r="13" fill="#ffca62"/><circle cx="131" cy="60" r="13" fill="#ffca62"/>
  <rect x="93" y="44" width="14" height="12" rx="4" fill="#174e3d"/>
  <circle cx="100" cy="102" r="45" fill="#0d392e"/><circle cx="100" cy="98" r="45" fill="url(#jade)"/><circle cx="100" cy="98" r="35" fill="#fff7dc"/>
  <path d="M100 68v6M100 122v6M70 98h6M124 98h6" stroke="#d79956" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M100 98V78M100 98l15 9" fill="none" stroke="#174e3d" stroke-width="5.5" stroke-linecap="round"/><circle cx="100" cy="98" r="4.5" fill="#e7824f"/>`,
  check: `<path d="M100 40L146 55V96Q146 136 100 154Q54 136 54 96V55Z" fill="#0d392e"/>
  <path d="M100 35L146 50V91Q146 131 100 149Q54 131 54 91V50Z" fill="url(#jade)"/>
  <path d="M100 46L136 58V91Q136 122 100 137Q64 122 64 91V58Z" ${stitch}/>
  <path d="M80 91l14 15 27-31" fill="none" stroke="#ffcf70" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  ${coin(156, 136, 0.46, 14)}${coin(48, 140, 0.36, -16)}`,
  finger: `<circle cx="100" cy="100" r="47" fill="#0d392e"/><circle cx="100" cy="96" r="47" fill="url(#jade)"/><circle cx="100" cy="96" r="39" ${stitch}/>
  <g transform="translate(67 62) scale(2.75)"><path d="${ICON_PATHS.finger}" fill="none" stroke="#ffcf70" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g>${coin(156, 136, 0.46, 14)}`,
  book: `<path d="M32 76Q70 64 98 84V154Q70 140 32 148Z" fill="#0d392e"/><path d="M102 84Q130 64 168 76V148Q130 140 102 154Z" fill="#0d392e"/>
  <path d="M32 70Q70 58 98 80V150Q70 136 32 144Z" fill="url(#jade)"/><path d="M102 80Q130 58 168 70V144Q130 136 102 150Z" fill="#174e3d"/>
  <path d="M40 64Q72 56 98 76V142Q72 126 40 134Z" fill="#fff7dc"/><path d="M102 76Q128 56 160 64V134Q128 126 102 142Z" fill="#f6e6bd"/>
  <path d="M50 80Q70 78 88 90M50 94Q70 92 88 104M50 108Q70 106 80 112" fill="none" stroke="#dcc790" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M112 90Q130 80 150 80M112 118Q126 110 138 109" fill="none" stroke="#88af86" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M112 104Q130 94 150 94" fill="none" stroke="#f4a83f" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M136 128v26l7-6 7 6v-28Z" fill="#e7824f"/>
  <path d="M100 80Q97 58 104 40" fill="none" stroke="#28664d" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M103 54Q102 22 140 16Q136 50 103 54" fill="#267659"/><path d="M103 54Q106 26 140 16Q116 30 103 54" fill="#55996c"/>
  <path d="M99 62Q74 58 68 30Q96 34 99 62" fill="#f4a83f"/><path d="M99 62Q78 54 68 30Q82 46 99 62" fill="#db8226"/>
  ${coin(44, 144, 0.5, -12)}${coin(166, 142, 0.4, 14)}${sparkle(152, 40, 0.5)}`,
  lens: `<g transform="rotate(-6 92 96)"><rect x="42" y="62" width="92" height="66" rx="11" fill="#0d392e"/><rect x="42" y="57" width="92" height="66" rx="11" fill="#fff7dc"/>
  <path d="M56 76h40M56 90h30M56 104h22" stroke="#ecd39b" stroke-width="5" stroke-linecap="round"/></g>
  <path d="M132 120l22 24" stroke="#0d392e" stroke-width="13" stroke-linecap="round"/><path d="M132 117l22 24" stroke="#c37227" stroke-width="11" stroke-linecap="round"/><path d="M135 120l15 16" stroke="#f4a83f" stroke-width="4" stroke-linecap="round"/>
  <circle cx="116" cy="98" r="30" fill="#0d392e"/><circle cx="116" cy="94" r="30" fill="url(#jade)"/><circle cx="116" cy="94" r="21" fill="#dff0d6"/>
  <path d="M103 88a14 14 0 0 1 12-9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M106 99h20" stroke="#88af86" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="1 8.5"/>`,
  crate: `<g transform="rotate(-7 84 60)"><rect x="66" y="40" width="54" height="46" rx="5" fill="#f6e6bd"/><path d="M75 52h32M75 63h20" stroke="#dcc790" stroke-width="4" stroke-linecap="round"/></g>
  <rect x="58" y="84" width="84" height="68" rx="9" fill="#0d392e"/><rect x="58" y="80" width="84" height="68" rx="9" fill="url(#jade)"/>
  <rect x="65" y="94" width="70" height="47" rx="5" ${stitch}/>
  <rect x="50" y="70" width="100" height="20" rx="7" fill="#0d392e"/><rect x="50" y="66" width="100" height="20" rx="7" fill="#2c7056"/>
  <path d="M60 73h50" stroke="#689c7c" stroke-width="3" stroke-linecap="round"/>
  <rect x="82" y="106" width="36" height="16" rx="5" fill="#fff7dc"/><path d="M90 114h20" stroke="#d79956" stroke-width="3.4" stroke-linecap="round"/>${coin(158, 140, 0.42, 14)}`,
  gift: `<rect x="58" y="94" width="84" height="60" rx="9" fill="#0d392e"/><rect x="58" y="90" width="84" height="60" rx="9" fill="url(#jade)"/>
  <rect x="50" y="74" width="100" height="22" rx="7" fill="#2c7056"/><path d="M60 81h26" stroke="#689c7c" stroke-width="3" stroke-linecap="round"/>
  <rect x="92" y="74" width="16" height="76" fill="#f4a83f"/><rect x="101" y="74" width="7" height="76" fill="#db8226"/>
  <path d="M100 74Q76 38 60 56Q58 74 100 74" fill="#ffca62"/><path d="M100 74Q124 38 140 56Q142 74 100 74" fill="#f4a83f"/>
  <circle cx="100" cy="74" r="7.5" fill="#c37227"/><circle cx="100" cy="72.500" r="7.500" fill="#ffca62"/>${coin(154, 140, 0.42, 14)}${coin(46, 142, 0.34, -14)}`,
  label: `<path d="M129 86Q152 70 147 50Q140 34 125 43" fill="none" stroke="#c37227" stroke-width="3" stroke-linecap="round"/>
  <g transform="rotate(-18 100 96)"><path d="M52 75H126L156 101L126 127H52Q42 127 42 117V85Q42 75 52 75Z" fill="#0d392e"/>
  <path d="M52 70H126L156 96L126 122H52Q42 122 42 112V80Q42 70 52 70Z" fill="url(#jade)"/>
  <path d="M55 78H123L144 96L123 114H55Q50 114 50 109V83Q50 78 55 78Z" ${stitch}/>
  <circle class="stage" cx="130" cy="96" r="7"/><path d="M62 90h40M62 103h26" stroke="#bcd6a7" stroke-width="5" stroke-linecap="round"/></g>
  ${coin(58, 140, 0.42, -12)}${sparkle(158, 112, 0.5)}`,
  calendar: `<rect x="52" y="54" width="96" height="98" rx="13" fill="#0d392e"/><rect x="52" y="49" width="96" height="98" rx="13" fill="#fff7dc"/>
  <path d="M52 62Q52 49 65 49H135Q148 49 148 62V78H52Z" fill="url(#jade)"/>
  <rect x="72" y="40" width="8" height="20" rx="4" fill="#f4a83f"/><rect x="120" y="40" width="8" height="20" rx="4" fill="#f4a83f"/>
  <g fill="#ecd39b">${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<circle cx="${68 + 21.5 * c}" cy="${94 + 18 * r}" r="5"/>`).join('')).join('')}</g>
  <circle cx="111" cy="112" r="9" fill="none" stroke="#e7824f" stroke-width="3"/>${coin(158, 138, 0.4, 14)}`,
  jar: `<path d="M68 70Q68 60 78 60H122Q132 60 132 70V134Q132 152 114 152H86Q68 152 68 134Z" fill="#deebcd" stroke="#548b79" stroke-width="2.6"/>
  <rect x="64" y="52" width="72" height="13" rx="6" fill="#b6d5bd" stroke="#548b79" stroke-width="2.6"/>
  <g transform="translate(103 143) scale(.6)">${stack(0, 0, 3)}</g>${coin(84, 132, 0.36, -14)}
  <path d="M77 80v38" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linecap="round"/>
  ${coin(100, 26, 0.5, -10)}<path d="M88 42v6M100 45v7M112 42v6" stroke="#f4a83f" stroke-width="2.4" stroke-linecap="round"/>`,
  slip: `<g transform="rotate(-5 96 96)"><path d="M58 50H126V154l-8.5-7-8.5 7-8.5-7-8.5 7-8.5-7-8.5 7-8.5-7-8.5 7Z" fill="#0d392e"/>
  <path d="M58 44H126V148l-8.5-7-8.5 7-8.5-7-8.5 7-8.5-7-8.5 7-8.5-7-8.5 7Z" fill="#fff7dc"/>
  <rect x="68" y="56" width="26" height="9" rx="4.5" fill="#478765"/>
  <path d="M68 80h48M68 94h48M68 108h30" stroke="#ecd39b" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M68 124h48" ${stitch}/></g>
  <g transform="rotate(34 142 96)"><rect x="135" y="50" width="14" height="70" rx="3" fill="#f4a83f"/><rect x="143" y="52" width="6" height="68" fill="#db8226"/>
  <path d="M135 120h14l-7 15Z" fill="#fff2cd"/><path d="M139.4 129.5h5.2L142 135Z" fill="#174e3d"/><rect x="135" y="44" width="14" height="11" rx="3" fill="#e7824f"/></g>${coin(48, 142, 0.4, -14)}`,
  swap: `<path d="M62 68Q100 30 140 60" fill="none" stroke="#2c7056" stroke-width="6" stroke-linecap="round"/><path d="M127 50l14 11-17 5" fill="none" stroke="#2c7056" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M138 130Q100 164 60 136" fill="none" stroke="#e7824f" stroke-width="6" stroke-linecap="round"/><path d="M73 147l-14-11 17-5" fill="none" stroke="#e7824f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  ${coin(64, 100, 0.86, -12)}
  <g transform="translate(136 98)"><rect x="-28" y="-18" width="56" height="44" rx="10" fill="#0d392e"/><rect x="-28" y="-22" width="56" height="44" rx="10" fill="url(#jade)"/>
  <rect x="-22" y="-16" width="44" height="32" rx="6" ${stitch}/><path d="M31-8H16a8 8 0 0 0 0 16h15Z" fill="#559677"/><circle cx="17" cy="0" r="3.8" fill="#ffcf70"/></g>`,
  scale: `<rect x="70" y="142" width="60" height="11" rx="5" fill="#0d392e"/><rect x="95" y="54" width="10" height="90" rx="3" fill="#2c7056"/><rect x="100" y="54" width="5" height="90" fill="#174e3d"/>
  <rect x="42" y="54" width="116" height="9" rx="4.5" fill="url(#jade)"/><circle cx="100" cy="53" r="10" fill="#c37227"/><circle cx="100" cy="50" r="10" fill="#ffca62"/><circle cx="100" cy="50" r="4" fill="#f4a83f"/>
  <path d="M50 62L36 104M50 62L64 104M150 62L136 104M150 62L164 104" fill="none" stroke="#88af86" stroke-width="2"/>
  ${coin(50, 93, 0.42, -10)}${coin(150, 93, 0.42, 10)}
  <path d="M30 104H70a20 15 0 0 1-40 0ZM130 104H170a20 15 0 0 1-40 0Z" fill="#fff2cd"/><path d="M30 104H70M130 104H170" stroke="#d79956" stroke-width="3.4" stroke-linecap="round"/>`,
  abacus: `<rect x="48" y="52" width="104" height="100" rx="13" fill="#0d392e"/><rect x="48" y="47" width="104" height="100" rx="13" fill="url(#jade)"/>
  <rect x="59" y="58" width="82" height="78" rx="6" fill="#fff7dc"/><path d="M59 77h82M59 97h82M59 117h82" stroke="#d79956" stroke-width="2.4"/>
  <g fill="#c37227"><circle cx="70" cy="79" r="7.5"/><circle cx="85" cy="79" r="7.5"/><circle cx="100" cy="79" r="7.5"/><circle cx="115" cy="99" r="7.5"/><circle cx="130" cy="99" r="7.5"/><circle cx="70" cy="119" r="7.5"/></g>
  <g fill="#f4a83f"><circle cx="70" cy="77" r="7.5"/><circle cx="85" cy="77" r="7.5"/><circle cx="100" cy="77" r="7.5"/><circle cx="115" cy="97" r="7.5"/><circle cx="130" cy="97" r="7.5"/><circle cx="70" cy="117" r="7.5"/></g>
  <g fill="#478765"><circle cx="130" cy="77" r="7.5"/><circle cx="70" cy="97" r="7.5"/><circle cx="85" cy="97" r="7.5"/><circle cx="100" cy="117" r="7.5"/><circle cx="115" cy="117" r="7.5"/><circle cx="130" cy="117" r="7.5"/></g>${sparkle(160, 46, 0.5)}`,
};
export type SpotName = keyof typeof SPOTS;

// A coin in the scene's corner saying what happened to the money (design spotCoin).
const GLYPHS = {
  check: 'M146 58l4.5 5 8-9.5',
  in: 'M158 52l-11 11m0-8.5v8.5h8.5',
  out: 'M146 64l11-11m-8.5 0h8.5v8.5',
};
export type Glyph = keyof typeof GLYPHS;
const spotCoin = (
  glyph: Glyph,
) => `<circle cx="152" cy="61" r="17" fill="#c37227"/><circle cx="152" cy="58" r="17" fill="#ffca62"/><circle cx="152" cy="58" r="12.6" fill="#f4a83f" stroke="#ffdf86" stroke-width="1.6"/>
  <path d="${GLYPHS[glyph]}" fill="none" stroke="#fff1b8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Scene above the title of message screens, drawn at 200x170; without a name, an empty stage. */
export function spotXml(name: SpotName | null, stage: string, ground: string, glyph?: Glyph) {
  return `<svg viewBox="0 0 200 170">${defs}
  <circle class="stage" cx="100" cy="84" r="68"/><ellipse fill="${ground}" cx="100" cy="152" rx="84" ry="7"/>
  <path d="M22 102C2 44 92 12 118 34S90 66 102 40S172 8 184 90" fill="none" stroke="#98af98" stroke-width="1.3" stroke-dasharray="4 6"/>
  ${sprig(42, 151, 0.42, -12)}${sprig(162, 151, -0.4, 22)}
  ${name ? SPOTS[name] : ''}${glyph ? spotCoin(glyph) : ''}
  <circle cx="18" cy="72" r="2.2" fill="#46785e"/><circle cx="168" cy="20" r="2.2" fill="#dc8e36"/>
  ${sparkle(36, 32, 0.6)}${sparkle(180, 50, 0.4, '#41815c')}</svg>`.replaceAll(
    'class="stage"',
    `fill="${stage}"`,
  );
}

/** Sun, sprig and coin peeking from the top right of form screens, drawn at 200x180. */
export function cornerXml(stage: string) {
  return `<svg viewBox="0 0 200 180">
  <circle fill="${stage}" cx="146" cy="60" r="86"/>
  <path d="M4 80C24 22 92 12 118 46S84 88 96 56S150 18 198 30" fill="none" stroke="#98af98" stroke-width="1.3" stroke-dasharray="4 6"/>
  <circle cx="152" cy="76" r="25" fill="#ffd47d"/>${sprig(208, 132, 0.6, -60)}${coin(112, 122, 0.5, -14)}
  <circle cx="60" cy="44" r="2.4" fill="#dc8e36"/><circle cx="84" cy="112" r="2.2" fill="#46785e"/>
  ${sparkle(92, 78, 0.55)}${sparkle(138, 150, 0.36, '#41815c')}</svg>`;
}

/** Sprigs, coin and sparkles around the profile photo, with its dashed ring; drawn at 240x120. */
export function wreathXml(ground: string) {
  return `<svg viewBox="0 0 240 120">
  <ellipse fill="${ground}" cx="120" cy="102" rx="94" ry="6"/>
  <path d="M30 86C8 30 86 4 120 6S214 22 212 84" fill="none" stroke="#98af98" stroke-width="1.3" stroke-dasharray="4 6"/>
  ${sprig(62, 102, 0.5, -16)}${sprig(180, 102, -0.48, 18)}${coin(206, 92, 0.4, 14)}
  <circle cx="22" cy="60" r="2.2" fill="#46785e"/><circle cx="196" cy="16" r="2.2" fill="#dc8e36"/>
  ${sparkle(40, 20, 0.62)}${sparkle(222, 44, 0.42, '#41815c')}
  <circle cx="120" cy="59" r="46.75" fill="none" stroke="#8aaf98" stroke-width="1.5" stroke-dasharray="4.5 4"/></svg>`;
}
