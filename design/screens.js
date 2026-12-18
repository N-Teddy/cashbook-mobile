const paths = {
  search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  camera: 'M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  back: 'M14 5l-7 7 7 7',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  next: 'M10 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  play: 'M6 4l13 8-13 8Z',
  expand: 'M14 4h6v6m0-6-7 7m-3 9H4v-6m0 6 7-7',
  close: 'M6 6l12 12M6 18 18 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2Z',
  mail: 'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM3 6l9 7 9-7',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 0 1 10 0v3M12 14v3',
  eye: 'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  check: 'M4 12l5 5L20 6',
  plus: 'M5 12h14M12 5v14',
  delete: 'M9 5h11q2 0 2 2v10q0 2-2 2H9l-7-7ZM12 9l6 6m-6 0 6-6',
  shield: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5ZM9 12l2 2 4-5',
  finger:
    'M4 6Q12-2 20 6M2 14C2 2 22 2 22 14M4 18C6 15 3 9 12 9Q18 9 18 14Q18 18 21 19M7 20C10 16 6 12 12 12C17 12 13 19 18 21M12 15Q12 18 10 22M13 20l1 2',
  wallet: 'M19 9V6H5a2 2 0 0 0 0 4h15v10H5a2 2 0 0 1-2-2V8M5 6l12-3v3M20 13h-4a2 2 0 0 0 0 4h4',
  home: 'M3 10l9-8 9 8v11h-6v-7H9v7H3Z',
  bag: 'M4 7H20q2 0 2 2v10H2V9q0-2 2-2ZM8 7V4h8v3M2 11q10 5 20 0M12 12v3',
  bank: 'M2 9l10-6 10 6ZM5 12v6m7 0v-6m7 0v6M2 21h20',
  cash: 'M2 5h20v14H2ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 12h.2M19 12h.2',
  mobile: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 18h2M10 5h4',
  card: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 10h20M6 15h3',
  grow: 'M3 17l6-6 4 4 8-10m-7 0h7v7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  key: 'M13 14a6 6 0 1 0-3-3L3 18v3h4v-3h3ZM16 8h.1',
  open: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 0 1 10-1M12 14v3',
  gear: 'M9 3h6l1 3 3-.3 3 5-2 2 1 3-4 4-3-1-2 3-5-2v-3l-4-1-1-5 3-2V6l4-1ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  list: 'M7 4h13v16H4V4ZM8 9h8M8 13h8M8 17h4',
  out: 'M10 3H4v18h6M9 12h12l-5-5m5 5-5 5',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  people: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 8a3 3 0 0 1 0 6M21 20v-1a4 4 0 0 0-3-3',
  shared: 'M7 17a5 5 0 1 1 0-10h10a5 5 0 1 1 0 10H7ZM7 12h10M12 7v10',
  ledger: 'M5 3h14v18H5ZM8 7h8M8 11h8M8 15h5',
  repeatCopy: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  archive: 'M4 4h16v16H4ZM3 4h18v4H3ZM9 12h6',
  warn: 'M12 3 2 21h20L12 3ZM12 9v5M12 18h.1',
  folder: 'M3 6h7l2 2h9v10H3Z',
  sliders: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',
  addFriend: 'M15 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M16 11h6',
  address: 'M4 4h16v16H4ZM8 8h8M8 12h8M8 16h5',
  hashtag: 'M10 3 8 21M16 3l-2 18M4 9h16M3 15h16',
  palette: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h5a4 4 0 0 0 0-8h-5ZM7 10h.1M10 7h.1M15 7h.1M18 10h.1',
  bin: 'M5 7h14M10 11v6M14 11v6M8 7l1-3h6l1 3M6 7l1 14h10l1-14',
};
function icon(name, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
const statusbar = `<div class="status">9:41<svg width="74" height="16" viewBox="0 0 74 16" fill="currentColor"><path d="M1 14V10H4V14ZM6 14V8H9V14ZM11 14V5H14V14ZM16 14V2H19V14Z"/><path d="M24 5Q33-3 42 5L40 7Q33 1 26 7ZM27 8Q33 3 39 8L37 10Q33 7 29 10ZM30 11Q33 8 36 11L33 15Z"/><rect x="47" y="2" width="23" height="12" fill="none" stroke="currentColor" rx="3"/><rect x="49" y="4" width="19" height="8" rx="1.5"/><path d="M72 6v4q4-2 0-4"/></svg></div>`;
const google = `<svg width="21" height="21" viewBox="0 0 24 24"><path fill="#4285F4" d="M22 12q0-1-.2-2H12v4h5.7a5 5 0 0 1-2.1 3.2l3.3 2.6A10.4 10.4 0 0 0 22 12"/><path fill="#34A853" d="M19 19.7l-3.4-2.6a6.4 6.4 0 0 1-9.5-3.2L2.6 16.5A10.6 10.6 0 0 0 19 19.7"/><path fill="#FBBC05" d="M6.1 13.9a7 7 0 0 1 0-4L2.6 7.4a11 11 0 0 0 0 9.2Z"/><path fill="#EA4335" d="M6 10a6.3 6.3 0 0 1 10-2.7L19 4.4A10.6 10.6 0 0 0 2.6 7.5Z"/></svg>`;
const btn = (text, to, style = 'primary') => `<button class="${style}" data-go="${to}">${text}</button>`;
const link = (text, to) => btn(text, to, 'link');
const foot = (...items) => `<footer>${items.join('')}</footer>`;
const barTop = (back, extra = logo) =>
  `<div class="bar">${back ? btn(icon('back'), back, 'back') : logo}${extra}</div>`;
const title = (h, p = '') => `<h1>${h}</h1>${p ? `<p>${p}</p>` : ''}`;
const tile = (ico, shade = '') => `<span class="tile ${shade}">${icon(ico, 25)}</span>`;
const badge = (ico) => `<div class="badge">${tile(ico)}${spark()}</div>`;
const spark = () =>
  `<svg viewBox="0 0 33 40" width="33" height="40">${sparkle(13, 23, 0.8)}${sparkle(27, 8, 0.38, '#649975')}</svg>`;
const field = (name, val, ico = '', suffix = '', to = '') =>
  `<div class="field">${name}<button class="box" ${to ? `data-go="${to}"` : ''}>${ico ? icon(ico) : ''}${val}<span>${suffix}</span></button></div>`;
const row = (ico, name, desc, to, shade = '', tail = icon('next', 19)) =>
  `<button class="row" data-go="${to}">${tile(ico, shade)}<span>${name}<small>${desc}</small></span>${tail}</button>`;
const mail = 'alex@example.com';
const email = field('Email address', mail, 'mail');
const pass = (name = 'Password') => field(name, '••••••••••', 'lock', icon('eye'));
const rules = '<small>Use at least 8 characters, including a letter and a number.</small>';
const googleBtn = (to) => btn(google + 'Continue with Google', to, 'secondary');
const gap = '<div class="or">or</div>';
const action = (text, to) => btn(text + icon('arrow', 20), to);
const step = (n) => `<div class="steps">Step ${n} of 3 <i style="--n:${n}"></i></div>`;
const center = (content) => `<div class="center">${content}</div>`;
const pages = {};
const sections = [];
function group(name) {
  sections.push({ name, ids: [] });
}
function page(id, name, html, cls = '') {
  sections.at(-1).ids.push(id);
  pages[id] = { name, html, cls, section: sections.length - 1 };
}
group('Onboarding');
[
  [
    'Keep track',
    'Make money<br>feel <em>simpler</em>',
    'See what comes in and what goes out, from pocket cash to mobile money.',
  ],
  [
    'Separate spaces',
    'Organize money<br><em>your way</em>',
    'Keep personal and business money in separate profiles, all in one place.',
  ],
  [
    'Starting balance',
    'Start with<br><em>clarity</em>',
    'Add your starting balance today and see it change with every entry.',
  ],
].forEach(([name, h, p], i) => {
  page(
    'intro' + i,
    name,
    barTop('', link('Skip', 'welcome')) +
      art(i) +
      title(h, p) +
      foot(
        `<div class="dots">${[0, 1, 2].map((j) => btn('', `intro${j}`, j === i ? 'current' : '')).join('')}</div>`,
        action(i === 2 ? 'Get started' : 'Continue', i === 2 ? 'welcome' : `intro${i + 1}`),
      ),
    'intro',
  );
});
group('Authentication');
page(
  'welcome',
  'Welcome',
  center(logo + art(1) + title('Welcome to Cashbook', 'A home for your everyday money.')) +
    foot(
      btn('Sign up with email', 'signup'),
      googleBtn('profile'),
      `<p>Already registered? ${link('Sign in', 'login')}</p>`,
      link('Forgot password?', 'forgot'),
    ),
  'welcome',
);
page(
  'signup',
  'Sign up',
  barTop('welcome') +
    title('Sign up with email', 'Keep your Cashbook with you across devices.') +
    email +
    pass() +
    rules +
    action('Sign up', 'verify') +
    gap +
    googleBtn('profile') +
    foot(`<p>Already registered? ${link('Sign in', 'login')}</p>`),
);
page(
  'verify',
  'Verify email',
  otp('signup', 'Check your email', 'Enter the 6-digit code sent to', 'profile', 'Verify email'),
);
page(
  'login',
  'Sign in',
  barTop('welcome') +
    title('Welcome back', 'Sign in to open your Cashbook.') +
    email +
    pass() +
    `<div class="right">${link('Forgot password?', 'forgot')}</div>` +
    btn('Sign in', 'picker') +
    gap +
    googleBtn('picker') +
    foot(`<p>New here? ${link('Sign up', 'signup')}</p>`),
);
page(
  'google',
  'Google account found',
  barTop('login') +
    badge('user') +
    title(
      'You joined with Google',
      `Use Google to sign in as <b>${mail}</b>, or add a password to this login.`,
    ) +
    googleBtn('picker') +
    btn('Add a password', 'link', 'secondary') +
    foot(link('Use another email', 'login')),
);
page(
  'link',
  'Link password',
  barTop('google') +
    title('Add a password', `Enter the code sent to <b>${mail}</b> to sign in with Google or a password.`) +
    code() +
    pass('New password') +
    rules +
    foot(btn('Link and sign in', 'picker')),
);
function code(error = '', resend = '') {
  return `<div class="code ${error ? 'error' : ''}">${[4, 7, 2, 8, 5, error ? 3 : ''].map((n) => `<span>${n}</span>`).join('')}</div>${error ? `<small class="warn">${error}</small>` : ''}<small class="resend">Code expires in 15 minutes ${resend ? '· ' + link('Resend code', resend) : '· Resend in 0:42'}</small>`;
}
function otp(prev, h, p, to, label, err = '') {
  return (
    barTop(prev) +
    badge('mail') +
    title(h, `${p} <b>${mail}</b>.`) +
    code(err, err ? 'verify' : '') +
    foot(
      btn(err ? 'Try again' : label, err ? 'verify' : to),
      link(prev === 'pinhelp' ? 'Cancel' : 'Change email', prev),
    )
  );
}
page(
  'loginError',
  'Incorrect credentials',
  pages.login.html.replace(
    pass(),
    pass() + '<small class="warn">The email or password is incorrect.</small>',
  ),
);
page(
  'exists',
  'Already registered',
  barTop('signup') +
    badge('user') +
    title('You’re already registered', `Sign in with <b>${mail}</b> to pick up where you left off.`) +
    foot(btn('Sign in', 'login'), link('Forgot password?', 'forgot')),
);
page(
  'signedout',
  'Session ended',
  barTop('welcome') +
    badge('lock') +
    title('Sign in again', 'Your session has ended. Sign in to reopen your Cashbook.') +
    foot(btn('Sign in', 'login'), link('Use another email', 'welcome')),
);
group('Recovery');
page(
  'forgot',
  'Forgot password',
  barTop('login') +
    badge('key') +
    title(
      'Forgot your password?',
      'Enter the email you use for Cashbook. If you have a login, we’ll send a reset code.',
    ) +
    email +
    foot(action('Send reset code', 'resetcode'), link('Back to sign in', 'login')),
);
page(
  'resetcode',
  'Reset code',
  otp('forgot', 'Check your inbox', 'Enter the reset code sent to', 'newpass', 'Verify code'),
);
page(
  'newpass',
  'New password',
  barTop('resetcode') +
    title('Choose a new password', 'You’ll use this password the next time you sign in.') +
    pass('New password') +
    rules +
    pass('Confirm password') +
    foot(btn('Reset password', 'passdone')),
);
page(
  'passdone',
  'Password updated',
  barTop('login') +
    center(
      badge('check') +
        title(
          'Password updated',
          'You’ve been signed out on all devices. Sign in again with your new password.',
        ),
    ) +
    foot(btn('Back to sign in', 'login')),
  'done',
);
page(
  'wrongcode',
  'Incorrect code',
  otp(
    'signup',
    'Check your email',
    'Enter the 6-digit code sent to',
    'profile',
    'Verify email',
    'Incorrect code. You have 3 attempts left.',
  ),
);
page(
  'expired',
  'Expired code',
  barTop('forgot') +
    badge('clock') +
    title(
      'That code has expired',
      `Request another reset code for <b>${mail}</b>. Only the newest code will work.`,
    ) +
    foot(btn('Send a new code', 'resetcode'), link('Change email', 'forgot')),
);
group('Profile setup');
const arrowDown = icon('down', 18);
const avatar = (ico = 'home') => `<div class="avatar">${tile(ico, ico === 'bag' ? 'warm' : '')}</div>`;
const flag = (country) => `<i aria-hidden="true" class="flag">${country.flag}</i>`;
const defaultCountry = countries.find((c) => c.code === 'CM');
const currencyNames = new Intl.DisplayNames(['en'], { type: 'currency' });
function profileForm(country, photo) {
  const upload = `<label class="photo">
    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Choose profile photo">
    <span class="portrait">${photo ? `<img src="${photo}" alt="Profile photo preview">` : icon('user', 37)}
      <span>${icon('camera', 18)}</span>
    </span>
    ${photo ? 'Change photo' : 'Add photo'}
  </label>`;
  return (
    barTop('welcome', step(1)) +
    title('Create your profile', 'Choose a name. A photo is optional.') +
    upload +
    field('Profile name', 'Personal') +
    field('Country', flag(country) + country.name, '', arrowDown, 'country') +
    field('Currency', currencyNames.of(country.currency), '', country.currency) +
    '<small>You can change the currency until you add your first account.</small>' +
    foot(action('Continue', 'security'))
  );
}
page('profile', 'Create profile', profileForm(defaultCountry), 'create-profile');
page(
  'security',
  'Profile protection',
  barTop('profile', step(2)) +
    title('Protect Personal', 'Choose how to open this profile. Other profiles can have their own locks.') +
    row('open', 'No lock', 'Open after signing in.', 'type', 'plain') +
    row('lock', 'PIN', 'Enter a 4 or 6-digit PIN.', 'set', 'warm') +
    row('finger', 'Fingerprint or PIN', 'Use either one to unlock.', 'setbio') +
    '<small>You can also set up a lock later in profile settings.</small>',
);
function pin(back, h, p, to, opts = {}) {
  const key = (k) => btn(k, to, 'key');
  return (
    barTop(back, opts.setup ? step(2) : '') +
    center(
      (opts.setup ? '' : avatar('bag')) +
        title(h, p) +
        `<div class="pin ${opts.error ? 'bad' : ''}">${Array.from({ length: opts.n || 4 }, (_, i) => `<i class="${i < (opts.error ? 4 : 2) ? 'filled' : ''}"></i>`).join('')}</div>` +
        (opts.error
          ? '<small class="warn">Incorrect PIN. Try again.</small>'
          : opts.setup && !opts.confirm
            ? link(
                opts.n ? 'Use 4 digits' : 'Use 6 digits',
                opts.n ? (back === 'security' ? 'set' : 'newpin') : 'six',
              )
            : ''),
    ) +
    `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, opts.bio ? icon('finger', 29) : '', 0, icon('delete', 25)].map((k, i) => (i === 11 ? btn(k, 'erase', 'key') : i === 9 ? (opts.bio ? btn(k, 'scan', 'key') : '<span></span>') : key(k))).join('')}</div>` +
    foot(opts.setup ? link('Go back', back) : link('Forgot PIN?', 'pinhelp'))
  );
}
page(
  'set',
  'Create PIN',
  pin('security', 'Create your PIN', 'Choose a PIN for Personal.', 'confirm', { setup: true }),
);
page(
  'confirm',
  'Confirm PIN',
  pin('set', 'Confirm your PIN', 'Enter the same PIN one more time.', 'type', { setup: true, confirm: true }),
);
page(
  'setbio',
  'Fingerprint fallback',
  pin(
    'security',
    'Choose a backup PIN',
    'You can use this PIN instead of your fingerprint at any time.',
    'confirmbio',
    { setup: true },
  ),
);
page(
  'confirmbio',
  'Confirm backup PIN',
  pin('setbio', 'Confirm your PIN', 'Enter the same PIN to finish setting up your backup.', 'enable', {
    setup: true,
    confirm: true,
  }),
);
page(
  'enable',
  'Enable fingerprint',
  barTop('confirmbio', step(2)) +
    center(
      badge('finger') +
        title(
          'Use your fingerprint?',
          'Unlock Personal with a fingerprint saved on this device. Your PIN works on its own, too.',
        ),
    ) +
    foot(btn('Enable fingerprint', 'enroll'), link('Keep PIN only', 'type')),
  'done',
);
page(
  'enroll',
  'Device confirmation',
  bio('Personal', 'Confirm your fingerprint', 'type', 'type', 'Keep PIN only'),
  'biometric',
);
page(
  'six',
  'Six-digit PIN',
  pin('security', 'Create your PIN', 'Choose a 6-digit PIN for Personal.', 'sixconfirm', {
    setup: true,
    n: 6,
  }),
);
page(
  'sixconfirm',
  'Confirm six digits',
  pin('six', 'Confirm your PIN', 'Enter the same 6 digits again.', 'type', {
    setup: true,
    n: 6,
    confirm: true,
  }),
);
page(
  'sixbio',
  'Six-digit backup PIN',
  pin('setbio', 'Choose a backup PIN', 'Use 6 digits to protect Personal.', 'confirm6bio', {
    setup: true,
    n: 6,
    confirm: true,
  }),
);
page(
  'confirm6bio',
  'Confirm backup PIN',
  pin('sixbio', 'Confirm your PIN', 'Enter the same 6 digits again.', 'enable', {
    setup: true,
    n: 6,
    confirm: true,
  }),
);
page(
  'mismatch',
  'PIN mismatch',
  pages.confirm.html.replace(
    'Enter the same PIN one more time.',
    '<span class="warn">Those PINs didn’t match. Try again.</span>',
  ),
);
page(
  'unavailable',
  'Fingerprint unavailable',
  barTop('enable', step(2)) +
    badge('finger') +
    title(
      'Fingerprint unavailable',
      'Your PIN is ready to use. You can turn on fingerprint unlock later in profile settings.',
    ) +
    foot(btn('Continue with PIN', 'type'), link('Try again', 'enroll')),
);
function countryOptions(selected, query = '') {
  const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const term = normalize(query);
  const option = (country) => {
    const active = country === selected;
    return `<button class="option" data-country="${country.code}" aria-pressed="${active}">
      ${flag(country)}<b>${country.name}</b><span>${country.currency}</span>
      ${active ? `<i>${icon('check', 15)}</i>` : ''}
    </button>`;
  };
  const list = countries.filter((c) =>
    term
      ? normalize(c.name).includes(term) ||
        c.currency.toLowerCase().startsWith(term) ||
        c.code.toLowerCase() === term
      : c !== selected,
  );
  if (!list.length) return '<p class="empty">No matches. Try a country name or currency code.</p>';
  return (
    (term ? '' : '<h2>Selected country</h2>' + option(selected)) +
    `<h2>${term ? 'Search results' : 'All countries'}</h2><div class="country-list">${list.map(option).join('')}</div>`
  );
}
page(
  'country',
  'Country selection',
  barTop('profile', step(1)) +
    title('Choose your country', 'We’ll suggest a currency for your profile.') +
    `<label class="box search">${icon('search')}<input type="search" aria-label="Search countries or currencies" placeholder="Search countries or currencies"></label>
     <div class="choices">${countryOptions(defaultCountry)}</div>`,
  'country-picker',
);
function bio(profile, h, to, back, label) {
  return `<div class="shade">${logo}${title(profile)}</div><section class="sheet"><div class="handle"></div>${mark}<small>Cashbook · ${profile}</small><h2>${h}</h2>${btn(icon('finger', 62), to, 'scan')}<p>Touch the fingerprint sensor</p>${link(label, back)}</section>`;
}
group('Account setup');
const kinds = [
  ['cash', 'Cash'],
  ['mobile', 'Mobile money'],
  ['bank', 'Bank'],
  ['wallet', 'Wallet'],
  ['grow', 'Savings'],
  ['card', 'Credit card'],
  ['bag', 'Investment'],
];
const accountTypesByIcon = new Map(kinds);
const accountArt = (ico) => `<img class="accountArt" src="images/accounts/${ico}.png" alt="">`;
const accountStamp = (ico, tint) =>
  accountTypesByIcon.has(ico)
    ? `<i class="token ${tint}">${accountArt(ico)}</i>`
    : smallIcon(ico, tint);
function types(more = false) {
  return (
    barTop(more ? 'home' : 'security', more ? '' : step(3)) +
    title(
      more ? 'Add an account' : 'Add your first account',
      more
        ? 'Where else do you keep money?'
        : 'Where do you keep your money? Choose one to start recording transactions.',
    ) +
    `<div class="types">${kinds.map(([ico, n], i) => btn(accountArt(ico) + n, more ? 'extra' + i : i === 1 ? 'account' : 'kind' + i, 'type')).join('')}</div>`
  );
}
page('type', 'Choose account type', types());
const names = [
  'Cash on hand',
  'MTN MoMo',
  'Main bank',
  'Everyday wallet',
  'Rainy day',
  'Personal card',
  'Investments',
];
function details(i, more = false) {
  const [ico, n] = kinds[i];
  const name = names[i];
  return (
    barTop(more ? 'add' : 'type', more ? '' : step(3)) +
    title(
      'Account details',
      more
        ? 'Add another account to Personal.'
        : 'Your first account will be the default for new entries in Personal.',
    ) +
    btn(accountArt(ico) + `<span>${n}<small>Personal · XAF</small></span>` + arrowDown, more ? 'add' : 'type', 'row') +
    field('Account name', name) +
    field('Starting balance', more ? '0' : '25,000', '', 'XAF') +
    '<small>Enter the amount you have today, or start at zero.</small>' +
    (i === 1 || i === 2
      ? field(
          i === 1 ? 'Phone number (optional)' : 'Bank name (optional)',
          i === 1 ? '+237 6•• ••• •••' : 'Enter a bank name',
        )
      : '') +
    foot(btn(more ? 'Add account' : 'Create account', more ? 'home' : 'ready'))
  );
}
page('account', 'Mobile money', details(1));
function complete() {
  return (
    center(
      `<div class="celebrate">${badge('check')}</div>` +
        title(
          'Your Cashbook<br>is ready',
          'Your first account is set up. You can start recording money in and out.',
        ),
    ) +
    `<div class="summary">${pair('Profile', 'Personal')}${pair('Account', 'MTN MoMo')}${pair('Starting balance', '25,000 XAF')}</div>` +
    foot(btn('Go to Home', 'home'), link('Add another account', 'add'))
  );
}
function pair(a, b) {
  return `<div><span>${a}</span><b>${b}</b></div>`;
}
page('ready', 'Setup complete', complete(), 'done');
page(
  'resume',
  'Resume setup',
  barTop('picker', '') +
    center(
      art(0) +
        title(
          'Finish setting up Personal',
          'Add your first account to start recording transactions. You can begin with a zero balance.',
        ),
    ) +
    foot(btn('Add an account', 'type'), link('Switch profile', 'picker')),
  'resume',
);
page('add', 'Add another account', types(true));
page('another', 'Additional account', details(0, true));
kinds.forEach(([ico, n], i) => {
  if (i !== 1) page('kind' + i, n, details(i));
});
group('Profile access');
function picker(both = false) {
  return (
    barTop('', link('Sign out', 'welcome')) +
    title('Choose a profile', `Signed in as <b>${mail}</b>`) +
    row(
      'home',
      'Personal',
      both ? 'PIN · Default' : 'Default profile',
      both ? 'personalpin' : 'daily',
      '',
      both ? icon('lock') : icon('next'),
    ) +
    row('bag', 'My shop', 'Fingerprint or PIN', 'scan', 'warm', icon('lock')) +
    btn(icon('plus', 21) + 'Create a profile', 'profile', 'outline') +
    foot(link('Manage profiles', 'settings'))
  );
}
page('picker', 'Choose a profile', picker());
page(
  'scan',
  'Fingerprint unlock',
  bio('My shop', 'Unlock My shop', 'shop', 'unlock', 'Use PIN instead'),
  'biometric',
);
page(
  'unlock',
  'PIN unlock',
  pin('picker', 'Unlock My shop', 'Enter your profile PIN.', 'shop', { bio: true }),
);
page(
  'personalpin',
  'PIN only',
  pin('both', 'Unlock Personal', 'Enter your profile PIN.', 'daily').replace(avatar('bag'), avatar()),
);
page('both', 'Two protected profiles', picker(true));
page(
  'incorrect',
  'Incorrect PIN',
  pin('picker', 'Unlock My shop', 'Enter your profile PIN.', 'shop', { bio: true, error: true }),
);
page(
  'locked',
  'Temporary lockout',
  barTop('picker', '') +
    center(
      badge('clock') +
        title(
          'My shop is locked',
          'You’ve entered 5 incorrect PINs. Try again in 15 minutes or reset your PIN by email.',
        ),
    ) +
    foot(btn('Reset PIN', 'pinhelp'), link('Choose another profile', 'picker')),
  'done',
);
group('Security');
page(
  'pinhelp',
  'Forgot profile PIN',
  barTop('unlock') +
    badge('mail') +
    title(
      'Reset your PIN?',
      `We’ll send a code to <b>${mail}</b>. This will only change the PIN for My shop.`,
    ) +
    foot(action('Send code', 'pincode'), link('Cancel', 'unlock')),
);
page(
  'pincode',
  'Verify PIN reset',
  otp('pinhelp', 'Check your email', 'Enter the code for My shop sent to', 'newpin', 'Continue'),
);
page(
  'newpin',
  'New profile PIN',
  pin('pinhelp', 'Set a new PIN', 'Choose a new PIN for My shop.', 'repeat', {
    setup: true,
    confirm: true,
  }).replace(step(2), ''),
);
page(
  'repeat',
  'Confirm new PIN',
  pin('newpin', 'Confirm your PIN', 'Enter the new PIN again to open My shop.', 'shop', {
    setup: true,
    confirm: true,
  }).replace(step(2), ''),
);
page(
  'bioFail',
  'Fingerprint failed',
  bio('My shop', 'Try your fingerprint again', 'shop', 'unlock', 'Use PIN instead').replace(
    'Touch the fingerprint sensor',
    'Fingerprint not recognized',
  ),
  'biometric',
);
page(
  'settings',
  'Profile settings',
  barTop('home', '') +
    title('Your profiles', mail) +
    row('home', 'Personal', 'Default profile', 'protect') +
    row('bag', 'My shop', 'Locked', 'scan', 'warm') +
    row('key', 'Change password', 'Sign out on all devices', 'change', 'plain') +
    foot(btn('Sign out', 'welcome', 'secondary'), link('Sign out everywhere', 'logout')),
);
page(
  'protect',
  'Profile security',
  barTop('settings', '') +
    title('Profile security', 'Manage access to Personal on this device.') +
    row('lock', 'Change PIN', 'Update your profile PIN', 'oldpin') +
    row('finger', 'Fingerprint', 'Set up quick unlock', 'enable', 'warm') +
    row('open', 'Remove profile lock', 'Verify your PIN first', 'remove', 'plain'),
);
page(
  'oldpin',
  'Change PIN',
  pin('protect', 'Current PIN', 'Enter your PIN for Personal.', 'changePin', {
    setup: true,
    confirm: true,
  }).replace(step(2), ''),
);
page(
  'changePin',
  'Choose new PIN',
  pin('oldpin', 'New PIN', 'Choose a new PIN for Personal.', 'changeConfirm', {
    setup: true,
    confirm: true,
  }).replace(step(2), ''),
);
page(
  'changeConfirm',
  'Confirm changed PIN',
  pin('changePin', 'Confirm your PIN', 'Enter your new PIN for Personal again.', 'protect', {
    setup: true,
    confirm: true,
  }).replace(step(2), ''),
);
page(
  'remove',
  'Remove lock',
  pin(
    'protect',
    'Remove profile lock?',
    'Enter your PIN to remove PIN and fingerprint protection from Personal.',
    'settings',
    { setup: true, confirm: true },
  ).replace(step(2), ''),
);
page(
  'change',
  'Change password',
  barTop('settings', '') +
    title('Change password', 'This will sign you out of all devices.') +
    pass('Current password') +
    pass('New password') +
    rules +
    pass('Confirm new password') +
    foot(btn('Change password', 'passdone')),
);
page(
  'logout',
  'Sign out everywhere',
  barTop('settings', '') +
    badge('out') +
    title('Sign out everywhere?', 'You’ll need to sign in again on every device, including this one.') +
    foot(btn('Sign out everywhere', 'welcome'), link('Cancel', 'settings')),
);
