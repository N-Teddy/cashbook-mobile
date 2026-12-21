// Ported from cashbook-design/people.js avatar() and screens.js spark(): small portraits drawn at 60x60.
import { sparkle } from './scenes';

const PALETTE = [
  ['#ffcf94', '#a65c38', '#276553'],
  ['#bcdce8', '#754334', '#f5ad4a'],
  ['#ecc5dd', '#cb804d', '#763c62'],
  ['#c5dbb3', '#995532', '#34497c'],
  ['#dbcef7', '#77402e', '#e39561'],
  ['#ffd0bb', '#c17c50', '#405c54'],
  ['#b2e4da', '#8f4b36', '#cc6161'],
];
const HAIR = [
  'M12 43Q4 32 10 21Q8 8 21 9Q30 0 39 8Q52 7 51 20Q59 28 49 43Z',
  'M15 28V15Q16 7 24 9Q30 4 38 9Q47 8 45 27Z',
  'M10 48Q2 8 29 9Q53 6 50 48ZM19 12a11 11 0 1 1 22 0a11 11 0 1 1-22 0',
  'M15 26Q6 8 23 8Q28 1 37 7Q51 6 45 26Z',
  'M11 47Q6 11 23 10Q31 1 42 10Q55 14 49 47Z',
  'M15 28Q10 8 30 8Q50 8 45 28Z',
  'M13 40Q4 22 16 14Q12 4 23 4Q31 2 31 11Q40-1 47 9Q49 14 45 17Q56 34 44 42Z',
];

export function portraitXml(face: number) {
  const i = face % PALETTE.length;
  const [bg, skin, shirt] = PALETTE[i];
  return `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="${bg}"/>
      <path fill="#29242a" d="${HAIR[i]}"/>
      <path fill="${skin}" d="M23 34h14v17H23Z"/><path fill="#391f2244" d="M23 38h14v5l-14 4Z"/>
      <path fill="${skin}" d="M16 26Q10 22 13 31Q14 34 17 33Q19 43 30 43T43 33Q48 34 48 28Q47 24 44 26L43 19${i % 2 ? 'Q29 16 17 19' : 'Q32 19 28 13Q25 21 17 22'}Z"/>
      <path fill="${shirt}" d="M5 61Q8 46 23 45Q30 53 37 45Q52 46 55 61Z"/>
      ${i === 3 || i === 5 ? '<path fill="#33262a" d="M16 29Q30 47 44 29Q42 45 30 44T16 29"/>' : ''}
      <path stroke="#291c1b" stroke-width="2.6" stroke-linecap="round" d="M24 27v1m12-1v1"/>
      <path fill="none" stroke="#fff3d8" stroke-width="1.9" stroke-linecap="round" d="M26 34q4 4 8 0"/>
      ${i === 1 || i === 4 ? '<path fill="none" stroke="#272229" stroke-width="1.5" d="M29 27a5.5 5.5 0 1 1-11 0a5.5 5.5 0 1 1 11 0h2a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0"/>' : i % 2 ? '' : '<path stroke="#ffda8c" stroke-width="3" stroke-linecap="round" d="M15 34v1m30-1v1"/>'}</svg>`;
}

export const sparkXml = `<svg viewBox="0 0 33 40">${sparkle(13, 23, 0.8)}${sparkle(27, 8, 0.38, '#649975')}</svg>`;
