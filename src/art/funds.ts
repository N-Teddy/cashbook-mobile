// Ported from cashbook-design/art.js fundShapes and envelopeArt.
// The grain texture filter is dropped (react-native-svg has no feTurbulence).
import { coin, defs, sparkle } from './scenes';
import { stitch } from './spots';

/** Fund type pictures, named after the type's icon. */
const FUNDS = {
  wallet: `<path d="M30 39Q50 15 70 39" fill="none" stroke="#c37227" stroke-width="7" stroke-linecap="round"/><path d="M30 36Q50 12 70 36" fill="none" stroke="#f4a83f" stroke-width="7" stroke-linecap="round"/>
  <circle cx="50" cy="23" r="6.5" fill="#ffca62"/>
  <path d="M22 50Q22 37 36 37H64Q78 37 78 50L84 76Q86 92 70 92H30Q14 92 16 76Z" fill="#0d392e"/><path d="M22 46Q22 33 36 33H64Q78 33 78 46L84 72Q86 88 70 88H30Q14 88 16 72Z" fill="url(#jade)"/>
  <path d="M27 49Q50 41 73 49" ${stitch}/>${coin(50, 68, 0.44, -8)}`,
  shield: `<path d="M50 15L82 26V53Q82 79 50 93Q18 79 18 53V26Z" fill="#0d392e"/><path d="M50 11L82 22V49Q82 75 50 89Q18 75 18 49V22Z" fill="url(#jade)"/>
  <path d="M50 20L74 28V49Q74 69 50 80Q26 69 26 49V28Z" ${stitch}/>
  <path fill="#ffcf70" d="M50 37a8.5 8.5 0 0 1 4.6 15.6L57 66H43l2.4-13.4A8.5 8.5 0 0 1 50 37"/>`,
  folder: `<path d="M12 30Q12 22 20 22H38L46 30H80Q88 30 88 38V80Q88 88 80 88H20Q12 88 12 80Z" fill="#c37227"/>
  <g transform="rotate(-5 48 46)"><rect x="21" y="27" width="56" height="42" rx="4" fill="#fff7dc"/><path d="M29 38h38M29 48h24" stroke="#ecd39b" stroke-width="4" stroke-linecap="round"/></g>
  <rect x="12" y="44" width="76" height="44" rx="9" fill="#f4a83f"/><rect x="12" y="44" width="76" height="40" rx="9" fill="#ffca62"/>
  <rect x="23" y="59" width="28" height="9" rx="4.5" fill="#fff1b8"/><path d="M64 72l6 6 10-12" fill="none" stroke="#c37227" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  plane: `<path d="M38 28V20Q38 13 45 13H55Q62 13 62 20V28" fill="none" stroke="#c37227" stroke-width="6"/>
  <circle cx="31" cy="89" r="4.5" fill="#0d392e"/><circle cx="69" cy="89" r="4.5" fill="#0d392e"/>
  <rect x="16" y="31" width="68" height="56" rx="11" fill="#0d392e"/><rect x="16" y="27" width="68" height="56" rx="11" fill="url(#jade)"/>
  <path d="M32 27V83M68 27V83" stroke="#174e3d" stroke-width="6"/>
  <circle cx="50" cy="55" r="13" fill="#c37227"/><circle cx="50" cy="53" r="13" fill="#ffca62"/><circle cx="50" cy="53" r="9.4" fill="#f4a83f"/>
  <path d="M44.5 53h10m-4-4 4 4-4 4" fill="none" stroke="#fff1b8" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  bag: `<path d="M38 31V24Q38 17 45 17H55Q62 17 62 24V31" fill="none" stroke="#174e3d" stroke-width="6"/>
  <rect x="12" y="34" width="76" height="52" rx="10" fill="#c37227"/><rect x="12" y="30" width="76" height="52" rx="10" fill="#f4a83f"/>
  <path d="M12 51Q50 66 88 51V40Q88 30 78 30H22Q12 30 12 40Z" fill="#ffca62"/>
  <rect x="43" y="50" width="14" height="13" rx="3.5" fill="#174e3d"/><rect x="47" y="54" width="6" height="4.5" rx="2" fill="#ffdf86"/>`,
  star: `<circle cx="50" cy="54" r="37" fill="#0d392e"/><circle cx="50" cy="50" r="37" fill="url(#jade)"/><circle cx="50" cy="50" r="30" ${stitch}/>
  <path d="M50 29L55 42.1L69 42.8L58.1 51.6L61.8 65.2L50 57.5L38.2 65.2L41.9 51.6L31 42.8L45 42.1Z" fill="#ffca62" stroke="#ffca62" stroke-width="3" stroke-linejoin="round"/>`,
};
export type FundArtName = keyof typeof FUNDS;
export const isFundArt = (name: string): name is FundArtName => Object.hasOwn(FUNDS, name);

export const fundXml = (name: FundArtName) =>
  `<svg viewBox="0 0 100 100">${defs}${FUNDS[name]}</svg>`;

/** Envelopes at the right of the Funds balance card. */
export const envelopeXml = `<svg viewBox="0 0 90 110"><g transform="rotate(-10 40 80)"><rect x="12" y="62" width="50" height="34" rx="5" fill="#fff7dc"/><path d="M12 66l25 17 25-17" fill="none" stroke="#e2c98f" stroke-width="2"/></g>
<g transform="rotate(9 60 88)"><rect x="34" y="72" width="50" height="34" rx="5" fill="#f4a83f"/><path d="M34 76l25 17 25-17" fill="none" stroke="#ffdf86" stroke-width="2"/></g>${coin(50, 46, 0.42, -10)}${sparkle(78, 24, 0.4)}</svg>`;

/** A shared pot at the right of the Shared funds balance card. */
export const potXml = `<svg viewBox="0 0 90 110">${coin(26, 52, 0.3, -16)}${coin(49, 38, 0.38, 0)}${coin(72, 52, 0.3, 16)}<path d="M14 76H84Q84 106 49 106Q14 106 14 76Z" fill="#fff7dc"/><rect x="9" y="69" width="80" height="11" rx="5.500" fill="#f4a83f"/>${sparkle(82, 20, 0.4)}</svg>`;
