// Ported from cashbook-design/art.js faces and totalArt: profile avatars and the balance card's picture.
// The grain texture filter is dropped (react-native-svg has no feTurbulence).
import { coin, defs, sparkle, sprig, stack } from './scenes';

const FACES = {
  home: `<ellipse class="ground" cx="50" cy="82" rx="36" ry="4.5"/><rect x="60" y="26" width="9" height="16" fill="#2c7056"/>
  <path d="M26 52L50 31L74 52V81H26Z" fill="#fff2cd"/><path d="M62 42L74 52V81H62Z" fill="#f0d7a4"/>
  <path d="M19 55L50 28L81 55" fill="none" stroke="#174e3d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M22 54L50 30L78 54" fill="none" stroke="#388166" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="50" cy="50" r="5" fill="#71a28b" stroke="#205846" stroke-width="2.2"/>
  <path d="M43 81V68a7 7 0 0 1 14 0v13Z" fill="#22634e"/><circle cx="53.5" cy="73" r="1.4" fill="#ffc668"/>`,
  shop: `<ellipse class="ground" cx="50" cy="83" rx="36" ry="4.5"/><rect x="26" y="46" width="48" height="36" fill="#f6d59d"/><rect x="64" y="46" width="10" height="36" fill="#eeb470"/>
  <rect x="24" y="58" width="52" height="6" fill="#d79956"/><rect x="31" y="67" width="15" height="10" fill="#7ca997"/><path d="M33 75l8-7" stroke="#b3cfb2" stroke-width="2"/>
  <rect x="53" y="66" width="13" height="16" rx="2" fill="#194e41"/><circle cx="56" cy="75" r="1.2" fill="#ffde8c"/>
  <rect x="23" y="29" width="54" height="11" rx="3.5" fill="#b95937"/>
  ${[0, 1, 2, 3].map((i) => `<path fill="${i % 2 ? '#e7824f' : '#fff7dc'}" d="M${24 + 13 * i} 38h13v9a6.5 6.5 0 0 1-13 0Z"/>`).join('')}
  ${coin(76, 80, 0.26, 12)}`,
  family: `<ellipse class="ground" cx="50" cy="84" rx="36" ry="4.5"/>
  <path d="M20 84Q20 60 37 60Q54 60 54 84Z" fill="#2c7056"/><circle cx="37" cy="46" r="10.5" fill="#fff2cd"/>
  <path d="M46 84Q46 58 63 58Q80 58 80 84Z" fill="#e7824f"/><circle cx="63" cy="43" r="11" fill="#fff2cd"/>
  <path d="M39 84Q39 71 50 71Q61 71 61 84Z" fill="#f4a83f"/><circle cx="50" cy="63" r="7.5" fill="#fff7dc" stroke="#f0d7a4" stroke-width="1.2"/>`,
};
export type FaceName = keyof typeof FACES;

/** `stage` and `ground` are the theme's backdrop colours. */
export const faceXml = (name: FaceName, stage: string, ground: string) =>
  `<svg viewBox="0 0 100 100">${defs}<circle fill="${stage}" cx="50" cy="50" r="48"/>${FACES[name].replace('class="ground"', `fill="${ground}"`)}</svg>`;

export const totalXml = `<svg viewBox="0 0 90 110">${sprig(72, 114, 0.6, -6)}${coin(50, 90, 0.46, -12)}${coin(76, 98, 0.4, 14)}${sparkle(24, 34, 0.4)}</svg>`;

/** Coin stack for the Accounts balance card. */
export const stackXml = `<svg viewBox="0 0 90 110">${sprig(24, 112, -0.46, 8)}<g transform="translate(54 98) scale(.6)">${stack(0, 0, 4)}</g>${coin(30, 97, 0.36, -14)}${sparkle(74, 26, 0.4)}</svg>`;
