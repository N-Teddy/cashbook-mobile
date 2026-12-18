const mark = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="#174b3b" d="M2 9Q12 8 19 15V36Q12 30 2 30Z"/><path fill="#348261" d="M22 15Q29 9 38 9V30Q30 30 22 36Z"/><path fill="#e69942" d="M19 11Q10 10 9 1Q18 1 19 11"/><path fill="#174b3b" d="M21 12Q21 2 33 1Q31 10 21 12"/></svg>`;
const logo = `<span class="logo">${mark}Cashbook</span>`;
const coin = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
<circle cy="4" r="24" fill="#c37227"/><circle r="24" fill="#ffca62"/><circle r="19" fill="#f4a83f" stroke="#ffdf86" stroke-width="2"/>
<path d="M0-12V12M6-6C5-11-7-10-6-4S7-1 6 5S-6 10-7 5" fill="none" stroke="#fff1b8" stroke-width="3.4" stroke-linecap="round"/></g>`;
function stack(x, y, n) {
  return (
    `<g transform="translate(${x} ${y})">` +
    Array.from(
      { length: n },
      (_, i) =>
        `<g transform="translate(${(i % 3) * 1.7} ${-i * 8})"><path fill="#db8226" d="M-30 0V7a30 7 0 0 0 60 0V0Z"/><path fill="#ffb942" d="M-30 0V7Q-23 15 17 13V4Z"/><path stroke="#ffe894" stroke-width="4" d="M-14 5v7M-7 6v7"/><ellipse rx="30" ry="7" fill="#ffdb77"/><ellipse rx="24" ry="5" fill="#f4ac39"/></g>`,
    ).join('') +
    '</g>'
  );
}
const sprig = (
  x,
  y,
  s = 1,
  r = 0,
) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${Math.abs(s)})">
<path fill="#679b74" d="M0 0Q-8-67-21-92L-18-93Q-2-52 4 0"/>
<path fill="#88af86" d="M-17-83Q-57-101-45-138Q-9-118-17-83"/>
<path fill="#478765" d="M-10-60Q-18-98 14-111Q21-78-10-60M-3-20Q-46-17-62-51Q-21-51-3-20"/>
<path fill="#25664f" d="M-11-49Q-51-48-64-87Q-24-81-11-49M-4-29Q-4-63 35-80Q33-41-4-29"/>
<path fill="none" stroke="#b0c798" stroke-width="1.2" d="M-11-50L-47-73M-5-28L22-63M-2-18L-48-44M-19-84L-39-123"/></g>`;
const sparkle = (x, y, s = 1, c = '#eea137') =>
  `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0-16Q2-2 12 0Q2 2 0 16Q-2 2-12 0Q-2-2 0-16"/>`;
const orbit = `<path d="M43 177C-6 83 179 62 207 91S163 133 180 86S303 13 310 148" fill="none" stroke="#8ea892" stroke-width="1.4" stroke-dasharray="4 6"/>`;
function wallet() {
  return `${orbit}${sprig(103, 242, 0.9, -10)}${sprig(247, 239, -0.86, 28)}
  <g transform="rotate(-8 180 180)">
  <rect x="77" y="113" width="192" height="136" rx="20" fill="#0d392e"/>
  <g transform="rotate(-14 146 150)"><rect x="110" y="69" width="87" height="144" rx="5" fill="#78b98b"/><path d="M119 88q9 0 9-10h50q0 10 10 10v90h-69Z" fill="#9ad39b" stroke="#488966" stroke-width="2"/><circle cx="154" cy="127" r="25" fill="#529971"/></g>
  <g transform="rotate(24 196 136)"><rect x="155" y="54" width="88" height="145" rx="5" fill="#b4dba3"/><path d="M164 74q11 0 11-11h48q0 11 11 11v98h-70Z" fill="none" stroke="#689d72" stroke-width="2"/><circle cx="199" cy="122" r="25" fill="#61986b"/><path stroke="#61986b" stroke-width="4" d="M188 77h22"/></g>
  <rect x="135" y="104" width="123" height="90" rx="9" fill="#eda043" transform="rotate(17 196 149)"/>
  <path d="M81 124Q85 135 101 135H255Q273 135 273 154V242Q273 261 254 261H99Q77 261 77 238V133Z" fill="#174e3d"/>
  <rect x="81" y="139" width="192" height="117" rx="16" fill="url(#jade)"/>
  <rect x="90" y="147" width="175" height="101" rx="11" fill="none" stroke="#90b396" stroke-dasharray="4 4"/>
  <rect x="207" y="179" width="73" height="46" rx="19" fill="#103e30"/>
  <path d="M277 173q7 0 7 7v30q0 7-7 7h-48a22 22 0 0 1 0-44Z" fill="#559677"/>
  <circle cx="231" cy="195" r="10" fill="#2e604b"/><circle cx="231" cy="193" r="8" fill="#ffcf70"/>
  <g transform="translate(109 197) scale(.8)" fill="#bcd6a7"><path d="M0 0q10 0 16 6v19Q10 19 0 19ZM19 6Q27 0 35 0V19Q25 19 19 25Z"/></g></g>
  ${stack(258, 266, 4)}${coin(299, 254, 0.88, 15)}${coin(71, 93, 0.91, -20)}${sparkle(133, 41, 0.83)}${sparkle(275, 95, 1.25)}${sparkle(296, 77, 0.48, '#41815c')}`;
}
function village() {
  return `<path d="M40 186C-2 106 93 50 154 78S226 66 197 56S166 96 230 84S351 114 319 187" fill="none" stroke="#98af98" stroke-width="1.6" stroke-dasharray="4 6"/>
  <circle cx="249" cy="94" r="35" fill="#ffd47d"/>
  ${sprig(92, 260, 0.86, -5)}${sprig(283, 255, -0.86, 8)}
  <path fill="#f6d59d" d="M152 137H298V263H152Z"/><path fill="#eeb470" d="M272 138H298V263H272Z"/>
  <rect x="156" y="115" width="136" height="36" rx="6" fill="#b95937"/>
  <path d="M151 171h149v20H151Z" fill="#d79956"/>
  <rect x="225" y="194" width="44" height="69" rx="3" fill="#194e41"/>
  <path fill="#7ca997" d="M232 201h30v35h-30Z"/><path stroke="#b3cfb2" stroke-width="4" d="M248 203l-14 17M259 205l-23 28"/>
  <circle cx="235" cy="244" r="2" fill="#ffde8c"/>
  ${Array.from({ length: 7 }, (_, i) => `<path fill="${i % 2 ? '#fff7dc' : '#e7824f'}" d="M${157 + 19 * i} 124h19l${(i - 3) * 4 + 2} 42a11.5 11.5 0 0 1-23 0Z"/>`).join('')}
  <path fill="#fff2cd" d="M57 168l70-53 71 53v99H57Z"/><path d="M167 161L199 166V267H167Z" fill="#f0d7a4"/>
  <path fill="#2c7056" d="M72 145v-36h18v30"/>
  <path fill="#124638" d="M43 171L122 98Q127 93 133 99L216 170L205 184L127 121L52 185Z"/>
  <path stroke="#388166" fill="none" stroke-width="9" stroke-linejoin="round" d="M44 173L127 99L214 173"/>
  <circle cx="126" cy="159" r="12" fill="#71a28b" stroke="#205846" stroke-width="5"/>
  <path fill="#22634e" d="M106 267V215a20 20 0 0 1 40 0v52"/>
  <circle cx="138" cy="238" r="3" fill="#ffc668"/>
  <path fill="#4c9074" d="M68 202h25v29H68ZM158 202h25v29h-25Z"/>
  <path stroke="#fff6d7" stroke-width="2" d="M80 202v29m90 0v-29M68 216h25m65 0h25"/>
  <path d="M40 268Q18 246 45 239Q49 215 69 234Q92 228 89 251Q109 246 104 268M262 265Q251 232 277 239Q287 211 305 239Q332 241 316 265Z" fill="#47815c"/>
  ${stack(203, 266, 3)}${coin(168, 257, 0.74, -16)}${sparkle(110, 57)}${sparkle(313, 84, 0.72, '#47815c')}`;
}
function growth() {
  return `${orbit}${sprig(114, 261, 0.79, -17)}${sprig(253, 259, -0.76, 21)}
  <path d="M180 146Q165 99 202 63M176 123Q167 89 143 82" fill="none" stroke="#28664d" stroke-width="6"/>
  <path d="M180 106Q174 41 257 33Q250 101 180 106" fill="#267659"/>
  <path d="M180 106Q177 40 257 33Q209 55 180 106" fill="#55996c"/>
  <path d="M172 101Q117 113 99 54Q156 48 172 101" fill="#72ac73"/>
  <path d="M172 101Q125 114 99 54Q126 78 172 101" fill="#49865c"/>
  <path d="M185 97Q196 73 235 49M167 96L120 67" stroke="#a1c989" stroke-width="1.6" fill="none"/>
  <path d="M117 140H243V152Q264 166 264 190V243Q264 273 236 273H124Q96 273 96 243V190Q96 166 117 152Z" fill="#b6d5bd" stroke="#548b79" stroke-width="3"/>
  <rect x="105" y="164" width="150" height="100" rx="26" fill="#deebcd"/>
  ${stack(145, 246, 7)}${stack(210, 249, 5)}${coin(202, 190, 1, -12)}${coin(151, 233, 1.05, 12)}${coin(192, 238, 1.02, -12)}
  <path d="M113 184v41M116 174l7-7M241 253q10-5 10-21v-35" fill="none" stroke="white" stroke-opacity=".79" stroke-width="6" stroke-linecap="round"/>
  <rect x="106" y="126" width="148" height="24" rx="10" fill="#194c3e"/><rect x="106" y="124" width="148" height="18" rx="9" fill="#34735c"/>
  <path d="M120 129H231" stroke="#689c7c" stroke-width="3" stroke-linecap="round"/>
  ${coin(275, 251, 0.86, 15)}${sparkle(81, 113, 1.2)}${sparkle(289, 131, 0.78)}${sparkle(178, 38, 0.55, '#367757')}`;
}
function art(scene) {
  const shape = [wallet, village, growth][scene];
  return `<svg class="art" viewBox="0 0 360 310" aria-hidden="true">
  <defs>
  <linearGradient id="jade" x2=".9" y2="1"><stop stop-color="#357f64"/><stop offset="1" stop-color="#114534"/></linearGradient>
  <filter id="grain"><feTurbulence baseFrequency=".66" numOctaves="3" stitchTiles="stitch"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="soft-light"/></filter>
  </defs>
  <circle cx="180" cy="158" r="131" fill="${['#e1ebd9', '#f8e8c9', '#e3eddf'][scene]}"/>
  <ellipse cx="181" cy="269" rx="146" ry="11" fill="#d4deca"/>
  ${shape()}
  <g opacity=".24" filter="url(#grain)">${shape()}</g>
  <g fill="#46785e"><circle cx="58" cy="138" r="3"/><circle cx="302" cy="112" r="3.5"/></g>
  <g fill="#dc8e36"><circle cx="83" cy="46" r="3"/><circle cx="322" cy="165" r="2.5"/></g>
  ${sparkle(33, 205, 0.57)}${sparkle(321, 211, 0.62, '#367757')}</svg>`;
}
