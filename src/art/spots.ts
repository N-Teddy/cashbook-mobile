// Ported from cashbook-design/art.js spot() and corner(): the illustrations of sign-in and recovery.
// The grain texture filter is dropped (react-native-svg has no feTurbulence).
import { coin, defs, sparkle, sprig } from './scenes';

const stitch = 'fill="none" stroke="#90b396" stroke-width="1.4" stroke-dasharray="4 4"';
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
};
export type SpotName = keyof typeof SPOTS;

/** Scene above the title of message screens, drawn at 200x170. */
export function spotXml(name: SpotName, stage: string, ground: string) {
  return `<svg viewBox="0 0 200 170">${defs}
  <circle class="stage" cx="100" cy="84" r="68"/><ellipse fill="${ground}" cx="100" cy="152" rx="84" ry="7"/>
  <path d="M22 102C2 44 92 12 118 34S90 66 102 40S172 8 184 90" fill="none" stroke="#98af98" stroke-width="1.3" stroke-dasharray="4 6"/>
  ${sprig(42, 151, 0.42, -12)}${sprig(162, 151, -0.4, 22)}
  ${SPOTS[name]}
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
