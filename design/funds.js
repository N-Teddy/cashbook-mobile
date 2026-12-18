// Local design examples only. Each gallery tile opens a fresh scenario.
const fundViews = (() => {
  const screens = {
    funds: 'My funds',
    fExpanded: 'Account breakdown',
    fEmpty: 'First fund',
    fFirst: 'First fund · Empty',
    fFull: 'Fully allocated',
    fHidden: 'Hidden amounts',
    fLarge: 'Large balances',
    fTools: 'Fund tools',
    fSearch: 'Find a fund',
    fFilter: 'Filter by type',
    fNone: 'No matches',
    fType: 'Choose fund type',
    fNew: 'New fund',
    fStyle: 'Choose appearance',
    fTarget: 'Set savings target',
    fStart: 'Starting money',
    fInitial: 'From unallocated money',
    fSource: 'From another fund',
    fInitialAccount: 'Choose source account',
    fCreateReview: 'Review new fund',
    fCreated: 'Fund created',
    fDetail: 'Emergency fund',
    fOpen: 'Where the money is',
    fSingle: 'Single account',
    fZero: 'No activity yet',
    fGoal: 'Savings progress',
    fReached: 'Target reached',
    fEditGoal: 'Edit savings target',
    fOptions: 'Fund options',
    fAdd: 'Add money',
    fAllocate: 'Allocate money',
    fFree: 'Available by account',
    fNoFree: 'No unallocated money',
    fAllocReview: 'Review allocation',
    fAllocated: 'Money allocated',
    fDeposit: 'Record new money',
    fReceive: 'Receiving account',
    fPerson: 'Received from',
    fContact: 'Add a person',
    fImport: 'Import a contact',
    fCategory: 'Choose category',
    fDepositReview: 'Review deposit',
    fDeposited: 'Deposit recorded',
    fSpend: 'Spend from a fund',
    fPay: 'Payment account',
    fPayee: 'Paid to',
    fSplit: 'Split between accounts',
    fLow: 'Insufficient fund balance',
    fLimited: 'Not enough in this account',
    fSpendReview: 'Review expense',
    fSpent: 'Expense recorded',
    fMove: 'Move money',
    fTransfer: 'Between funds',
    fChoose: 'Destination fund',
    fFrom: 'Source fund',
    fCross: 'Change fund and account',
    fDestination: 'Destination account',
    fTransferReview: 'Review fund transfer',
    fMoved: 'Money moved',
    fOnly: 'No other fund',
    fMismatch: 'Different currencies',
    fShift: 'Keep the same fund',
    fShiftReview: 'Review account change',
    fShifted: 'Account change recorded',
    fRelease: 'Return to unallocated',
    fReleaseAccount: 'Release from an account',
    fReleaseReview: 'Review release',
    fReleased: 'Money released',
    fHistory: 'Fund statement',
    fFilters: 'Statement filters',
    fRecord: 'Linked person',
    fLinked: 'Linked transfer',
    fSplitRecord: 'Split expense details',
    fReverse: 'Reverse entry',
    fReversed: 'Reversed entry',
    fBlocked: 'Reversal unavailable',
    fInfo: 'Fund information',
    fEdit: 'Edit fund',
    fDefault: 'Change default',
    fReplace: 'Choose replacement',
    fRemaining: 'Remaining money',
    fArchive: 'Archive fund',
    fArchived: 'Archived funds',
    fRead: 'Archived details',
    fRestore: 'Restore fund',
    fUsed: 'Keep transaction history',
    fDelete: 'Delete unused fund',
  };
  group('Funds');
  for (const [id, name] of Object.entries(screens)) page(id, name, '', 'app');
  const has = (id) => Object.hasOwn(screens, id);
  const kinds = [
    ['Personal', 'wallet', 'mint', 'Everyday spending'],
    ['Restricted', 'shield', 'gold', 'Money set aside for a specific use'],
    ['Project', 'folder', 'lilac', 'Renovations or school fees'],
    ['Travel', 'plane', 'sky', 'Trips and holidays'],
    ['Business', 'bag', 'rose', 'Stock and operating costs'],
    ['Custom', 'star', 'mint', 'Choose your own purpose'],
  ];
  const palette = ['mint', 'gold', 'sky', 'rose', 'lilac', 'stone'];
  const esc = (v) =>
    String(v ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('"', '&quot;');
  const num = (n) => Math.abs(n).toLocaleString('en-US');
  const cash = (s, n) => (s.hidden ? '••••••' : num(n) + ' ' + s.unit);
  const big = (s, n, size = 33, w = 243) => amount(s.hidden ? '••••••' : num(n), s.unit, size, w);
  const sum = (list) => list.reduce((a, b) => a + (b || 0), 0);
  const accounts = (s) => s.book.list.filter((a) => !a.archived);
  const active = (s) => s.list.filter((f) => !f.archived && !f.deleted);
  const held = (a, f) => a.parts[f.id] || 0;
  const balance = (s, f) => sum(accounts(s).map((a) => held(a, f)));
  const free = (a) => a.balance - sum(a.parts);
  const total = (s) => sum(accounts(s).map((a) => a.balance));
  const fresh = (type, name, id) => ({
    id,
    name,
    type,
    ico: kinds[type][1],
    tint: kinds[type][2],
    rows: [],
    notes: '',
    goal: 0,
  });
  const day = '2026-12-17';
  const date = (d) =>
    new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const actions = {
    allocate: ['Allocate money', 'fAllocate', 'fAllocReview', 'fAllocated', 'Money allocated', 'Allocate'],
    deposit: [
      'Record new money',
      'fDeposit',
      'fDepositReview',
      'fDeposited',
      'Deposit recorded',
      'Record deposit',
    ],
    spend: ['Spend from fund', 'fSpend', 'fSpendReview', 'fSpent', 'Expense recorded', 'Record expense'],
    transfer: ['Move between funds', 'fTransfer', 'fTransferReview', 'fMoved', 'Money moved', 'Move money'],
    shift: [
      'Change account',
      'fShift',
      'fShiftReview',
      'fShifted',
      'Account change recorded',
      'Record transfer',
    ],
    release: ['Release money', 'fRelease', 'fReleaseReview', 'fReleased', 'Money released', 'Release money'],
    initial: ['Starting money', 'fInitial', 'fCreateReview', 'fCreated', 'Fund created', 'Create fund'],
  };
  function setup(book, contacts, id = 'funds') {
    const examples = [
      ['Emergency', 'shield', 0],
      ['Rent', 'home', 1],
      ['Vacation', 'plane', 3],
      ['Education', 'book', 2],
      ['Business', 'bag', 4],
      ['Transport', 'car', 0],
      ['Groceries', 'basket', 0],
    ];
    const n = Math.max(0, ...book.list.map((a) => a.parts.length));
    const list = (book.funds ??= examples
      .slice(0, n)
      .map(([name, ico, t], i) => ({ ...fresh(t, name, i), ico, tint: palette[i % 6], default: i === 0 })));
    const add = (name, type, extras = {}) => {
      const f = { ...fresh(type, name, list.length), ...extras };
      list.push(f);
      return f;
    };
    const prior = add('Studio setup', 2, {
      archived: true,
      rows: [
        { name: 'Equipment', value: -80000, date: '8 Nov', account: book.list[0], kind: 'Expense' },
        {
          name: 'Initial allocation',
          value: 80000,
          date: '3 Nov',
          account: book.list[0],
          kind: 'Allocation',
        },
      ],
    });
    let f = list[0];
    const s = {
      book,
      list,
      contacts,
      unit: 'XAF',
      date: day,
      filter: 'All',
      period: 'All dates',
      meta: tx.clone(),
      note: '',
      q: '',
      open: ['fExpanded', 'fOpen'].includes(id),
      hidden: id === 'fHidden',
      draft: fresh(2, 'School fees', list.length),
      editing: id === 'fEdit',
      amount: 25000,
      other: list[2],
      a: book.list[0],
      b: book.list[2],
      kind: 'allocate',
      target: 500000,
      deadline: '2027-09-01',
    };
    if (n >= 3) {
      const [mobile, , bank] = book.list;
      f.notes = 'For unexpected expenses and medical care.';
      f.rows = [
        {
          name: 'From Amélie',
          person: contacts.list[0],
          value: 20000,
          date: '17 Dec',
          account: mobile,
          kind: 'Deposit',
          purposeType: 'Income',
          meta: tx.labels('Family support', 'Family'),
        },
        {
          name: 'Pharmacy',
          value: -15000,
          date: '16 Dec',
          account: bank,
          kind: 'Expense',
          purposeType: 'Expense',
          meta: tx.labels('Healthcare & Medical', 'Urgent', 'Family'),
        },
        {
          name: 'From Vacation',
          value: 25000,
          date: '14 Dec',
          account: bank,
          kind: 'Transfer',
          other: list[2],
        },
        { name: 'Salary allocation', value: 30000, date: '12 Dec', account: mobile, kind: 'Allocation' },
        { name: 'Initial allocation', value: 240000, date: '28 Nov', account: bank, kind: 'Allocation' },
      ];
      if (contacts.list[0] && id !== 'fEmpty' && id !== 'fFirst')
        contacts.list[0].history.unshift([
          'Deposit',
          20000,
          '17 Dec',
          mobile.name + ' · Emergency',
          f.rows[0],
          f.id,
        ]);
      list[1].rows = [
        { name: 'Monthly rent', value: 150000, date: '10 Dec', account: bank, kind: 'Allocation' },
      ];
      Object.assign(list[2], {
        goal: 500000,
        deadline: '2027-09-01',
        rows: [
          { name: 'To Emergency', value: -25000, date: '14 Dec', account: bank, kind: 'Transfer', other: f },
          { name: 'Travel savings', value: 100000, date: '10 Dec', account: bank, kind: 'Allocation' },
          { name: 'Travel savings', value: 25000, date: '1 Dec', account: mobile, kind: 'Allocation' },
        ],
      });
      if (['fFirst', 'fEmpty', 'fOnly'].includes(id)) {
        for (const a of accounts(s)) a.parts = id === 'fOnly' ? [a.parts[0] || 0] : [];
        list.slice(id === 'fEmpty' ? 0 : 1, n).forEach((x) => (x.deleted = true));
        if (id !== 'fOnly') f.rows = [];
      }
      if (['fFull', 'fNoFree'].includes(id))
        for (const a of accounts(s)) a.parts[0] = (a.parts[0] || 0) + free(a);
      if (id === 'fLarge') {
        bank.balance = 1234567540123;
        bank.parts[0] = 1111111100000;
      }
      if (['fSingle', 'fDefault'].includes(id)) f = list[1];
      if (['fGoal', 'fReached', 'fEditGoal'].includes(id)) f = list[2];
      if (id === 'fEditGoal') s.goalDirect = true;
      if (id === 'fReached') f.goal = 100000;
      if (['fZero', 'fDelete', 'fCreated'].includes(id)) f = add('School fees', 2);
      if (id === 'fCreated') {
        book.list[0].parts[f.id] = 25000;
        f.rows = [
          { name: 'Initial allocation', kind: 'Allocation', value: 25000, account: mobile, date: '17 Dec' },
        ];
      }
      if (['fArchive', 'fUsed'].includes(id)) f = add('Studio equipment', 2, { rows: prior.rows.slice() });
      if (['fRead', 'fRestore'].includes(id)) f = prior;
      if (id === 'fRemaining') f = list[1];
      if (id === 'fEdit') s.draft = { ...f };
      if (id === 'fSearch') s.q = 'Vac';
      if (id === 'fNone') s.q = 'Wedding';
      if (id === 'fStyle') s.draft.ico = 'book';
      if (id === 'fLinked') s.record = 2;
      if (id === 'fReversed') f.rows[0].reversed = true;
      if (id === 'fBlocked') {
        f.rows.unshift({
          name: 'Medical care',
          value: -50000,
          date: '17 Dec',
          account: bank,
          kind: 'Expense',
        });
        bank.parts[0] -= 50000;
        bank.balance -= 50000;
        s.record = 5;
      }
    }
    s.f = f;
    for (const [kind, flow] of Object.entries(actions)) if (flow.includes(id)) s.kind = kind;
    if (['fPerson', 'fContact', 'fImport', 'fReceive'].includes(id)) s.kind = 'deposit';
    if (['fLow', 'fLimited', 'fPay', 'fPayee', 'fSplit', 'fCategory'].includes(id)) s.kind = 'spend';
    if (['fChoose', 'fFrom', 'fCross', 'fDestination', 'fMismatch', 'fOnly'].includes(id))
      s.kind = 'transfer';
    if (['fSource', 'fInitialAccount', 'fStart'].includes(id)) s.kind = 'initial';
    if (id === 'fSource') s.source = f;
    if (id === 'fReleaseAccount') s.kind = 'release';
    if (['fCross', 'fMismatch', 'fDestination', 'fShift', 'fShiftReview', 'fShifted'].includes(id))
      s.cross = true;
    if (['fSpend', 'fSpendReview', 'fSpent', 'fDepositReview', 'fDeposited'].includes(id))
      s.person = contacts.list[0];
    s.meta =
      s.kind === 'spend'
        ? tx.labels('Healthcare & Medical', 'Urgent', 'Family')
        : s.kind === 'deposit'
          ? tx.labels('Family support', 'Family')
          : tx.labels(null, 'Personal');
    if (id === 'fCategory') tx.picker(s.meta, 'Expense', true);
    if (['fLimited', 'fSplit', 'fPay'].includes(id)) s.amount = 75000;
    if (id === 'fLow') s.amount = 350000;
    if (id === 'fSplit') s.split = [50000, 0, 25000];
    if (id === 'fSplitRecord') {
      Object.assign(s, {
        kind: 'spend',
        amount: 75000,
        split: [50000, 0, 25000],
        meta: tx.labels('Healthcare & Medical', 'Urgent'),
        person: contacts.list[0],
      });
      apply(s);
    }
    if (
      id === 'fShifted' ||
      id === 'fAllocated' ||
      id === 'fDeposited' ||
      id === 'fSpent' ||
      id === 'fReleased' ||
      id === 'fMoved'
    )
      apply(s);
    return s;
  }
  const head = (title, back, extra = '') =>
    `<div class="pHead">${back ? round('back', 'Back', back) : ''}<h1>${title}</h1>${extra}</div>`;
  const wrap = (main, bottom = '', style = '') =>
    `<div class="pScreen ${style}"><div class="pBody">${main}</div>${bottom}</div>`;
  const box = (content) => `<div class="pBox">${content}</div>`;
  const sheet = (base, content, back) =>
    `<div class="pUnder" inert>${base}</div><button class="scrim" aria-label="Dismiss" data-go="${back}"></button><div class="tray pTray aSheet"><i></i>${content}</div>`;
  const line = (k, v) => `<div class="pLine"><span>${k}</span><b>${v}</b></div>`;
  const row = (mark, label, sub, to, tail = icon('next', 17)) =>
    btn(mark + `<span>${label}${sub ? `<small>${sub}</small>` : ''}</span>` + tail, to, 'pOption');
  const opt = (ico, title, desc, to, tint = 'mint') => row(smallIcon(ico, tint), title, desc, to);
  const msg = (text, err = false) =>
    `<div class="pNotice ${err ? 'pError' : ''}">${icon(err ? 'warn' : 'shield', 18)}<span>${text}</span></div>`;
  const blank = (ico, h, p) => `<div class="oEmpty">${smallIcon(ico, 'mint')}<h2>${h}</h2><p>${p}</p></div>`;
  const artNames = new Map(kinds.map(([name, ico]) => [ico, name.toLowerCase()]));
  const fundArt = (ico, size = 24) =>
    artNames.has(ico)
      ? `<img class="fArt" src="images/funds/${artNames.get(ico)}.png" alt="">`
      : icon(ico, size);
  const mark = (f) => `<i class="token ${f.tint}">${fundArt(f.ico, 22)}</i>`;
  const emptyArt = '<img class="fEmptyArt" src="images/funds/empty.png" alt="">';
  const star = '<span class="aDefault">' + icon('star', 12) + 'Default</span>';
  const count = (s, f) => accounts(s).filter((a) => held(a, f) > 0).length;
  const countText = (n) => (n === 1 ? '1 account' : n + ' accounts');
  const search = (hint, q = '') =>
    `<label class="pFind">${icon('search', 18)}<input type="search" value="${esc(q)}" placeholder="${hint}" aria-label="${hint}"></label>`;
  const field = (label, k, v, hint = '', type = 'text') =>
    `<label class="field">${label}<input class="box" data-f="${k}" type="${type}" value="${esc(v)}" placeholder="${hint}" maxlength="70"></label>`;
  const choice = (label, mark, text, to, sub = '') =>
    `<div class="field">${label}${row(mark, text, sub, to)}</div>`;
  const check = (name, selected, to) =>
    btn(name + (selected ? icon('check', 18) : '<i></i>'), to, 'aFilterChoice');
  function progress(s, f, detail = false) {
    if (!f.goal || s.hidden) return '';
    const value = balance(s, f),
      pct = Math.min(100, Math.floor((100 * value) / f.goal));
    return `<div class="fProgress"><div><span style="width:${pct}%"></span></div><small>${pct === 100 ? 'Target reached' : pct + '% of ' + cash(s, f.goal)}</small>${detail ? `<small>${pct === 100 ? 'Well saved!' : cash(s, f.goal - value) + ' left'}${f.deadline ? ' · ' + date(f.deadline) : ''}</small>` : ''}</div>`;
  }
  function hero(s, f) {
    const ac = accounts(s),
      parts = ac.map((a) => (f ? held(a, f) : sum(a.parts))),
      used = sum(parts),
      money = total(s);
    const legend = (name, v) =>
      `<div><span>${name}</span>${big(s, v, 16, money >= 1000000000 ? 205 : 98)}</div>`;
    const hidden = s.hidden;
    const rows = ac
      .map((a, i) =>
        !parts[i]
          ? ''
          : btn(
              `<i>${accountArt(accountTypesByIcon.has(a.icon) ? a.icon : 'wallet')}</i><div><span>${esc(a.name)}<b>${cash(s, parts[i])}</b></span><span><u><i style="width:${(100 * parts[i]) / used}%"></i></u><small>${Math.round((100 * parts[i]) / used)}%</small></span></div>`,
              'accountCard:' + s.book.list.indexOf(a),
              'aPart',
            ),
      )
      .join('');
    return `<section class="aBalance fHero">
      <div class="aTop"><button data-go="fund:hide">${f ? 'Fund balance' : 'Allocated money'}${icon(hidden ? 'hide' : 'eye', 17)}</button><span>${f ? countText(count(s, f)) : active(s).length + ' fund' + (active(s).length === 1 ? '' : 's')}</span></div>
      ${big(s, used)}
      ${hidden ? '' : f ? progress(s, f, true) : `<div class="aBar"><i style="width:${money ? (100 * used) / money : 0}%"></i></div><div class="aLegend ${money >= 1000000000 ? 'fLong' : ''}">${legend('Total balance', money)}${legend('Unallocated', money - used)}</div>`}
      ${!hidden && used ? `${s.open ? `<div class="aParts"><h3>${f ? 'Held in' : 'Allocated by account'}</h3>${rows}</div>` : ''}<button class="aExpand" aria-expanded="${s.open}" data-go="fund:expand">${s.open ? 'Hide' : 'View'} account breakdown${icon('down', 16)}</button>` : ''}</section>`;
  }
  function cards(s, archived = false) {
    const list = s.list
      .filter(
        (f) =>
          !f.deleted &&
          !!f.archived === archived &&
          (archived ||
            ((s.filter === 'All' || kinds[f.type][0] === s.filter) &&
              f.name.toLowerCase().includes(s.q.trim().toLowerCase()))),
      )
      .sort((a, b) => Number(!!b.default) - Number(!!a.default));
    return (
      list
        .map((f) =>
          btn(
            `<span class="aTop">${mark(f)}<span class="fName">${esc(f.name)}${f.default ? star : ''}<small>${count(s, f) ? countText(count(s, f)) : archived ? 'Archived' : 'No money yet'}</small></span>${big(s, balance(s, f), 16, 126)}${icon('next', 15)}</span>` +
              progress(s, f),
            'fund:open:' + f.id,
            'aCard',
          ),
        )
        .join('') ||
      blank(
        'search',
        archived ? 'No archived funds' : 'No matching funds',
        archived ? 'Archived funds will appear here.' : 'Try another name or fund type.',
      ) + link('Back to funds', 'funds')
    );
  }
  function overview(s) {
    const main = head(
      'My money',
      '',
      round('search', 'Search funds', 'fSearch') + round('dotsMore', 'Fund tools', 'fTools'),
    );
    const nav = moneyTabs('funds');
    const any = active(s).length;
    return wrap(
      main +
        hero(s) +
        nav +
        (any
          ? sectionLine(
              'My funds',
              icon('sliders', 16) + (s.filter === 'All' ? 'Filter' : s.filter),
              'fFilter',
            ) + `<div class="aResults">${cards(s)}</div>`
          : `<div class="oEmpty fFirst">
              ${emptyArt}
              <h2>Give your money a purpose</h2>
              <p>Set money aside for rent, emergencies or a trip. It stays in your accounts.</p>
            </div>` + btn('Create your first fund', 'fund:new')),
      (any
        ? `<button class="pAdd" aria-label="Create fund" data-go="fund:new">${icon('coin', 25)}${icon('plus', 15)}</button>`
        : '') + tabs('Account'),
      'aList',
    );
  }

  function history(s, full = false) {
    const f = s.f;
    const rows = f.rows.filter(
      (r) =>
        !full ||
        (tx.matches(r, s.labelsFilter) &&
          (s.period === 'All dates' || r.date.includes('Dec')) &&
          (!s.activity || r.kind === s.activity) &&
          (!s.byAccount || r.account === s.byAccount || r.deltas?.some((d) => d.account === s.byAccount)) &&
          [r.name, r.account?.name, r.person?.name, r.kind]
            .join(' ')
            .toLowerCase()
            .includes(s.q.toLowerCase())),
    );
    return rows.length
      ? box(
          rows
            .slice(0, full ? undefined : 3)
            .map((r) =>
              btn(
                (r.person
                  ? people.avatar(r.person)
                  : smallIcon(
                      r.kind === 'Transfer' ? 'swap' : r.value > 0 ? 'incoming' : 'outgoing',
                      r.reversed ? 'stone' : r.value > 0 ? 'mint' : 'gold',
                    )) +
                  `<span>${esc(r.name)}<small>${esc(r.date)} · ${r.reversed ? 'Reversed' : esc(r.account?.name || 'Multiple accounts')}</small>${full ? tx.trail(r) : ''}</span><span class="pValue ${r.value > 0 ? 'pGreen' : ''}">${s.hidden ? '' : r.value > 0 ? '+' : '−'}${cash(s, r.value)}</span>`,
                'fund:record:' + f.rows.indexOf(r),
                'pRow' + (r.reversed ? ' fVoid' : ''),
              ),
            )
            .join(''),
        )
      : f.rows.length
        ? blank('ledger', 'No matching entries', 'Try a different search or filter.')
        : `<div class="oEmpty">${emptyArt}<h2>No entries yet</h2>
             <p>Your first allocation or payment will appear here.</p></div>`;
  }
  function detail(s) {
    const f = s.f;
    const name = btn(
      `<span class="aIdentity">${mark(f)}<span>${esc(f.name)}<small>${kinds[f.type][0]}</small></span></span>${f.default ? star : ''}${icon('next', 17)}`,
      'fInfo',
      'aDetailName',
    );
    const buttons = [
      ['plus', 'Add money', 'mint', 'fAdd'],
      ['outgoing', 'Spend', 'gold', 'fund:begin:spend'],
      ['swap', 'Move', 'sky', 'fMove'],
    ];
    const tools = `<div class="aActions">${buttons.map(([i, l, t, to]) => btn(smallIcon(i, t) + l, to, 'shortcut')).join('')}</div>`;
    return wrap(
      head(
        f.archived ? 'Archived fund' : 'Fund',
        f.archived ? 'fArchived' : 'funds',
        f.archived ? '' : round('dotsMore', 'Fund options', 'fOptions'),
      ) +
        name +
        hero(s, f) +
        (f.archived ? msg('Restore this fund to use it again.') : tools) +
        (f.rows.length ? sectionLine('Recent activity', 'See all' + icon('next', 15), 'fHistory') : '') +
        history(s),
      f.archived ? foot(btn('Restore fund', 'fRestore')) : '',
    );
  }
  function statement(s) {
    return wrap(
      head('Fund statement', 'fDetail', round('sliders', 'Filter statement', 'fFilters')) +
        `<div class="aStatement">${mark(s.f)}<span class="fName">${esc(s.f.name)}</span>${big(s, balance(s, s.f), 17, 115)}</div>` +
        search('Search activity', s.q) +
        tx.filters(s) +
        sectionLine(s.activity || 'All entries') +
        `<div class="fResults">${history(s, true)}</div>`,
    );
  }
  function record(s) {
    const r = s.f.rows[s.record || 0];
    const moves = r.deltas?.filter((d) => d.fund === s.f && Math.sign(d.value) === Math.sign(r.value)) || [];
    const breakdown =
      moves.length > 1
        ? moves
            .map((d) =>
              row(
                accountStamp(d.account.icon, d.account.tint),
                esc(d.account.name),
                cash(s, d.value),
                'accountCard:' + s.book.list.indexOf(d.account),
              ),
            )
            .join('')
        : '';
    return wrap(
      head('Entry details', 'fHistory') +
        `<div class="fReceipt">${smallIcon(r.value > 0 ? 'incoming' : 'outgoing', r.value > 0 ? 'mint' : 'gold')}<h2>${esc(r.name)}</h2>${big(s, r.value)}<small>${r.reversed ? 'Reversed' : r.kind + ' · ' + (r.value > 0 ? 'Money in' : 'Money out')}</small></div>` +
        box(
          line('Date', esc(r.date)) +
            line('Fund', esc(s.f.name)) +
            (r.other && r.other !== s.f
              ? row(
                  mark(r.other),
                  esc(r.other.name),
                  r.value > 0 ? 'From fund' : 'To fund',
                  'fund:open:' + r.other.id,
                )
              : '') +
            (breakdown ||
              (r.account
                ? row(
                    accountStamp(r.account.icon, r.account.tint),
                    esc(r.account.name),
                    'Account',
                    'accountCard:' + s.book.list.indexOf(r.account),
                  )
                : line('Source', 'Multiple accounts'))) +
            (r.person
              ? row(
                  people.avatar(r.person),
                  esc(r.person.name),
                  r.value > 0 ? 'Received from' : 'Paid to',
                  'fund:personHistory',
                )
              : '') +
            (r.name === 'Initial allocation'
              ? ''
              : tx.details(r, r.purposeType, s.f.archived || r.name === 'Reversal')) +
            (r.note ? line('Note', esc(r.note)) : ''),
        ),
      !s.f.archived && !r.reversed && !r.peopleEntry ? foot(link('Reverse entry', 'fReverse')) : '',
    );
  }
  const moneyInput = (s, k = 'amount', label = 'Amount', max = 0, useAll = 'fund:all') =>
    `<div class="pMoney"><label>${label} in ${s.unit}<input aria-label="${label}" data-f="${k}" inputmode="numeric" value="${num(s[k] || 0)}"></label>${max ? link('Use all · ' + cash(s, max), useAll) : ''}</div>`;
  function editor(s) {
    const d = s.draft;
    return wrap(
      head(s.editing ? 'Edit fund' : 'New fund', s.editing ? 'fOptions' : 'fType') +
        btn(
          `<span class="aIdentity">${mark(d)}<span>${esc(d.name) || 'Choose appearance'}<small>Icon and colour</small></span></span>` +
            icon('palette', 21),
          'fStyle',
          'aStyle',
        ) +
        field('Fund name', 'name', d.name, 'e.g. School fees') +
        choice('Fund type', fundArt(kinds[d.type][1]), kinds[d.type][0], 'fund:retype') +
        field('Notes · Optional', 'notes', d.notes, 'What are you setting money aside for?') +
        choice(
          'Savings target · Optional',
          icon('grow'),
          d.goal ? cash(s, d.goal) : 'Set a target',
          'fund:goal',
          d.deadline ? date(d.deadline) : '',
        ) +
        (!active(s).length
          ? msg('Your first fund becomes the default.')
          : s.editing && s.f.default
            ? ''
            : btn(
                `<span>Make default<small>Suggest this fund for new entries</small></span><i class="toggle ${d.default ? 'on' : ''}"></i>`,
                'fund:toggle',
                'aSwitch',
              )) +
        (s.error ? msg(s.error, true) : ''),
      foot(btn(s.editing ? 'Save changes' : 'Continue', 'fund:saveDraft')),
      'aForm',
    );
  }
  function style(s) {
    const d = s.draft;
    const icons = [
      'shield',
      'home',
      'plane',
      'book',
      'bag',
      'car',
      'basket',
      'gift',
      'star',
      'wallet',
      'folder',
      'coin',
    ];
    return sheet(
      editor(s),
      `<h2>Fund appearance</h2><div class="aPreview">${mark(d)}${esc(d.name)}</div><div class="aSwatches">${palette.map((t) => `<button class="${t}" aria-label="${t}" data-go="fund:tint:${t}">${d.tint === t ? icon('check', 18) : ''}</button>`).join('')}</div><div class="oIcons">${icons.map((i) => `<button aria-pressed="${i === d.ico}" aria-label="${artNames.get(i) || i}" data-go="fund:icon:${i}">${fundArt(i)}</button>`).join('')}</div>` +
        foot(btn('Done', 'fund:editor')),
      'fund:editor',
    );
  }
  function target(s) {
    const d = s.goalDirect ? s.f : s.draft;
    return wrap(
      head(d.goal ? 'Edit savings target' : 'Set a savings target', 'fund:goalBack') +
        `<div class="aPreview">${mark(d)}${esc(d.name)}</div>` +
        moneyInput(s, 'target', 'Target') +
        field('Target date · Optional', 'deadline', s.deadline, '', 'date') +
        msg(
          s.error || 'Track your progress as you set money aside. You can still spend from this fund.',
          !!s.error,
        ),
      foot(btn('Save target', 'fund:setGoal'), d.goal ? link('Remove target', 'fund:removeGoal') : ''),
    );
  }
  const isInitial = (s) => s.kind === 'initial';
  const source = (s) => (isInitial(s) ? s.source : s.kind === 'allocate' ? null : s.f);
  const receiving = (s) => s.kind === 'deposit';
  const outgoing = (s) => s.kind === 'spend';
  const external = (s) => receiving(s) || outgoing(s);
  const available = (s, a) =>
    receiving(s) ? a.balance : source(s) ? Math.min(held(a, source(s)), a.balance) : free(a);
  const auto = (s) => s.kind === 'transfer' && !s.cross && !s.manual;
  const maxAmount = (s) => (auto(s) || s.releaseAll ? balance(s, s.f) : available(s, s.a));
  const formId = (s) => actions[s.kind][1];
  function form(s, id) {
    const { kind: k, f, a, b } = s,
      initial = isInitial(s),
      deposit = receiving(s),
      spend = outgoing(s);
    const heading = actions[k][0],
      fund = initial ? s.draft : f;
    const fundChoice = (label, x, to) => choice(label, mark(x), esc(x.name), to, cash(s, balance(s, x)));
    const accountChoice = (label, x, to) =>
      choice(
        label,
        accountStamp(x.icon, x.tint),
        esc(x.name),
        to,
        x === a && !deposit
          ? cash(s, available(s, x)) + (source(s) ? ' in ' + esc(source(s).name) : ' unallocated')
          : cash(s, x.balance) + ' balance',
      );
    const from = initial
      ? 'fInitialAccount'
      : deposit
        ? 'fReceive'
        : spend
          ? 'fPay'
          : k === 'allocate'
            ? 'fFree'
            : 'fReleaseAccount';
    let fields = '';
    if (initial && s.source) fields += fundChoice('From fund', s.source, 'fFrom');
    if (k === 'transfer')
      fields +=
        fundChoice('To fund', s.other, 'fChoose') +
        btn(
          `<span>Change account too<small>${s.cross ? 'Record a transfer between accounts' : 'Keep money in the same accounts'}</small></span><i class="toggle ${s.cross ? 'on' : ''}"></i>`,
          'fund:cross',
          'aSwitch',
        );
    if (auto(s))
      fields += choice('Source accounts', icon('shared'), 'Automatic', from, 'Use the default account first');
    else if (s.split)
      fields += choice(
        'Pay from',
        icon('shared'),
        'Split payment',
        'fSplit',
        s.split.filter(Boolean).length + ' accounts',
      );
    else if (s.releaseAll) fields += choice('Release from', icon('shared'), 'All accounts', from);
    else
      fields += accountChoice(
        deposit ? 'Receive in' : spend ? 'Pay from' : s.cross ? 'From account' : 'Account',
        a,
        from,
      );
    if (s.cross) fields += accountChoice('To account', b, 'fDestination');
    if (spend && !s.split && count(s, f) > 1) fields += link('Split between accounts', 'fund:split');
    if (k === 'release')
      fields += msg('This money stays in your accounts and becomes available for any purpose.');
    if (k === 'allocate' || initial) fields += msg('Your total balance stays the same.');
    if (external(s))
      fields += choice(
        (deposit ? 'Received from' : 'Paid to') + ' · Optional',
        s.person ? people.avatar(s.person) : icon('user'),
        esc(s.person?.name || 'Select a person'),
        deposit ? 'fPerson' : 'fPayee',
      );
    if (!initial) fields += tx.fields(s.meta, external(s) ? (deposit ? 'Income' : 'Expense') : '', false, external(s));
    if (!initial)
      fields +=
        field('Date', 'date', s.date, '', 'date') + field('Note · Optional', 'note', s.note, 'Add a note');
    const error =
      s.error ||
      {
        fLow: 'Only ' + cash(s, balance(s, f)) + ' is held in this fund.',
        fLimited:
          'Only ' + cash(s, available(s, a)) + ' is available here. Change account or split this payment.',
        fMismatch: 'Choose an account with the same currency.',
        fNoFree: 'All your money is allocated. Move money from another fund instead.',
      }[id];
    return wrap(
      head(heading, initial ? 'fStart' : external(s) ? 'fDetail' : k === 'allocate' ? 'fAdd' : 'fMove') +
        row(
          mark(fund),
          esc(fund.name),
          initial ? 'New fund' : cash(s, balance(s, f)) + ' in fund',
          initial ? 'fund:editor' : 'fund:select',
        ) +
        moneyInput(s, 'amount', 'Amount', deposit ? 0 : maxAmount(s)) +
        (error ? msg(error, true) : '') +
        (id === 'fNoFree' ? link('Move from another fund', 'fund:pull') : '') +
        fields,
      foot(
        btn(
          'Review ' +
            (spend
              ? 'expense'
              : deposit
                ? 'deposit'
                : initial
                  ? 'fund'
                  : k === 'release'
                    ? 'release'
                    : k === 'allocate'
                      ? 'allocation'
                      : 'transfer'),
          'fund:review',
        ),
      ),
      'aForm',
    );
  }
  function split(s) {
    return wrap(
      head('Split payment', 'fSpend') +
        `<div class="aStatement">${mark(s.f)}<span class="fName">${esc(s.f.name)}</span>${big(s, s.amount, 18, 108)}</div>` +
        '<p>Enter how much you paid from each account.</p>' +
        accounts(s)
          .map((a, i) =>
            held(a, s.f)
              ? `<label class="fSplit">${accountStamp(a.icon, a.tint)}<span>${esc(a.name)}<small>${cash(s, held(a, s.f))} available</small></span><input aria-label="${esc(a.name)}" data-f="part${i}" inputmode="numeric" value="${num(s.split[i] || 0)}"></label>`
              : '',
          )
          .join('') +
        box(
          line('Payment total', cash(s, s.amount)) +
            line('Split total', `<span class="fSum">${cash(s, sum(s.split))}</span>`),
        ) +
        (s.error ? msg(s.error, true) : ''),
      foot(btn('Apply split', 'fund:useSplit'), link('Use one account', 'fund:single')),
    );
  }

  function picker(s, id) {
    const peoplePick = ['fPerson', 'fPayee', 'fImport'].includes(id);
    const fundPick = ['fChoose', 'fFrom', 'fReplace'].includes(id);
    const title = {
      fPerson: 'Received from',
      fPayee: 'Paid to',
      fImport: 'Phone contacts',
      fChoose: 'To fund',
      fFrom: 'From fund',
      fReplace: 'New default fund',
      fFree: 'Unallocated money',
      fDestination: 'To account',
      fPay: 'Pay from',
      fReceive: 'Receive in',
      fInitialAccount: 'Starting account',
      fReleaseAccount: 'From account',
    }[id];
    const back =
      id === 'fReplace'
        ? 'fOptions'
        : id === 'fImport'
          ? 'fContact'
          : s.quickPick
            ? 'funds'
            : s.pulling
              ? 'fAdd'
              : formId(s);
    let rows = '',
      extra = '';
    if (peoplePick) {
      const list = id === 'fImport' ? people.contacts : s.contacts.list;
      rows = list
        .map((p, i) =>
          p.archived
            ? ''
            : row(
                people.avatar(p),
                esc(p.name),
                esc(p.relation || p.phone || 'Personal contact'),
                'fund:' + (id === 'fImport' ? 'import' : 'person') + ':' + i,
              ),
        )
        .join('');
      if (id !== 'fImport')
        extra =
          opt('addFriend', 'Add a person', 'Enter details or import a contact', 'fContact') +
          (s.person ? link('Remove person', 'fund:clearPerson') : '');
    } else if (fundPick) {
      rows = active(s)
        .filter((x) => s.selectCurrent || isInitial(s) || x !== (s.pulling ? s.other : s.f))
        .map((x) => row(mark(x), esc(x.name), cash(s, balance(s, x)), 'fund:choose:' + x.id))
        .join('');
    } else {
      const dest = id === 'fDestination';
      rows = accounts(s)
        .map((a, i) => {
          const v = dest ? a.balance : available(s, a);
          const blocked = dest ? a === s.a : !receiving(s) && v <= 0;
          const hint =
            dest && a === s.a
              ? 'Source account'
              : !dest && !receiving(s) && v < s.amount
                ? 'Insufficient for this amount'
                : dest || receiving(s)
                  ? 'Account balance'
                  : source(s)
                    ? esc(source(s).name)
                    : 'Unallocated';
          return `<button class="pOption" ${blocked ? 'disabled' : ''} data-go="fund:account:${i}">${accountStamp(a.icon, a.tint)}<span>${esc(a.name)}<small>${hint}</small></span><b>${cash(s, v)}</b></button>`;
        })
        .join('');
      if (auto(s) || s.manual) extra = link('Use accounts automatically', 'fund:auto');
      if (outgoing(s) && count(s, s.f) > 1) extra = link('Split between accounts', 'fund:split');
      if (s.kind === 'release' && count(s, s.f) > 1)
        extra = link('Release from all accounts', 'fund:releaseAll');
    }
    return wrap(
      head(s.selectCurrent ? 'Choose fund' : title, back) +
        search(peoplePick ? 'Search people' : fundPick ? 'Search funds' : 'Search accounts') +
        (peoplePick ? extra : '') +
        `<div class="fPickList">${box(rows)}<p hidden>No matches found.</p></div>` +
        (peoplePick ? '' : extra),
    );
  }
  function review(s, done) {
    const { kind: k, f, amount: v, a, b } = s,
      flow = actions[k],
      initial = isInitial(s),
      d = initial && !done ? s.draft : f;
    const from = s.source || f;
    const accountName = s.split ? 'Split payment' : auto(s) || s.releaseAll ? 'Automatic' : esc(a.name);
    const items = initial
      ? line('Type', kinds[d.type][0]) + (d.goal ? line('Savings target', cash(s, d.goal)) : '')
      : '';
    const amountAfter =
      balance(s, d) +
      (done ? 0 : outgoing(s) || k === 'release' || k === 'transfer' ? -v : k === 'shift' ? 0 : v);
    const info =
      items +
      (initial && !v
        ? ''
        : (initial || k === 'allocate' ? line('From', s.source ? esc(from.name) : 'Unallocated money') : '') +
          (k === 'transfer' ? line('To fund', esc(s.other.name)) : '') +
          (k === 'release' ? line('To', 'Unallocated money') : '') +
          (s.split
            ? accounts(s)
                .map((a, i) => (s.split[i] ? line(esc(a.name), cash(s, s.split[i])) : ''))
                .join('')
            : line(s.cross ? 'From account' : 'Account', accountName)) +
          (s.cross ? line('To account', esc(b.name)) : '') +
          (external(s) && s.person
            ? line(receiving(s) ? 'Received from' : 'Paid to', esc(s.person.name))
            : '') +
          (initial ? '' : tx.summary(s.meta)) +
          line('Date', date(s.date)) +
          (s.note ? line('Note', esc(s.note)) : '')) +
      line(done ? 'Fund balance' : 'Balance after', cash(s, amountAfter));
    return wrap(
      (done
        ? ''
        : head(
            'Review ' +
              (initial
                ? 'fund'
                : k === 'spend'
                  ? 'expense'
                  : k === 'deposit'
                    ? 'deposit'
                    : k === 'release'
                      ? 'release'
                      : k === 'allocate'
                        ? 'allocation'
                        : 'transfer'),
            initial && !v ? 'fStart' : formId(s),
          )) +
        `<div class="fReceipt">${done ? badge('check') : mark(d)}<h2>${done ? flow[4] : esc(d.name)}</h2>${big(s, v)}<small>${done ? esc(d.name) : flow[0]}</small></div>` +
        box(info) +
        (done
          ? ''
          : msg(
              external(s)
                ? (receiving(s)
                    ? 'Your account and fund balances will both increase.'
                    : 'Your account and fund balances will both decrease.') +
                    (s.person ? ' This won’t change your balance with ' + esc(s.person.name) + '.' : '')
                : s.cross
                  ? 'Record a transfer you made between these accounts. Cashbook won’t send money.'
                  : 'Your total account balance stays the same.',
            )),
      done ? foot(btn('View fund', 'fDetail'), link('All funds', 'funds')) : foot(btn(flow[5], 'fund:apply')),
    );
  }
  function confirm(s, id) {
    const f = s.f,
      name = esc(f.name);
    const [h, body, cta, to, i, tint] = {
      fArchive: [
        'Archive ' + name + '?',
        'You can still read the statement and restore this fund later.',
        'Archive fund',
        'fund:archive',
        'archive',
      ],
      fRestore: [
        'Restore ' + name + '?',
        'This fund will appear in My funds again.',
        'Restore fund',
        'fund:restore',
        'archive',
      ],
      fDelete: [
        'Delete ' + name + '?',
        'This unused fund will be removed. This cannot be undone.',
        'Delete fund',
        'fund:delete',
        'bin',
        'rose',
      ],
      fUsed: [
        'Keep the history',
        name + ' has past entries. Archive it to keep the statement available.',
        'Archive instead',
        'fArchive',
        'ledger',
      ],
      fRemaining: [
        'Money still set aside',
        'Move or release the remaining ' + cash(s, balance(s, f)) + ' before removing this fund.',
        'Release money',
        'fund:begin:release',
        'coin',
      ],
      fDefault: [
        'Change default fund?',
        name + ' will be suggested for new entries. Existing allocations stay the same.',
        'Make default',
        'fund:default',
        'star',
      ],
      fOnly: [
        'No other fund yet',
        'Create another fund to give this money a new purpose.',
        'Create fund',
        'fund:new',
        'folder',
      ],
      fReverse: [
        'Reverse this entry?',
        'A correcting entry will appear in the statement. Linked transfers are reversed together.',
        'Reverse entry',
        'fund:reverse',
        'swap',
      ],
      fBlocked: [
        'Unable to reverse',
        'The reversal would leave too little money in an affected account or fund.',
        'Back to statement',
        'fHistory',
        'warn',
        'gold',
      ],
    }[id];
    const reversal = ['fReverse', 'fBlocked'].includes(id);
    return sheet(
      reversal ? record(s) : detail(s),
      smallIcon(i, tint || 'mint') +
        `<h2>${h}</h2><p>${body}</p>` +
        (id === 'fReverse' ? field('Reason · Optional', 'reason', s.reason, 'Why reverse this entry?') : '') +
        foot(
          btn(cta, to, id === 'fDelete' ? 'primary pDanger' : 'primary'),
          id === 'fRemaining'
            ? link('Move to another fund', 'fund:begin:transfer')
            : link('Cancel', reversal ? 'fRecord' : 'fDetail'),
        ),
      reversal ? 'fRecord' : 'fDetail',
    );
  }
  function screen(s, id) {
    const f = s.f;
    if (s.quick)
      return (
        `<div class="pUnder" inert>${overview(s)}</div>` +
        popup('quickAdd').replace('data-go="returnHome"', 'data-go="funds"')
      );
    if (id === actions[s.kind][2]) return review(s, false);
    if (id === actions[s.kind][3]) return review(s, true);
    if (id === formId(s) || ['fCross', 'fLow', 'fLimited', 'fNoFree', 'fMismatch', 'fSource'].includes(id))
      return form(s, id);
    switch (id) {
      case 'fSearch':
      case 'fNone':
      case 'fArchived':
        return wrap(
          head(id === 'fArchived' ? 'Archived funds' : 'Find a fund', 'funds') +
            (id === 'fArchived'
              ? '<p>Open a fund to view its history or restore it.</p>'
              : search('Search by fund name', s.q)) +
            `<div class="aResults">${cards(s, id === 'fArchived')}</div>`,
        );
      case 'fTools':
        return sheet(
          overview(s),
          '<h2>Fund tools</h2>' +
            opt('plus', 'Create fund', 'Set money aside for a purpose', 'fund:new') +
            opt('archive', 'Archived funds', 'View history or restore a fund', 'fArchived', 'gold'),
          'funds',
        );
      case 'fFilter':
        return sheet(
          overview(s),
          '<h2>Filter by fund type</h2>' +
            ['All', ...kinds.map((k) => k[0])]
              .map((k) => check(k, s.filter === k, 'fund:filter:' + k))
              .join(''),
          'funds',
        );
      case 'fType':
        return wrap(
          head('Choose fund type', s.retype ? 'fund:editor' : 'funds') +
            '<p>What are you setting money aside for?</p>' +
            `<div class="fTypes">${kinds.map(([label, ico, , sub], index) => btn(`${fundArt(ico)}<b>${label}</b><small>${sub}</small>`, 'fund:type:' + index, 'fType')).join('')}</div>`,
        );
      case 'fNew':
      case 'fEdit':
        return editor(s);
      case 'fStyle':
        return style(s);
      case 'fTarget':
      case 'fEditGoal':
        return target(s);
      case 'fStart':
        return wrap(
          head('Starting money', 'fund:editor') +
            '<p>How would you like to start ' +
            esc(s.draft.name) +
            '?</p>' +
            box(
              opt(
                'coin',
                'Allocate existing money',
                'Use unallocated money in one account',
                'fund:initial:free',
                'gold',
              ) +
                (active(s).length
                  ? opt(
                      'swap',
                      'Move from another fund',
                      'Keep the money in the same account',
                      'fund:initial:other',
                      'sky',
                    )
                  : '') +
                opt('plus', 'Start at zero', 'Add money whenever you’re ready', 'fund:initial:zero'),
            ),
        );
      case 'fInfo':
        return wrap(
          head('Fund information', 'fDetail') +
            `<div class="aPreview">${mark(f)}${esc(f.name)}</div>` +
            box(
              line('Type', kinds[f.type][0]) +
                line('Balance', cash(s, balance(s, f))) +
                line('Held in', countText(count(s, f))) +
                line('Default fund', f.default ? 'Yes' : 'No') +
                line('Savings target', f.goal ? cash(s, f.goal) : 'None') +
                line('Notes', esc(f.notes) || 'None'),
            ),
          f.archived ? '' : foot(btn('Edit fund', 'fund:edit')),
        );
      case 'fOptions':
        return sheet(
          detail(s),
          `<h2>${esc(f.name)}</h2>` +
            opt('list', 'Fund information', 'Purpose and notes', 'fInfo', 'sky') +
            opt('edit', 'Edit fund', 'Name, type and appearance', 'fund:edit') +
            opt(
              'grow',
              f.goal ? 'Edit target' : 'Set a savings target',
              'Track your progress',
              'fund:goalDirect',
              'gold',
            ) +
            (!f.default ? opt('star', 'Make default', 'Suggest for new entries', 'fDefault', 'lilac') : '') +
            opt('ledger', 'View statement', 'All entries for this fund', 'fHistory') +
            opt('archive', 'Archive fund', 'Keep your history', 'fund:remove:archive', 'stone') +
            opt('bin', 'Delete fund', 'Only available for unused funds', 'fund:remove:delete', 'rose'),
          'fDetail',
        );
      case 'fAdd':
        return sheet(
          detail(s),
          '<h2>Add money</h2>' +
            opt(
              'coin',
              'Allocate existing money',
              'Use unallocated money in an account',
              'fund:begin:allocate',
              'gold',
            ) +
            opt('incoming', 'Record new money', 'Add money you’ve just received', 'fund:begin:deposit') +
            opt('swap', 'Move from another fund', 'Reassign money already set aside', 'fund:pull', 'sky'),
          'fDetail',
        );
      case 'fMove':
        return sheet(
          detail(s),
          '<h2>Move money</h2>' +
            opt(
              'swap',
              'Move to another fund',
              'Give the money a different purpose',
              'fund:begin:transfer',
              'sky',
            ) +
            opt('wallet', 'Change account', 'Keep the same fund', 'fund:begin:shift') +
            opt('open', 'Release money', 'Return to unallocated money', 'fund:begin:release', 'gold'),
          'fDetail',
        );
      case 'fPerson':
      case 'fPayee':
      case 'fImport':
      case 'fChoose':
      case 'fFrom':
      case 'fFree':
      case 'fPay':
      case 'fReceive':
      case 'fDestination':
      case 'fInitialAccount':
      case 'fReleaseAccount':
      case 'fReplace':
        return picker(s, id);
      case 'fContact':
        return wrap(
          head('Add a person', receiving(s) ? 'fPerson' : 'fPayee') +
            box(opt('address', 'Import from contacts', 'Choose a phone contact', 'fImport')) +
            field('Full name', 'contact', s.contact, 'Name') +
            field('Phone · Optional', 'phone', s.phone, '+237', 'tel') +
            (s.error ? msg(s.error, true) : ''),
          foot(btn('Save and select', 'fund:addContact')),
        );
      case 'fCategory':
        return form(s);
      case 'fSplit':
        return split(s);
      case 'fHistory':
        return statement(s);
      case 'fFilters':
        return sheet(
          statement(s),
          '<h2>Filter statement</h2><h3>Account</h3>' +
            '<div class="fChips">' +
            [null, ...accounts(s)]
              .map((a, i) =>
                btn(
                  a ? esc(a.name) : 'All',
                  'fund:byAccount:' + i,
                  (!a && !s.byAccount) || s.byAccount === a ? 'picked' : '',
                ),
              )
              .join('') +
            '</div>' +
            '<h3>Period</h3>' +
            ['All dates', 'December'].map((x) => check(x, s.period === x, 'fund:period:' + x)).join('') +
            '<h3>Entry type</h3>' +
            ['All', 'Allocation', 'Deposit', 'Expense', 'Transfer', 'Release']
              .map((x) => check(x, (s.activity || 'All') === x, 'fund:activity:' + x))
              .join('') +
            foot(btn('Show entries', 'fHistory')),
          'fHistory',
        );
      case 'fRecord':
      case 'fSplitRecord':
      case 'fReversed':
      case 'fLinked':
        return record(s);
      case 'fReverse':
      case 'fBlocked':
      case 'fOnly':
      case 'fDefault':
      case 'fUsed':
      case 'fArchive':
      case 'fRestore':
      case 'fRemaining':
      case 'fDelete':
        return confirm(s, id);
      case 'fDetail':
      case 'fOpen':
      case 'fSingle':
      case 'fZero':
      case 'fGoal':
      case 'fReached':
      case 'fRead':
        return detail(s);
      default:
        return overview(s);
    }
  }

  // A movement changes an allocation, an account balance, or both.
  function apply(s) {
    const { kind: k, a, b, amount: v, other, person } = s;
    if (isInitial(s)) {
      const d = s.draft;
      if (!active(s).length) d.default = true;
      if (d.default) s.list.forEach((x) => (x.default = false));
      d.id = s.list.length;
      s.list.push(d);
      s.f = d;
      if (!v) return;
    }
    const f = s.f;
    const linked = k === 'transfer' ? other : isInitial(s) ? s.source : null;
    const deltas = [];
    function change(account, fund, value, physical = 0) {
      account.parts[fund.id] = held(account, fund) + value;
      account.balance += physical;
      deltas.push({ account, fund, value, physical });
    }
    let remaining = v;
    accounts(s).forEach((acc, i) => {
      const part = s.split
        ? s.split[i] || 0
        : auto(s) || s.releaseAll
          ? Math.min(remaining, held(acc, f))
          : acc === a
            ? v
            : 0;
      if (!part) return;
      remaining -= part;
      if (k === 'transfer' || k === 'shift') {
        change(acc, f, -part, s.cross ? -part : 0);
        change(s.cross ? b : acc, k === 'shift' ? f : other, part, s.cross ? part : 0);
      } else {
        if (s.source) change(acc, s.source, -part);
        change(
          acc,
          f,
          outgoing(s) || k === 'release' ? -part : part,
          external(s) ? (outgoing(s) ? -part : part) : 0,
        );
      }
    });
    const dateText = date(s.date).replace(/ 20\d\d$/, '');
    const r = {
      date: dateText,
      account: new Set(deltas.map((d) => d.account)).size === 1 ? deltas[0]?.account : s.cross ? a : null,
      person,
      meta: isInitial(s) ? tx.clone() : s.meta,
      purposeType: external(s) ? (receiving(s) ? 'Income' : 'Expense') : '',
      note: s.note,
      deltas,
    };
    const name = person
      ? (receiving(s) ? 'From ' : 'To ') + person.name.split(' ')[0]
      : s.meta.category?.name || actions[k][4];
    const kind = {
      initial: 'Allocation',
      allocate: 'Allocation',
      spend: 'Expense',
      deposit: 'Deposit',
      release: 'Release',
      transfer: 'Transfer',
      shift: 'Transfer',
    }[k];
    r.kind = kind;
    r.name = linked ? (k === 'transfer' ? 'To ' : 'From ') + linked.name : name;
    r.value = ['transfer', 'spend', 'release', 'shift'].includes(k) ? -v : v;
    f.rows.unshift(r);
    if (!isInitial(s)) tx.remember(r, r.account?.name || f.name);
    if (linked || k === 'shift') {
      const dest = linked || f;
      const peer = {
        ...r,
        account: s.cross ? b : r.account,
        other: f,
        value: -r.value,
        name: (r.value < 0 ? 'From ' : 'To ') + (k === 'shift' ? a.name : f.name),
      };
      if (k === 'shift') {
        r.account = a;
        r.name = 'To ' + b.name;
      }
      r.other = dest;
      dest.rows.unshift(peer);
      peer.peer = r;
      r.peer = peer;
    }
    for (const d of deltas)
      if (d.physical)
        d.account.rows.unshift({
          name: d.fund.name,
          type: kind,
          value: d.physical,
          date: dateText,
          ico: d.fund.ico,
          fundRecord: r,
          fundId: f.id,
        });
    if (person)
      person.history.unshift([
        kind,
        r.value,
        dateText,
        (r.account?.name || 'Split payment') + ' · ' + f.name,
        r,
        f.id,
      ]);
  }
  function reverse(s) {
    const r = s.f.rows[s.record || 0];
    if (r.reversed) return 'fReversed';
    const changes = r.deltas || [
      {
        account: r.account,
        fund: s.f,
        value: r.value,
        physical: r.other || r.kind === 'Allocation' ? 0 : r.value,
      },
    ];
    if (!r.deltas && r.other)
      changes.push({ account: r.account, fund: r.other, value: -r.value, physical: 0 });
    if (
      changes.some(
        (d) =>
          d.account.archived ||
          d.fund.archived ||
          held(d.account, d.fund) < d.value ||
          d.account.balance < d.physical,
      )
    )
      return 'fBlocked';
    for (const a of new Set(changes.map((d) => d.account))) {
      const returned = sum(changes.filter((d) => d.account === a).map((d) => d.value - d.physical));
      if (free(a) + returned < 0) return 'fBlocked';
    }
    for (const d of changes) {
      d.account.parts[d.fund.id] -= d.value;
      d.account.balance -= d.physical;
      for (const x of d.account.rows)
        if (x.fundRecord === r || (r.peer && x.fundRecord === r.peer)) x.reversed = true;
    }
    r.reversed = true;
    if (r.meta) r.meta.excludeFromTotals = true;
    if (r.peer) r.peer.reversed = true;
    else if (r.other) {
      const peer = r.other.rows.find((x) => x.other === s.f && x.value === -r.value);
      if (peer) peer.reversed = true;
    }
    s.f.rows.unshift({
      name: 'Reversal',
      meta: r.meta,
      date: '17 Dec',
      value: -r.value,
      kind: 'Adjustment',
      account: r.account,
      note: s.reason,
      peopleEntry: true,
    });
    s.record = 0;
    return 'fHistory';
  }
  let live;
  function state(id, base, large) {
    const book = accountViews.workspace(base, large);
    if (mode === 'gallery' || !live || live.book !== book) {
      const sample = setup(book, people.workspace(base), id);
      if (mode === 'gallery') return sample;
      live = sample;
    }
    return live;
  }
  function view(id, demo) {
    const s = state(id, demo.base, demo.large);
    s.unit = demo.unit;
    return `<div class="pRoot acct funds">${screen(s, id)}</div>`;
  }
  function begin(s, kind) {
    const f = s.f;
    Object.assign(s, {
      kind,
      date: day,
      amount: 0,
      person: null,
      note: '',
      meta: tx.clone(),
      cross: kind === 'shift',
      manual: false,
      split: null,
      releaseAll: false,
      source: null,
      selectCurrent: false,
      quickPick: false,
      pulling: false,
    });
    const list = accounts(s);
    s.a = list.find((a) => available(s, a) > 0) || list[0];
    s.b = list.find((a) => a !== s.a);
    s.other = active(s).find((x) => x !== f);
    if (!s.a) return 'aType';
    if (kind === 'shift' && !s.b) return 'aOnly';
    if (kind === 'transfer' && !s.other) return 'fOnly';
    if (kind === 'allocate' && !maxAmount(s)) return 'fNoFree';
    return formId(s);
  }
  function route(to, inside) {
    if (!inside) {
      live = null;
      return to;
    }
    if (!has(current) && !has(to) && !to.startsWith('fund:')) return to;
    const s = state('funds', demo.base, demo.large);
    const f = s.f;
    s.error = '';
    s.quick = false;
    if (!has(current)) s.hidden = demo.hidden;
    if (current === 'fFrom' && s.pulling && to === 'fAdd') {
      s.f = s.other;
      s.pulling = false;
    }
    if (current === 'fFrom' && to === formId(s)) {
      s.selectCurrent = false;
      s.pulling = false;
    }
    if (to === 'quickAdd') {
      s.quick = true;
      return current;
    }
    if (
      to === 'fDeposit' &&
      (!has(current) ||
        ['funds', 'fExpanded', 'fFirst', 'fEmpty', 'fHidden', 'fLarge', 'fFull'].includes(current))
    ) {
      if (!active(s).length) return 'fEmpty';
      s.f = active(s)[0];
      begin(s, 'deposit');
      s.quickPick = true;
      s.selectCurrent = true;
      return 'fFrom';
    }
    if (['funds', 'fDetail', 'fSearch', 'fHistory'].includes(to)) {
      s.open = false;
      s.q = '';
      if (to === 'funds') s.filter = 'All';
      if (to === 'fHistory' && current !== 'fFilters') {
        s.period = 'All dates';
        s.activity = '';
        s.byAccount = null;
      }
    }
    if (to === 'fContact' && current !== 'fImport') {
      s.contact = '';
      s.phone = '';
    }
    if (!to.startsWith('fund:')) return to;
    const [, cmd, v] = to.split(':'),
      i = Number(v);
    const editId = s.editing ? 'fEdit' : 'fNew';
    const goalBack = s.goalDirect ? 'fDetail' : editId;
    switch (cmd) {
      case 'open':
        s.f = s.list[i];
        s.q = '';
        s.open = false;
        return 'fDetail';
      case 'hide':
        demo.hidden = s.hidden = !s.hidden;
        return current;
      case 'expand':
        s.open = !s.open;
        return current;
      case 'filter':
        s.filter = v;
        s.q = '';
        return 'funds';
      case 'new':
        s.editing = false;
        s.retype = false;
        return 'fType';
      case 'retype':
        s.retype = true;
        return 'fType';
      case 'type':
        if (s.retype) {
          if (s.draft.ico === kinds[s.draft.type][1]) s.draft.ico = kinds[i][1];
          s.draft.type = i;
        } else s.draft = fresh(i, '', s.list.length);
        return editId;
      case 'edit':
        s.editing = true;
        s.draft = { ...f };
        return 'fEdit';
      case 'editor':
        return editId;
      case 'toggle':
        s.draft.default = !s.draft.default;
        return current;
      case 'icon':
      case 'tint':
        s.draft[cmd === 'icon' ? 'ico' : 'tint'] = v;
        return current;
      case 'goal':
      case 'goalDirect': {
        s.goalDirect = cmd === 'goalDirect';
        const d = s.goalDirect ? f : s.draft;
        s.target = d.goal;
        s.deadline = d.deadline || '';
        return d.goal ? 'fEditGoal' : 'fTarget';
      }
      case 'goalBack':
        return goalBack;
      case 'setGoal':
      case 'removeGoal':
        if (cmd === 'setGoal' && !s.target) {
          s.error = 'Enter a target greater than zero.';
          return current;
        }
        Object.assign(
          s.goalDirect ? f : s.draft,
          cmd === 'setGoal' ? { goal: s.target, deadline: s.deadline } : { goal: 0, deadline: '' },
        );
        return goalBack;
      case 'saveDraft':
        if (!s.draft.name.trim()) {
          s.error = 'Give this fund a name.';
          return current;
        }
        if (s.editing) {
          if (s.draft.default) s.list.forEach((x) => (x.default = false));
          Object.assign(f, s.draft);
          return 'fDetail';
        }
        return 'fStart';
      case 'initial':
        begin(s, 'initial');
        if (v === 'other') {
          s.source = active(s)[0];
          return 'fFrom';
        }
        return v === 'zero' ? 'fCreateReview' : 'fInitial';
      case 'begin':
        return begin(s, v);
      case 'pull': {
        const dest = s.f;
        if (active(s).length < 2) return 'fOnly';
        s.f = active(s).find((x) => x !== dest);
        begin(s, 'transfer');
        s.other = dest;
        s.pulling = true;
        return 'fFrom';
      }
      case 'select':
        s.selectCurrent = true;
        return 'fFrom';
      case 'choose': {
        const x = s.list[i];
        if (current === 'fReplace') {
          s.list.forEach((y) => (y.default = y === x));
          return s.removing ? route('fund:remove:' + s.removing, true) : 'fDetail';
        }
        if (s.selectCurrent || s.pulling) {
          s.f = x;
          s.selectCurrent = false;
          s.quickPick = false;
          s.pulling = false;
        } else if (isInitial(s)) s.source = x;
        else s.other = x;
        if (s.f === s.other) s.other = active(s).find((y) => y !== s.f);
        s.split = null;
        if (!available(s, s.a)) s.a = accounts(s).find((a) => available(s, a) > 0) || s.a;
        return formId(s);
      }
      case 'account': {
        const a = accounts(s)[i];
        if (current === 'fDestination') s.b = a;
        else {
          s.a = a;
          s.split = null;
          s.releaseAll = false;
          if (s.kind === 'transfer') s.manual = true;
          if (s.b === a) s.b = accounts(s).find((x) => x !== a);
        }
        return formId(s);
      }
      case 'auto':
        s.manual = false;
        return formId(s);
      case 'releaseAll':
        s.releaseAll = true;
        s.amount = balance(s, f);
        return 'fRelease';
      case 'all':
        s.split = null;
        s.amount = maxAmount(s);
        return formId(s);
      case 'cross':
        if (!s.b) return 'aOnly';
        s.cross = !s.cross;
        s.manual = false;
        return formId(s);
      case 'clearPerson':
        s.person = null;
        return formId(s);
      case 'person':
        s.person = s.contacts.list[i];
        return formId(s);
      case 'addContact':
      case 'import': {
        if (cmd === 'addContact' && !s.contact?.trim()) {
          s.error = 'Enter a name.';
          return current;
        }
        const p = cmd === 'import' ? people.contacts[i] : { name: s.contact, phone: s.phone };
        s.person = s.contacts.list.find((x) => p.phone && p.phone === x.phone) || {
          ...p,
          history: [],
          net: 0,
        };
        if (!s.contacts.list.includes(s.person)) s.contacts.list.push(s.person);
        return formId(s);
      }
      case 'split': {
        let left = s.amount;
        s.split = accounts(s).map((a) => {
          const part = Math.min(left, available(s, a));
          left -= part;
          return part;
        });
        return 'fSplit';
      }
      case 'single':
        s.split = null;
        return 'fSpend';
      case 'useSplit':
        if (sum(s.split) !== s.amount || accounts(s).some((a, i) => s.split[i] > available(s, a))) {
          s.error = 'Match the payment total using the available amount in each account.';
          return current;
        }
        return 'fSpend';
      case 'review':
        if (!s.amount || !s.date) {
          s.error = 'Enter a positive amount and choose a date.';
          return formId(s);
        }
        if (
          s.split &&
          (sum(s.split) !== s.amount || accounts(s).some((a, i) => s.split[i] > available(s, a)))
        )
          return 'fSplit';
        if (!receiving(s) && !s.split && s.amount > maxAmount(s)) {
          if (outgoing(s)) return s.amount > balance(s, f) ? 'fLow' : 'fLimited';
          s.error = 'Only ' + cash(s, maxAmount(s)) + ' is available. Change the amount or source.';
          return formId(s);
        }
        return actions[s.kind][2];
      case 'apply':
        apply(s);
        return actions[s.kind][3];
      case 'record':
        s.record = i;
        return 'fRecord';
      case 'entry': {
        const [fundId, index] = v.split('-').map(Number);
        s.f = s.list[fundId];
        s.record = index;
        return 'fRecord';
      }
      case 'personHistory':
        s.contacts.person = f.rows[s.record || 0].person;
        return 'pHistory';
      case 'period':
        s.period = v;
        return current;
      case 'byAccount':
        s.byAccount = accounts(s)[i - 1];
        return current;
      case 'activity':
        s.activity = v === 'All' ? '' : v;
        return current;
      case 'reverse':
        return reverse(s);
      case 'default':
        s.list.forEach((x) => (x.default = x === f));
        return 'fDetail';
      case 'remove':
        s.removing = v;
        if (f.default && active(s).length > 1) return 'fReplace';
        if (balance(s, f)) return 'fRemaining';
        return v === 'archive' ? 'fArchive' : f.rows.length ? 'fUsed' : 'fDelete';
      case 'archive':
      case 'delete':
        f.default = false;
        f[cmd === 'archive' ? 'archived' : 'deleted'] = true;
        s.f = active(s)[0];
        s.filter = 'All';
        s.q = '';
        return 'funds';
      case 'restore':
        f.default = !active(s).length;
        f.archived = false;
        return 'fDetail';
    }
    return current;
  }
  function bind(phone) {
    const s = live,
      root = phone.querySelector('.aSheet') || phone.querySelector('.funds');
    const find = root.querySelector('input[type=search]');
    if (find)
      find.oninput = () => {
        const list = root.querySelector('.fPickList');
        if (list) {
          const buttons = [...list.querySelectorAll('button')];
          buttons.forEach(
            (x) => (x.hidden = !x.textContent.toLowerCase().includes(find.value.toLowerCase())),
          );
          list.querySelector('p').hidden = buttons.some((x) => !x.hidden);
        } else {
          s.q = find.value;
          if (current === 'fHistory') root.querySelector('.fResults').innerHTML = history(s, true);
          else root.querySelector('.aResults').innerHTML = cards(s);
        }
      };
    for (const input of root.querySelectorAll('[data-f]')) {
      const k = input.dataset.f,
        part = k.startsWith('part');
      const numeric = ['amount', 'target'].includes(k) || part;
      const fit = () =>
        input.style.setProperty('--valueSize', Math.floor(450 / Math.max(1, input.value.length)) + 'px');
      if (numeric) fit();
      if (numeric) input.onfocus = () => input.select();
      input.oninput = () => {
        const value = numeric ? Number(input.value.replace(/\D/g, '').slice(0, 13)) : input.value;
        if (numeric) {
          input.value = value ? num(value) : '';
          fit();
        }
        if (part) {
          s.split[Number(k.slice(4))] = value;
          root.querySelector('.fSum').textContent = cash(s, sum(s.split));
        } else if (k === 'notes' || k === 'name') s.draft[k] = value;
        else s[k] = value;
      };
    }
  }

  function peopleFunds(p) {
    const s = state('funds', p.base, demo.large);
    const a = accounts(s)[p.account];
    if (!a || !active(s).length) return null;
    return {
      s,
      a,
      f: s.list[p.fund],
      options: active(s).map((x) => ({
        id: x.id,
        ico: x.ico,
        tint: x.tint,
        name: x.name,
        value: held(a, x),
      })),
      free: free(a),
    };
  }
  function postPerson(p, e, n, date) {
    const data = peopleFunds(p);
    if (!data || !data.f) return;
    const { a, f } = data;
    const r = {
      name: e.name,
      kind: e.gift ? 'Gift' : 'Loan',
      account: a,
      person: p.person,
      value: n,
      date,
      note: p.note,
      meta: p.meta,
      purposeType: e.gift ? (e.incoming ? 'Income' : 'Expense') : '',
      peopleEntry: true,
    };
    a.parts[f.id] = held(a, f) + n;
    a.balance += n;
    f.rows.unshift(r);
    a.rows.unshift({ name: f.name, type: r.kind, value: n, date, ico: f.ico, fundRecord: r, fundId: f.id });
    return r;
  }
  function entryLink(fid, r) {
    if (mode === 'gallery' || !live || !r) return '';
    const idx = live.list[fid]?.rows.indexOf(r);
    return idx >= 0 ? 'fund:entry:' + fid + '-' + idx : '';
  }
  const ui = {
    head,
    wrap,
    box,
    sheet,
    line,
    row,
    opt,
    msg,
    blank,
    search,
    field,
    choice,
    check,
    moneyInput,
    esc,
    num,
    big,
    cash,
  };
  return { has, view, route, bind, mark, peopleFunds, postPerson, entryLink, ui, workspace: state };
})();
