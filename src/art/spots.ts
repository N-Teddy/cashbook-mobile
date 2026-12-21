// Ported from cashbook-design/art.js spots and corner(), and screens.js wreath: the illustrations over titles and lists.
// The grain texture filter is dropped (react-native-svg has no feTurbulence).
import { ICON_PATHS } from '@/components/icon-paths';
import { coin, defs, sparkle, sprig, stack } from './scenes';

export const stitch = 'fill="none" stroke="#90b396" stroke-width="1.4" stroke-dasharray="4 4"';
// Head and shoulders of the two people on the "loan" picture.
const bust = (
  x: number,
  coat: string,
  shade: string,
  skin: string,
  hair: string,
) => `<path d="M${x - 27} 152Q${x - 27} 108 ${x} 108T${x + 27} 152Z" fill="${coat}"/><path d="M${x + 6} 109Q${x + 27} 112 ${x + 27} 152H${x + 10}Z" fill="${shade}"/>
  <circle cx="${x}" cy="86" r="18" fill="${skin}"/><path d="M${x - 19} 86Q${x - 21} 64 ${x} 64T${x + 19} 86Q${x + 10} 76 ${x} 77T${x - 19} 86" fill="${hair}"/>`;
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
  envelopes: `<g transform="rotate(-12 66 104)"><rect x="36" y="82" width="62" height="44" rx="6" fill="#fff7dc"/><path d="M36 86l31 22 31-22" fill="none" stroke="#e2c98f" stroke-width="2.4"/></g>
  <g transform="rotate(12 134 104)"><rect x="102" y="82" width="62" height="44" rx="6" fill="#f4a83f"/><path d="M102 86l31 22 31-22" fill="none" stroke="#ffdf86" stroke-width="2.4"/></g>
  <rect x="60" y="96" width="80" height="58" rx="10" fill="#0d392e"/><rect x="60" y="92" width="80" height="58" rx="10" fill="url(#jade)"/>
  <path d="M62 98l38 27 38-27" ${stitch}/>
  ${coin(100, 58, 0.62, -10)}<path d="M84 78v6M100 82v7M116 78v6" stroke="#f4a83f" stroke-width="2.4" stroke-linecap="round"/>`,
  sprout: `<path d="M100 98Q97 76 100 58" fill="none" stroke="#28664d" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M100 74Q104 44 136 40Q132 72 100 74" fill="#267659"/><path d="M100 74Q108 50 136 40Q114 54 100 74" fill="#55996c"/>
  <path d="M100 86Q76 84 68 56Q96 58 100 86" fill="#72ac73"/><path d="M100 86Q80 78 68 56Q82 72 100 86" fill="#49865c"/>
  <path d="M72 108H128L121 148Q120 153 115 153H85Q80 153 79 148Z" fill="#b95937"/><path d="M110 108H128L121 148Q120 153 115 153H108Z" fill="#a04a2c"/>
  <rect x="64" y="96" width="72" height="15" rx="6" fill="#e7824f"/><path d="M72 103h36" stroke="#f6b08a" stroke-width="3" stroke-linecap="round"/>
  ${coin(144, 142, 0.4, 14)}${sparkle(150, 66, 0.5)}`,
  pot: `${coin(62, 66, 0.42, -18)}${coin(100, 44, 0.52, 0)}${coin(138, 66, 0.42, 18)}
  <path d="M70 86q4 6 10 9M130 86q-4 6-10 9M100 72v12" fill="none" stroke="#f4a83f" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 5"/>
  <path d="M46 104H154Q154 156 100 156Q46 156 46 104Z" fill="#0d392e"/><path d="M46 100H154Q154 152 100 152Q46 152 46 100Z" fill="url(#jade)"/>
  <rect x="40" y="92" width="120" height="15" rx="7.5" fill="#2c7056"/><path d="M52 99h60" stroke="#689c7c" stroke-width="3" stroke-linecap="round"/>
  <path d="M62 116Q100 132 138 116" ${stitch}/>`,
  pin: `<path d="M40 122L80 110L120 122L160 110V146L120 158L80 146L40 158Z" fill="#fff7dc"/><path d="M80 110V146M120 122V158" stroke="#ecd39b" stroke-width="2"/>
  <path d="M52 142Q76 126 98 138T150 126" ${stitch}/>
  <path d="M100 42a30 30 0 0 1 30 30c0 22-30 56-30 56s-30-34-30-56a30 30 0 0 1 30-30Z" fill="#0d392e"/>
  <path d="M100 37a30 30 0 0 1 30 30c0 22-30 56-30 56s-30-34-30-56a30 30 0 0 1 30-30Z" fill="url(#jade)"/>
  <circle cx="100" cy="67" r="13" fill="#c37227"/><circle cx="100" cy="65" r="13" fill="#ffca62"/><circle cx="100" cy="65" r="7.500" fill="#f4a83f"/>${coin(154, 98, 0.36, 12)}${sparkle(50, 92, 0.5)}`,
  album: `<path d="M44 70Q44 60 54 60H84L94 70H146Q156 70 156 80V142Q156 152 146 152H54Q44 152 44 142Z" fill="#c37227"/>
  <g transform="rotate(-8 80 84)"><rect x="56" y="54" width="48" height="42" rx="4" fill="#fff7dc"/><rect x="61" y="59" width="38" height="25" rx="2" fill="#9ad39b"/><circle cx="90" cy="67" r="4.500" fill="#ffca62"/><path d="M61 84l12-12 10 9 7-6 9 9Z" fill="#478765"/></g>
  <g transform="rotate(7 122 84)"><rect x="98" y="56" width="48" height="42" rx="4" fill="#fff7dc"/><rect x="103" y="61" width="38" height="25" rx="2" fill="#f6b08a"/><circle cx="114" cy="70" r="5" fill="#fff2cd"/></g>
  <rect x="44" y="94" width="112" height="58" rx="11" fill="#f4a83f"/><rect x="44" y="90" width="112" height="57" rx="11" fill="#ffca62"/>
  <rect x="58" y="112" width="38" height="10" rx="5" fill="#fff1b8"/>${coin(160, 140, 0.4, 14)}`,
  loan: `${bust(56, 'url(#jade)', '#0d392e', '#b9744a', '#3b2418')}${bust(144, '#f4a83f', '#db8226', '#8a5233', '#251710')}
  <path d="M74 58Q100 30 126 58" fill="none" stroke="#e7824f" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/>
  <path d="M119 57l8 2 1-9" fill="none" stroke="#e7824f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${coin(100, 112, 0.62, -8)}`,
  target: `<circle cx="94" cy="102" r="50" fill="#0d392e"/><circle cx="94" cy="98" r="50" fill="url(#jade)"/><circle cx="94" cy="98" r="42" ${stitch}/>
  <circle cx="94" cy="98" r="34" fill="#fff7dc"/><circle cx="94" cy="98" r="22" fill="#e7824f"/><circle cx="94" cy="98" r="10" fill="#fff2cd"/>
  <path d="M94 98L142 50" stroke="#c37227" stroke-width="5" stroke-linecap="round"/><path d="M136 56l3-20 17-14 1 18 17 3-15 16Z" fill="#ffca62"/><path d="M136 56l21-16 17 3-15 16Z" fill="#f4a83f"/>
  ${coin(154, 138, 0.42, 14)}`,
  idea: `<path d="M100 32a44 44 0 0 1 25 80q-5 4-5 13H80q0-9-5-13a44 44 0 0 1 25-80Z" fill="#c37227"/><path d="M100 27a44 44 0 0 1 25 80q-5 4-5 13H80q0-9-5-13a44 44 0 0 1 25-80Z" fill="#ffca62"/>
  <path d="M108 28a44 44 0 0 1 17 79q-5 4-5 13H104Q140 82 108 28Z" fill="#f4a83f"/><path d="M68 74a33 33 0 0 1 19-31" fill="none" stroke="#fff1b8" stroke-width="5" stroke-linecap="round"/>
  <path d="M100 119V88M100 96Q82 96 80 78Q99 78 100 96M100 90Q102 70 121 69Q121 89 100 90" fill="#267659" stroke="#267659" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <rect x="79" y="119" width="42" height="11" rx="5" fill="url(#jade)"/><rect x="82" y="131" width="36" height="10" rx="5" fill="#2c7056"/><path d="M90 143h20q-2 9-10 9t-10-9Z" fill="#0d392e"/>`,
  chat: `<path d="M48 54H122Q134 54 134 66V102Q134 114 122 114H82L62 132V114H48Q36 114 36 102V66Q36 54 48 54Z" fill="#0d392e"/>
  <path d="M48 49H122Q134 49 134 61V97Q134 109 122 109H82L62 127V109H48Q36 109 36 97V61Q36 49 48 49Z" fill="url(#jade)"/><rect x="43" y="56" width="84" height="46" rx="8" ${stitch}/>
  <path d="M56 72h54M56 86h32" stroke="#bcd6a7" stroke-width="5.500" stroke-linecap="round"/>
  <path d="M100 92H152Q163 92 163 103V127Q163 138 152 138H150V153L132 138H100Q89 138 89 127V103Q89 92 100 92Z" fill="#c37227"/>
  <path d="M100 88H152Q163 88 163 99V123Q163 134 152 134H150V149L132 134H100Q89 134 89 123V99Q89 88 100 88Z" fill="#ffca62"/>
  <g fill="#c37227"><circle cx="110" cy="111" r="4.800"/><circle cx="126" cy="111" r="4.800"/><circle cx="142" cy="111" r="4.800"/></g>`,
  ledger: `<g transform="rotate(-6 100 98)"><rect x="56" y="46" width="88" height="110" rx="10" fill="#0d392e"/><rect x="56" y="41" width="88" height="110" rx="10" fill="url(#jade)"/>
  <path d="M66 41H74V151H66Q56 151 56 141V51Q56 41 66 41Z" fill="#174e3d"/><rect x="82" y="52" width="52" height="88" rx="6" ${stitch}/>
  <rect x="90" y="66" width="36" height="24" rx="5" fill="#fff7dc"/><path d="M96 74h24M96 82h14" stroke="#d79956" stroke-width="3" stroke-linecap="round"/>
  <path d="M116 146v22l7-6 7 6v-22Z" fill="#e7824f"/></g>${coin(152, 62, 0.46, 12)}${coin(46, 142, 0.36, -14)}`,
  slips: `<g transform="rotate(-12 80 100)"><rect x="48" y="54" width="66" height="92" rx="9" fill="#f4a83f"/><rect x="56" y="64" width="50" height="10" rx="5" fill="#ffdf86"/><path d="M56 86h50M56 98h34" stroke="#ffdf86" stroke-width="4" stroke-linecap="round"/></g>
  <g transform="rotate(7 118 98)"><rect x="84" y="50" width="70" height="100" rx="10" fill="#0d392e"/><rect x="84" y="45" width="70" height="100" rx="10" fill="#fff7dc"/>
  <rect x="93" y="55" width="52" height="22" rx="7" fill="url(#jade)"/><circle cx="105" cy="66" r="6" fill="#ffca62"/><path d="M116 66h22" stroke="#bcd6a7" stroke-width="4" stroke-linecap="round"/>
  <path d="M93 90h52M93 102h36M93 114h44" stroke="#ecd39b" stroke-width="4.5" stroke-linecap="round"/><rect x="93" y="126" width="34" height="10" rx="5" fill="#478765"/></g>
  <circle cx="154" cy="134" r="17" fill="#c37227"/><circle cx="154" cy="131" r="17" fill="#ffca62"/><circle cx="154" cy="131" r="12.5" fill="#f4a83f" stroke="#ffdf86" stroke-width="1.6"/>
  <path d="M156 121l-8 11h6.500l-2.500 9 8-11h-6.500Z" fill="#fff1b8"/>`,
  review: `<rect x="50" y="144" width="100" height="9" rx="4.5" fill="#0d392e"/>
  <rect x="60" y="106" width="22" height="40" rx="6" fill="#88af86"/><rect x="89" y="82" width="22" height="64" rx="6" fill="#478765"/>
  <rect x="118" y="60" width="22" height="86" rx="6" fill="#0d392e"/><rect x="118" y="56" width="22" height="86" rx="6" fill="url(#jade)"/>
  <path d="M60 94Q94 72 124 44" fill="none" stroke="#f4a83f" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 6"/>
  ${coin(132, 38, 0.46, -8)}${coin(52, 140, 0.34, -14)}${sparkle(156, 84, 0.5)}`,
  mailbox: `<rect x="93" y="112" width="14" height="40" fill="#d79956"/><rect x="101" y="112" width="6" height="40" fill="#b9793a"/>
  <rect x="128" y="40" width="6" height="34" rx="2" fill="#c37227"/><rect x="134" y="40" width="22" height="15" rx="3" fill="#f4a83f"/>
  <path d="M50 120V90a25 25 0 0 1 25-25h56a23 23 0 0 1 23 23v32Z" fill="#0d392e"/>
  <path d="M50 115V86a25 25 0 0 1 25-25h56a23 23 0 0 1 23 23v27Z" fill="url(#jade)"/>
  <path d="M50 115V86a25 25 0 0 1 50 0v29Z" fill="#174e3d"/><path d="M56 110V87a19 19 0 0 1 38 0v23Z" ${stitch}/>
  <g transform="rotate(-8 76 92)"><rect x="60" y="80" width="34" height="24" rx="3" fill="#fff7dc"/><path d="M60 82l17 12 17-12" fill="none" stroke="#e2c98f" stroke-width="2.2"/><circle cx="77" cy="97" r="3.4" fill="#e7824f"/></g>
  <path d="M110 80h32M110 92h22" stroke="#689c7c" stroke-width="4" stroke-linecap="round"/>`,
  safe: `<rect x="62" y="144" width="16" height="10" rx="3" fill="#0d392e"/><rect x="122" y="144" width="16" height="10" rx="3" fill="#0d392e"/>
  <rect x="50" y="50" width="100" height="98" rx="15" fill="#0d392e"/><rect x="50" y="45" width="100" height="98" rx="15" fill="url(#jade)"/>
  <rect x="59" y="54" width="82" height="80" rx="10" fill="#174e3d"/><rect x="59" y="54" width="82" height="80" rx="10" ${stitch}/>
  <rect x="54" y="64" width="6" height="12" rx="2" fill="#5f9778"/><rect x="54" y="112" width="6" height="12" rx="2" fill="#5f9778"/>
  <circle cx="92" cy="97" r="20" fill="#c37227"/><circle cx="92" cy="94" r="20" fill="#ffca62"/><circle cx="92" cy="94" r="14" fill="#f4a83f" stroke="#ffdf86" stroke-width="2"/>
  <path d="M92 94V83" stroke="#fff1b8" stroke-width="3.4" stroke-linecap="round"/><circle cx="92" cy="94" r="3.4" fill="#fff1b8"/>
  <path d="M92 70v3M92 115v3M68 94h3M113 94h3" stroke="#bcd6a7" stroke-width="2.4" stroke-linecap="round"/>
  <rect x="123" y="80" width="8" height="28" rx="4" fill="#bcd6a7"/>${coin(158, 138, 0.42, 14)}`,
  devices: `<rect x="62" y="50" width="100" height="70" rx="9" fill="url(#jade)"/><rect x="69" y="57" width="86" height="54" rx="4" fill="#fff7dc"/>
  <path d="M50 120H174L165 134H59Z" fill="#174e3d"/><path d="M50 120H174L172 124H52Z" fill="#0d392e"/><path d="M100 128h24" stroke="#5f9778" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M80 70h24M80 80h14" stroke="#e2c98f" stroke-width="4" stroke-linecap="round"/>
  <circle cx="128" cy="86" r="14" fill="#c37227"/><circle cx="128" cy="84" r="14" fill="#f4a83f" stroke="#ffdf86" stroke-width="2"/>
  <path d="M121 84h13m-5-5 5 5-5 5" fill="none" stroke="#fff1b8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="36" y="80" width="44" height="74" rx="10" fill="#0d392e"/><rect x="36" y="76" width="44" height="74" rx="10" fill="#2c7056"/><rect x="41" y="83" width="34" height="58" rx="5" fill="#fff2cd"/>
  <path d="M48 93h14" stroke="#e2c98f" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="58" cy="118" r="10" fill="#f4a83f" stroke="#ffdf86" stroke-width="1.6"/><path d="M53 118h9m-3.5-3.5 3.5 3.5-3.5 3.5" fill="none" stroke="#fff1b8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
};
export type SpotName = keyof typeof SPOTS;

// A coin in the scene's corner saying what happened to the money (design spotCoin).
const GLYPHS = {
  check: 'M146 58l4.5 5 8-9.5',
  in: 'M158 52l-11 11m0-8.5v8.5h8.5',
  out: 'M146 64l11-11m-8.5 0h8.5v8.5',
  swap: 'M144.5 54h14l-3.5-3.5M159.5 62h-14l3.5 3.5',
};
export type Glyph = keyof typeof GLYPHS;
const spotCoin = (
  glyph: Glyph,
) => `<circle cx="152" cy="61" r="17" fill="#c37227"/><circle cx="152" cy="58" r="17" fill="#ffca62"/><circle cx="152" cy="58" r="12.6" fill="#f4a83f" stroke="#ffdf86" stroke-width="1.6"/>
  <path d="${GLYPHS[glyph]}" fill="none" stroke="#fff1b8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The corner coin alone, to draw over what stands on the scene. */
export const coinXml = (glyph: Glyph) => `<svg viewBox="0 0 200 170">${spotCoin(glyph)}</svg>`;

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
