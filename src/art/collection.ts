// Ported from cashbook-design/collections.js art(): one landscape per cover, drawn at 360x140.

export const COVERS = [
  'travel',
  'wedding',
  'construction',
  'business',
  'celebration',
  'custom',
] as const;
export type Cover = (typeof COVERS)[number];

const PALETTES: Record<Cover, [string, string, string, string]> = {
  travel: ['#ffcea0', '#ffe6b6', '#5cbcaf', '#174e46'],
  wedding: ['#f2bdbb', '#fbe4d1', '#97a880', '#5e5845'],
  construction: ['#98c9ce', '#ffe2b2', '#9aa677', '#44564c'],
  business: ['#b3cce3', '#fbe0b5', '#94afa0', '#244d52'],
  celebration: ['#d5b8de', '#f9d6c3', '#b18ba6', '#594477'],
  custom: ['#b7dcd0', '#ffe3b8', '#6cb7a0', '#265d57'],
};

const palm = (dark: string, x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" fill="${dark}"><path d="M0 0Q-12-33 10-75Q-6-25 8 0Z"/><path d="M10-74Q-17-99-39-66L4-72Q-27-67-27-38L9-70Q7-43 24-35L14-72Q43-42 56-54Q38-80 15-75Q44-90 56-77Q45-108 10-78Q1-106-20-100Z"/></g>`;

const flowers = Array.from(
  { length: 19 },
  (_, i) =>
    `<circle cx="${(180 + 49 * Math.cos(i * 0.175)).toFixed(1)}" cy="${(90 - 53 * Math.sin(i * 0.175)).toFixed(1)}" r="${5 + (i % 4)}" fill="${['#fff9e4', '#d47672', '#6a865b'][i % 3]}"/>`,
).join('');

function scene(cover: Cover, land: string, dark: string) {
  switch (cover) {
    case 'travel':
      return `<path fill="${land}" d="M0 86h360v54H0z"/><path fill="#ffe6ae" d="M0 116q74-19 170 6t190-25v43H0Z"/>
<path fill="#fff6cf" d="M154 91h47l-22 3h-39zm14 8h30l-46 3zm-35 9h44l-29 3zM222 58v35h-22zm3 10v25h13z"/><path fill="#b55432" d="M197 96h47l-10 5h-29z"/>
${palm(dark, 54, 127, 1.14)}${palm(dark, 93, 119, 0.72)}${palm(dark, 314, 132, -1.24)}${palm(dark, 267, 127, -0.65)}`;
    case 'wedding':
      return `<path fill="#fff3dd" d="M147 140l29-37h9l37 37z"/><path d="M131 120V90a49 53 0 1 1 98 0v30" stroke="#ad8148" stroke-width="5" fill="none"/>
<path fill="#fff7eb" d="M127 121q23-24 19-63l-9 10zm109 0q-25-24-20-63l9 10z"/>${flowers}
<g fill="#a55a42">${[0, 1, 2].map((i) => `<path d="M${30 + i * 7} ${103 + i * 13}h88v8H29ZM243 ${103 + i * 13}h88v8h-88Z"/>`).join('')}</g>`;
    case 'construction':
      return `<path fill="#fff2cc" d="M103 120V71l44-39 43 39v49Z"/><path fill="#e1a16a" d="M190 120V71h70v49Z"/><path fill="#ac5032" d="M89 74l58-50h68l58 50h-85l-41-35-41 35Z"/><path fill="${dark}" d="M133 120V78h28v42zm75-34h33v21h-33z"/><path stroke="#ffe5a3" stroke-width="3" d="M224 86v21m-16-11h33"/>`;
    case 'business':
      return `<path fill="#ffeac5" d="M102 36h156v86H102z"/><path fill="#315866" d="M117 65h73v42h-73zm89 0h37v57h-37z"/><path fill="#5d9197" d="M119 68h40l-40 36zm90 0h30l-30 32z"/>
${Array.from({ length: 11 }, (_, i) => `<path fill="${i % 2 ? '#fff4cf' : '#c55d39'}" d="M${103 + i * 14} 30h14l${(i - 5) * 2} 25q-8 13-16 0Z"/>`).join('')}`;
    case 'celebration':
      return `<path fill="#fff8dd" d="M134 123V83h92v40Z"/><path stroke="#cf6661" stroke-width="7" d="M134 98h92"/><path stroke="#a06b39" stroke-width="3" d="M178 83V65"/><path fill="#ef8228" d="M178 48q-13 20 0 17 12 0 0-17Z"/>
${[85, 115, 239, 278].map((x, i) => `<path stroke="#fff1dd" d="M${x} 54l8 79"/><ellipse cx="${x}" cy="${35 + (i % 2) * 13}" rx="16" ry="21" fill="${['#ac5583', '#ffcc71', '#e88476', '#9160a0'][i]}"/>`).join('')}`;
    default:
      return `<path fill="#f4b852" d="M122 110V44h45l10 13h62v53z"/><path fill="#fffcdf" d="M135 107V63h93v44z"/><path fill="#db9144" d="M122 110l12-38h115l-10 38z"/>`;
  }
}

/** SVG markup for <SvgXml>, cropped to fill (slice). */
export function collectionCoverXml(cover: Cover) {
  const [sky, haze, land, dark] = PALETTES[cover];
  return `<svg viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<path fill="${sky}" d="M0 0h360v140H0z"/><path fill="${haze}" d="M0 58q90 12 171-6t189-9v97H0Z"/>
<circle cx="${cover === 'travel' ? 165 : 86}" cy="61" r="29" fill="#fff5c8"/>
<path fill="#fff8df" d="M18 42q9-10 21-7 18-18 34-1 13-2 25 8zm210-18q11-9 20-6 12-15 31 0 15-3 20 6z"/>
<path fill="${land}" d="M0 61q42 0 103 32 38 18 133-6 79-31 124-23v76H0Z"/>
<path fill="${dark}" opacity=".45" d="M0 68q33-5 116 27l-116 21zm360-9q-45 0-98 30l98 19Z"/>
${scene(cover, land, dark)}<path fill="${dark}" d="M0 93q18-1 32 16 16-6 33 11 24-4 50 20H0zm360-5q-8 15-32 19-15 21-31 13-35 20-57 20h120Z"/>
<path stroke="${dark}" fill="none" stroke-width="1.6" d="M111 21q5-1 8 4 4-6 9-5m9 8q4-2 7 2 3-5 7-4"/></svg>`;
}
