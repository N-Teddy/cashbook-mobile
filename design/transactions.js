// Local review examples. Pickers keep the underlying module and its draft mounted in the preview state.
const tx = (() => {
  const screens = {
    txExpense: 'Expense · Optional details',
    txFilled: 'Expense · Categorized',
    txOnly: 'Transfer · Tags only',
    txIncome: 'Income',
    txIncomePicker: 'Income categories',
    txExpensePicker: 'Expense categories',
    txCreated: 'Category created during entry',
    txTags: 'Multiple tags',
    txQuick: 'Quick-create a tag',
    txReview: 'Review transaction',
    txDetails: 'Transaction details',
    txEdit: 'Edit details',
    txFilters: 'Category and tag filters',
    txFiltered: 'Filtered history',
    txUncategorized: 'Uncategorized entries',
    txHistory: 'Transaction history',
    txSaved: 'Transaction recorded',
  };
  group('Transaction Components');
  for (const [id, name] of Object.entries(screens)) page(id, name, '', 'app');
  const has = (id) => Object.hasOwn(screens, id) || Object.hasOwn(places.examples, id) || Object.hasOwn(collections.examples, id);
  const { head, wrap, box, line, field, moneyInput, esc, num, blank, msg } = fundViews.ui;
  const { markItem } = organize;
  let state,
    lib,
    example,
    pick,
    actions = [],
    layers = [],
    scroll = 0;
  const libraries = new Map();
  function begin(context) {
    state = context;
    actions = [];
    if (mode === 'gallery') {
      lib = null;
      example = null;
      layers = [];
      pick = null;
    } else lib = libraries.get(state.base);
  }
  function library() {
    if (!lib) {
      const { categories, tags, records } = organize.sample('categories', state.base);
      lib = { categories, tags, records, sources: new WeakMap() };
      places.seed(lib, state.base);
      collections.seed(lib, state.base);
      if (mode === 'view') libraries.set(state.base, lib);
    }
    return lib;
  }
  function homeEntry(ico, name, account, amount, date) {
    const store = library();
    store.home ??= new Map();
    if (!store.home.has(name)) {
      const category = {
        basket: 'Groceries',
        cart: 'Groceries',
        bag: 'Freelance',
        wallet: 'Salary',
        car: 'Transportation',
        home: 'Utilities',
        user: 'Family support',
      }[ico];
      const meta = labels(category, ico === 'bag' ? 'Business' : 'Personal');
      const value = Number(amount.replace(/[+,]/g, '').replace('−', '-'));
      const r = {
        name,
        account,
        date,
        value,
        meta,
        purposeType: ico === 'swap' ? '' : value > 0 ? 'Income' : 'Expense',
      };
      store.home.set(name, r);
    }
    return store.home.get(name);
  }
  function labels(category, ...tags) {
    const data = library();
    return {
      category: data.categories.find((x) => x.name === category) || null,
      tags: data.tags.filter((x) => tags.includes(x.name)),
    };
  }
  const clone = (m) => ({ category: m?.category || null, tags: [...(m?.tags || [])], place: m?.place || null, collection: m?.collection || null });
  const action = (fn) => 'tx:' + (actions.push(fn) - 1);
  const button = (label, fn, cls) => btn(label, action(fn), cls);
  const close = () => layers.pop();
  const under = () => main.querySelector('.phone .pBody,.phone .homeScroll');
  function compose(html) {
    if (!layers.length && !pick) return html;
    const body = layers.length ? layers.at(-1)() : html;
    if (!pick) return body;
    const s = pick.session;
    return (
      '<div class="pRoot organize txPicker">' +
      (s.screen === 'picker' ? organize.picker(s, body) : organize.surface(s)) +
      '</div>'
    );
  }
  function handle(to) {
    if (!to.startsWith('tx:') && !(pick && to.startsWith('org:'))) return false;
    const screen = () => main.querySelector('.coRoot,.tpRoot')?.dataset.screen;
    const previousScreen = screen();
    if (!pick && !layers.length) scroll = under()?.scrollTop || 0;
    if (pick && to.startsWith('org:')) {
      const { session: s, target } = pick;
      const [, cmd, arg] = to.split(':');
      if (cmd === 'entry') pick = null;
      else {
        s.screen = organize.change(s, cmd, arg);
        if (s.screen === 'entry') {
          Object.assign(target, clone(s.entry));
          if (target.category) target.noCategory = false;
          if (target.tags.length) target.noTags = false;
          pick = null;
        }
      }
    } else actions[Number(to.slice(3))]();
    render();
    if (!pick && !layers.length && under() && (!previousScreen || !screen() || previousScreen === screen())) under().scrollTop = scroll;
    return true;
  }
  function navigate(to, inside) {
    if (inside && to === 'templates' && lib) lib.templatePage = null;
    layers = [];
    pick = null;
    if (!inside) {
      libraries.clear();
      example = null;
      lib = null;
    } else if (has(to) && (!has(current) || lib?.startPlace || lib?.startCollection)) example = null;
  }
  function picker(target, kind, category, filtering = false, q = '') {
    const s = {
      ...organize.sample(category ? 'catpicker' : 'tagpicker', state.base),
      ...library(),
      q,
      filtering,
      screen: 'picker',
      category,
      selected: [...target.tags],
      entry: { ...clone(target), value: kind === 'Income' ? 1 : -1 },
    };
    pick = { session: s, target };
  }
  function tag(x, fn, remove = false) {
    const content = `<span style="--accent:${x.color}">${icon('hashtag', 14)}${esc(x.name)}${remove ? icon('close', 14) : ''}</span>`;
    return fn ? button(content, fn, 'oChip') : `<span class="oChip">${content}</span>`;
  }
  function fields(m, kind = '', filtering = false, inherit = false, collectionControl) {
    if (inherit) collections.inherit(m);
    const x = m.category;
    const choose = button(
      (x
        ? markItem(x, 20) + esc(x.name)
        : icon('grid', 19) + (filtering ? 'All categories' : 'Choose category')) + icon('next', 17),
      () => picker(m, kind, true, filtering),
      'oEntryField',
    );
    const chips = m.tags.map((t) => tag(t, () => (m.tags = m.tags.filter((x) => x !== t)), true)).join('');
    const add = button(
      icon('plus', 16) + (m.tags.length ? '' : filtering ? 'Choose tags' : 'Add tags'),
      () => picker(m, kind, false, filtering),
      'oMore',
    );
    return `<div class="txFields">${collectionControl ?? collections.field(m, filtering)}${kind ? '<div class="field">Category' + (filtering ? '' : ' · Optional') + choose + '</div>' : ''}
    ${x && (x.archived || x.hidden) ? '<small>This category is archived or hidden. Keep it here or choose another.</small>' : ''}
    <div class="field">Tags${filtering ? '' : ' · Optional'}<div class="oCloud">${chips}${add}</div></div>
    ${places.field(m, filtering, !kind)}</div>`;
  }
  const data = (r) => r.fundRecord || r;
  function matches(r, filter) {
    if (!filter) return true;
    const m = data(r).meta || clone();
    return (
      (!filter.category || filter.category === m.category) &&
      (!filter.place || filter.place === m.place) &&
      (!filter.collection || filter.collection === m.collection) &&
      (!filter.noCategory || (!m.category && !!data(r).purposeType)) &&
      (!filter.noTags || !m.tags.length) &&
      filter.tags.every((t) => m.tags.includes(t))
    );
  }
  function trail(r) {
    const m = data(r).meta;
    if (!m) return '';
    const rest = m.tags.length - 2;
    const chips =
      m.tags
        .slice(0, 2)
        .map((t) => tag(t))
        .join('') + (rest > 0 ? '+' + rest : '');
    return (
      (m.category ? '<small class="txCategory">' + esc(m.category.name) + '</small>' : '') +
      (m.place ? '<small class="plTrail">' + icon('place', 13) + esc(m.place.name) + '</small>' : '') +
      (m.collection ? '<small class="plTrail">' + icon('folder', 13) + esc(m.collection.name) + '</small>' : '') +
      (chips ? '<span class="txMini">' + chips + '</span>' : '')
    );
  }
  const root = (body) => '<div class="pRoot acct funds txScreen">' + body + '</div>';
  const money = (v) => (state.hidden ? '••••••' : num(v) + ' ' + state.unit);
  function summary(m, interactive = false, prefix = '') {
    if (!m) return '';
    const x = m.category;
    const category = x ? markItem(x, 16) + esc(x.name) : '';
    const open = (item) => () => {
      if (typeof interactive === 'object') indexEntry(interactive);
      related(item);
    };
    return (
      (x
        ? `<div class="pLine txSummary"><span>${prefix}Category</span>${interactive ? button(category, open(x), 'txChoice') : '<b class="txChoice">' + category + '</b>'}</div>`
        : '') +
      (m.tags.length
        ? `<div class="pLine txSummary"><span>${prefix}Tags</span><div class="txMini">${m.tags.map((t) => tag(t, interactive ? open(t) : null)).join('')}</div></div>`
        : '') +
      places.summary(m.place, interactive, prefix) + collections.summary(m.collection, interactive, prefix)
    );
  }
  function indexEntry(r) {
    if (!library().records.includes(r.meta))
      remember(r, r.account?.name || r.account || r.origin || 'Transaction', r.shared);
  }
  function edit(r, kind) {
    const m = clone(r.meta);
    m.editing = true;
    let note = r.note || '';
    layers.push(() =>
      root(
        wrap(
          head('Edit details', action(close)) +
            `<div class="aStatement">${smallIcon('ledger', 'sky')}<span class="fName">${esc(r.name || r.kind || 'Transaction')}<small>${esc(r.date || '')}</small></span><b>${money(r.value)}</b></div>` +
            fields(m, kind) +
            `<label class="field">Note · Optional<input class="box" data-tx-note value="${esc(note)}" placeholder="Add a note" maxlength="100"></label>` +
            msg('The amount and balances will stay the same.'),
          foot(
            button('Save changes', () => {
              Object.assign((r.meta ??= clone()), clone(m));
              r.note = note;
              indexEntry(r);
              close();
            }),
            button('Cancel', close, 'link'),
          ),
          'aForm',
        ),
      ),
    );
    layers.at(-1).onNote = (v) => (note = v);
  }
  function details(r, kind = r.purposeType, locked = false) {
    return (
      summary(r.meta, r) +
      (!locked && !r.reversed
        ? button(icon('edit', 16) + 'Edit details', () => edit(r, kind), 'link txEdit') + templates.saveLink(r,kind)
        : '')
    );
  }
  function receipt(r) {
    layers.push(() =>
      root(
        wrap(
          head('Transaction details', action(close)) +
            `<div class="fReceipt">${r.meta?.category ? markItem(r.meta.category, 26) : smallIcon('ledger', 'sky')}<h2>${esc(r.name || r.purpose || r.kind)}</h2><h1>${money(r.value)}</h1></div>` +
            box(
              line('Account', esc(r.account?.name || r.account || '—')) +
                line('Date', esc(r.date)) +
                (r.note ? line('Note', esc(r.note)) : '') +
                details(r),
            ),
        ),
      ),
    );
  }
  function related(item) {
    layers.push(() => {
      const rows = library().records.filter((r) => (item.ico ? r.category === item : r.tags.includes(item)));
      return root(
        wrap(
          head(item.ico ? 'Category history' : 'Tag history', action(close)) +
            `<div class="aStatement">${markItem(item)}<span class="fName">${esc(item.name)}<small>${rows.length} linked entries</small></span></div>` +
            (rows.length
              ? box(
                  rows
                    .map((r) =>
                      button(
                        `<span>${esc(r.label)}<small>${esc(r.date)} · ${esc(r.account)}</small></span><span class="pValue">${money(r.value)}</span>`,
                        () =>
                          receipt(
                            library().sources.get(r) || {
                              name: r.label,
                              value: r.value,
                              date: r.date,
                              account: r.account,
                              meta: r,
                              purposeType: r.purposeType ?? (r.value > 0 ? 'Income' : 'Expense'),
                            },
                          ),
                        'pRow',
                      ),
                    )
                    .join(''),
                )
              : blank('ledger', 'No other entries', 'New entries will appear here.')),
        ),
      );
    });
  }
  function remember(r, account, shared = false) {
    if (mode !== 'view' || !r.meta) return;
    const m = r.meta;
    Object.assign(m, {
      label: r.name || r.purpose || r.kind,
      account,
      date: r.date,
      value: shared && r.kind !== 'Contribution' ? -r.value : r.value,
      excludeFromTotals: shared || !r.purposeType || r.reversed,
      purposeType: r.purposeType || '',
    });
    library().sources.set(m, r);
    if (!library().records.includes(m)) library().records.unshift(m);
  }
  function filters(s) {
    const f = s.labelsFilter;
    const names = f
      ? [
          f.category?.name,
          f.place?.name,
          f.collection?.name,
          ...f.tags.map((t) => '#' + t.name),
          f.noCategory ? 'Uncategorized' : '',
          f.noTags ? 'No tags' : '',
        ].filter(Boolean)
      : [];
    return `<div class="txFilter">${button(icon('sliders', 16) + esc(names.join(' · ') || 'Collection, category, tags & place'), () => filterPage(s), 'link')}${names.length ? button('Clear', () => (s.labelsFilter = null), 'link') : ''}</div>`;
  }
  function filterPage(s) {
    const m = { ...clone(), ...s.labelsFilter };
    const toggle = (key, label, reset) =>
      button(
        label + (m[key] ? icon('check', 18) : '<i></i>'),
        () => {
          m[key] = !m[key];
          if (m[key]) reset();
        },
        'aFilterChoice',
      );
    layers.push(() =>
      root(
        wrap(
          head('Filter transactions', action(close)) +
            '<p>Narrow your history by collection, category, tags or place.</p>' +
            fields(m, 'All', true) +
            (m.tags.length > 1 ? '<small>Entries must have all selected tags.</small>' : '') +
            sectionLine('Missing details') +
            box(
              toggle('noCategory', 'Uncategorized transactions', () => (m.category = null)) +
                toggle('noTags', 'Transactions without tags', () => (m.tags = [])),
            ),
          foot(
            button('Show entries', () => {
              s.labelsFilter = m;
              close();
            }),
            button(
              'Reset filters',
              () => {
                s.labelsFilter = null;
                close();
              },
              'link',
            ),
          ),
          'aForm',
        ),
      ),
    );
  }
  function bind() {
    const phone = main.querySelector('.phone');
    if (phone.querySelector('.coRoot')) {
      collections.bind(phone);
      return true;
    }
    if (phone.querySelector('.plRoot')) {
      places.bind(phone);
      return true;
    }
    if (pick) {
      organize.bind(phone, pick.session);
      return true;
    }
    if (phone.querySelector('.tpRoot')) {
      templates.bind(phone);
      return true;
    }
    if (layers.length) {
      const input = phone.querySelector('[data-tx-note]');
      if (input) input.oninput = () => layers.at(-1).onNote(input.value);
      return true;
    }
    if (!has(current) || current === 'txOnly') return false;
    for (const input of phone.querySelectorAll('[data-f]')) {
      const key = input.dataset.f;
      if (key === 'amount') input.onfocus = () => input.select();
      input.oninput = () => {
        if (key === 'amount') {
          example.amount = Number(input.value.replace(/\D/g, '').slice(0, 13));
          input.value = example.amount ? num(example.amount) : '';
          input.style.setProperty('--valueSize', Math.floor(440 / Math.max(1, input.value.length)) + 'px');
        } else example[key] = input.value;
      };
    }
    return true;
  }

  function setup(id, preview) {
    const income = id.startsWith('txIncome');
    const kind = income ? 'Income' : 'Expense';
    const rows = library().records.map((m) => ({
      meta: m,
      name: m.label,
      value: m.value,
      account: m.account,
      date: m.date,
      purposeType: m.purposeType ?? (m.value > 0 ? 'Income' : 'Expense'),
    }));
    const unlabeled = {
      name: 'Fruit at the market',
      account: 'Cash',
      date: '16 Dec',
      value: -6000,
      purposeType: 'Expense',
      meta: clone(),
    };
    rows.splice(1, 0, unlabeled);
    const book = accountViews.workspace(state.base, state.large);
    const a =
      book.entryAccount ||
      book.list.find((a) => !a.archived && a.default) ||
      book.list.find((a) => !a.archived);
    const back = book.entryAccount ? 'aDetail' : goHome;
    book.entryAccount = null;
    const m = income ? labels('Freelance', 'Business') : labels('Food & Dining', 'Family', 'Weekend');
    if (id === 'txCreated') {
      m.category = { name: 'Pet care', ico: 'health', color: '#BB466A', purpose: 'Expense' };
      library().categories.unshift(m.category);
    }
    const r = {
      name: income ? 'Client payment' : id === 'txCreated' ? 'Vet visit' : 'Dinner at the beach',
      value: income ? 85000 : -25000,
      account: a,
      date: '17 Dec',
      note: '',
      purposeType: kind,
      meta: m,
    };
    if (id !== 'txExpense' && id !== 'txIncome' && !preview) rows.unshift(r);
    if (id === 'txHistory' && library().home) rows.unshift(...library().home.values());
    const empty = ['txExpense', 'txIncome'].includes(id);
    const s = {
      unit: state.unit,
      kind,
      rows,
      record: r,
      book,
      back,
      account: a,
      amount: empty ? 0 : Math.abs(r.value),
      note: empty ? '' : r.name,
      date: '2026-12-17',
      meta: empty ? clone() : m,
    };
    if (id === 'txFiltered' || id === 'txFilters') s.labelsFilter = labels(null, 'Family');
    if (id === 'txUncategorized') s.labelsFilter = { ...clone(), noCategory: true };
    if (library().startPlace && empty) {
      s.startPlace = s.meta.place = library().startPlace;
      s.back = 'places';
      library().startPlace = null;
    }
    if (empty) {
      if (library().startCollection) {
        s.startCollection = s.meta.collection = library().startCollection;
        s.back = 'collections';
        library().startCollection = null;
      } else collections.inherit(s.meta);
    }
    if (Object.hasOwn(collections.examples, preview)) collections.prepare(preview, s);
    else if (preview) places.prepare(preview, s);
    if (id === 'txFilters') filterPage(s);
    if (id === 'txEdit') edit(r, kind);
    if (id.endsWith('Picker')) picker(s.meta, kind, true);
    if (id === 'txTags' || id === 'txQuick')
      picker(s.meta, kind, false, false, id === 'txQuick' ? 'Kribi trip' : '');
    return s;
  }
  function view(id) {
    if (id === 'txOnly') return accountViews.view('aTransfer', state);

    const preview = Object.hasOwn(places.examples, id) || Object.hasOwn(collections.examples, id) ? id : '';
    if (preview) id = places.examples[id] || collections.examples[id];
    const s = (example ??= setup(id, preview));
    if (id === 'txFilters' || id === 'txHistory' || id === 'txFiltered' || id === 'txUncategorized') {
      const rows = s.rows.filter((r) => matches(r, s.labelsFilter));
      return root(
        wrap(
          head('Transaction history', goHome) +
            filters(s) +
            sectionLine(rows.length === 1 ? '1 entry' : rows.length + ' entries') +
            (rows.length
              ? box(
                  rows
                    .map((r) =>
                      button(
                        (r.meta.category ? markItem(r.meta.category) : smallIcon('ledger', 'sky')) +
                          `<span>${esc(r.name)}<small>${esc(r.date)} · ${esc(r.account.name || r.account)}</small>${trail(r)}</span><span class="pValue ${r.value > 0 ? 'pGreen' : ''}">${r.value > 0 ? '+' : '−'}${money(r.value)}</span>`,
                        () => receipt(r),
                        'pRow',
                      ),
                    )
                    .join(''),
                )
              : blank('search', 'No matching entries', 'Clear a filter to see more entries.')),
        ),
      );
    }
    const incoming = s.kind === 'Income',
      label = s.kind.toLowerCase(),
      r = s.record;
    if (id === 'txReview' || id === 'txDetails' || id === 'txEdit' || id === 'txSaved') {
      const review = id === 'txReview',
        done = id === 'txSaved';
      return root(
        wrap(
          (done
            ? ''
            : head(
                review ? 'Review ' + label : 'Transaction details',
                review ? (incoming ? 'txIncome' : 'txFilled') : 'txHistory',
              )) +
            `<div class="fReceipt">${done ? badge('check') : r.meta.category ? markItem(r.meta.category, 27) : smallIcon(incoming ? 'incoming' : 'outgoing', 'mint')}<h2>${done ? s.kind + ' recorded' : esc(r.name)}</h2><h1>${money(r.value)}</h1></div>` +
            box(
              line('Account', esc(r.account.name)) +
                line('Date', r.date) +
                (r.note ? line('Note', esc(r.note)) : '') +
                (review || done ? summary(r.meta) : details(r)),
            ),
          review
            ? foot(
                btn('Record ' + label, 'txSaved'),
                link('Edit ' + label, incoming ? 'txIncome' : 'txFilled'),
              )
            : done
              ? foot(btn('View details', 'txDetails'), templates.saveLink(r, s.kind), s.startCollection ? link('Back to collection','collections') : s.startPlace ? link('Back to place', 'places') : link('Home', goHome))
              : '',
        ),
      );
    }
    if (!s.account)
      return root(
        wrap(
          head('Record ' + label, goHome) + msg('Add an account to record a transaction.'),
          foot(btn('Add account', 'aType')),
        ),
      );
    const chooseAccount = () =>
      layers.push(() =>
        root(
          wrap(
            head('Choose account', action(close)) +
              box(
                s.book.list
                  .filter((a) => !a.archived)
                  .map((a) =>
                    button(
                      accountStamp(a.icon, a.tint) +
                        `<span>${esc(a.name)}</span>${icon(s.account === a ? 'check' : 'next', 16)}`,
                      () => {
                        s.account = a;
                        close();
                      },
                      'pOption',
                    ),
                  )
                  .join(''),
              ),
          ),
        ),
      );
    return root(
      wrap(
        head('Record ' + label, s.back, templates.useLink(s)) +
          moneyInput(s) +
          fundViews.ui.choice(
            incoming ? 'Receive in' : 'Pay from',
            accountStamp(s.account.icon, s.account.tint),
            esc(s.account.name),
            action(chooseAccount),
          ) +
          fields(s.meta, s.kind) +
          field('Date', 'date', s.date, '', 'date') +
          field('Note · Optional', 'note', s.note, 'Add a note') +
          (s.error ? msg(s.error, true) : ''),
        foot(btn('Review ' + label, 'txReview')),
        'aForm',
      ),
    );
  }
  function next(to) {
    if (!has(current) || !example) return to;
    const s = example;
    if (to === 'txReview') {
      if (!s.amount || !s.date) {
        s.error = 'Enter an amount and date.';
        return current;
      }
      s.error = '';
      s.record = {
        name: s.note.trim() || s.meta.category?.name || s.kind,
        value: s.amount * (s.kind === 'Income' ? 1 : -1),
        purposeType: s.kind,
        meta: s.meta,
        date: new Date(s.date + 'T12:00').toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        account: s.account,
      };
    }
    if (to === 'txSaved') {
      const r = s.record;
      Object.assign(r, { ico: r.meta.category?.ico || 'wallet', type: s.kind });
      r.account.rows.unshift(r);
      r.account.balance += r.value;
      if (!s.rows.includes(r)) s.rows.unshift(r);
      remember(r, r.account.name);
    }
    return to;
  }
  return {
    has,
    view,
    library,
    homeEntry,
    begin,
    render: compose,
    handle,
    bind,
    navigate,
    next,
    labels,
    clone,
    fields,
    summary,
    details,
    filters,
    matches,
    trail,
    remember,
    action,
    receipt,
    picker,
    open: (layer) => layers.push(layer),
    close,
    context: () => state,
  };
})();
