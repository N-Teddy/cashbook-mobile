// Account review scenes use local examples. No payments are sent.
function moneyTabs(active) {
  const views = { accounts: 'Accounts', funds: 'Funds', sfOverview: 'Shared funds' };
  return (
    '<div class="aTabs"><div class="oSegment" aria-label="Money views">' +
    Object.entries(views)
      .map(
        ([id, label]) =>
          `<button data-go="${id}" ${active === id ? 'class="selected" aria-current="page"' : ''}>${label}</button>`,
      )
      .join('') +
    '</div></div>'
  );
}
const accountViews = (() => {
  const screens = {
    accounts: 'My money',
    aExpanded: 'Fund breakdown',
    aDetail: 'Account details',
    aDetailOpen: 'Account breakdown',
    aFull: 'Fully allocated',
    aMany: 'Many allocations',
    aSingle: 'One account',
    aPlain: 'No allocations',
    aEmpty: 'No accounts',
    aHidden: 'Hidden balances',
    aLarge: 'Large amounts',
    aOptions: 'Account tools',
    aSearch: 'Find accounts',
    aFilter: 'Filter by type',
    aNone: 'No matches',
    aType: 'Choose type',
    aMobile: 'Mobile money',
    aBank: 'Bank account',
    aCash: 'Cash account',
    aPersonalize: 'Appearance',
    aNewDefault: 'New default',
    aCreated: 'Account created',
    aZero: 'No transactions',
    aOpening: 'Opening balance',
    aMenu: 'Account options',
    aInfo: 'Account information',
    aEdit: 'Edit account',
    aDefault: 'Switch default',
    aReplace: 'Choose default',
    aTransfer: 'Transfer',
    aSource: 'Source account',
    aDestination: 'Destination',
    aFee: 'Transfer fee',
    aReview: 'Review transfer',
    aSent: 'Transfer recorded',
    aLow: 'Insufficient balance',
    aReserved: 'Allocated money',
    aOnly: 'No destination',
    aReconcile: 'Check balance',
    aLess: 'Negative adjustment',
    aMore: 'Positive adjustment',
    aMatch: 'Balances match',
    aAdjusted: 'Balance adjusted',
    aHistory: 'Account statement',
    aFilters: 'Statement filters',
    aRecord: 'Transfer details',
    aSplit: 'Split payment',
    aReverse: 'Reverse transfer',
    aArchived: 'Archived accounts',
    aRead: 'Archived details',
    aRestore: 'Restore account',
    aArchive: 'Archive account',
    aRemaining: 'Balance remaining',
    aUsed: 'History retained',
    aDelete: 'Delete account',
  };
  group('Accounts');
  for (const [id, title] of Object.entries(screens)) page(id, title, '', 'app');
  const has = (id) => id === 'txOnly' || Object.hasOwn(screens, id);
  const labels = ['Emergency', 'Rent', 'Vacation', 'Education', 'Business', 'Transport', 'Groceries'];
  const symbols = ['shield', 'home', 'plane', 'book', 'bag', 'car', 'basket'];
  const swatches = ['#86e2b5', '#ffcb75', '#9ccaff', '#f69a89', '#d8b6fd', '#efbce3', '#a9dded'];
  const tints = ['mint', 'gold', 'sky', 'lilac', 'mint', 'rose', 'sky'];
  const unformat = (n) => Number(String(n).replaceAll(',', ''));
  const num = (n) => Math.abs(n).toLocaleString('en-US');
  const escape = (v) =>
    String(v ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('"', '&quot;');
  const sum = (arr) => arr.reduce((n, v) => n + v, 0);
  const money = (s, n) => (s.hidden ? '••••••' : num(n) + ' ' + s.unit);
  const display = (s, n, size = 31, width = 250) => amount(s.hidden ? '••••••' : num(n), s.unit, size, width);
  const active = (s) => s.list.filter((a) => !a.archived);
  const allocated = (a) => sum(a.parts);
  const currentAccount = (s) => s.list[s.index];
  const kind = (a) => kinds[a.type][1];
  const fresh = (type, name = names[type], balance = 0) => ({
    type,
    name,
    balance,
    parts: [],
    provider: '',
    ref: '',
    notes: '',
    icon: kinds[type][0],
    tint: tints[type],
    rows: [],
  });
  const opening = (value) => ({
    name: 'Starting balance',
    value,
    date: '1 Dec',
    ico: 'wallet',
    type: 'Adjustment',
  });
  const movement = (value, other, date = '17 Dec') => ({
    name: (value < 0 ? 'To ' : 'From ') + other,
    other,
    value,
    date,
    ico: 'swap',
    type: 'Transfer',
  });
  function data(id, base = 'daily', large = false) {
    const daily = base === 'daily';
    const source = large || id === 'aLarge' ? largeBalance : variants[base];
    let list = source.accounts.map(([ico, name, value, tint], i) => {
      const a = fresh(
        kinds.findIndex((k) => k[0] === ico),
        name,
        unformat(value),
      );
      a.tint = tint;
      a.default = i === 0;
      a.rows = [opening(a.balance)];
      return a;
    });
    if (base === 'home' && account !== 1)
      Object.assign(list[0], {
        name: names[account],
        type: account,
        icon: kinds[account][0],
        tint: tints[account],
      });
    if (daily) {
      Object.assign(list[0], {
        provider: 'MTN Cameroon',
        ref: '6873',
        notes: 'Everyday payments',
        parts: [50000, 0, 25000],
        rows: [
          { name: 'Groceries', date: '17 Dec', value: -15000, type: 'Expense', ico: 'basket' },
          movement(-50000, 'Cash', '16 Dec'),
          { name: 'Client payment', date: '15 Dec', value: 85000, type: 'Income', ico: 'bag' },
          {
            name: 'School supplies',
            date: '12 Dec',
            value: -30000,
            type: 'Expense',
            ico: 'book',
            split: true,
          },
          opening(260000),
        ],
      });
      list[1].rows = [
        movement(50000, list[0].name, '16 Dec'),
        { name: 'School supplies', date: '12 Dec', value: -10000, type: 'Expense', ico: 'book', split: true },
        opening(60000),
      ];
      Object.assign(list[2], {
        provider: 'Afriland First Bank',
        ref: '8042',
        parts: [250000, 150000, 75000],
      });
    }
    if (['aSingle', 'aOnly'].includes(id)) list = list.slice(0, 1);
    if (['aPlain', 'aSingle', 'aOnly'].includes(id)) list.forEach((a) => (a.parts = []));
    if (id === 'aFull') list[0].parts = [150000, 75000, 25000];
    if (id === 'aMany') list[2].parts = [250000, 150000, 75000, 60000, 55000, 25000, 15000];
    const original = list[0];
    if (id === 'aEmpty') list = [];
    const archived = {
      ...fresh(3, 'Travel wallet'),
      archived: true,
      rows: [movement(-40000, 'Cash'), opening(40000)],
    };
    list.push(archived);
    let index = 0;
    if (['aRead', 'aRestore'].includes(id)) index = list.indexOf(archived);
    if (['aDefault', 'aRemaining'].includes(id)) index = 1;
    if (['aArchive', 'aUsed', 'aDelete', 'aZero', 'aOpening', 'aCreated'].includes(id)) {
      const value = ['aOpening', 'aCreated'].includes(id) ? 25000 : 0;
      const other = { ...fresh(1, 'Orange Money', value), provider: 'Orange', ref: '4839', tint: 'rose' };
      if (value) other.rows = [opening(value)];
      if (['aArchive', 'aUsed'].includes(id)) other.rows = archived.rows.slice();
      index = list.push(other) - 1;
    }
    const draftType = { aCash: 0, aBank: 2 }[id] ?? 1;
    const draft = {
      ...fresh(draftType, ['Pocket cash', 'Orange Money', 'Savings bank'][draftType], 25000),
      provider: ['', 'Orange', 'UBA'][draftType],
      ref: ['', '4839', '6234'][draftType],
      tint: ['mint', 'rose', 'sky'][draftType],
    };
    const s = {
      base,
      list,
      index,
      draft: id === 'aEdit' ? { ...original } : draft,
      editing: id === 'aEdit',
      hidden: id === 'aHidden',
      open: ['aExpanded', 'aDetailOpen', 'aMany'].includes(id),
      filter: 'All',
      q: id === 'aNone' ? 'PayPal' : id === 'aSearch' ? 'MTN' : '',
      from: 0,
      to: 1,
      amount: id === 'aReserved' ? 210000 : id === 'aLow' ? 300000 : 50000,
      fee: ['aFee', 'aReview', 'aSent'].includes(id) ? 500 : 0,
      actual: id === 'aMore' ? 256000 : id === 'aMatch' ? 250000 : 245000,
      day: '2026-12-17',
      note: '',
      filterType: 'All',
      period: 'All dates',
      last: 'aDetail',
      record: id === 'aSplit' ? 3 : 1,
      back: 'aDetail',
      expandedList: false,
    };
    s.meta = tx.labels(null, 'Business', 'Project A');
    s.feeMeta = tx.labels('Transfer fees', 'Business');
    const splitLabels = tx.labels('Education', 'School fees', 'Family');
    for (const a of list)
      for (const r of a.rows) {
        r.origin = a.name;
        r.purposeType = ['Income', 'Expense'].includes(r.type) ? r.type : '';
        if (r.split) r.meta = splitLabels;
        else if (r.type === 'Transfer') r.meta = tx.labels(null, 'Business');
        else if (r.type === 'Income') r.meta = tx.labels('Freelance', 'Business');
        else if (r.type === 'Expense') r.meta = tx.labels('Groceries', 'Family', 'Weekend');
      }
    if (id === 'aNewDefault') s.draft.default = true;
    if (id === 'aSent') saveTransfer(s);
    if (id === 'aAdjusted') adjust(s);
    return s;
  }
  const b = (label, to, cls = 'primary') => btn(label, to, cls);
  const head = (label, back, extra = '') =>
    `<div class="pHead">${back ? round('back', 'Back', back) : ''}<h1>${label}</h1>${extra}</div>`;
  const wrap = (body, bottom = '', cls = '') =>
    `<div class="pScreen ${cls}"><div class="pBody">${body}</div>${bottom}</div>`;
  const sheet = (base, body, back) =>
    `<div class="pUnder" inert>${base}</div><button class="scrim" aria-label="Dismiss" data-go="${back}"></button><div class="tray pTray aSheet"><i></i>${body}</div>`;
  const row = (ico, label, sub, to, tint = 'mint') =>
    b(
      (tint ? smallIcon(ico, tint) : accountArt(ico)) +
        `<span>${label}<small>${sub}</small></span>` +
        icon('next', 17),
      to,
      'pOption',
    );
  const panel = (body) => `<div class="pBox">${body}</div>`;
  const line = (label, value) => `<div class="pLine"><span>${label}</span><b>${value}</b></div>`;
  const notice = (message, error = false) =>
    `<div class="pNotice ${error ? 'pError' : ''}">${icon(error ? 'warn' : 'shield', 18)}<span>${message}</span></div>`;
  const empty = (ico, title, desc) =>
    `<div class="oEmpty">${smallIcon(ico, 'mint')}<h2>${title}</h2><p>${desc}</p></div>`;
  const stamp = (a) => accountStamp(a.icon, a.tint);
  const identity = (a) =>
    `<span class="aIdentity">${stamp(a)}<span><span class="aName">${escape(a.name) || kind(a)}</span><small>${kind(a)}${a.ref ? ' · •••• ' + escape(a.ref.slice(-4)) : ''}</small></span></span>`;
  const def = (a) => (a.default ? `<span class="aDefault">${icon('star', 12)}Default</span>` : '');
  function balanceCard(s, one) {
    const items = one ? [one] : active(s);
    const total = sum(items.map((a) => a.balance));
    const breakdown = (s.funds ? s.funds.map((f) => f.name) : labels)
      .map((name, i) => ({
        name: escape(name),
        index: i,
        ico: s.funds?.[i]?.ico || symbols[i],
        color: swatches[i % swatches.length],
        value: sum(items.map((a) => a.parts[i] || 0)),
      }))
      .filter((x) => x.value > 0)
      .sort((a, b) => b.value - a.value);
    const used = sum(breakdown.map((x) => x.value));
    const have = used > 0 && !s.hidden;
    const legend = (name, value, color) =>
      `<div><span><i style="background:${color}"></i>${name}</span>${display(s, value, 16, 97)}</div>`;
    const bar = have
      ? `<div class="aBar">${breakdown.map((x) => `<i style="width:${(100 * x.value) / total}%;background:${x.color}"></i>`).join('')}</div>
      <div class="aLegend">${legend('Allocated', used, swatches[0])}${legend('Unallocated', total - used, '#ffffff69')}</div>`
      : '';
    const rows = breakdown
      .slice(0, s.expandedList ? undefined : 5)
      .map((x) => {
        const pct = (100 * x.value) / used;
        return `<button class="aPart" data-go="fund:open:${x.index}" style="--part:${x.color}"><i>${icon(x.ico, 17)}</i><div><span>${x.name}<b>${money(s, x.value)}</b></span><span><u><i style="width:${pct}%"></i></u><small>${+pct.toFixed(1)}%</small></span></div></button>`;
      })
      .join('');
    const details =
      have && s.open
        ? `<div class="aParts"><h3>Share of allocated money</h3>${rows}${breakdown.length > 5 ? b(s.expandedList ? 'Show top five' : 'View all ' + breakdown.length + ' allocations', 'money:all', 'link') : ''}</div>`
        : '';
    return `<section class="aBalance ${breakdown.length > 5 ? 'aDense' : ''}">
      <div class="aTop"><button aria-label="${s.hidden ? 'Show' : 'Hide'} balances" data-go="money:hide">${one ? 'Account balance' : 'Total balance'}${icon(s.hidden ? 'hide' : 'eye', 18)}</button>
      ${one ? def(one) : `<span>${items.length} account${items.length === 1 ? '' : 's'}</span>`}</div>
      ${display(s, total, 34, 255)}${bar}${details}
      ${have ? `<button class="aExpand" aria-expanded="${s.open}" data-go="money:expand">${s.open ? 'Hide' : 'View'} fund breakdown${icon('down', 16)}</button>` : ''}
    </section>`;
  }
  function card(s, a) {
    const info = s.hidden
      ? ''
      : allocated(a)
        ? money(s, allocated(a)) + ' allocated'
        : !a.rows.length
          ? 'No entries yet'
          : '';
    return b(
      `<span class="aTop">${identity(a)}${def(a)}${icon('next', 17)}</span>
      <span class="aFoot">${display(s, a.balance, 21, 120)}${info ? `<small>${info}</small>` : ''}</span>`,
      'money:open:' + s.list.indexOf(a),
      'aCard ' + a.tint,
    );
  }
  const matches = (s, archived) =>
    s.list
      .filter(
        (a) =>
          !!a.archived === archived &&
          (s.filter === 'All' || kind(a) === s.filter) &&
          [a.name, a.provider, a.ref].join(' ').toLowerCase().includes(s.q.trim().toLowerCase()),
      )
      .sort((a, b) => Number(!!b.default) - Number(!!a.default) || a.name.localeCompare(b.name));
  function results(s, archived = false) {
    const list = matches(s, archived);
    return list.length
      ? list.map((a) => card(s, a)).join('')
      : archived
        ? empty('archive', 'No archived accounts', 'Accounts you archive will appear here.')
        : empty('search', 'No matching accounts', 'Try another name, provider or last four digits.') +
          link('Clear search and filters', 'accounts');
  }
  function overview(s) {
    const count = active(s).length;
    const top = head(
      'My money',
      '',
      round('search', 'Search accounts', 'aSearch') + round('dotsMore', 'Account tools', 'aOptions'),
    );
    const strip = moneyTabs('accounts');
    const body = count
      ? sectionLine(
          'My accounts',
          icon('sliders', 16) + (s.filter === 'All' ? 'Filter' : s.filter),
          'aFilter',
        ) + `<div class="aResults">${results(s)}</div>`
      : empty(
          'wallet',
          'Add your first account',
          'Choose where you keep your money to start recording transactions.',
        ) +
        b('Add account', 'aType') +
        link('View archived accounts', 'aArchived');
    const add = count
      ? `<button class="pAdd" aria-label="Add account" data-go="aType">${icon('wallet', 24)}${icon('plus', 15)}</button>`
      : '';
    return wrap(top + (count ? balanceCard(s) : '') + strip + body, add + tabs('Account'), 'aList');
  }
  function findAccounts(s, archived) {
    return wrap(
      head(archived ? 'Archived accounts' : 'Find an account', 'accounts') +
        (archived
          ? '<p>Restore an account to record new transactions.</p>'
          : `<label class="pFind">${icon('search', 18)}<input type="search" placeholder="Name, provider or last four digits" value="${escape(s.q)}"></label>`) +
        `<div class="aResults">${results(s, archived)}</div>`,
    );
  }

  const searchFields = (label, key, value = '', hint = '', type = 'text') =>
    `<label class="field">${label}<input class="box" data-key="${key}" type="${type}" value="${escape(value)}" placeholder="${hint}" ${key === 'ref' ? 'maxlength="4" inputmode="numeric"' : key === 'balance' || key === 'fee' ? 'inputmode="decimal"' : 'maxlength="65"'}></label>`;
  const check = (title, text, on, to) =>
    b(`<span>${title}<small>${text}</small></span><i class="toggle ${on ? 'on' : ''}"></i>`, to, 'aSwitch');
  function chooseType(s) {
    return wrap(
      head('Add account', 'accounts') +
        '<p>Where do you keep this money?</p>' +
        panel(
          kinds
            .map(([ico, name], i) =>
              row(
                ico,
                name,
                [
                  'Notes and coins',
                  'MTN MoMo, Orange Money',
                  'Current or checking account',
                  'Digital wallet',
                  'Money held in savings',
                  'Track a card balance',
                  'Stocks and other investments',
                ][i],
                'money:type:' + i,
                null,
              ),
            )
            .join(''),
        ),
    );
  }
  function editor(s) {
    const d = s.draft;
    const provider = [
      '',
      'Mobile provider',
      'Bank',
      'Wallet provider',
      'Institution',
      'Card issuer',
      'Institution',
    ][d.type];
    const main =
      searchFields('Account name', 'name', d.name, 'e.g. Everyday cash') +
      (s.editing ? '' : searchFields('Opening balance · ' + s.unit, 'balance', num(d.balance), '0')) +
      (provider
        ? searchFields(provider + ' · Optional', 'provider', d.provider, 'Enter provider name') +
          searchFields(
            (d.type === 1 ? 'Phone' : d.type === 5 ? 'Card' : 'Account') + ' · Last four digits only',
            'ref',
            d.ref,
            'Optional',
          )
        : '');
    const preference = !active(s).length
      ? notice('Your first account is automatically the default.')
      : s.editing && currentAccount(s).default
        ? notice('To change your default, select another account.')
        : check('Make default', 'Use for new transactions', d.default, 'money:default');
    return wrap(
      head(s.editing ? 'Edit account' : 'New account', s.editing ? 'aDetail' : 'aType') +
        b(identity(d) + icon('palette', 20), 'aPersonalize', 'aStyle') +
        main +
        preference +
        (s.error ? notice(s.error, true) : '') +
        searchFields('Notes · Optional', 'notes', d.notes, 'Add a note'),
      foot(b(s.editing ? 'Save changes' : 'Create account', 'money:save')),
      'aForm',
    );
  }
  function appearance(s) {
    const d = s.draft;
    const icons = [
      'wallet',
      'mobile',
      'bank',
      'cash',
      'card',
      'bag',
      'grow',
      'coin',
      'shield',
      'home',
      'book',
      'plane',
    ];
    const picks = icons
      .map(
        (ico) =>
          `<button aria-label="${accountTypesByIcon.get(ico) || ico}" aria-pressed="${ico === d.icon}" data-go="money:icon:${ico}">${accountTypesByIcon.has(ico) ? accountArt(ico) : icon(ico, 23)}</button>`,
      )
      .join('');
    return sheet(
      editor(s),
      `<h2>Account appearance</h2><div class="aPreview">${stamp(d)}${escape(d.name)}</div>
      <div class="aSwatches">${['mint', 'gold', 'sky', 'rose', 'lilac', 'stone'].map((t) => `<button class="${t}" aria-label="${t}" data-go="money:tint:${t}">${t === d.tint ? icon('check', 20) : ''}</button>`).join('')}</div>
      <div class="oIcons">${picks}</div>` + foot(b('Done', 'money:editor')),
      'money:editor',
    );
  }
  function success(s, title, info, content, cta = 'View account') {
    return wrap(
      `<div class="aSuccess">${badge('check')}<h1>${title}</h1><p>${info}</p></div>` + content,
      foot(b(cta, 'aDetail'), link('All accounts', 'accounts')),
    );
  }
  function entries(s, full = false) {
    const a = currentAccount(s);
    const rows = a.rows.filter(
      (r) =>
        !full ||
        (tx.matches(r, s.labelsFilter) &&
          (s.filterType === 'All' || s.filterType === r.type) &&
          (s.period === 'All dates' || s.period === r.date)),
    );
    if (!rows.length)
      return empty(
        'ledger',
        a.rows.length ? 'No matches' : 'No transactions yet',
        a.rows.length ? 'Try a different period or type.' : 'Your first entry will appear here.',
      );
    return panel(
      rows
        .slice(0, full ? undefined : 3)
        .map((r) =>
          b(
            smallIcon(
              r.ico,
              r.reversed ? 'stone' : r.type === 'Transfer' ? 'sky' : r.value > 0 ? 'mint' : 'gold',
            ) +
              `<span>${escape(r.name)}<small>${r.date} · ${r.reversed ? 'Reversed' : r.split ? 'Split payment' : r.type}</small>${full ? tx.trail(r) : ''}</span><span class="pValue ${r.value > 0 ? 'pGreen' : ''}">${s.hidden ? '' : r.value > 0 ? '+' : '−'}${money(s, r.value)}</span>`,
            fundViews.entryLink(r.fundId, r.fundRecord) || 'money:entry:' + a.rows.indexOf(r),
            'pRow',
          ),
        )
        .join(''),
    );
  }
  function detail(s) {
    const a = currentAccount(s);
    const actions = `<div class="aActions">${[
      ['incoming', 'Income', 'mint'],
      ['outgoing', 'Expense', 'rose'],
      ['swap', 'Transfer', 'sky'],
    ]
      .map(([ico, label, tint]) =>
        b(
          smallIcon(ico, tint) + label,
          ico === 'swap' ? 'aTransfer' : ico === 'incoming' ? 'txIncome' : 'txExpense',
          'shortcut',
        ),
      )
      .join('')}</div>`;
    return wrap(
      head('Account', a.archived ? 'aArchived' : 'accounts', round('dotsMore', 'Account options', 'aMenu')) +
        b(identity(a) + icon('next', 18), 'aInfo', 'aDetailName') +
        balanceCard(s, a) +
        (a.archived ? notice('Archived account. Restore it to record new entries.') : actions) +
        (a.rows.length ? sectionLine('Recent entries', 'View history' + icon('next', 15), 'aHistory') : '') +
        entries(s),
      a.archived ? foot(b('Restore account', 'aRestore')) : '',
    );
  }
  function menu(s) {
    const a = currentAccount(s);
    return sheet(
      detail(s),
      `<h2>${escape(a.name)}</h2>` +
        row('card', 'Account information', 'Provider, currency and notes', 'aInfo', 'sky') +
        row('ledger', 'View statement', 'All transactions and adjustments', 'aHistory') +
        (a.archived
          ? row('archive', 'Restore account', 'Return to active accounts', 'aRestore', 'gold')
          : row('edit', 'Edit account', 'Name, appearance and details', 'aEdit', 'lilac') +
            row(
              'star',
              a.default ? 'Change default' : 'Make default',
              'Choose which account is preselected',
              a.default ? 'aReplace' : 'aDefault',
              'gold',
            ) +
            row('swap', 'Reconcile balance', 'Compare with your actual balance', 'aReconcile', 'sky') +
            (a.default
              ? ''
              : row('archive', 'Archive account', 'Keep your transaction history', 'aArchive', 'stone'))) +
        (a.default
          ? notice('Choose another default before archiving or deleting this account.')
          : row('bin', 'Delete account', 'Only available for unused accounts', 'aDelete', 'rose')) +
        link('Cancel', 'aDetail'),
      'aDetail',
    );
  }
  function info(s) {
    const a = currentAccount(s);
    return wrap(
      head('Account information', 'aDetail') +
        `<div class="aPreview">${stamp(a)}${escape(a.name)}</div>` +
        panel(
          line('Account type', kind(a)) +
            line('Currency', s.unit) +
            line('Status', a.archived ? 'Archived' : a.default ? 'Default' : 'Active') +
            (a.provider ? line('Provider', escape(a.provider)) : '') +
            (a.ref ? line('Reference', '•••• ' + escape(a.ref)) : '') +
            line('Notes', escape(a.notes) || 'None'),
        ),
      a.archived ? '' : foot(b('Edit account', 'aEdit')),
    );
  }
  function statement(s) {
    const a = currentAccount(s);
    return wrap(
      head('Statement', 'aDetail', round('sliders', 'Filter statement', 'aFilters')) +
        `<div class="aStatement">${identity(a)}${display(s, a.balance, 17, 93)}</div>` +
        sectionLine(
          s.period === 'All dates' ? 'All entries' : s.period,
          s.filterType === 'All' ? '' : s.filterType + ' ×',
          'money:reset',
        ) +
        tx.filters(s) +
        entries(s, true),
    );
  }
  function record(s) {
    const a = currentAccount(s),
      r = a.rows[s.record];
    const other = r.type === 'Transfer' ? line(r.value < 0 ? 'To' : 'From', escape(r.other)) : '';
    return wrap(
      head('Entry details', 'aHistory') +
        `<div class="oReceipt">${smallIcon(r.ico, 'sky')}<h2>${escape(r.name)}</h2>${display(s, r.value)}<small>${r.type} · ${r.date} 2026</small></div>` +
        panel(
          line('Account', escape(a.name)) +
            other +
            line(r.value < 0 ? 'Money out' : 'Money in', money(s, r.value)) +
            (r.note ? line('Note', escape(r.note)) : '') +
            (r.fee ? line('Fee', money(s, r.fee)) : '') +
            line('Status', r.reversed ? 'Reversed' : 'Recorded') +
            (r.fee ? tx.summary(r.feeMeta, true, 'Fee · ') : '') +
            (r.name === 'Starting balance'
              ? ''
              : tx.details(r, r.purposeType, a.archived || r.name.includes('reversal'))),
        ) +
        (r.split
          ? sectionLine('Split payment') +
            panel(
              line('MTN MoMo', money(s, 30000)) +
                line('Cash', money(s, 10000)) +
                line('Total', money(s, 40000)),
            )
          : ''),
      !r.reversed && r.type === 'Transfer' && !a.archived
        ? foot(b('Reverse transfer', 'aReverse', 'secondary'))
        : '',
    );
  }
  function picker(s, id) {
    const replace = id === 'aReplace',
      source = id === 'aSource';
    const title = replace ? 'Choose new default' : source ? 'Transfer from' : 'Transfer to';
    const skip = replace ? s.index : source ? s.to : s.from;
    const buttons = active(s)
      .filter((a) => a !== s.list[skip])
      .map((a) => {
        const idx = s.list.indexOf(a);
        return b(
          identity(a) +
            `<span class="pValue">${money(s, a.balance)}</span>` +
            icon(idx === (source ? s.from : s.to) && !replace ? 'check' : 'next', 17),
          'money:choose:' + idx,
          'pRow',
        );
      })
      .join('');
    return sheet(
      replace ? detail(s) : transfer(s),
      `<h2>${title}</h2>` +
        (buttons ? panel(buttons) : empty('wallet', 'No other account', 'Add another account to continue.')) +
        foot(link('Add another account', 'aType')),
      replace ? 'aDetail' : 'aTransfer',
    );
  }
  const moneyInput = (s, key, title) =>
    `<div class="pMoney"><label>${title} · ${s.unit}<input data-key="${key}" inputmode="decimal" value="${num(s[key])}" aria-label="${title}"></label></div>`;
  const dateNote = (s) =>
    searchFields('Date', 'day', s.day, '', 'date') +
    searchFields('Note · Optional', 'note', s.note, 'Add a note');
  function transfer(s, id) {
    const from = s.list[s.from],
      to = s.list[s.to];
    const pick = (a, name, key) =>
      b(
        `<span class="aDirection">${name}</span>` +
          identity(a) +
          `<span>${money(s, a.balance)}</span>` +
          icon('down', 16),
        key,
        'pRow aPick',
      );
    return wrap(
      head('Transfer', s.back) +
        panel(pick(from, 'From', 'aSource') + pick(to, 'To', 'aDestination')) +
        moneyInput(s, 'amount', 'Amount') +
        (id === 'aLow'
          ? notice(
              'Only ' + money(s, from.balance) + ' available. Lower the amount or switch accounts.',
              true,
            )
          : s.error
            ? notice(s.error, true)
            : '') +
        b(
          icon('coin', 18) +
            'Transfer fee' +
            `<span>${s.fee ? money(s, s.fee) : 'Add fee'}</span>` +
            icon('next', 16),
          'aFee',
          'aFee',
        ) +
        tx.fields(s.meta) +
        dateNote(s),
      foot(b('Review transfer', 'money:review')),
      'aForm',
    );
  }
  function review(s) {
    const from = s.list[s.from],
      to = s.list[s.to],
      total = s.amount + s.fee;
    return wrap(
      head('Review transfer', 'aTransfer') +
        `<div class="aPair">${stamp(from)}${icon('arrow')}${stamp(to)}</div><div class="aCenter">${display(s, s.amount)}<small>${s.day}</small></div>` +
        panel(
          line('From', escape(from.name)) +
            line('To', escape(to.name)) +
            line('Transfer fee', money(s, s.fee)) +
            (s.fee ? tx.summary(s.feeMeta, false, 'Fee · ') : '') +
            tx.summary(s.meta) +
            line('Total deducted', money(s, total)) +
            (s.note ? line('Note', escape(s.note)) : ''),
        ) +
        sectionLine('Balances after transfer') +
        panel(
          line(escape(from.name), money(s, from.balance - total)) +
            line(escape(to.name), money(s, to.balance + s.amount)),
        ) +
        notice('This records a transfer you made outside Cashbook.'),
      foot(b('Record transfer', 'money:send')),
    );
  }
  function saveTransfer(s) {
    const a = s.list[s.from],
      dest = s.list[s.to];
    a.balance -= s.amount + s.fee;
    dest.balance += s.amount;
    const date = shortDate(s);
    const out = {
      ...movement(-s.amount, dest.name, date),
      note: s.note,
      fee: s.fee,
      feeMeta: s.feeMeta,
      meta: s.meta,
    };
    const incoming = { ...movement(s.amount, a.name, date), note: s.note, meta: s.meta };
    tx.remember(out, a.name);
    if (s.fee)
      tx.remember(
        { name: 'Transfer fee', value: -s.fee, date, meta: s.feeMeta, purposeType: 'Expense' },
        a.name,
      );
    out.linked = incoming;
    incoming.linked = out;
    a.rows.unshift(out);
    dest.rows.unshift(incoming);
    s.index = s.from;
  }
  function shortDate(s) {
    return new Date(s.day + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  function reconcile(s) {
    const a = currentAccount(s);
    return wrap(
      head('Reconcile balance', 'aDetail') +
        identity(a) +
        panel(line('Recorded balance', money(s, a.balance))) +
        moneyInput(s, 'actual', 'Actual balance') +
        '<small>Enter the amount you counted or the balance shown by your provider.</small>' +
        tx.fields(s.meta) +
        dateNote(s) +
        (s.error ? notice(s.error, true) : ''),
      foot(b('Compare balances', 'money:compare')),
      'aForm aCompare',
    );
  }
  function comparison(s) {
    const a = currentAccount(s),
      diff = s.actual - a.balance,
      blocked = s.actual < allocated(a);
    return wrap(
      head('Review adjustment', 'aReconcile') +
        `<div class="aDelta ${diff < 0 ? 'rose' : 'mint'}">${icon(diff < 0 ? 'outgoing' : 'incoming', 25)}<span>${diff < 0 ? 'Decrease' : 'Increase'} by</span>${display(s, diff)}</div>` +
        panel(
          line('Account', escape(a.name)) +
            line('Recorded balance', money(s, a.balance)) +
            line('Actual balance', money(s, s.actual)) +
            tx.summary(s.meta) +
            line('Date', s.day) +
            (s.note ? line('Note', escape(s.note)) : ''),
        ) +
        (blocked
          ? notice(
              'This is below the ' +
                money(s, allocated(a)) +
                ' allocated. Check the amount and your allocations first.',
              true,
            )
          : notice('The difference will appear as a balance adjustment in your statement.')),
      foot(
        blocked ? b('Check amount', 'aReconcile') : b('Confirm adjustment', 'money:adjust'),
        link('Cancel', 'aDetail'),
      ),
    );
  }
  function adjust(s) {
    const a = currentAccount(s);
    a.rows.unshift({
      name: 'Balance adjustment',
      meta: s.meta,
      ico: 'sliders',
      value: s.actual - a.balance,
      type: 'Adjustment',
      date: shortDate(s),
      note: s.note,
    });
    tx.remember(a.rows[0], a.name);
    a.balance = s.actual;
  }

  function confirm(s, id) {
    const a = currentAccount(s),
      name = escape(a.name);
    const [ico, title, msg, label, target, back = 'aDetail'] = {
      aDefault: [
        'star',
        'Change default account?',
        'Cashbook will preselect ' + name + ' when you record a new transaction.',
        'Make default',
        'money:set',
      ],
      aNewDefault: [
        'star',
        'Use ' + escape(s.draft.name) + ' by default?',
        'Your other accounts will remain available when recording transactions.',
        'Save as default',
        'money:create',
        'money:editor',
      ],
      aArchive: [
        'archive',
        'Archive ' + name + '?',
        'Keep the statement and remove this account from new transactions.',
        'Archive account',
        'money:archive',
      ],
      aDelete: [
        'bin',
        'Delete ' + name + '?',
        'This unused account will be removed from the current profile.',
        'Delete account',
        'money:delete',
      ],
      aUsed: [
        'ledger',
        'Keep the statement',
        'This account has transaction history. Archive it to keep the records accessible.',
        a.archived ? 'View statement' : 'Archive instead',
        a.archived ? 'aHistory' : 'aArchive',
      ],
      aRemaining: [
        'wallet',
        'Balance remaining',
        'Move the remaining ' + money(s, a.balance) + ' before archiving or deleting ' + name + '.',
        'Transfer balance',
        'money:remaining',
      ],
      aRestore: [
        'archive',
        'Restore ' + name + '?',
        'This account will be available for new transactions again.',
        'Restore account',
        'money:restore',
        'aRead',
      ],
      aOnly: [
        'swap',
        'Add another account',
        'Transfers need two active accounts in this profile.',
        'Add account',
        'aType',
      ],
      aReserved: [
        'shield',
        'Part of this money is allocated',
        'You have ' +
          money(s, s.list[s.from].balance - allocated(s.list[s.from])) +
          ' unallocated. Lower the transfer or choose another account to keep your allocations intact.',
        'Edit transfer',
        'aTransfer',
        'aTransfer',
      ],
      aReverse: [
        'swap',
        'Reverse this transfer?',
        'Both sides of the transfer will be reversed. The original records will remain in your history.',
        'Reverse transfer',
        'money:reverse',
        'aRecord',
      ],
    }[id];
    const base =
      id === 'aNewDefault'
        ? editor(s)
        : id === 'aReserved'
          ? transfer(s)
          : id === 'aReverse'
            ? record(s)
            : detail(s);
    return sheet(
      base,
      smallIcon(ico, id === 'aDelete' ? 'rose' : 'gold') +
        `<h2>${title}</h2><p>${msg}</p>` +
        (s.error ? notice(s.error, true) : '') +
        foot(b(label, target, id === 'aDelete' ? 'primary pDanger' : 'primary'), link('Cancel', back)),
      back,
    );
  }
  function pickFilters(s, id) {
    const type = id === 'aFilter';
    const choices = (arr, key) =>
      arr
        .map((v) => b(v + (v === s[key] ? icon('check', 18) : ''), 'money:' + key + ':' + v, 'aFilterChoice'))
        .join('');
    return sheet(
      type ? overview(s) : statement(s),
      type
        ? '<h2>Account type</h2>' + panel(choices(['All', ...kinds.map((k) => k[1])], 'filter'))
        : '<h2>Filter statement</h2><h3>Transaction type</h3>' +
            panel(choices(['All', 'Income', 'Expense', 'Transfer', 'Adjustment'], 'filterType')) +
            '<h3>Date</h3>' +
            panel(choices(['All dates', ...new Set(currentAccount(s).rows.map((r) => r.date))], 'period')) +
            foot(b('Show entries', 'aHistory'), link('Clear filters', 'money:reset')),
      type ? 'accounts' : 'aHistory',
    );
  }
  function screen(s, id) {
    const a = currentAccount(s);
    if (s.quick)
      return (
        '<div inert class="pUnder">' +
        overview(s) +
        '</div>' +
        popup('quickAdd').replace('data-go="returnHome"', 'data-go="money:dismiss"')
      );
    switch (id) {
      case 'aSearch':
      case 'aNone':
      case 'aArchived':
        return findAccounts(s, id === 'aArchived');
      case 'aOptions':
        return sheet(
          overview(s),
          '<h2>Account tools</h2>' +
            row('wallet', 'Add account', 'Cash, mobile money, bank and more', 'aType') +
            row('swap', 'Transfer', 'Move money between your accounts', 'aTransfer', 'sky') +
            row(
              'archive',
              'Archived accounts',
              'View statements or restore an account',
              'aArchived',
              'gold',
            ) +
            link('Cancel', 'accounts'),
          'accounts',
        );
      case 'aFilter':
      case 'aFilters':
        return pickFilters(s, id);
      case 'aType':
        return chooseType(s);
      case 'aCash':
      case 'aBank':
      case 'aMobile':
      case 'aEdit':
        return editor(s);
      case 'aPersonalize':
        return appearance(s);
      case 'aCreated':
        return success(
          s,
          'Account created',
          'You can now record entries in ' + escape(a.name) + '.',
          panel(
            line('Account type', kind(a)) +
              line('Opening balance', money(s, a.balance)) +
              line('Default', a.default ? 'Yes' : 'No'),
          ),
        );
      case 'aDetail':
      case 'aDetailOpen':
      case 'aFull':
      case 'aOpening':
      case 'aZero':
      case 'aRead':
        return detail(s);
      case 'aMenu':
        return menu(s);
      case 'aInfo':
        return info(s);
      case 'aHistory':
        return statement(s);
      case 'aRecord':
      case 'aSplit':
        return record(s);
      case 'aTransfer':
      case 'aLow':
        return transfer(s, id);
      case 'aSource':
      case 'aDestination':
      case 'aReplace':
        return picker(s, id);
      case 'aFee':
        return sheet(
          transfer(s),
          '<h2>Transfer fee</h2>' +
            moneyInput(s, 'fee', 'Fee') +
            tx.fields(s.feeMeta, 'Expense') +
            '<p>The fee is deducted from the source account in addition to the amount transferred.</p>' +
            foot(b('Apply fee', 'aTransfer'), link('Remove fee', 'money:noFee')),
          'money:cancelFee',
        );
      case 'aReview':
        return review(s);
      case 'aSent':
        return success(
          s,
          'Transfer recorded',
          money(s, s.amount) +
            ' moved from ' +
            escape(s.list[s.from].name) +
            ' to ' +
            escape(s.list[s.to].name) +
            '.',
          panel(
            [s.list[s.from], s.list[s.to]].map((x) => line(escape(x.name), money(s, x.balance))).join('') +
              tx.summary(s.meta) +
              (s.fee ? tx.summary(s.feeMeta, false, 'Fee · ') : ''),
          ),
        );
      case 'aReconcile':
        return reconcile(s);
      case 'aLess':
      case 'aMore':
        return comparison(s);
      case 'aMatch':
        return success(
          s,
          'Balances match',
          'Your recorded balance is already correct. No adjustment was made.',
          panel(line(escape(a.name), money(s, a.balance))),
        );
      case 'aAdjusted':
        return success(
          s,
          'Balance updated',
          'An adjustment was added to your statement.',
          panel(
            line('Previous balance', money(s, a.balance - a.rows[0].value)) +
              line(
                'Adjustment',
                (s.hidden ? '' : a.rows[0].value < 0 ? '−' : '+') + money(s, a.rows[0].value),
              ) +
              line('New balance', money(s, a.balance)) +
              tx.summary(s.meta),
          ),
        );
      case 'aArchive':
      case 'aRestore':
      case 'aUsed':
      case 'aRemaining':
      case 'aDelete':
      case 'aDefault':
      case 'aNewDefault':
      case 'aOnly':
      case 'aReverse':
      case 'aReserved':
        return confirm(s, id);
      default:
        return overview(s);
    }
  }
  let live;
  function view(id, state) {
    const s = mode === 'gallery' ? data(id) : (live ??= data(id, state.base, state.large));
    s.unit = state.unit;
    return `<div class="pRoot acct">${screen(s, id)}</div>`;
  }
  const editorId = (s) =>
    s.editing ? 'aEdit' : s.draft.type === 0 ? 'aCash' : s.draft.type === 2 ? 'aBank' : 'aMobile';
  function makeDefault(s, a) {
    s.list.forEach((x) => (x.default = x === a));
  }
  function saveAccount(s) {
    const first = !active(s).length;
    const d = s.draft;
    if (!s.editing) {
      d.rows = d.balance ? [opening(d.balance)] : [];
      s.index = s.list.push(d) - 1;
    } else s.list[s.index] = d;
    if (d.default || first) makeDefault(s, d);
    return s.editing ? 'aDetail' : 'aCreated';
  }
  function startTransfer(s, source, back) {
    if (!active(s).length) return 'aType';
    if (active(s).length < 2) return 'aOnly';
    s.from = source;
    s.to = s.list.findIndex((x, i) => !x.archived && i !== source);
    s.back = back;
    s.fee = 0;
    s.meta = tx.clone();
    s.feeMeta = tx.labels('Transfer fees');
    s.note = '';
    s.amount = 0;
    return 'aTransfer';
  }
  function reverse(s) {
    const a = currentAccount(s),
      r = a.rows[s.record];
    const other = s.list.find((x) => (r.linked ? x.rows.includes(r.linked) : x.name === r.other));
    const linked =
      r.linked || other?.rows.find((x) => x.value === -r.value && x.other === a.name && !x.reversed);
    if (
      !linked ||
      other.archived ||
      a.balance - r.value < allocated(a) ||
      other.balance - linked.value < allocated(other)
    ) {
      s.error = 'Check both account balances and allocations before reversing.';
      return 'aReverse';
    }
    for (const [acc, leg] of [
      [a, r],
      [other, linked],
    ]) {
      acc.balance -= leg.value;
      leg.reversed = true;
      if (leg.meta) leg.meta.excludeFromTotals = true;
      if (leg.feeMeta) leg.feeMeta.excludeFromTotals = true;
      acc.rows.unshift({
        name: 'Transfer reversal',
        meta: leg.meta,
        date: '17 Dec',
        value: -leg.value,
        type: 'Adjustment',
        ico: 'swap',
      });
    }
    return 'aHistory';
  }
  function route(to, inside) {
    if (!inside) {
      live = null;
      return to;
    }
    if (!has(current)) {
      if (!has(to) && !to.startsWith('accountCard:')) return to;
      if (!live || live.base !== demo.base) live = data('accounts', demo.base, demo.large);
      live.hidden = demo.hidden;
      live.open = false;
      if (to.startsWith('accountCard:')) {
        live.index = Number(to.split(':')[1]);
        if (!currentAccount(live) || currentAccount(live).archived) return 'accounts';
        return 'aDetail';
      }
      if (to === 'aTransfer')
        return startTransfer(
          live,
          live.list.findIndex((a) => a.default),
          'accounts',
        );
      return to;
    }
    const s = live,
      a = currentAccount(s);
    const [, key, value] = to.split(':');
    s.error = '';
    if ((to === 'txIncome' || to === 'txExpense') && !s.quick) s.entryAccount = a;
    s.quick = false;
    if (to === 'quickAdd') {
      s.quick = true;
      return current;
    }
    if (to === 'aTransfer' && !['aReview', 'aReserved', 'aFee', 'aLow'].includes(current)) {
      const from = ['aDetail', 'aDetailOpen', 'aZero', 'aOpening', 'aFull'].includes(current);
      return startTransfer(
        s,
        from ? s.index : s.list.findIndex((a) => a.default),
        from ? 'aDetail' : 'accounts',
      );
    }
    if (to === 'aFee') {
      s.previousFee = s.fee;
      s.previousFeeMeta = tx.clone(s.feeMeta);
    }
    if (to === 'aReconcile' && !['aLess', 'aMore'].includes(current)) {
      s.actual = a.balance;
      s.meta = tx.clone();
      s.note = '';
    }
    if (to === 'aEdit') {
      s.draft = { ...a };
      s.editing = true;
    }
    if (to === 'aArchive' || to === 'aDelete') {
      if (a.default) return 'aReplace';
      if (a.balance) return 'aRemaining';
      if (to === 'aDelete' && a.rows.length) return 'aUsed';
    }
    if (to === 'aHistory' && current !== 'aFilters') {
      s.period = 'All dates';
      s.filterType = 'All';
    }
    if (['accounts', 'aSearch', 'aArchived'].includes(to)) {
      s.filter = 'All';
      s.q = '';
      s.open = false;
    }
    if (to === 'aDetail') s.open = false;
    if (!to.startsWith('money:')) return to;
    switch (key) {
      case 'dismiss':
        return current;
      case 'hide':
        s.hidden = !s.hidden;
        demo.hidden = s.hidden;
        return current;
      case 'expand':
        s.open = !s.open;
        s.expandedList = false;
        return current;
      case 'all':
        s.expandedList = !s.expandedList;
        return current;
      case 'filter':
        s.filter = value;
        return 'accounts';
      case 'period':
      case 'filterType':
        s[key] = value;
        return 'aFilters';
      case 'reset':
        s.labelsFilter = null;
        s.period = 'All dates';
        s.filterType = 'All';
        return 'aHistory';
      case 'entry':
        s.record = Number(value);
        return a.rows[s.record].split ? 'aSplit' : 'aRecord';
      case 'open':
        s.index = Number(value);
        s.open = false;
        return currentAccount(s).archived ? 'aRead' : 'aDetail';
      case 'type':
        s.editing = false;
        s.draft = fresh(Number(value), '');
        return editorId(s);
      case 'default':
        s.draft.default = !s.draft.default;
        return editorId(s);
      case 'editor':
        return editorId(s);
      case 'icon':
      case 'tint':
        s.draft[key] = value;
        return current;
      case 'save':
        if (!s.draft.name.trim()) {
          s.error = 'Enter an account name.';
          return current;
        }
        if (s.draft.default && active(s).length && (!s.editing || !a.default)) return 'aNewDefault';
        return saveAccount(s);
      case 'create':
        return saveAccount(s);
      case 'set':
        makeDefault(s, a);
        return 'aDetail';
      case 'choose':
        if (current === 'aReplace') {
          s.index = Number(value);
          return 'aDefault';
        }
        s[current === 'aSource' ? 'from' : 'to'] = Number(value);
        return 'aTransfer';
      case 'delete':
        s.list.splice(s.index, 1);
        s.index = s.list.findIndex((x) => x.default);
        s.q = '';
        s.filter = 'All';
        return 'accounts';
      case 'archive':
        a.archived = true;
        return 'aArchived';
      case 'restore':
        a.archived = false;
        return 'aDetail';
      case 'remaining': {
        const next = startTransfer(s, s.index, 'aDetail');
        s.amount = a.balance;
        return next;
      }
      case 'noFee':
        s.fee = 0;
        return 'aTransfer';
      case 'cancelFee':
        if (s.previousFeeMeta) s.feeMeta = s.previousFeeMeta;
        s.fee = s.previousFee || 0;
        return 'aTransfer';
      case 'review': {
        const src = s.list[s.from],
          debit = s.amount + s.fee;
        if (!s.amount || !s.day) {
          s.error = 'Enter a positive amount and choose a date.';
          return 'aTransfer';
        }
        if (debit > src.balance) return 'aLow';
        if (debit > src.balance - allocated(src)) return 'aReserved';
        return 'aReview';
      }
      case 'send':
        saveTransfer(s);
        return 'aSent';
      case 'reverse':
        return reverse(s);
      case 'compare':
        if (!s.day) {
          s.error = 'Choose a date.';
          return 'aReconcile';
        }
        return s.actual === a.balance ? 'aMatch' : s.actual > a.balance ? 'aMore' : 'aLess';
      case 'adjust':
        adjust(s);
        return 'aAdjusted';
      default:
        return current;
    }
  }
  function bind(phone) {
    const s = live;
    const root = phone.querySelector('.aSheet') || phone.querySelector('.acct');
    const search = root.querySelector('input[type=search]');
    if (search)
      search.oninput = () => {
        s.q = search.value;
        root.querySelector('.aResults').innerHTML = results(s);
      };
    for (const input of root.querySelectorAll('[data-key]')) {
      const k = input.dataset.key;
      const target = ['name', 'provider', 'balance', 'ref', 'notes'].includes(k) ? s.draft : s;
      const numeric = ['balance', 'actual', 'amount', 'fee'].includes(k);
      if (numeric) input.onfocus = () => input.select();
      input.oninput = () => {
        if (numeric) {
          const value = input.value.split('.')[0].replace(/\D/g, '').slice(0, 13);
          target[k] = Number(value);
          input.value = value ? num(target[k]) : '';
        } else target[k] = input.value;
        if (k === 'name') root.querySelector('.aStyle .aName').textContent = input.value || kind(s.draft);
      };
    }
  }
  function workspace(base, large = false) {
    if (mode === 'gallery') return data('accounts', base, large);
    if (!live || live.base !== base) live = data('accounts', base, large);
    return live;
  }
  return { has, view, route, bind, workspace };
})();
