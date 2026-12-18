Object.assign(paths, {
  people: 'M14 21v-2a6 5 0 0 0-12 0v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4a3.5 3.5 0 0 1 0 7M17 14q5 1 5 6',
  ledger: 'M6 3h13v18H6q-3 0-3-3V6q0-3 3-3ZM3 17q0-2 3-2h13M8 7h7M8 11h4',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2',
  theme: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2v20M16 4v16M19 6v12',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.3',
  hide: 'M3 3l18 18M9 5Q17 3 22 12l-3 4M6 7l-4 5q6 10 15 6M9 10q-2 6 5 5',
  folder: 'M3 19V6q0-2 2-2h5l3 3h6q2 0 2 2v10q0 1-2 1H5q-2 0-2-1M3 11h18',
  chart: 'M3 20h18M5 16v-5m7 5V4m7 12V8',
  coin: 'M16 8a7 7 0 1 1-14 0 7 7 0 1 1 14 0M18 9a7 7 0 1 1-9 9M11 6H8a1 1 0 0 0 0 2h2a1 1 0 0 1 0 2H7M9 5v1m0 4v1',
  shared: 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  cart: 'M2 3h3l3 13h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  car: 'M3 18V11l3-6h12l3 6v7H3ZM3 11h18M6 15h2m8 0h2M5 18v2m14-2v2',
  incoming: 'M18 6 6 18M6 8v10h10',
  outgoing: 'M6 18 18 6M8 6h10v10',
  swap: 'M3 7h17l-4-4m5 14H4l4 4',
  tag: 'M3 3h8l11 11-8 8L3 11ZM8 8h.1',
  place: 'M12 22Q4 14 4 10a8 8 0 0 1 16 0q0 4-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  edit: 'M4 15 16 3l5 5-12 12-6 1ZM13 6l5 5',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  moon: 'M21 14A9 9 0 0 1 10 3a9.5 9.5 0 1 0 11 11',
});
const portrait = `<svg class="face" viewBox="0 0 60 60" aria-hidden="true">
<circle cx="30" cy="30" r="30" fill="#ffda99"/>
<path fill="#263e34" d="M11 27C7 16 14 9 20 10C23 3 37 4 40 10Q55 13 47 34L43 43H19Z"/>
<path fill="#b56943" d="M23 31h13v17H23Z"/>
<path fill="#844429" d="M23 36l13 0-1 7q-9 0-12-7"/>
<path fill="#c78553" d="M17 23Q22 25 27 15Q33 23 42 22v8q-1 11-11 11T19 31q-6 0-5-5q0-3 4-2Z"/>
<path stroke="#37271d" stroke-width="2" stroke-linecap="round" d="M26 26v1m10-1v1"/>
<path d="M28 33q3 3 7 0" fill="none" stroke="#fff3d8" stroke-linecap="round" stroke-width="1.6"/>
<path fill="#3e8063" d="M9 51q4-9 14-9q5 10 13 0q11 1 15 9a30 30 0 0 1-42 0"/>
</svg>`;
const modules = {
  funds: ['coin', 'Funds', 'gold'],
  collections: ['folder', 'Collections', 'sky'],
  reports: ['chart', 'Reports', 'mint'],
  templates: ['list', 'Templates', 'lilac'],
  shared: ['shared', 'Shared funds', 'rose'],
  tools: ['grid', 'More', 'stone'],
  accounts: ['wallet', 'Accounts', 'mint'],
  categories: ['grid', 'Categories', 'sky'],
  tags: ['tag', 'Tags', 'gold'],
  places: ['place', 'Places', 'rose'],
};
const defaultTools = ['funds', 'collections', 'reports', 'templates', 'shared'];
const homePages = ['daily', 'home', 'shop', 'family'];
const panels = ['drawer', 'language', 'appearance', 'switch', 'partial', 'signout', 'help'];
const family = {
  title: 'Family',
  sum: '164,500',
  flow: ['60,000', '20,500'],
  accounts: [
    ['wallet', 'Household', '124,500', 'mint'],
    ['cash', 'Cash', '40,000', 'gold'],
  ],
  items: [
    ['cart', 'Market', 'Cash', '−8,000', 'rose'],
    ['user', 'Family contribution', 'Household', '+60,000', 'mint'],
    ['home', 'Electricity', 'Household', '−12,500', 'gold'],
  ],
};
const variants = {
  family,
  daily: {
    title: 'Good morning, Alex',
    sum: '1,250,000',
    flow: ['350,000', '125,000'],
    accounts: [
      ['mobile', 'MTN MoMo', '250,000', 'gold'],
      ['cash', 'Cash', '100,000', 'mint'],
      ['bank', 'Main bank', '900,000', 'sky'],
    ],
    items: [
      ['cart', 'Groceries', 'MTN MoMo', '−15,000', 'rose'],
      ['bag', 'Salary', 'Main bank', '+250,000', 'mint'],
      ['car', 'Taxi ride', 'Cash', '−2,500', 'sky'],
      ['user', 'From Elise', 'MTN MoMo', '+12,000', 'lilac'],
      ['home', 'Rent', 'Main bank', '−95,000', 'gold'],
    ],
  },
  home: {
    title: 'Welcome home',
    sum: '25,000',
    accounts: [['mobile', 'MTN MoMo', '25,000', 'gold']],
    items: [['wallet', 'Opening balance', 'MTN MoMo', '+25,000', 'mint']],
  },
  shop: {
    title: 'My shop',
    sum: '78,500',
    flow: ['21,000', '8,500'],
    accounts: [
      ['cash', 'Till', '53,500', 'mint'],
      ['mobile', 'Shop MoMo', '25,000', 'gold'],
    ],
    items: [
      ['bag', 'Morning sales', 'Till', '+21,000', 'mint'],
      ['car', 'Delivery', 'Shop MoMo', '−2,000', 'sky'],
      ['cart', 'Supplies', 'Till', '−6,500', 'gold'],
    ],
  },
};
const largeBalance = {
  ...variants.daily,
  sum: '1,234,567,890,123',
  accounts: [
    variants.daily.accounts[0],
    variants.daily.accounts[1],
    ['bank', 'Main bank', '1,234,567,540,123', 'sky'],
  ],
};
const demoState = () => ({
  base: 'daily',
  hidden: false,
  lang: 'English',
  theme: 'System',
  shortcuts: [...defaultTools],
  photo: '',
  unit: 'XAF',
  offset: 0,
});
let demo = demoState();
const round = (ico, label, to) =>
  `<button class="round" aria-label="${label}" data-go="${to}">${icon(ico)}</button>`;
const sectionLine = (label, more = '', to = '') =>
  `<div class="sectionLine"><h2>${label}</h2>${more ? link(more, to) : ''}</div>`;
const smallIcon = (name, tint) => `<i class="token ${tint}">${icon(name)}</i>`;
const goHome = 'returnHome';
function tabs(active = 'Home') {
  const tab = (ico, text) =>
    `<button class="tab" ${text === active ? 'aria-current="page"' : ''} ${text === 'Home' ? 'data-go="returnHome"' : text === 'People' ? 'data-go="people"' : text === 'Account' ? 'data-go="accounts"' : 'disabled'}>${icon(ico, 23)}${text}</button>`;
  return `<nav aria-label="Main">${tab('home', 'Home')}${tab('ledger', 'Ledger')}
 <button class="compose" aria-label="Add transaction" data-go="quickAdd">${icon('plus', 29)}</button>
 ${tab('wallet', 'Account')}${tab('people', 'People')}</nav>`;
}
function transactions(data, hide, unit) {
  const day = (name, items, start) =>
    `<section class="day"><h3>${name}</h3>${items
      .map(([ico, label, acc, value, tint], i) => {
        const income = value.startsWith('+');
        const entry=tx.homeEntry(ico,label,acc,value,start?'16 Dec':'17 Dec');
        return `<button class="entry" data-go="${tx.action(()=>tx.receipt(entry))}">${smallIcon(entry.meta.category?.ico||ico, tint)}<div>${label}<small>${acc}</small></div><div><b class="${income ? 'positive' : ''}">${hide ? '••••••' : value + ' ' + unit}</b><small>${['9:25 AM', '8:30 AM', '5:50 PM', '3:20 PM', '9:14 AM'][start + i]}</small></div></button>`;
      })
      .join('')}</section>`;
  return (
    day('Today', data.items.slice(0, 2), 0) +
    (data.items.length > 2 ? day('Yesterday', data.items.slice(2), 2) : '')
  );
}
function shortcut(id) {
  const [ico, label, tint] = modules[id];
  if (id === 'shared') return btn(smallIcon(ico, tint) + label, 'sfOverview', 'shortcut');
  return btn(smallIcon(ico, tint) + label, ['tools', 'categories', 'tags', 'places', 'accounts', 'funds', 'collections', 'templates'].includes(id) ? id : '', 'shortcut');
}
function amount(value, unit, maximum, width) {
  // Reserve space for the currency and scale long amounts without truncating digits.
  const size = Math.min(
    maximum,
    Math.floor(width / (value.replaceAll(',', '').length * 0.64 + (value.split(',').length - 1) * 0.24)),
  );
  return `<strong style="font-size:${size}px">${value} <small>${unit}</small></strong>`;
}
function balance(state, data) {
  const display = (value) => (state.hidden ? '••••••' : value);
  const flow = (iconName, label, value) =>
    `<div>${icon(iconName, 17)}<span>${label}<b>${display(value)}</b></span></div>`;
  return `<section class="total">
 <div class="totalHead"><button data-go="toggleMoney" aria-label="${state.hidden ? 'Show' : 'Hide'} balances">Total balance ${icon(state.hidden ? 'hide' : 'eye', 19)}</button><span>December 2026</span></div>
 ${amount(display(data.sum), state.unit, 35, 261)}
 ${data.flow ? `<div class="month">${flow('incoming', 'Income', data.flow[0])}${flow('outgoing', 'Expenses', data.flow[1])}</div>` : '<div class="opening">Opening balance</div>'}
 </section>`;
}
function homeSurface(state) {
  const data = state.large ? largeBalance : variants[state.base];
  const cards = data.accounts
    .map(
      ([ico, label, sum, tint], i) =>
        `<button data-go="accountCard:${i}" class="mini ${tint} ${sum.length > 10 ? 'long' : ''}"><span>${accountStamp(ico, tint)}${label}</span>
 ${amount(state.hidden ? '••••••' : sum, state.unit, 20, sum.length > 10 ? 173 : 101)}</button>`,
    )
    .join('');
  return `<div class="homeScroll">
 <div class="greeting">${round('menu', 'Open menu', 'drawer')}<div><h1>${data.title}</h1><small>Thursday, 17 December</small></div>${round('focus','Focus Mode','focusMode')}</div>
 ${balance(state, data)}
 ${collections.homeCard()}
 ${sectionLine('My accounts', '+ Add', 'aType')}
 <div class="rail">${cards}${btn(icon('plus', 19) + 'Add account', 'aType', 'newCard')}</div>
 ${sectionLine('Quick access')}
 <div class="shortcuts">${[...state.shortcuts, 'tools'].map(shortcut).join('')}</div>
 ${sectionLine('Recent transactions',data.items.length?'See all':'','txHistory')}
 ${transactions(data, state.hidden, state.unit)}</div>${tabs()}`;
}
function sidePanel(id, state) {
  const business = state.base === 'shop';
  const person = state.photo ? `<img class="face" src="${state.photo}" alt="">` : portrait;
  const fr = state.lang === 'Français';
  const tr = (en, french) => (fr ? french : en);
  const profiles = {
    daily: [tr('Personal', 'Personnel'), person],
    shop: [tr('My shop', 'Boutique'), smallIcon('bag', 'gold')],
    family: [tr('Family', 'Famille'), smallIcon('people', 'sky')],
  };
  const activeKey = state.base === 'home' ? 'daily' : state.base;
  const [activeName, activeIcon] = profiles[activeKey];
  const choice = (ico, text, action, tail = icon('next', 18)) =>
    btn(icon(ico) + `<span>${text}</span>` + tail, action, 'choice');
  const section = (name) => `<h3>${name}</h3>`;
  const head = (label) =>
    `<div class="sidehead">${round('back', 'Back to menu', 'drawer')}<h2>${label}</h2></div>`;
  const active = `<span>${activeName}<small>${state.country || 'Cameroon'} · ${state.unit}</small></span>`;
  const profile = btn(activeIcon + active + icon('next', 18), 'switch', 'profileCard');
  const options = (values, selected, prefix) =>
    `<div class="optionGroup">${values.map(([text, ico]) => choice(ico, text, prefix + text, text === selected ? icon('check') : '')).join('')}</div>`;
  if (id === 'language')
    return (
      head(tr('Language', 'Langue')) +
      `<p>${tr('Choose your preferred language.', 'Choisissez votre langue.')}</p>` +
      options(
        [
          ['English', 'globe'],
          ['Français', 'globe'],
        ],
        state.lang,
        'lang:',
      )
    );
  if (id === 'appearance')
    return (
      head(tr('Appearance', 'Apparence')) +
      `<p>${tr('Choose a theme for this device.', 'Choisissez un thème pour cet appareil.')}</p>` +
      options(
        [
          ['System', 'mobile'],
          ['Light', 'sun'],
          ['Dark', 'moon'],
        ],
        state.theme,
        'theme:',
      )
    );
  if (id === 'help')
    return (
      head('Help & support') +
      title('Using Cashbook') +
      `<p>Swipe right from the left edge of Home to open this menu. Tap your profile card to switch profiles.</p><p>Open More on Home to choose your five favorite shortcuts.</p>`
    );
  if (id === 'switch') {
    const alternatives = Object.entries(profiles)
      .filter(([id]) => id !== activeKey)
      .map(([id, [name, face]]) => {
        const secure = id === 'shop';
        const description = secure
          ? tr('Fingerprint or PIN', 'Empreinte ou PIN')
          : tr('No lock', 'Sans verrouillage');
        return btn(
          face + `<span>${name}<small>${description}</small></span>` + icon(secure ? 'lock' : 'next', 19),
          secure ? 'switchScan' : id,
          'profileCard other',
        );
      });
    return (
      head(tr('Switch profile', 'Changer de profil')) +
      section(tr('Current profile', 'Profil actuel')) +
      btn(activeIcon + active + icon('check'), goHome, 'profileCard') +
      section(tr('Other profiles', 'Autres profils')) +
      alternatives.join('') +
      btn(icon('plus', 20) + tr('Create a profile', 'Créer un profil'), 'profile', 'outline') +
      link(tr('Manage profiles', 'Gérer les profils'), 'settings')
    );
  }
  return (
    `<div class="sidehead">${logo}${round('close', 'Close menu', goHome)}</div>` +
    profile +
    choice('focus', tr('Focus Mode','Mode concentration'), 'focusMode', '<small class="coSide">'+collections.focusLabel()+'</small>'+icon('next',17)) +
    section(tr('Preferences', 'Préférences')) +
    choice('globe', tr('Language', 'Langue'), 'language', `<small>${state.lang}</small>` + icon('next', 17)) +
    choice(
      'theme',
      tr('Appearance', 'Apparence'),
      'appearance',
      `<small>${state.theme}</small>` + icon('next', 17),
    ) +
    choice(
      'hide',
      tr('Hide balances', 'Masquer les soldes'),
      'toggleMoney',
      `<i class="toggle ${state.hidden ? 'on' : ''}"></i>`,
    ) +
    section(tr('Security', 'Sécurité')) +
    choice('shield', tr('Profile security', 'Sécurité du profil'), 'protect') +
    (business ? choice('lock', tr('Lock profile', 'Verrouiller le profil'), 'unlock', '') : '') +
    section(tr('General', 'Général')) +
    choice('gear', tr('Settings', 'Paramètres'), 'settings') +
    choice('help', tr('Help & support', 'Aide et support'), 'help') +
    `<div class="exit">${choice('out', tr('Sign out', 'Se déconnecter'), 'signout', '')}</div>`
  );
}
function drawerLayer(id, state) {
  return `<button class="scrim" aria-label="Dismiss menu" data-go="${goHome}"></button><aside class="drawer"><div class="panel">${sidePanel(id, state)}</div></aside>`;
}
function popup(id) {
  if (id === 'hint')
    return `<div class="scrim"></div><div class="tip"><h2>Your personal menu</h2><p>Swipe right from the left edge to switch profiles or change your preferences.</p><div><span class="swipeLine">${icon('arrow', 24)}</span>${link('Got it', goHome)}</div></div>${round('menu', 'Open menu', 'drawer')}`;
  const logout = id === 'signout';
  return `<button class="scrim" aria-label="Dismiss" data-go="${logout ? 'drawer' : goHome}"></button><div class="tray"><i></i>${
    logout
      ? title(
          'Sign out of Cashbook?',
          'You’ll need to sign in again to access your profiles on this device.',
        ) + foot(btn('Sign out', 'welcome'), link('Cancel', 'drawer'))
      : templates.quick(`<div class="shortcuts">${[
          ['incoming', 'Income', 'mint'],
          ['outgoing', 'Expense', 'rose'],
          ['swap', 'Transfer', 'sky'],
          ['coin', 'Fund deposit', 'gold'],
          ['user', 'Lend money', 'lilac'],
          ['people', 'Borrow money', 'stone'],
        ]
          .map(([ico, label, tint]) => btn(smallIcon(ico, tint) + label, ({incoming:'txIncome',outgoing:'txExpense',swap:'aTransfer',coin:'fDeposit'})[ico] || '', 'shortcut'))
          .join('')}</div>`)
  }</div>`;
}
const deskTitle = (h, extra = '', back = goHome) =>
  `<div class="deskTitle">${round('back', 'Back', back)}<h1>${h}</h1>${extra}</div>`;
function appView(id, state) {
  if (templates.has(id)) return templates.view(id);
  if (collections.has(id)) return collections.view(id, state);
  if (sharedFundViews.has(id)) return sharedFundViews.view(id, state);
  if (fundViews.has(id)) return fundViews.view(id, state);
  if (accountViews.has(id)) return accountViews.view(id, state);
  if (organize.has(id)) return organize.view(id, state);
  if (people.has(id)) return people.view(id, state);
  if (id === 'tools' || id === 'customize') {
    const edit = id === 'customize';
    return `<div class="desk">${deskTitle(edit ? 'Quick access' : 'All tools', edit ? '' : link('Edit shortcuts', 'customize'), edit ? 'tools' : goHome)}
  ${edit ? '<p>Choose five shortcuts for Home. More always stays in the last spot.</p>' : ''}
  ${[
    ['Money', ['accounts', 'funds', 'shared', 'reports']],
    ['Organization', ['collections', 'templates', 'categories', 'tags', 'places']],
  ]
    .map(
      ([label, ids]) =>
        `<h3>${label}</h3><div class="shortcuts">${ids.map((key) => (edit ? `<button class="shortcut" data-go="pick:${key}" aria-pressed="${state.shortcuts.includes(key)}">${smallIcon(modules[key][0], modules[key][2])}${modules[key][1]}${state.shortcuts.includes(key) ? icon('check', 16) : ''}</button>` : shortcut(key))).join('')}</div>`,
    )
    .join('')}
  ${edit ? `<button class="primary" data-go="saveTools" ${state.shortcuts.length !== 5 ? 'disabled' : ''}>Save shortcuts · ${state.shortcuts.length}/5</button>` : ''}</div>`;
  }
  const panel = panels.includes(id);
  const overlay = panel || ['hint', 'quickAdd'].includes(id);
  return `<div class="surface" ${overlay ? 'inert' : ''}>${homeSurface(state)}</div>${panel ? (id === 'signout' ? '<div inert>' + drawerLayer(id, state) + '</div>' : drawerLayer(id, state)) : ''}${['hint', 'quickAdd', 'signout'].includes(id) ? popup(id) : ''}`;
}
group('Home');
const homeScreens = {
  daily: 'Everyday Home',
  drawer: 'Personal menu',
  switch: 'Switch profile',
  family: 'Family · No lock',
  switchScan: 'My shop · Fingerprint',
  switchPin: 'My shop · PIN',
  shop: 'My shop · Unlocked',
  home: 'First account',
  hint: 'Swipe hint',
  partial: 'Opening menu',
  language: 'Language',
  appearance: 'Appearance',
  signout: 'Sign out',

  hidden: 'Hidden balances',
  large: 'Large balance',
  recent: 'Recent transactions',

  quickAdd: 'Add transaction',

  tools: 'All tools',
  customize: 'Edit shortcuts',
  help: 'Help & support',
};
function sceneState(id) {
  const state = demoState();
  if (homePages.includes(id)) state.base = id;
  if (id === 'hint') state.base = 'home';
  if (id === 'large') state.large = true;
  if (id === 'hidden') state.hidden = true;
  return state;
}
for (const [id, label] of Object.entries(homeScreens)) {
  if (id === 'switchScan') {
    const sheet = bio('My shop', 'Unlock My shop', 'shop', 'switchPin', 'Use PIN instead');
    page(
      id,
      label,
      sheet.replace(
        '<section class="sheet">',
        '<section class="sheet"><button class="cancelScan" data-go="switch" aria-label="Cancel">' +
          icon('close') +
          '</button>',
      ),
      'biometric',
    );
  } else if (id === 'switchPin') {
    page(
      id,
      label,
      pin('switch', 'Unlock My shop', 'Enter your profile PIN.', 'shop', { bio: true }).replace(
        'data-go="scan"',
        'data-go="switchScan"',
      ),
    );
  } else page(id, label, '', 'app');
}
let transition = '',
  draft = null,
  releasePoint = null;
function routeApp(to, inside) {
  transition = '';
  to = sharedFundViews.route(to, inside);
  to = fundViews.route(to, inside);
  to = accountViews.route(to, inside);
  if (!inside || organize.has(current) || organize.has(to)) to = organize.route(to, inside);
  if (people.has(to) || people.has(current) || !inside) to = people.route(to, inside);
  if (!inside) {
    demo = sceneState(to === 'view' ? current : to);
    draft = null;
    return to;
  }
  if (current === 'switchPin' && to === 'pinhelp') demo.switchRecovery = true;
  if (current === 'pinhelp' && demo.switchRecovery && to === 'unlock') to = 'switchPin';
  if (homePages.includes(to) || to === 'switch') demo.switchRecovery = false;
  if (current === 'ready') demo = sceneState('home');
  if (to === 'home' && ['add', 'another'].includes(current)) to = demo.base;
  if (to === 'home' && ['settings', 'protect'].includes(current)) to = demo.base;
  if ([...homePages, 'recent', 'hidden', 'large'].includes(current) || panels.includes(current)) {
    const scroller = main.querySelector('.homeScroll');
    demo.offset = scroller?.scrollTop || 0;
    demo.left = main.querySelector('.rail')?.scrollLeft || 0;
  }
  if (to === 'welcome') {
    demo = demoState();
  }
  if (to === 'toggleMoney') {
    demo.hidden = !demo.hidden;
    return current === 'hidden' ? 'daily' : current;
  }
  if (to.startsWith('lang:')) {
    demo.lang = to.slice(5);
    to = 'drawer';
  }
  if (to.startsWith('theme:')) {
    demo.theme = to.slice(6);
    if (typeof previewTheme !== 'undefined') {
      previewTheme = demo.theme === 'Dark' ? 'Dark' : 'Light';
      try {
        localStorage.setItem('cashbook-preview-theme', previewTheme);
      } catch {}
    }
    to = 'drawer';
  }

  if (to === 'customize') draft = [...demo.shortcuts];
  if (to.startsWith('pick:')) {
    draft ??= [...demo.shortcuts];
    const key = to.slice(5);
    if (draft.includes(key)) draft = draft.filter((k) => k !== key);
    else if (draft.length < 5) draft.push(key);
    return 'customize';
  }
  if (to === 'saveTools') {
    demo.shortcuts = draft || demo.shortcuts;
    draft = null;
    to = goHome;
  }
  if (to === goHome) to = demo.base;
  if (to === 'home' && current === 'ready') {
    try {
      if (!localStorage.getItem('cashbook-intro-menu')) to = 'hint';
    } catch {}
  }
  if (current === 'hint')
    try {
      localStorage.setItem('cashbook-intro-menu', '1');
    } catch {}
  if (current === 'protect' && to === 'settings' && demo.settings) {
    demo.settings = false;
    to = 'drawer';
  }

  if (current === 'drawer' && ['settings', 'protect'].includes(to)) demo.settings = true;
  if (demo.settings && current === 'settings' && homePages.includes(to)) {
    to = 'drawer';
    demo.settings = false;
  }
  if (to === 'drawer' && !panels.includes(current)) transition = 'revealing';
  if (panels.includes(to) && panels.includes(current) && to !== current)
    transition = to === 'drawer' ? 'retreat' : 'advance';
  if (homePages.includes(to)) {
    if (to !== demo.base) {
      demo.large = false;
      demo.offset = 0;
      demo.left = 0;
    } else if (panels.includes(current) && current !== 'signout') transition = 'closing';
    demo.base = to;
  }
  if (to === 'recent') demo.base = 'daily';
  return to;
}
function bindApp() {
  const phone = main.querySelector('.app');
  if (!phone) return;
  if (demo.theme === 'Dark') phone.classList.add('night');
  if (sharedFundViews.has(current)) return sharedFundViews.bind(phone);
  if (fundViews.has(current)) return fundViews.bind(phone);
  if (accountViews.has(current)) return accountViews.bind(phone);
  if (organize.has(current)) return organize.bind(phone);
  if (people.has(current)) return people.bind(phone);
  if (current === 'recent') demo.offset = 9999;
  const scrolling = phone.querySelector('.homeScroll');
  if (scrolling) {
    scrolling.scrollTop = demo.offset;
    phone.querySelector('.rail').scrollLeft = demo.left || 0;
  }
  if (transition === 'closing') {
    const ghost = document.createElement('div');
    ghost.inert = true;
    ghost.innerHTML = drawerLayer('drawer', demo);
    phone.append(ghost);
    ghost.querySelector('.drawer').onanimationend = () => ghost.remove();
  }
  if (releasePoint !== null) {
    phone.style.setProperty('--start', releasePoint);
    releasePoint = null;
  }
  if (transition) phone.classList.add(transition);
  const surface = phone.querySelector('.surface');
  if (!surface) return;
  const isOpen = panels.includes(current) || current === 'focusDrawer';
  if (current === 'signout' || current === 'quickAdd') return;
  const drawer = phone.querySelector('.drawer');
  let drag;
  phone.onpointerdown = (e) => {
    const edge = e.clientX - phone.getBoundingClientRect().left;
    if (e.button !== 0 || (!isOpen && edge > 34)) return;
    drag = { x: e.clientX, y: e.clientY };
  };
  phone.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.started) {
      if (Math.abs(e.clientY - drag.y) > 12) {
        drag = null;
        return;
      }
      if (Math.abs(dx) < 8) return;
      phone.setPointerCapture(e.pointerId);
      drag.started = true;
      if (!isOpen) {
        if (current === 'hint')
          phone.querySelectorAll('.tip,.tip+.round,.scrim').forEach((el) => el.remove());
        phone.insertAdjacentHTML('beforeend', drawerLayer('drawer', demo));
      }
    }
    const start = current === 'partial' ? 0.57 : isOpen ? 1 : 0;
    drag.progress = Math.max(0, Math.min(1, start + dx / (phone.getBoundingClientRect().width * 0.86)));
    phone.querySelector('.drawer').style.transform = `translateX(${(drag.progress - 1) * 100}%)`;
    phone.querySelector('.scrim').style.opacity = drag.progress;
  };
  phone.onpointercancel = () => {
    if (drag?.started) render();
    drag = null;
  };
  phone.onpointerup = (e) => {
    if (drag?.started) {
      const dx = e.clientX - drag.x;
      const open = Math.abs(dx) > 44 ? dx > 0 : isOpen;
      releasePoint = drag.progress;
      go(open ? (drawer && current !== 'partial' ? current : 'drawer') : goHome, true);
    }
    drag = null;
  };
}
