// Ported from cashbook-design/art.js accountArt(): one picture per account type, drawn at 100x100.
import { coin, defs } from './scenes';
import { stitch } from './spots';

const ACCOUNTS = {
  cash: `<g transform="rotate(-12 48 44)"><rect x="12" y="24" width="68" height="40" rx="5" fill="#3f8a67"/></g>
  <g transform="rotate(3 48 52)"><rect x="10" y="35" width="72" height="42" rx="5" fill="#0d392e"/><rect x="10" y="32" width="72" height="42" rx="5" fill="#b4dba3"/>
  <rect x="16" y="38" width="60" height="30" rx="3" fill="none" stroke="#689d72" stroke-width="2"/><circle cx="46" cy="53" r="9.5" fill="#61986b"/>
  <path d="M22 53h6M64 53h6" stroke="#689d72" stroke-width="3" stroke-linecap="round"/></g>${coin(78, 72, 0.5, 12)}${coin(60, 83, 0.38, -10)}`,
  mobile: `<g transform="rotate(8 50 50)"><rect x="29" y="11" width="42" height="82" rx="10" fill="#0d392e"/><rect x="29" y="8" width="42" height="82" rx="10" fill="url(#jade)"/>
  <rect x="34" y="15" width="32" height="66" rx="5" fill="#dff0d6"/><rect x="44" y="10.5" width="12" height="2.6" rx="1.3" fill="#0d392e"/>
  <circle cx="50" cy="45" r="12" fill="#c37227"/><circle cx="50" cy="43" r="12" fill="#ffca62"/><circle cx="50" cy="43" r="8.6" fill="#f4a83f"/>
  <path d="M45.5 43l3.2 3.4 6-7" fill="none" stroke="#fff1b8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M40 65h20M43 72h14" stroke="#9cc9a4" stroke-width="2.6" stroke-linecap="round"/></g>`,
  bank: `<rect x="8" y="84" width="84" height="7" rx="2.5" fill="#0d392e"/><rect x="13" y="77" width="74" height="8" rx="2" fill="#174e3d"/>
  ${[19, 36.3, 53.6, 70.9].map((x) => `<rect x="${x}" y="46" width="10" height="31" fill="#fff2cd"/><rect x="${x + 6}" y="46" width="4" height="31" fill="#f0d7a4"/>`).join('')}
  <rect x="14" y="39" width="72" height="8" rx="2" fill="#174e3d"/><path d="M10 40L50 13L90 40Z" fill="url(#jade)"/>
  <path d="M23 36L50 18.5L77 36Z" fill="none" stroke="#90b396" stroke-width="1.3" stroke-dasharray="3 3"/><circle cx="50" cy="30" r="5" fill="#ffcf70"/>`,
  wallet: `<g transform="rotate(-10 44 30)"><rect x="24" y="16" width="44" height="30" rx="4" fill="#9ad39b" stroke="#488966" stroke-width="1.6"/></g>
  <g transform="rotate(8 56 30)"><rect x="36" y="18" width="42" height="30" rx="4" fill="#eda043"/></g>
  <rect x="9" y="37" width="78" height="52" rx="11" fill="#0d392e"/><rect x="9" y="33" width="78" height="52" rx="11" fill="url(#jade)"/>
  <rect x="15" y="39" width="66" height="40" rx="7" ${stitch}/>
  <path d="M92 49H74a10 10 0 0 0 0 20h18Z" fill="#559677"/><circle cx="75" cy="59" r="4.6" fill="#ffcf70"/>`,
  grow: `<rect x="29" y="72" width="10" height="15" rx="3.5" fill="#5f9778"/><rect x="58" y="72" width="10" height="15" rx="3.5" fill="#5f9778"/>
  <path d="M19 56q-9-1-7-10" fill="none" stroke="#6fa987" stroke-width="3.4" stroke-linecap="round"/>
  <ellipse cx="49" cy="58" rx="31" ry="24" fill="#a5d0ab"/><path d="M20 66a31 22 0 0 0 58 0a31 24 0 0 1-58 0" fill="#8fc19a"/>
  <path d="M33 39L28 24L46 34Z" fill="#6fa987"/>
  <ellipse cx="80" cy="58" rx="8" ry="10" fill="#6fa987"/><circle cx="80" cy="55" r="1.5" fill="#174e3d"/><circle cx="80" cy="61" r="1.5" fill="#174e3d"/>
  <circle cx="64" cy="49" r="2.6" fill="#174e3d"/><path d="M42 37h16" stroke="#2c7056" stroke-width="3.6" stroke-linecap="round"/>${coin(50, 20, 0.44, -8)}`,
  card: `<g transform="rotate(8 54 44)"><rect x="20" y="20" width="68" height="44" rx="8" fill="#b4dba3"/></g>
  <g transform="rotate(-8 48 56)"><rect x="10" y="37" width="72" height="46" rx="8" fill="#0d392e"/><rect x="10" y="33" width="72" height="46" rx="8" fill="url(#jade)"/>
  <rect x="19" y="43" width="15" height="12" rx="3" fill="#ffcf70"/><path d="M19 49h15M26.5 43v12" stroke="#db8226" stroke-width="1.2"/>
  <path d="M19 67h22" stroke="#bcd6a7" stroke-width="4" stroke-linecap="round"/>
  <circle cx="62" cy="66" r="7.5" fill="#f4a83f"/><circle cx="71" cy="66" r="7.5" fill="#e7824f" opacity=".92"/></g>`,
  bag: `<rect x="10" y="84" width="80" height="6" rx="3" fill="#0d392e"/>
  <rect x="16" y="60" width="16" height="25" rx="3" fill="#88af86"/><rect x="38" y="46" width="16" height="39" rx="3" fill="#478765"/><rect x="60" y="32" width="16" height="53" rx="3" fill="url(#jade)"/>
  <path d="M14 50L36 32L50 40L80 16M66 14h16v16" fill="none" stroke="#c37227" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 48L36 30L50 38L80 14M66 12h16v16" fill="none" stroke="#f4a83f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${coin(84, 76, 0.34, 12)}`,
};
export type AccountArtName = keyof typeof ACCOUNTS;

export const accountXml = (name: AccountArtName) =>
  `<svg viewBox="0 0 100 100">${defs}${ACCOUNTS[name]}</svg>`;
