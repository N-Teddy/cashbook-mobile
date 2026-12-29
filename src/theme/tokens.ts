import { Platform } from 'react-native';
// Values come from cashbook-design (style.css for light, theme.css for night). Keep names in step with it.

export const light = {
  bg: '#fbf9f3', // screen background
  paper: '#ffffff', // cards, rows, fields, sheets
  ink: '#153d33', // primary text
  muted: '#616e67', // secondary text
  fieldText: '#28463b',
  placeholder: '#8a988f',
  line: '#dfe4da', // card edges, dividers
  // Edge of a control (field, code box, white button): 3:1 on the page, so its shape shows without the fill.
  fieldLine: '#7f9488',
  green: '#174c3c', // brand, primary button
  onGreen: '#ffffff',
  greenPressed: '#26604e',
  link: '#1e694e',
  secondaryBorder: '#7f9488',
  pressedBg: '#f2f8f2',
  pressedBorder: '#7ba08a',
  amber: '#e69942', // brand accent (coin)
  focus: '#d89946',
  credit: '#187351', // money in
  debit: '#ab512e', // money out
  warn: '#b3261e', // errors: a red apart from the money-out rust
  tile: { bg: '#e1eee0', fg: '#24674e' },
  tileWarm: { bg: '#ffebcf', fg: '#9d542a' },
  tilePlain: { bg: '#f0f0ec', fg: '#5a685d' },
  tileBlue: { bg: '#e6ecf0', fg: '#506881' },
  notice: { bg: '#e5f1e4', fg: '#24533e' },
  error: { bg: '#fbe5d8', fg: '#953522' },
  toggleOff: '#7f9488', // same as fieldLine: an off switch must still read as a control on cream
  dotOff: '#d1dcd1',
  // One-time code boxes: resting, the one being typed (and its caret), wrong code.
  code: { line: '#7f9488', current: '#438765', caret: '#236949', error: '#b3261e' },
  step: '#448166', // filled part of the setup progress bar
  stage: { mint: '#e1ebd9', sun: '#f8e8c9', mist: '#dce8ee', ground: '#d4deca' }, // backdrop of the auth illustrations
  scrim: 'rgba(10, 38, 30, 0.35)',
  shade: { color: '#0a261e', opacity: 0.35 }, // the scrim that spreads behind a sheet
  behind: '#c9d3c6', // shows around the page while a sheet is open
  handle: '#dbdfdc',
  // Home tints (design .gold/.mint/…): token backgrounds and icons.
  tints: {
    gold: { bg: '#ffebc4', fg: '#95570f' },
    mint: { bg: '#d9efdf', fg: '#206248' },
    sky: { bg: '#ddecf7', fg: '#2a6486' },
    lilac: { bg: '#eae4fa', fg: '#654794' },
    rose: { bg: '#fbe1d5', fg: '#a24a31' },
    stone: { bg: '#e6eae5', fg: '#304f47' },
  },
  onTint: '#17392f', // text on a tint
  // Ground of the colour pictures (accounts, funds): they are drawn for a pale one, in both themes.
  art: {
    gold: '#ffebc4',
    mint: '#d9efdf',
    sky: '#ddecf7',
    lilac: '#eae4fa',
    rose: '#fbe1d5',
    stone: '#e6eae5',
  },
  compose: '#ffbc56', // the round + in the tab bar
  // Focus Mode button on Home: dashed while off, amber while a focus runs.
  dial: { line: '#c9a25a', fg: '#8a5410', on: '#ffca62', onFg: '#4a2b05' },
  flow: { in: '#1f7a55', out: '#e7824f', both: '#2a6486' }, // small arrow badge on a transaction
  pin: { bg: '#fff2cd', fg: '#8a5410' }, // "On Home" in All tools
  balance: ['#123f33', '#226347'] as const, // total balance card gradient
  // Account card of setup (design .acctHero), same in both themes.
  hero: {
    from: '#357f64',
    to: '#114534',
    edge: '#0d392e',
    stitch: '#90b396',
    fg: '#fff7dc',
    sub: '#bcd6a7',
    amount: '#ffdf86',
    stage: '#dcebd3',
  },
  drawerCard: '#e4efdf', // active profile card in the menu
  exit: { bg: '#fbe4de', fg: '#9c3527' }, // sign out row
  // Toast: a floating capsule in the brand green; errors in a deep rust.
  toast: { bg: '#174c3c', fg: '#ffffff', iconBg: '#ffbc56', iconFg: '#174c3c' },
  toastError: { bg: '#8f3a26', fg: '#ffffff', iconBg: '#ffd9cb', iconFg: '#8f3a26' },
};

export type Palette = typeof light;

export const dark: Palette = {
  bg: '#142b24',
  paper: '#203b31',
  ink: '#f3f7ef',
  muted: '#b5c8bc',
  fieldText: '#f3f7ef',
  placeholder: '#91aa9c',
  line: '#3d5a4d',
  fieldLine: '#6a8a7a',
  green: '#b5e8c5',
  onGreen: '#153d33',
  greenPressed: '#9fd8b1',
  link: '#9fe7bd',
  secondaryBorder: '#6a8a7a',
  pressedBg: '#29483b',
  pressedBorder: '#6eaa88',
  amber: '#f0a94f',
  focus: '#d89946',
  credit: '#9fe7bd',
  debit: '#ffbb97',
  warn: '#ff8f85',
  // Night tiles are not drawn in the design; these keep the same hue on the night paper.
  tile: { bg: '#29483b', fg: '#b5e8c5' },
  tileWarm: { bg: '#4a3a26', fg: '#ffc98f' },
  tilePlain: { bg: '#2a3d36', fg: '#c5d5ca' },
  tileBlue: { bg: '#2a3b45', fg: '#b9cde0' },
  notice: { bg: '#29483b', fg: '#e7f5e8' },
  error: { bg: '#55372f', fg: '#ffd5c6' },
  toggleOff: '#3d5a4d',
  dotOff: '#3d5a4d',
  code: { line: '#6a8a7a', current: '#9fe7bd', caret: '#9fe7bd', error: '#ff8f85' },
  step: '#9fe7bd',
  stage: { mint: '#2b4b3d', sun: '#4b4630', mist: '#2c4450', ground: '#1b352b' },
  scrim: 'rgba(6, 16, 12, 0.67)',
  shade: { color: '#06100c', opacity: 0.67 },
  behind: '#0b1a15',
  handle: '#3d5a4d',
  // Not drawn in the design: the same hues as deep surfaces, so they do not glare on the night page.
  tints: {
    gold: { bg: '#4a3d22', fg: '#ffd58a' },
    mint: { bg: '#2f5a48', fg: '#b5e8c5' },
    sky: { bg: '#294455', fg: '#b5d9f2' },
    lilac: { bg: '#3d3757', fg: '#d6c8f7' },
    rose: { bg: '#553730', fg: '#ffc3ad' },
    stone: { bg: '#32463f', fg: '#cfdbd2' },
  },
  onTint: '#f3f7ef',
  art: light.art,
  compose: '#ffbc56',
  dial: { line: '#d9b97a', fg: '#ffd98f', on: '#ffca62', onFg: '#4a2b05' },
  flow: light.flow,
  pin: { bg: '#4a3d22', fg: '#ffd58a' },
  balance: ['#123f33', '#226347'] as const,
  hero: light.hero,
  drawerCard: '#253f36',
  exit: { bg: '#552a29', fg: '#ffd0c2' },
  toast: { bg: '#e7f5e8', fg: '#153d33', iconBg: '#174c3c', iconFg: '#b5e8c5' },
  toastError: { bg: '#ffd5c6', fg: '#5a2014', iconBg: '#8f3a26', iconFg: '#ffd5c6' },
};

export const radius = {
  button: 18,
  field: 15,
  row: 21,
  tile: 16,
  code: 14,
  key: 22,
  tray: 28,
  sheet: 35,
  pill: 999,
};

export const space = {
  screenX: 27,
  screenTop: 9,
  screenBottom: 22,
  barHeight: 44,
  barGap: 31,
  fieldGap: 21,
  rowGap: 14,
};

// size / weight / line height / letter spacing, from the design's h1, h2, p, small, buttons.
export const typeScale = {
  display: { fontSize: 39, weight: 800, lineHeight: 44, letterSpacing: -1.9 },
  title: { fontSize: 32, weight: 800, lineHeight: 38, letterSpacing: -1.42 },
  heading: { fontSize: 20, weight: 700, lineHeight: 26, letterSpacing: -0.65 },
  body: { fontSize: 16, weight: 500, lineHeight: 25, letterSpacing: -0.25 },
  bodyStrong: { fontSize: 16, weight: 700, lineHeight: 22, letterSpacing: -0.25 },
  label: { fontSize: 14, weight: 700, lineHeight: 20, letterSpacing: 0 },
  link: { fontSize: 15, weight: 700, lineHeight: 20, letterSpacing: -0.15 },
  small: { fontSize: 13, weight: 500, lineHeight: 20, letterSpacing: 0 },
  button: { fontSize: 16, weight: 700, lineHeight: 20, letterSpacing: -0.2 },
} as const;

export type TypeVariant = keyof typeof typeScale;

/** Soft edge of a white card on the page (design .pBox, .coCard, .plCard). */
export const CARD_SHADOW = '0 1px 3px #142d2211, 0 0 0 1px #183c350b';

/**
 * A wide blurred shadow under a surface that slides (sheet, menu page, menu panel). Android draws
 * that blur again on every frame of the move: on the test phone the sheet was late on four frames
 * in five with it (measured 29 Dec). The shade behind those surfaces sets them apart there.
 */
export const movingShadow = (shadow: string) => (Platform.OS === 'android' ? undefined : shadow);
