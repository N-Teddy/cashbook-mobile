// Ported from cashbook-design/places.js cover(): a small landscape per place type, tinted by its colour.
import type { PlaceType } from '@/api';

const SCENERY: Record<PlaceType, (c: string) => string> = {
  custom: (c) =>
    `<path fill="#ffe7ad" d="M100 43h92v42h-92z"/><path fill="#275343" d="M107 49h40v25h-40zm48 0h28v36h-28z"/>
<path fill="#508672" d="M109 52h17l-17 17zm49 0h20l-20 21z"/>
${Array.from({ length: 9 }, (_, i) => `<path fill="${i % 2 ? '#fff8db' : c}" d="M${101 + i * 10} 28h10l${(i - 4) * 1.3} 16q-5.65 9-11.3 0Z"/>`).join('')}
<path fill="#c77942" d="M103 69h46v13h-46z"/><path stroke="#efb378" stroke-width="2" d="M104 73h44m-44 4h44"/>
<g fill="#f3b131"><circle cx="109" cy="66" r="5"/><circle cx="118" cy="65" r="6"/><circle cx="126" cy="67" r="4"/></g>
<path fill="#9cb743" d="M129 69q-4-10 6-7 6-10 9 0 6-2 4 7z"/>`,
  work: (c) =>
    `<path fill="${c}" d="M109 85V17h46v68z"/><path fill="#fff2cc" d="M155 17l15 9v59h-15zM89 85V44h27v41z"/>
<path fill="#2f5550" d="M136 85V42h58v43z"/><path fill="#c9dfcc" d="M136 42l12-8h37l9 8z"/>
<path stroke="#d9eee2" stroke-width="5" stroke-dasharray="6 4" d="M116 26h34m-34 10h34m-34 10h18m-18 10h18m-18 10h18m10-13h45m-45 10h45m-45 10h45"/>
<path stroke="${c}" stroke-width="4" d="M96 51v25m7-25v25"/>`,
  home: (c) =>
    `<path fill="#fff4ce" d="M101 85V49l30-27 28 27v36Z"/><path fill="#efb46e" d="M159 50h32v35h-32z"/>
<path fill="${c}" d="M91 51l39-34h33l37 34h-42l-28-25-29 25z"/>
<path fill="#28584a" d="M120 85V65a10 10 0 0 1 20 0v20zm47-27h17v15h-17z"/><circle cx="130" cy="43" r="5" fill="${c}"/>`,
  travel: (c) =>
    `<path fill="#54a9a3" d="M0 56h280v36H0z"/><path fill="#fff2cd" d="M0 89q123-44 280-20v24H0z"/>
<path fill="#fef8ed" d="M107 32v28H85zm3 8v20h14z"/><path fill="${c}" d="M84 62h43l-8 5H91z"/>
<path stroke="#855744" stroke-width="6" fill="none" d="M167 82q1-31 17-53"/>
<path fill="${c}" d="M183 30q-23-18-38 6l30-5q-22 4-20 22l28-21q9 18 28 16l-22-17 31 4q-10-18-33-8 6-17 20-18-22-6-24 21Z"/>`,
};

/** SVG markup for <SvgXml>, drawn at 280x98 and cropped to fill (slice). */
export function placeCoverXml(type: PlaceType, c: string) {
  const trees =
    type === 'travel'
      ? ''
      : [27, 79, 211, 254]
          .map(
            (x, i) =>
              `<g transform="translate(${x},83) scale(${i % 2 ? 1 : 0.74})"><ellipse rx="13" ry="21" cy="-32" fill="#417862"/><path stroke="#2b5242" stroke-width="3" d="M0 0v-38m0 17-8-10"/></g>`,
          )
          .join('');
  return `<svg viewBox="0 0 280 98" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<path fill="#fff4da" d="M0 0h280v98H0z"/><path fill="${c}" opacity=".17" d="M0 0h280v98H0z"/>
<circle cx="70" cy="32" r="16" fill="#ffcd73"/><path fill="#fffff3" d="M183 19q7-8 14-6 11-12 21 0 8-1 13 6zM24 45q9-9 15-7 6-12 18 0 10 1 13 7z"/>
<path fill="${c}" opacity=".25" d="M0 42q30-17 82 13t94 0q75-41 104-25v68H0z"/>
<path fill="#91b487" d="M0 58q53-13 125 9 66-6 155-25v56H0z"/>
<path fill="#ffe1ab" d="M0 84q134-9 280-1v15H0z"/>
${trees}${SCENERY[type](c)}<path fill="#32644d" d="M0 98V74q22-12 33 5 19-10 35 19zm280 0V69q-24-12-34 11-22-8-35 18z"/>
</svg>`;
}
