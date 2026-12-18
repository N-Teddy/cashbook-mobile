// Template defaults and transaction drafts are separate objects in the preview.
const templates = (() => {
  const screens = {
    templates: 'Templates',
    tpEmpty: 'First template',
    tpFavorites: 'Favorites',
    tpSearch: 'Find a template',
    tpNothing: 'No matching templates',
    tpFilters: 'Filter and sort',
    tpNew: 'Choose a transaction type',
    tpIdeas: 'Suggested templates',
    tpExpense: 'Expense template',
    tpIncome: 'Income template',
    tpGift: 'Gift template',
    tpTransfer: 'Transfer template',
    tpAmount: 'Default or variable amount',
    tpAccount: 'Default account',
    tpFund: 'Choose a fund',
    tpPerson: 'Gift recipient',
    tpFocus: 'Collection behavior',
    tpSpecific: 'Specific collection',
    tpFrom: 'Save from a transaction',
    tpSaved: 'Template saved',
    tpChooser: 'Add a transaction',
    tpTab: 'Templates in the chooser',
    tpQuick: 'Quick confirmation',
    tpVariable: 'Enter amount each time',
    tpMissing: 'Choose account at entry',
    tpBoth: 'Amount and account needed',
    tpOnce: 'Edit this entry',
    tpKeep: 'Update saved defaults',
    tpReview: 'Review transaction',
    tpDone: 'Transaction recorded',
    tpDetail: 'Template details',
    tpMenu: 'Template options',
    tpEdit: 'Edit defaults',
    tpCopy: 'Duplicate template',
    tpHistory: 'Usage history',
    tpArchive: 'Archive confirmation',
    tpArchived: 'Archived templates',
    tpRestore: 'Restore template',
    tpFix: 'Review unavailable details',
    tpLow: 'Insufficient balance',
    tpFundLow: 'Insufficient fund balance',
    tpDuplicate: 'Possible duplicate',
    tpFocused: 'Using Focus Mode',
  };
  group('Templates');
  for (const [id, name] of Object.entries(screens)) page(id, name, '', 'app');
  const { head, wrap, box, row, choice, opt, sheet, field, search, line, moneyInput, blank, msg, esc, num } =
    fundViews.ui;
  const { action, close } = tx;
  const B = (label, fn, cls) => btn(label, action(fn), cls);
  const types = ['Expense', 'Income', 'Gift', 'Transfer'];
  const policies = ['Follow Focus Mode', 'Specific collection', 'No collection'];
  const day = '2026-12-17';
  const datestr = (value) =>
    new Date(value + 'T12:00').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  const cash = (n) => (tx.context().hidden ? '••••••' : num(n) + ' ' + tx.context().unit);
  const active = (x) => x && !x.archived;
  const accounts = () => store().book.list.filter(active);
  const available = (d) =>
    !d.account
      ? 0
      : d.fund
        ? d.account.parts[d.fund.id] || 0
        : d.account.balance - d.account.parts.reduce((a, v) => a + (v || 0), 0);
  const incoming = (d) => d.type === 'Income' || (d.type === 'Gift' && d.received);
  const kind = (d) => (d.type === 'Transfer' ? '' : incoming(d) ? 'Income' : 'Expense');
  const label = (d) => (d.type === 'Gift' ? (d.received ? 'Gift received' : 'Gift sent') : d.type);
  const stamp = (a) => (a ? accountStamp(a.icon, a.tint) : smallIcon('wallet', 'sky'));
  const copy = (t) => ({ ...t, meta: tx.clone(t.meta) });
  const mark = (t, size = 21) =>
    organize.markItem(
      t.meta.category || {
        ico: { Transfer: 'swap', Gift: 'gift', Income: 'incoming' }[t.type] || 'outgoing',
        color: incoming(t) ? '#197654' : '#7354A3',
      },
      size,
    );
  const amountText = (t) => (t.amount ? cash(t.amount) : 'Variable');
  const star = (on) => '<i class="tpStar ' + (on ? 'on' : '') + '">' + icon('star', 17) + '</i>';
  const fresh = (type = 'Expense') => ({
    name: '',
    type,
    account: null,
    to: null,
    fund: null,
    person: null,
    amount: 0,
    note: '',
    policy: type === 'Transfer' ? 2 : 0,
    meta: tx.clone(),
    uses: [],
    favorite: false,
  });
  function store() {
    const lib = tx.library();
    if (lib.templateStore) return lib.templateStore;
    const { base, large } = tx.context();
    const book = accountViews.workspace(base, large);
    const [mobile, cashAccount = mobile, bank = mobile] = book.list.filter(active);
    const contacts = people.workspace(base).list;
    function sample(name, type, amount, account, cat, favorite = false, n = 0, props = {}) {
      return {
        ...fresh(type),
        name,
        amount,
        account,
        favorite,
        meta: tx.labels(cat),
        uses: Array.from({ length: n }, (_, i) => ({
          date: 16 - i + ' Dec 2026',
          amount: amount || [8300, 14000, 7200][i % 3],
          account,
        })),
        ...props,
      };
    }
    const list =
      base === 'home'
        ? []
        : [
            sample('Transport', 'Expense', 500, cashAccount, 'Transportation', true, 7),
            sample('Breakfast', 'Expense', 1500, mobile, 'Coffee', true, 5),
            sample('Groceries', 'Expense', 0, mobile, 'Groceries', false, 3),
            sample('Monthly rent', 'Expense', 150000, bank, 'Housing & Rent', false, 1, { policy: 2 }),
            sample('Salary', 'Income', 350000, bank, 'Salary', false, 1, { policy: 2 }),
            sample('Support Clara', 'Gift', 0, mobile, 'Gifts', false, 1, { person: contacts[2] }),
            sample('Cash withdrawal', 'Transfer', 50000, mobile, null, false, 1, { to: cashAccount }),
            sample('Monthly internet', 'Expense', 15000, null, 'Internet', false, 1, { policy: 2 }),
            sample('Electricity', 'Expense', 0, null, 'Utilities'),
            sample('Office lunch', 'Expense', 2000, cashAccount, 'Food & Dining', false, 2, {
              archived: true,
            }),
          ];
    if (list.length) {
      list[1].meta.place = lib.places.find((p) => p.name === 'La Terrasse');
      list[2].meta.tags = tx.labels(null, 'Family').tags;
    }
    return (lib.templateStore = { list, book, contacts });
  }
  const session = () => ({
    screen: 'list',
    modal: '',
    q: '',
    type: 'All',
    sort: 'Recent',
    favorite: false,
    back: stackIds.at(-1) === 'tools' ? 'tools' : goHome,
  });
  const show = (s, screen) => Object.assign(s, { screen, modal: '', error: '', q: '' });
  const goTo = (s, id) => action(() => show(s, id));
  const overlay = (s, id) => action(() => (s.modal = id));
  const dismiss = (s) => {
    s.modal = '';
    s.error = '';
    s.pendingAmount = null;
  };
  const back = (s) => (s.exit ? action(s.exit) : s.back);
  const chips = (items, value, set) =>
    '<div class="pChips">' +
    items.map((x) => B(esc(x), () => set(x), value === x ? 'picked' : '')).join('') +
    '</div>';
  const toggle = (text, sub, on, fn) =>
    B(
      '<span>' + text + '<small>' + sub + '</small></span><i class="toggle ' + (on ? 'on' : '') + '"></i>',
      fn,
      'tpToggle',
    );
  const frequent = () =>
    store()
      .list.filter((t) => active(t) && (t.uses.length || t.favorite))
      .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.uses.length - a.uses.length)
      .slice(0, 3);
  const description = (t) => label(t) + ' · ' + (t.account ? esc(t.account.name) : 'Choose account');
  const title = (t) =>
    `<div class="tpTitle">${mark(t, 23)}<span>${esc(t.name)}<small>${description(t)}</small></span></div>`;
  function item(s, t, compact = false) {
    const menu = () => {
      s.t = t;
      s.modal = 'tpMenu';
    };
    return `<div class="tpItem">${B(mark(t, 19) + '<span>' + esc(t.name) + '<small>' + description(t) + '</small></span><b>' + amountText(t) + '</b>', () => (t.archived ? detail(s, t) : use(s, t)), 'tpMain')}${compact ? '' : round('dotsMore', 'Options for ' + esc(t.name), action(menu))}</div>`;
  }
  const emptyArt = `<svg class="tpArt" viewBox="0 0 280 180" aria-hidden="true">
    <path fill="#d7e8d3" d="M22 125C-1 61 83 21 153 25s129 56 104 106-214 49-235-6Z"/>
    <g transform="rotate(-16 99 108)"><rect x="54" y="34" width="105" height="125" rx="17" fill="#e8ae59"/><rect x="64" y="45" width="86" height="98" rx="11" fill="#ffdeb1"/></g>
    <g transform="rotate(9 154 90)"><rect x="99" y="12" width="114" height="147" rx="17" fill="#24604b"/><rect x="99" y="8" width="114" height="147" rx="17" fill="#fffcf1" stroke="#305648" stroke-width="2"/>
    <rect x="112" y="22" width="86" height="40" rx="10" fill="#c7e8ce"/><circle cx="131" cy="42" r="12" fill="#27644c"/><path stroke="#fff7e8" stroke-width="3" d="M124 42h14m-7-7v14"/><path stroke="#5c9278" stroke-width="5" stroke-linecap="round" d="M153 38h29m-29 9h17M118 81h70m-70 15h45m-45 15h55"/>
    <path fill="#277256" d="M116 126h57v14h-57z"/></g><circle cx="207" cy="131" r="30" fill="#fac361"/><path fill="none" stroke="#325749" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="m194 132 9 8 17-20"/><path fill="#eda947" d="m42 33 4-13 4 13 13 4-13 4-4 13-4-13-13-4zm197 10 3-9 3 9 9 3-9 3-3 9-3-9-9-3z"/></svg>`;
  const ideas = ['Transport', 'Breakfast', 'Lunch', 'Rent', 'Internet', 'Salary'];
  function suggestions(s, n = 6) {
    return (
      '<div class="tpIdeas">' +
      ideas
        .slice(0, n)
        .map((name, i) => {
          const t = fresh(i === 5 ? 'Income' : 'Expense');
          t.name = name;
          t.meta = tx.labels(
            ['Transportation', 'Coffee', 'Food & Dining', 'Housing & Rent', 'Internet', 'Salary'][i],
          );
          if (i >= 3) t.policy = 2;
          return B(mark(t) + name, () => edit(s, t, 'new'), 'tpIdea');
        })
        .join('') +
      '</div>'
    );
  }
  function list(s) {
    const archived = s.screen === 'archived',
      picker = s.screen === 'picker';
    const filtered = s.screen === 'search';
    const top = head(
      archived
        ? 'Archived templates'
        : picker
          ? 'Choose template'
          : filtered
            ? 'Find a template'
            : 'Templates',
      archived || filtered ? goTo(s, 'list') : back(s),
      archived || picker
        ? ''
        : (filtered ? '' : round('search', 'Search templates', goTo(s, 'search'))) +
            round('sliders', 'Filter templates', overlay(s, 'tpFilters')),
    );
    const source = store().list.filter((t) => !!t.archived === archived);
    const add = foot(btn(icon('plus', 19) + 'New template', goTo(s, 'new')));
    if (!source.length && !archived)
      return wrap(
        top +
          emptyArt +
          '<div class="tpEmpty"><h1>Save your everyday entries</h1><p>Set up a transaction once. Next time, review the details and record it in a few taps.</p></div>' +
          sectionLine('Try a suggestion') +
          suggestions(s, 3),
        foot(
          btn('Create your first template', goTo(s, 'new')),
          store().list.length ? btn('Archived templates', goTo(s, 'archived'), 'link') : '',
        ),
      );
    const controls = archived
      ? ''
      : (picker || filtered ? search('Search templates', s.q) : '') +
        (s.entry ? '' : chips(['All', ...types], s.type, (v) => (s.type = v)));
    const items = source.filter(
      (t) =>
        archived ||
        ((s.type === 'All' || s.type === t.type) &&
          (!s.favorite || t.favorite) &&
          (!s.account || s.account === t.account) &&
          (!s.category || s.category === t.meta.category) &&
          t.name.toLowerCase().includes(s.q.trim().toLowerCase())),
    );
    if (s.sort === 'Name') items.sort((a, b) => a.name.localeCompare(b.name));
    if (s.sort === 'Most used') items.sort((a, b) => b.uses.length - a.uses.length);
    const favorites = !picker && !filtered && !archived && !s.favorite ? items.filter((t) => t.favorite) : [];
    const favoriteCards = favorites.length
      ? sectionLine(
          'Favorites',
          'See all',
          action(() => (s.favorite = true)),
        ) +
        '<div class="tpRail">' +
        favorites
          .map((t) =>
            B(
              `<div>${mark(t, 21)}${star(true)}</div><span>${esc(t.name)}</span><b>${amountText(t)}</b><small>${esc(t.account?.name || 'Choose account')}</small>`,
              () => use(s, t),
              'tpCard',
            ),
          )
          .join('') +
        '</div>'
      : '';
    const reset = () =>
      Object.assign(s, { favorite: false, account: null, category: null, type: 'All', q: '' });
    const filters =
      !archived && (s.favorite || s.account || s.category)
        ? B(
            esc(
              [s.favorite ? 'Favorites' : '', s.account?.name, s.category?.name].filter(Boolean).join(' · '),
            ) + icon('close', 15),
            reset,
            'plChip',
          )
        : '';
    return wrap(
      top +
        controls +
        filters +
        favoriteCards +
        (items.length
          ? sectionLine(
              archived ? 'Archived' : filtered ? 'Results' : s.favorite ? 'Favorites' : 'All templates',
            ) + box(items.map((t) => item(s, t, picker)).join(''))
          : blank(
              'search',
              archived ? 'No archived templates' : 'No templates found',
              archived ? 'Templates you archive will appear here.' : 'Try another name or clear the filters.',
            ) + (archived ? '' : B('Clear filters', reset, 'link'))) +
        (!archived && !picker ? btn('Archived templates', goTo(s, 'archived'), 'link') : ''),
      archived || picker ? '' : add,
    );
  }
  function quick(choices) {
    const openPicker = () => {
      const s = { ...session(), exit: close, screen: 'tab' };
      tx.open(() => draw(s));
    };
    const recent = frequent();
    const s = { ...session(), exit: close, screen: 'quick' };
    return (
      '<div class="tpChooser"><h2>Add a transaction</h2><div class="oSegment"><button class="selected" aria-pressed="true">New transaction</button>' +
      B('Templates', openPicker, '') +
      '</div>' +
      choices +
      (recent.length
        ? sectionLine('Frequently used', 'View all', action(openPicker)) +
          box(recent.map((t) => item(s, t, true)).join(''))
        : '') +
      '</div>'
    );
  }
  function tab(s) {
    const exit = s.exit ? action(close) : 'quickAdd';
    const items = store().list.filter(
      (t) => active(t) && t.name.toLowerCase().includes(s.q.trim().toLowerCase()),
    );
    const content =
      '<div class="tpChooser tpTab"><h2>Add a transaction</h2><div class="oSegment">' +
      btn('New transaction', exit, '') +
      '<button class="selected" aria-pressed="true">Templates</button></div>' +
      search('Search templates', s.q) +
      (items.length
        ? box(items.map((t) => item(s, t, true)).join(''))
        : blank('list', 'No templates here', 'Try another name or create a template.')) +
      btn('Manage templates', 'templates', 'link') +
      '</div>';
    return sheet(
      '<div class="surface">' + homeSurface(tx.context()) + '</div>',
      content,
      s.exit ? action(close) : goHome,
    );
  }
  function detail(s, t) {
    s.t = t;
    show(s, 'detail');
  }
  function edit(s, t, task) {
    s.task = task;
    s.returnTo = s.screen;
    s.t = t;
    s.d = copy(t);
    if (task === 'copy')
      Object.assign(s.d, { name: t.name + ' copy', favorite: false, uses: [], archived: false });
    show(s, 'form');
  }
  function save(s) {
    const d = s.d;
    d.name = d.name.trim();
    if (!d.name) {
      s.error = 'Give your template a name.';
      return;
    }
    if (d.type === 'Transfer' && d.account && d.to === d.account) {
      s.error = 'Choose two different accounts.';
      return;
    }
    if (d.meta.collection) d.policy = 1;
    if (d.policy === 1 && !d.meta.collection) {
      s.error = 'Choose a collection or change the collection setting.';
      return;
    }
    if (s.task === 'edit') Object.assign(s.t, copy(d));
    else {
      s.t = copy(d);
      store().list.unshift(s.t);
    }
    show(s, 'saved');
  }
  function resolve(d) {
    if (d.policy === 0) collections.inherit(d.meta);
    if (d.policy === 2) d.meta.collection = null;
    if (!d.account && accounts().length === 1) d.account = accounts()[0];
  }
  function use(s, t) {
    s.t = t;
    s.d = copy(t);
    s.d.date = day;
    s.update = false;
    s.error = '';
    resolve(s.d);
    s.origin = s.screen;
    if (s.entry) {
      if (!s.d.amount) s.d.amount = s.entry.amount;
      s.d.date = s.entry.date;
      if (s.entry.startCollection) s.d.meta.collection = s.entry.startCollection;
      if (s.entry.startPlace) s.d.meta.place = s.entry.startPlace;
      show(s, problems(s.d).length ? 'fix' : 'entry');
      return;
    }
    if (s.screen === 'quick') tx.open(() => draw(s));
    if (problems(s.d).length) show(s, 'fix');
    else if (!ready(s.d)) show(s, 'entry');
    else if (low(s.d)) show(s, 'low');
    else s.modal = 'tpQuick';
  }
  function problems(d) {
    const issues = [];
    for (const k of ['account', 'to', 'person', 'fund'])
      if (d[k]?.archived)
        issues.push([k, d[k].name, 'Archived ' + ({ to: 'account', person: 'person' }[k] || k)]);
    for (const k of ['place', 'category', 'collection']) {
      const x = d.meta[k];
      if (x && (x.archived || x.hidden || (k === 'collection' && x.status !== 'Active')))
        issues.push([k, x.name, k === 'collection' ? 'Collection unavailable' : 'Unavailable ' + k]);
    }
    for (const tag of d.meta.tags) if (tag.archived) issues.push(['tag', tag.name, 'Archived tag']);
    return issues;
  }
  const ready = (d) =>
    d.amount > 0 &&
    d.account &&
    d.date &&
    (d.type !== 'Transfer' || (d.to && d.to !== d.account)) &&
    (d.type !== 'Gift' || d.person);
  const low = (d) => !incoming(d) && d.amount > available(d);
  function draftBack(s) {
    if (s.origin === 'quick' && s.exit) close();
    else show(s, s.origin === 'quick' ? 'list' : s.origin || 'list');
  }
  function validate(s) {
    const d = s.d;
    if (problems(d).length) {
      show(s, 'fix');
      return;
    }
    if (!ready(d)) {
      s.error = !d.amount
        ? 'Enter an amount above zero.'
        : !d.account
          ? 'Choose an account.'
          : !d.date
            ? 'Choose a date.'
            : d.type === 'Gift'
              ? 'Choose a person.'
              : 'Choose a different destination account.';
      return;
    }
    if (low(d)) {
      show(s, 'low');
      return;
    }
    show(s, 'review');
  }
  function record(s, confirmed = false) {
    const d = s.d,
      t = s.t;
    if (
      !confirmed &&
      t.uses.some(
        (u) =>
          u.account === d.account &&
          u.amount === d.amount &&
          u.date === datestr(d.date) &&
          Date.now() - u.time < 120000,
      )
    ) {
      s.modal = 'tpDuplicate';
      return;
    }
    const value = incoming(d) ? d.amount : -d.amount;
    const r = {
      name: d.name,
      value,
      account: d.account,
      date: datestr(d.date),
      note: d.note,
      meta: tx.clone(d.meta),
      purposeType: kind(d),
      type: d.type,
      ico: d.meta.category?.ico || 'wallet',
      person: d.person,
      fund: d.fund,
      other: d.to?.name,
      kind: label(d),
    };
    d.account.balance += value;
    d.account.rows.unshift(r);
    if (d.type === 'Transfer') {
      d.to.balance -= value;
      d.to.rows.unshift({ ...r, account: d.to, value: -value, other: d.account.name });
    }
    if (d.fund) {
      d.account.parts[d.fund.id] = (d.account.parts[d.fund.id] || 0) + value;
      d.fund.rows.unshift({ ...r, kind: incoming(d) ? 'Deposit' : 'Expense' });
    }
    if (d.person) d.person.history.unshift([label(d), value, r.date, d.account.name, null, null, r]);
    tx.remember(r, d.account.name);
    t.uses.unshift({ date: r.date, time: Date.now(), amount: d.amount, account: d.account, r });
    if (s.update) {
      const changes = copy(d);
      delete changes.date;
      if (
        d.meta.manualCollection ||
        (changes.meta.collection !== t.meta.collection &&
          changes.meta.collection !== tx.library().collectionBook.focus)
      )
        changes.policy = changes.meta.collection ? 1 : 2;
      if (changes.policy !== 1) changes.meta.collection = null;
      Object.assign(t, changes);
    }
    const list = store().list;
    if (list.includes(t)) {
      list.splice(list.indexOf(t), 1);
      list.unshift(t);
    }
    s.record = r;
    show(s, 'done');
  }

  function fields(s, setup) {
    const d = s.d,
      transfer = d.type === 'Transfer',
      gift = d.type === 'Gift';
    const choose = (name, key, mark, text, sub = '') =>
      choice(
        name,
        mark,
        text,
        action(() => {
          s.modal = key;
          s.query = '';
        }),
        sub,
      );
    const amountField = setup
      ? choose(
          'Amount',
          'tpAmount',
          smallIcon('coin', 'gold'),
          d.amount ? cash(d.amount) : 'Enter amount each time',
        )
      : moneyInput({ ...d, unit: tx.context().unit });
    const accountChoice = (name, key) =>
      choose(
        name,
        key,
        stamp(d[key]),
        esc(d[key]?.name || (setup ? 'Ask me each time' : 'Choose account')),
        d[key] && !setup ? cash(d[key].balance) + ' balance' : '',
      );
    const split = gift
      ? '<div class="oSegment">' +
        ['I gave', 'I received']
          .map((text, i) =>
            B(
              text,
              () => {
                d.received = !!i;
                if (d.meta.category?.purpose !== 'Both') d.meta.category = null;
              },
              !!d.received === !!i ? 'selected' : '',
            ),
          )
          .join('') +
        '</div>'
      : '';
    const person = gift
      ? choose(
          d.received ? 'From' : 'To',
          'person',
          d.person ? people.avatar(d.person) : smallIcon('user', 'mint'),
          esc(d.person?.name || (setup ? 'Ask me each time' : 'Choose a person')),
        )
      : '';
    const from = accountChoice(
      incoming(d) ? 'Receive in' : transfer ? 'From account' : 'Pay from',
      'account',
    );
    const funding = transfer
      ? accountChoice('To account', 'to')
      : choose(
          'Fund · Optional',
          'fund',
          d.fund ? fundViews.mark(d.fund) : smallIcon('coin', 'mint'),
          esc(d.fund?.name || 'Unallocated'),
          d.account && !incoming(d) ? cash(available(d)) + ' available' : '',
        );
    const behavior = setup
      ? choose(
          'Collection',
          'tpFocus',
          smallIcon(d.policy === 0 ? 'focus' : 'folder', 'lilac'),
          esc(d.meta.collection?.name || policies[d.policy]),
        )
      : undefined;
    return (
      split +
      amountField +
      person +
      from +
      funding +
      tx.fields(d.meta, kind(d), false, false, behavior) +
      (setup ? '' : field('Date', 'date', d.date, '', 'date')) +
      field('Note · Optional', 'note', d.note, 'Add a note')
    );
  }
  function form(s) {
    const d = s.d,
      setup = s.screen === 'form';
    const heading = setup
      ? { edit: 'Edit template', copy: 'Duplicate template', from: 'Save as template' }[s.task] ||
        d.type + ' template'
      : !d.amount || !d.account
        ? 'Complete transaction'
        : 'Edit transaction';
    const backTo = action(() => {
      if (!setup) draftBack(s);
      else if (s.task === 'from' && s.exit) close();
      else show(s, s.returnTo || 'list');
    });
    return wrap(
      head(heading, backTo) +
        (setup ? field('Template name', 'name', d.name, 'e.g. Morning transport') : title(d)) +
        (s.task === 'from' && setup
          ? '<small>Choose which details to reuse. The original transaction stays unchanged.</small>'
          : '') +
        fields(s, setup) +
        (setup
          ? toggle('Add to favorites', 'Show in your shortcuts', d.favorite, () => (d.favorite = !d.favorite))
          : ''),
      foot(
        s.error && !s.modal ? msg(s.error, true) : '',
        setup ? '' : updateSwitch(s),
        B(setup ? (s.task === 'edit' ? 'Save changes' : 'Save template') : 'Review transaction', () =>
          setup ? save(s) : validate(s),
        ),
      ),
      'aForm',
    );
  }
  const updateSwitch = (s) =>
    toggle(
      'Update saved template too',
      'Use these details next time',
      s.update,
      () => (s.update = !s.update),
    );
  const lines = (d, setup = false) => {
    const transfer = d.type === 'Transfer';
    const account = d.account ? esc(d.account.name) : 'Ask each time';
    return (
      line(incoming(d) ? 'Receive in' : transfer ? 'From' : 'Pay from', account) +
      (transfer ? line('To', esc(d.to?.name || 'Ask each time')) : '') +
      (d.person ? line(d.received ? 'From' : 'To', esc(d.person.name)) : '') +
      (d.fund ? line('Fund', esc(d.fund.name)) : '') +
      tx.summary(d.meta) +
      (setup && !d.meta.collection ? line('Collection', policies[d.policy]) : '') +
      (d.note ? line('Note', esc(d.note)) : '') +
      (!setup && d.date ? line('Date', d.date === day ? 'Today' : datestr(d.date)) : '')
    );
  };
  const after = (d) =>
    line('Balance after', cash(d.account.balance + (incoming(d) ? d.amount : -d.amount))) +
    (d.fund ? line('Fund in this account', cash(available(d) + (incoming(d) ? d.amount : -d.amount))) : '') +
    (d.to ? line('Destination after', cash(d.to.balance + d.amount)) : '');
  const submit = (s) => B('Record ' + s.d.type.toLowerCase(), () => record(s));
  function receipt(s) {
    const d = s.d,
      done = s.screen === 'done';
    return wrap(
      (done ? '' : head('Review transaction', goTo(s, 'entry'))) +
        `<div class="fReceipt">${done ? badge('check') : mark(d, 26)}<h2>${done ? d.type + ' recorded' : esc(d.name)}</h2><h1>${cash(d.amount)}</h1><small>${done ? esc(d.name) : label(d)}</small></div>` +
        box(lines(d) + (done ? '' : after(d))) +
        (s.update
          ? '<div class="plSaved">' +
            icon('check', 17) +
            (done ? 'Saved template updated' : 'The saved template will also change') +
            '</div>'
          : ''),
      done
        ? foot(
            B('View transaction', () => tx.receipt(s.record)),
            s.exit ? btn('Home', goHome, 'link') : btn('Back to templates', goTo(s, 'list'), 'link'),
          )
        : foot(submit(s), btn('Edit details', goTo(s, 'entry'), 'link')),
    );
  }
  function about(s) {
    const t = s.t,
      saved = s.screen === 'saved',
      previous = t.archived ? 'archived' : 'list';
    return wrap(
      (saved
        ? ''
        : head(
            'Template details',
            goTo(s, previous),
            round('dotsMore', 'Template options', overlay(s, 'tpMenu')),
          )) +
        `<div class="fReceipt">${saved ? badge('check') : mark(t, 28)}<h2>${saved ? (s.task === 'edit' ? 'Changes saved' : 'Template saved') : esc(t.name)}</h2><h1>${amountText(t)}</h1><small>${saved ? esc(t.name) + ' · ' : ''}${label(t)}${t.archived ? ' · Archived' : ''}</small></div>` +
        box(lines(t, true)) +
        (saved
          ? '<p class="tpHint">Saving a template leaves your balances unchanged.</p>'
          : sectionLine('Usage history', 'View all', goTo(s, 'history')) +
            box(line('Times used', t.uses.length) + line('Last used', t.uses[0]?.date || 'Never'))),
      foot(
        t.archived ? btn('Restore template', overlay(s, 'tpRestore')) : B('Use template', () => use(s, t)),
        s.exit
          ? B('Back to transaction', close, 'link')
          : saved
            ? btn('Back to templates', goTo(s, 'list'), 'link')
            : t.archived
              ? ''
              : B('Edit template', () => edit(s, t, 'edit'), 'link'),
      ),
    );
  }
  function history(s) {
    const t = s.t;
    return wrap(
      head('Usage history', goTo(s, 'detail')) +
        title(t) +
        sectionLine(t.uses.length + ' recorded') +
        (t.uses.length
          ? box(
              t.uses
                .map((u) =>
                  B(
                    smallIcon(incoming(t) ? 'incoming' : 'outgoing', incoming(t) ? 'mint' : 'gold') +
                      `<span>${esc(u.date)}<small>${esc(u.account?.name)}</small></span><b class="pValue">${cash(u.amount)}</b>`,
                    () =>
                      tx.receipt(
                        u.r || {
                          name: t.name,
                          account: u.account,
                          date: u.date,
                          value: u.amount * (incoming(t) ? 1 : -1),
                          purposeType: kind(t),
                          meta: tx.clone(t.meta),
                        },
                      ),
                    'pRow',
                  ),
                )
                .join(''),
            )
          : blank('ledger', 'No entries yet', 'Transactions recorded from this template will appear here.')),
    );
  }
  function correction(s) {
    const d = s.d,
      fix = s.screen === 'fix';
    function clear(k, name) {
      if (k === 'tag') d.meta.tags = d.meta.tags.filter((t) => t.name !== name);
      else if (['place', 'collection', 'category'].includes(k)) d.meta[k] = null;
      else d[k] = null;
      if (!problems(d).length) show(s, 'entry');
    }
    return wrap(
      head(
        fix ? 'Review template details' : 'Insufficient balance',
        action(() => draftBack(s)),
      ) +
        title(d) +
        (fix
          ? '<p>Some saved details are unavailable. Remove them or choose replacements for this transaction.</p>' +
            box(
              problems(d)
                .map(([k, name, text]) =>
                  row(
                    smallIcon('warn', 'gold'),
                    esc(name),
                    text,
                    action(() => clear(k, name)),
                    '<span class="tpRemove">Remove</span>',
                  ),
                )
                .join(''),
            )
          : '<p>This amount exceeds the money available ' +
            (d.fund ? 'in ' + esc(d.fund.name) + ' on ' : 'on ') +
            esc(d.account.name) +
            '.</p>' +
            box(
              line('Amount', cash(d.amount)) +
                line('Available', cash(available(d))) +
                line('Short by', cash(d.amount - available(d))),
            ) +
            sectionLine('Choose another source') +
            box(
              opt('wallet', 'Change account', '', overlay(s, 'account')) +
                (d.fund ? opt('coin', 'Change fund', '', overlay(s, 'fund'), 'gold') : ''),
            )) +
        updateSwitch(s),
      foot(btn('Edit transaction', goTo(s, 'entry'))),
    );
  }
  function picker(s) {
    const d = s.d,
      key = s.modal;
    const selecting = key === 'category' || key === 'filterAccount';
    const category = key === 'category',
      person = key === 'person',
      fund = key === 'fund',
      collection = key === 'tpSpecific';
    const list = category
      ? tx.library().categories.filter(active)
      : person
        ? store().contacts.filter(active)
        : fund
          ? fundViews.workspace('funds', tx.context().base, tx.context().large).list.filter(active)
          : collection
            ? tx.library().collectionBook.list.filter((c) => active(c) && c.status === 'Active')
            : accounts().filter((a) => key !== 'to' || d.account !== a);
    const options = list.filter((x) => x.name.toLowerCase().includes((s.query || '').trim().toLowerCase()));
    const choose = (x) => {
      if (selecting) {
        s[category ? 'category' : 'account'] = x;
        s.modal = 'tpFilters';
      } else {
        if (collection) {
          d.meta.collection = x;
          d.policy = 1;
        } else d[key] = x;
        if (key === 'account' && d.to === x) d.to = null;
        dismiss(s);
        if (s.screen === 'low') show(s, 'entry');
      }
      s.query = '';
    };
    const thumb = (x) =>
      category
        ? organize.markItem(x)
        : person
          ? people.avatar(x)
          : fund
            ? fundViews.mark(x)
            : collection
              ? smallIcon('folder', 'lilac')
              : stamp(x);
    const selected = selecting
      ? category
        ? s.category
        : s.account
      : collection
        ? d.meta.collection
        : d[key];
    const heading = category
      ? 'Choose category'
      : person
        ? 'Choose person'
        : fund
          ? 'Choose fund'
          : collection
            ? 'Choose collection'
            : key === 'to'
              ? 'Destination account'
              : 'Choose account';
    const backAction = action(() => {
      s.query = '';
      s.modal = selecting ? 'tpFilters' : collection ? 'tpFocus' : '';
    });
    const unset = selecting
      ? 'All ' + (category ? 'categories' : 'accounts')
      : fund
        ? 'Unallocated'
        : s.screen === 'form' && !collection
          ? 'Ask me each time'
          : '';
    const sub = (x) =>
      person
        ? esc(x.relation)
        : fund
          ? d.account
            ? cash(d.account.parts[x.id] || 0) + ' in ' + esc(d.account.name)
            : ''
          : category
            ? x.purpose
            : collection
              ? 'Active'
              : cash(x.balance) + ' balance';
    return wrap(
      head(heading, backAction) +
        search('Search', s.query) +
        (unset
          ? box(
              row(
                smallIcon(fund ? 'wallet' : 'list', 'mint'),
                unset,
                '',
                action(() => choose(null)),
                !selected ? icon('check', 18) : '',
              ),
            )
          : '') +
        sectionLine('Available') +
        (options.length
          ? box(
              options
                .map((x) =>
                  row(
                    thumb(x),
                    esc(x.name),
                    sub(x),
                    action(() => choose(x)),
                    icon(selected === x ? 'check' : 'next', 17),
                  ),
                )
                .join(''),
            )
          : blank('search', 'No options available', 'Try another search or add one in the app.')),
      !accounts().length ? foot(btn('Add account', 'aType')) : '',
    );
  }
  function tray(s) {
    const { modal: id, t, d } = s;
    const cancel = B(
      'Cancel',
      () => {
        if (s.screen === 'quick') close();
        else dismiss(s);
      },
      'link',
    );
    if (id === 'tpFilters')
      return (
        '<h2>Filter templates</h2><h3>Sort by</h3>' +
        chips(['Recent', 'Most used', 'Name'], s.sort, (v) => (s.sort = v)) +
        toggle('Favorites only', 'Show starred templates', s.favorite, () => (s.favorite = !s.favorite)) +
        opt('wallet', 'Account', esc(s.account?.name || 'All accounts'), overlay(s, 'filterAccount')) +
        opt('grid', 'Category', esc(s.category?.name || 'All categories'), overlay(s, 'category'), 'sky') +
        foot(
          B('Show templates', () => dismiss(s)),
          B(
            'Reset filters',
            () =>
              Object.assign(s, {
                sort: 'Recent',
                account: null,
                category: null,
                favorite: false,
                type: 'All',
                modal: '',
              }),
            'link',
          ),
        )
      );
    if (id === 'tpMenu')
      return (
        title(t) +
        opt(
          'play',
          'Use template',
          '',
          action(() => use(s, t)),
        ) +
        opt(
          'list',
          'Template details',
          '',
          action(() => detail(s, t)),
          'sky',
        ) +
        opt(
          'edit',
          'Edit template',
          '',
          action(() => edit(s, t, 'edit')),
        ) +
        opt(
          'star',
          t.favorite ? 'Remove from favorites' : 'Add to favorites',
          '',
          action(() => {
            t.favorite = !t.favorite;
            dismiss(s);
          }),
          'gold',
        ) +
        opt(
          'repeatCopy',
          'Duplicate template',
          '',
          action(() => edit(s, t, 'copy')),
          'lilac',
        ) +
        opt('clock', 'Usage history', '', goTo(s, 'history'), 'sky') +
        opt('archive', 'Archive template', '', overlay(s, 'tpArchive'), 'rose') +
        cancel
      );
    if (id === 'tpArchive' || id === 'tpRestore') {
      const archive = id === 'tpArchive';
      return (
        smallIcon('archive', archive ? 'gold' : 'mint') +
        '<h2>' +
        (archive ? 'Archive' : 'Restore') +
        ' ' +
        esc(t.name) +
        '?</h2><p>' +
        (archive
          ? 'It will disappear from your shortcuts. Past transactions stay in your history.'
          : 'You can use and edit this template again.') +
        '</p>' +
        foot(
          B(archive ? 'Archive template' : 'Restore template', () => {
            t.archived = archive;
            show(s, archive ? 'list' : 'detail');
          }),
          cancel,
        )
      );
    }
    if (id === 'tpAmount')
      return (
        '<h2>Default amount</h2><p>You can change the amount before recording.</p>' +
        moneyInput({ amount: s.pendingAmount ?? d.amount, unit: tx.context().unit }) +
        foot(
          B('Use this amount', () => {
            if (s.pendingAmount ?? d.amount) {
              d.amount = s.pendingAmount ?? d.amount;
              dismiss(s);
            } else s.error = 'Enter an amount or choose to ask each time.';
          }),
          B(
            'Enter amount each time',
            () => {
              d.amount = 0;
              dismiss(s);
            },
            'link',
          ),
        ) +
        (s.error ? msg(s.error, true) : '')
      );
    if (id === 'tpFocus')
      return (
        '<h2>Collection behavior</h2>' +
        policies
          .map((v, i) =>
            row(
              smallIcon(['focus', 'folder', 'close'][i], ['mint', 'lilac', 'stone'][i]),
              v,
              [
                'Use the active focus when recording',
                'Always suggest one collection',
                'Ignore Focus Mode for this template',
              ][i],
              action(() => {
                if (i === 1) s.modal = 'tpSpecific';
                else {
                  d.policy = i;
                  d.meta.collection = null;
                  dismiss(s);
                }
              }),
              icon(d.policy === i ? 'check' : 'next', 18),
            ),
          )
          .join('') +
        cancel
      );
    if (id === 'tpDuplicate')
      return (
        smallIcon('warn', 'gold') +
        '<h2>Already recorded?</h2><p>You just recorded ' +
        esc(t.name) +
        ' for ' +
        cash(d.amount) +
        ' from ' +
        esc(d.account.name) +
        '.</p>' +
        foot(
          B('Record again', () => record(s, true)),
          B('View previous transaction', () => tx.receipt(t.uses[0].r), 'secondary'),
          cancel,
        )
      );
    return (
      `<div class="tpConfirm">${mark(d, 26)}<h2>${esc(d.name)}</h2><h1>${cash(d.amount)}</h1></div>` +
      box(lines(d) + after(d)) +
      foot(submit(s), btn('Edit details', goTo(s, 'entry'), 'link'))
    );
  }

  function create(s) {
    const icons = ['outgoing', 'incoming', 'gift', 'swap'];
    const ideasOnly = s.screen === 'ideas';
    return wrap(
      head(ideasOnly ? 'Suggested templates' : 'New template', goTo(s, ideasOnly ? 'new' : 'list')) +
        (ideasOnly
          ? '<p>Pick a starting point. You can change every detail before saving.</p>'
          : sectionLine('Transaction type') +
            box(
              types
                .map((type, i) =>
                  opt(
                    icons[i],
                    type,
                    [
                      'Money you spend',
                      'Money you receive',
                      'Give or receive a gift',
                      'Move money between accounts',
                    ][i],
                    action(() => edit(s, fresh(type), 'new')),
                    ['gold', 'mint', 'rose', 'sky'][i],
                  ),
                )
                .join(''),
            ) +
            sectionLine('Suggestions', 'View all', goTo(s, 'ideas'))) +
        suggestions(s, ideasOnly ? 6 : 3),
    );
  }
  let formState;
  function draw(s) {
    formState = s;
    const page = () => {
      if (['account', 'to', 'person', 'fund', 'tpSpecific', 'filterAccount', 'category'].includes(s.modal))
        return picker(s);
      const main = () => {
        switch (s.screen) {
          case 'tab':
            return s.modal ? '<div class="surface">' + homeSurface(tx.context()) + '</div>' : tab(s);
          case 'quick':
            return '<div class="surface">' + homeSurface(tx.context()) + '</div>';
          case 'new':
          case 'ideas':
            return create(s);
          case 'form':
          case 'entry':
            return form(s);
          case 'done':
          case 'review':
            return receipt(s);
          case 'detail':
          case 'saved':
            return about(s);
          case 'history':
            return history(s);
          case 'fix':
          case 'low':
            return correction(s);
          default:
            return list(s);
        }
      };
      const html = main();
      return s.modal
        ? sheet(
            html,
            tray(s),
            action(() => {
              if (s.screen === 'quick' && s.exit) close();
              else if (s.screen === 'quick') show(s, 'list');
              else dismiss(s);
            }),
          )
        : html;
    };
    return `<div class="pRoot acct funds txScreen tpRoot" data-screen="${s.screen}">${page()}</div>`;
  }
  function bind(phone) {
    const s = formState;
    const input = phone.querySelector('.tpRoot .pFind input');
    if (input)
      input.oninput = () => {
        s[s.modal ? 'query' : 'q'] = input.value;
        const pos = input.selectionStart;
        render();
        const next = main.querySelector('.tpRoot .pFind input');
        next.focus();
        next.setSelectionRange(pos, pos);
      };
    for (const el of phone.querySelectorAll('.tpRoot [data-f]')) {
      const k = el.dataset.f;
      if (k === 'amount') el.onfocus = () => el.select();
      el.oninput = () => {
        if (k === 'amount') {
          const amount = Number(el.value.replace(/\D/g, '').slice(0, 13));
          if (s.modal === 'tpAmount') s.pendingAmount = amount;
          else s.d.amount = amount;
          el.value = amount ? num(amount) : '';
          el.style.setProperty('--valueSize', Math.floor(440 / Math.max(1, el.value.length)) + 'px');
        } else s.d[k] = el.value;
      };
    }
  }
  function fromRecord(r, type) {
    const t = fresh(type);
    const name = r.account?.name || r.account || r.origin;
    t.account = accounts().find((a) => a.name === name);
    t.name = r.name || r.kind || type;
    t.amount = Math.abs(r.value);
    t.meta = tx.clone(r.meta);
    t.note = r.note || '';
    if (t.meta.collection === tx.library().collectionBook.focus) t.meta.collection = null;
    if (t.meta.collection) t.policy = 1;
    if (type === 'Transfer') {
      const other = accounts().find((a) => a.name === r.other);
      if (r.value > 0) {
        t.to = t.account;
        t.account = other;
      } else t.to = other;
    }
    if (type === 'Gift') {
      t.person = r.person;
      t.received = r.value > 0;
    }
    t.fund = r.fund || null;
    return t;
  }
  function saveLink(r, k) {
    const type =
      r.type === 'Transfer'
        ? 'Transfer'
        : r.type === 'Gift' || r.kind === 'Gift' || r.name?.startsWith('Gift ')
          ? 'Gift'
          : k;
    if (!types.includes(type) || r.shared || r.split) return '';
    return B(
      icon('list', 16) + 'Save as template',
      () => {
        const s = { ...session(), exit: close };
        edit(s, fromRecord(r, type), 'from');
        tx.open(() => draw(s));
      },
      'link tpSaveLink',
    );
  }
  function useLink(entry) {
    return B(
      'Use template',
      () => {
        const s = { ...session(), screen: 'picker', type: entry.kind, entry, exit: close };
        tx.open(() => draw(s));
      },
      'link',
    );
  }
  function setup(id) {
    const s = session(),
      { list, book } = store();
    const [ride, coffee, groceries, rent, salary, gift, transfer, internet, electricity, archived] = list;
    s.t = ride;
    if (id === 'tpEmpty') {
      list.length = 0;
      return s;
    }
    if (id === 'tpFavorites') s.favorite = true;
    if (id === 'tpFilters') {
      s.modal = id;
      s.sort = 'Most used';
    }
    if (['tpSearch', 'tpNothing'].includes(id)) {
      s.screen = 'search';
      s.q = id === 'tpSearch' ? 'rent' : 'Laundry';
    }
    if (id === 'tpNew') s.screen = 'new';
    if (id === 'tpIdeas') s.screen = 'ideas';
    if (id === 'tpTab') s.screen = 'tab';
    if (id === 'tpDetail') detail(s, ride);
    if (id === 'tpMenu') s.modal = id;
    if (id === 'tpHistory') s.screen = 'history';
    if (id === 'tpArchived') s.screen = 'archived';
    if (id === 'tpArchive' || id === 'tpRestore') {
      detail(s, id === 'tpArchive' ? ride : archived);
      s.modal = id;
    }
    const forms = {
      tpExpense: coffee,
      tpIncome: salary,
      tpGift: gift,
      tpTransfer: transfer,
      tpAmount: ride,
      tpAccount: coffee,
      tpFund: rent,
      tpPerson: gift,
      tpFocus: coffee,
      tpSpecific: coffee,
      tpFrom: groceries,
      tpEdit: ride,
      tpCopy: ride,
      tpSaved: ride,
    };
    if (forms[id]) {
      edit(s, forms[id], { tpFrom: 'from', tpEdit: 'edit', tpCopy: 'copy' }[id] || 'new');
      if (id === 'tpFrom') {
        s.d.amount = 15000;
        s.d.name = 'Market groceries';
      }
      if (id === 'tpSaved') s.screen = 'saved';
      s.modal =
        {
          tpAccount: 'account',
          tpAmount: 'tpAmount',
          tpFund: 'fund',
          tpPerson: 'person',
          tpFocus: 'tpFocus',
          tpSpecific: 'tpSpecific',
        }[id] || '';
    }
    const scenarios = {
      tpQuick: ride,
      tpVariable: groceries,
      tpMissing: internet,
      tpBoth: electricity,
      tpOnce: coffee,
      tpKeep: coffee,
      tpReview: groceries,
      tpDone: ride,
      tpFix: coffee,
      tpLow: rent,
      tpFundLow: rent,
      tpDuplicate: ride,
      tpFocused: coffee,
    };
    if (scenarios[id]) {
      if (id === 'tpFocused') tx.library().collectionBook.focus = tx.library().collectionBook.list[0];
      use(s, scenarios[id]);
      show(s, 'entry');
      if (id === 'tpQuick') {
        s.screen = 'list';
        s.modal = 'tpQuick';
      }
      if (id === 'tpOnce' || id === 'tpKeep') {
        s.d.amount = 2500;
        s.update = id === 'tpKeep';
      }
      if (id === 'tpReview') {
        s.d.amount = 12500;
        s.screen = 'review';
      }
      if (id === 'tpDone') record(s);
      if (id === 'tpFix') {
        s.d.account = book.list.find((a) => a.archived);
        s.d.meta.collection = tx.library().collectionBook.list.find((c) => c.status === 'Closed');
        s.screen = 'fix';
      }
      if (id === 'tpLow' || id === 'tpFundLow') {
        s.d.account = book.list[0];
        s.d.amount = 200000;
        if (id === 'tpFundLow') s.d.fund = fundViews.workspace('funds', tx.context().base, false).list[0];
        s.screen = 'low';
      }
      if (id === 'tpDuplicate') {
        s.screen = 'review';
        s.modal = 'tpDuplicate';
        ride.uses.unshift({
          date: datestr(day),
          time: Date.now(),
          amount: ride.amount,
          account: ride.account,
          r: { ...ride, value: -ride.amount, date: datestr(day), purposeType: 'Expense' },
        });
      }
    }
    return s;
  }
  function view(id) {
    if (id === 'tpChooser') return appView('quickAdd', tx.context());
    return draw((tx.library().templatePage ??= setup(id)));
  }
  return { has: (id) => Object.hasOwn(screens, id), view, quick, bind, saveLink, useLink };
})();
