// Places share the active profile's transaction library. Gallery cards each get a fresh sample.
const places = (() => {
  const screens = {
    places: 'Places',
    plEmpty: 'First place',
    plSearch: 'Search places',
    plFilter: 'Filter by type',
    plNew: 'Add place',
    plPhoto: 'Choose a photo',
    plCreated: 'Place added · No activity',
    plDetail: 'Place details',
    plSummary: 'Financial summary',
    plHistory: 'Place history',
    plHistoryFilter: 'Filter history',
    plAdd: 'Record at this place',
    plMenu: 'Place options',
    plEdit: 'Edit place',
    plArchive: 'Archive place',
    plArchived: 'Archived places',
    plInactive: 'Archived place details',
    plRestore: 'Restore place',
    plDelete: 'Delete unused place',
    plBlocked: 'Linked transactions',
  };
  const examples = {
    plPicker: 'txFilled',
    plMissing: 'txFilled',
    plInline: 'txFilled',
    plFilled: 'txFilled',
    plReview: 'txReview',
    plEntry: 'txDetails',
    plChange: 'txEdit',
    plFilters: 'txFilters',
    plResults: 'txFiltered',
  };
  group('Places');
  for (const [id, title] of Object.entries(screens)) page(id, title, '', 'app');
  [
    'Choose place',
    'No matching place',
    'Create during entry',
    'Expense with place',
    'Review with place',
    'Transaction at a place',
    'Change or remove place',
    'Filter by place',
    'Filtered transactions',
  ].forEach((title, i) => page(Object.keys(examples)[i], title, '', 'app'));
  const { wrap, head, box, sheet, row, opt, esc, num, line, blank, msg, search } = fundViews.ui;
  const types = { Home: 'home', Work: 'bag', Travel: 'plane', Custom: 'place' };
  const colors = {
    Forest: '#1e7756',
    Ocean: '#346cb0',
    Plum: '#8352ac',
    Berry: '#b44566',
    Clay: '#bd522a',
    Honey: '#966512',
  };
  const { action, close } = tx;
  const button = (text, fn, cls) => btn(text, action(fn), cls);
  const root = (html) => '<div class="pRoot acct plRoot">' + html + '</div>';
  const count = (n) => (n === 1 ? '1 transaction' : n + ' transactions');
  const money = (v) => (tx.context().hidden ? '••••••' : num(v) + ' ' + tx.context().unit);
  const records = (p) => tx.library().records.filter((m) => m.place === p);
  const visible = (s) => tx.library().places.filter((p) => s.filtering || !!p.archived === !!s.archived);
  const norm = (v) => v.trim().toLowerCase();
  const mark = (p, size = 21) =>
    `<i class="plMark" style="--tint:${p.color}">${p.photo ? '<img src="' + p.photo + '" alt="">' : icon(types[p.type], size)}</i>`;
  function seed(lib, base) {
    lib.places =
      base === 'home'
        ? []
        : [
            ['Marché Central', 'Custom', 'Clay', 'Douala · Main entrance'],
            ['Akwa office', 'Work', 'Ocean', 'Boulevard de la Liberté'],
            ['Kribi beach', 'Travel', 'Forest', 'Near the lighthouse'],
            ['Home', 'Home', 'Plum', 'Bonamoussadi'],
            ['La Terrasse', 'Custom', 'Berry', 'Akwa, Douala'],
            ['Bonanjo studio', 'Work', 'Honey', 'Across from the park'],
            ['Old apartment', 'Home', 'Plum', 'Bali, Douala', true],
            ['Yaoundé', 'Travel', 'Ocean', 'City centre', true],
          ].map(([name, type, tint, note, archived]) => ({
            name,
            type,
            color: colors[tint],
            note,
            archived,
          }));
    const links = [0, 1, 4, 0, 1, 2, 3, 1, 0, 0, 3, 6, 7];
    lib.records.forEach((m, i) => (m.place = lib.places[links[i]] || null));
  }
  // Small landscape vignettes for the four place types.
  function cover(p) {
    if (p.photo) return `<img class="plArt" src="${p.photo}" alt="">`;
    const scenery = {
      Custom: `<path fill="#ffe7ad" d="M100 43h92v42h-92z"/><path fill="#275343" d="M107 49h40v25h-40zm48 0h28v36h-28z"/>
        <path fill="#508672" d="M109 52h17l-17 17zm49 0h20l-20 21z"/>
        ${Array.from({ length: 9 }, (_, i) => `<path fill="${i % 2 ? '#fff8db' : 'currentColor'}" d="M${101 + i * 10} 28h10l${(i - 4) * 1.3} 16q-5.65 9-11.3 0Z"/>`).join('')}
        <path fill="#c77942" d="M103 69h46v13h-46z"/><path stroke="#efb378" stroke-width="2" d="M104 73h44m-44 4h44"/>
        <g fill="#f3b131"><circle cx="109" cy="66" r="5"/><circle cx="118" cy="65" r="6"/><circle cx="126" cy="67" r="4"/></g>
        <path fill="#9cb743" d="M129 69q-4-10 6-7 6-10 9 0 6-2 4 7z"/>`,
      Work: `<path fill="currentColor" d="M109 85V17h46v68z"/><path fill="#fff2cc" d="M155 17l15 9v59h-15zM89 85V44h27v41z"/>
        <path fill="#2f5550" d="M136 85V42h58v43z"/><path fill="#c9dfcc" d="M136 42l12-8h37l9 8z"/>
        <path stroke="#d9eee2" stroke-width="5" stroke-dasharray="6 4" d="M116 26h34m-34 10h34m-34 10h18m-18 10h18m-18 10h18m10-13h45m-45 10h45m-45 10h45"/>
        <path stroke="currentColor" stroke-width="4" d="M96 51v25m7-25v25"/>`,
      Home: `<path fill="#fff4ce" d="M101 85V49l30-27 28 27v36Z"/><path fill="#efb46e" d="M159 50h32v35h-32z"/>
        <path fill="currentColor" d="M91 51l39-34h33l37 34h-42l-28-25-29 25z"/>
        <path fill="#28584a" d="M120 85V65a10 10 0 0 1 20 0v20zm47-27h17v15h-17z"/><circle cx="130" cy="43" r="5" fill="currentColor"/>`,
      Travel: `<path fill="#54a9a3" d="M0 56h280v36H0z"/><path fill="#fff2cd" d="M0 89q123-44 280-20v24H0z"/>
        <path fill="#fef8ed" d="M107 32v28H85zm3 8v20h14z"/><path fill="currentColor" d="M84 62h43l-8 5H91z"/>
        <path stroke="#855744" stroke-width="6" fill="none" d="M167 82q1-31 17-53"/>
        <path fill="currentColor" d="M183 30q-23-18-38 6l30-5q-22 4-20 22l28-21q9 18 28 16l-22-17 31 4q-10-18-33-8 6-17 20-18-22-6-24 21Z"/>`,
    };
    return `<svg aria-hidden="true" viewBox="0 0 280 98" class="plArt" style="color:${p.color}" preserveAspectRatio="xMidYMid slice">
      <path fill="#fff4da" d="M0 0h280v98H0z"/><path fill="currentColor" opacity=".17" d="M0 0h280v98H0z"/>
      <circle cx="70" cy="32" r="16" fill="#ffcd73"/><path fill="#fffff3" d="M183 19q7-8 14-6 11-12 21 0 8-1 13 6zM24 45q9-9 15-7 6-12 18 0 10 1 13 7z"/>
      <path fill="currentColor" opacity=".25" d="M0 42q30-17 82 13t94 0q75-41 104-25v68H0z"/>
      <path fill="#91b487" d="M0 58q53-13 125 9 66-6 155-25v56H0z"/>
      <path fill="#ffe1ab" d="M0 84q134-9 280-1v15H0z"/>
      ${p.type === 'Travel' ? '' : [27, 79, 211, 254].map((x, i) => `<g transform="translate(${x},83) scale(${i % 2 ? 1 : 0.74})"><ellipse rx="13" ry="21" cy="-32" fill="#417862"/><path stroke="#2b5242" stroke-width="3" d="M0 0v-38m0 17-8-10"/></g>`).join('')}
      ${scenery[p.type]}<path fill="#32644d" d="M0 98V74q22-12 33 5 19-10 35 19zm280 0V69q-24-12-34 11-22-8-35 18z"/>
    </svg>`;
  }
  const fresh = (name) => ({ name, type: 'Custom', color: colors.Forest, note: '' });
  function session(screen = 'places') {
    return {
      screen,
      q: '',
      type: 'All',
      period: 'All time',
      kind: 'All',
      account: 'All accounts',
      query: '',
    };
  }
  function openDetail(s, p) {
    Object.assign(s, {
      p,
      screen: 'plDetail',
      modal: '',
      period: 'All time',
      kind: 'All',
      account: 'All accounts',
      query: '',
    });
  }
  function pick(m, filtering = false, q = '', inline = false) {
    const s = { ...session('plPicker'), m, filtering, q };
    if (inline) startForm(s);
    tx.open(() => draw(s));
  }
  function field(m, filtering, compact) {
    const p = m.place;
    const label = p
      ? mark(p, 17) + '<span>' + esc(p.name) + (p.archived ? ' · Archived' : '') + '</span>'
      : icon('place', 18) + (filtering ? 'All places' : 'Add place');
    return button(
      label + (p ? '<span class="plCaption">Place</span>' : '') + icon('next', 16),
      () => pick(m, filtering),
      'plField' + (compact && !p ? ' plCompact' : ''),
    );
  }
  function summary(p, interactive, prefix) {
    if (!p) return '';
    const label = icon('place', 16) + esc(p.name);
    const open = () => {
      const s = session();
      s.exit = close;
      openDetail(s, p);
      tx.open(() => draw(s));
    };
    return `<div class="pLine txSummary"><span>${prefix}Place</span>${interactive ? button(label + icon('next', 15), open, 'txChoice') : '<b class="txChoice">' + label + '</b>'}</div>`;
  }
  function startForm(s, edit = false) {
    s.edit = edit;
    s.draft = edit ? { ...s.p } : fresh(s.q.trim());
    s.error = s.modal = '';
    s.screen = 'plNew';
  }
  function save(s) {
    const d = s.draft;
    d.name = d.name.trim();
    if (!d.name) {
      s.error = 'Enter a place name.';
      return;
    }
    if (s.edit) Object.assign(s.p, d);
    else tx.library().places.push(d);
    if (s.m) {
      s.m.place = d;
      close();
      return;
    }
    if (!s.edit) {
      s.type = 'All';
      s.q = '';
    }
    openDetail(s, s.edit ? s.p : d);
    s.created = !s.edit;
  }
  function form(s) {
    const d = s.draft;
    const back = () => (s.screen = s.m ? 'plPicker' : s.edit ? 'plDetail' : 'places');
    const input = (label, key, hint) =>
      `<label class="field">${label}<input class="box" data-pl="${key}" maxlength="100" value="${esc(d[key])}" placeholder="${hint}"></label>`;
    const typeButtons = Object.entries(types)
      .map(([type, ico]) =>
        button(icon(ico, 21) + type, () => (d.type = type), d.type === type ? 'picked' : ''),
      )
      .join('');
    const palette = Object.entries(colors)
      .map(
        ([label, c]) =>
          `<button aria-label="${label}" aria-pressed="${d.color === c}" style="--accent:${c}" data-go="${action(() => (d.color = c))}">${d.color === c ? icon('check', 20) : ''}</button>`,
      )
      .join('');
    return wrap(
      head(s.edit ? 'Edit place' : 'Add place', action(back)) +
        button(
          cover(d) + '<span>' + icon('camera', 16) + (d.photo ? 'Change photo' : 'Add photo') + '</span>',
          () => (s.modal = 'plPhoto'),
          'plCover',
        ) +
        input('Place name', 'name', 'e.g. Marché Central') +
        (s.error ? msg(s.error, true) : '') +
        `<div class="field">Place type<div class="plTypes">${typeButtons}</div></div>` +
        input('Address or note · Optional', 'note', 'Branch, street or landmark') +
        '<div class="field">Color<div class="oPalette">' +
        palette +
        '</div></div>',
      foot(button(s.edit ? 'Save changes' : s.m ? 'Save & use place' : 'Save place', () => save(s))),
      'aForm',
    );
  }

  function directory(s) {
    const picker = !!s.m,
      archive = s.archived;
    const title = picker
      ? s.filtering
        ? 'Filter by place'
        : 'Choose place'
      : archive
        ? 'Archived places'
        : 'Places';
    const back = picker
      ? action(close)
      : archive
        ? action(() => Object.assign(s, { archived: false, q: '', type: 'All' }))
        : s.back;
    const list = visible(s);
    const items = list
      .filter(
        (p) => (s.type === 'All' || s.type === p.type) && norm(p.name + ' ' + p.note).includes(norm(s.q)),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
    const select = (p) => {
      if (picker) {
        s.m.place = p;
        close();
      } else openDetail(s, p);
    };
    const create = !archive && !s.filtering;
    const add = button(
      icon('plus', 20) + (picker ? 'Create new place' : list.length ? 'Add place' : 'Add your first place'),
      () => startForm(s),
    );
    const extra =
      picker || archive
        ? ''
        : round(
            'archive',
            'Archived places',
            action(() => Object.assign(s, { archived: true, type: 'All', q: '' })),
          );
    const top = head(title, back, extra);
    if (!list.length && !picker)
      return wrap(
        top +
          `<div class="plEmpty">${cover(fresh(''))}${smallIcon(archive ? 'archive' : 'place', 'mint')}<h1>${archive ? 'No archived places' : 'Where did you spend?'}</h1>
      <p>${archive ? 'Places you archive will appear here.' : 'Save a market, office or favorite café to see your transactions there together.'}</p></div>`,
        create ? foot(add) : '',
      );
    const recent =
      !archive && !s.q && s.type === 'All' && !s.filtering
        ? [
            ...new Set(
              tx
                .library()
                .records.map((r) => r.place)
                .filter((p) => p && !p.archived),
            ),
          ].slice(0, 2)
        : [];
    const cards = recent.length
      ? sectionLine('Recently used') +
        '<div class="plCards">' +
        recent
          .map((p) =>
            button(
              cover(p) + '<b>' + esc(p.name) + '</b><small>' + count(records(p).length) + '</small>',
              () => select(p),
              'plCard',
            ),
          )
          .join('') +
        '</div>'
      : '';
    const clear = () => {
      s.q = '';
      s.type = 'All';
    };
    const reset = picker
      ? button(
          s.filtering ? 'All places' : s.m.place ? 'Remove place' : 'No place',
          () => select(null),
          'link',
        )
      : '';
    return wrap(
      top +
        '<div class="plSearch">' +
        search('Search names or notes', s.q) +
        round(
          'sliders',
          'Filter places',
          action(() => {
            s.pending = s.type;
            s.modal = 'plFilter';
          }),
        ) +
        '</div>' +
        (s.type !== 'All' ? button(esc(s.type) + icon('close', 15), clear, 'plChip') : '') +
        cards +
        (items.length
          ? sectionLine(s.q || s.type !== 'All' ? 'Results' : archive ? 'Archived' : 'All places') +
            box(
              items
                .map((p) =>
                  row(
                    mark(p),
                    esc(p.name),
                    p.type +
                      (p.archived ? ' · Archived' : '') +
                      (!picker ? ' · ' + count(records(p).length) : ''),
                    action(() => select(p)),
                    icon(s.m?.place === p ? 'check' : 'next', 17),
                  ),
                )
                .join(''),
            )
          : blank(
              'search',
              'No places found',
              create ? 'Try another name or add this place.' : 'Try another name or filter.',
            ) + button('Clear search and filters', clear, 'link')),
      create || picker ? foot(create ? add : '', reset) : '',
    );
  }
  const periods = ['All time', 'Dec 2026', 'Nov 2026'];
  function inPeriod(m, period) {
    return (
      period === 'All time' ||
      (m.date.includes(period.slice(0, 3)) && (!/\d{4}/.test(m.date) || m.date.includes('2026')))
    );
  }
  const kind = (m) => m.purposeType ?? (m.value > 0 ? 'Income' : 'Expense');
  function totals(rows) {
    const amount = (type) =>
      rows.reduce((n, m) => n + (kind(m) === type && !m.excludeFromTotals ? Math.abs(m.value) : 0), 0);
    const income = amount('Income'),
      expense = amount('Expense');
    const half = (label, ico, n) =>
      `<div class="pHalf"><div class="pLabel">${icon(ico, 15)}${label}</div><b>${money(n)}</b></div>`;
    return (
      '<div class="pTotals">' +
      half('Spent', 'outgoing', expense) +
      half('Received', 'incoming', income) +
      '</div>'
    );
  }
  function entries(rows) {
    if (!rows.length) return blank('ledger', 'No transactions here', 'Try a different period or filter.');
    return box(
      rows
        .map((m) =>
          button(
            (m.category ? organize.markItem(m.category, 19) : smallIcon('ledger', 'sky')) +
              `<span>${esc(m.label)}<small>${esc(m.date)} · ${esc(m.account)}</small></span><b class="pValue ${m.value > 0 ? 'pGreen' : ''}">${m.value > 0 ? '+' : '−'}${money(m.value)}</b>`,
            () =>
              tx.receipt(
                tx.library().sources.get(m) || {
                  name: m.label,
                  date: m.date,
                  account: m.account,
                  value: m.value,
                  purposeType: kind(m),
                  meta: m,
                },
              ),
            'pRow',
          ),
        )
        .join(''),
    );
  }
  const modal = (s, name) =>
    action(() => {
      s.modal = name;
    });
  function detail(s) {
    const p = s.p,
      rows = records(p);
    const back =
      s.exit || (() => Object.assign(s, { screen: 'places', created: false, archived: !!p.archived }));
    const title = p.archived ? 'Archived place' : 'Place details';
    const heading = head(title, action(back), round('dotsMore', 'Place options', modal(s, 'plMenu')));
    const hero = `<div class="plHero">${cover(p)}<div>${mark({type:p.type, color:p.color})}<div><h1>${esc(p.name)}</h1><small>${p.type}${p.note ? ' · ' + esc(p.note) : ''}</small></div></div></div>`;
    const activity = rows.length
      ? sectionLine(
          'All time',
          'Summary',
          action(() => (s.screen = 'plSummary')),
        ) +
        totals(rows) +
        sectionLine(
          'Recent transactions',
          'View all',
          action(() => (s.screen = 'plHistory')),
        ) +
        entries(rows.slice(0, 3))
      : blank('ledger', 'No transactions yet', 'Choose this place when you record an expense or income.');
    return wrap(
      heading +
        (s.created ? '<div class="plSaved">' + icon('check', 18) + 'Place added</div>' : '') +
        hero +
        activity,
      foot(
        p.archived
          ? btn('Restore place', modal(s, 'plRestore'))
          : btn(icon('plus', 19) + 'Add transaction', modal(s, 'plAdd')),
      ),
    );
  }
  function activity(s) {
    const history = s.screen === 'plHistory',
      p = s.p;
    const rows = records(p).filter((m) => inPeriod(m, s.period));
    const heading = head(
      history ? 'Place history' : 'Financial summary',
      action(() => (s.screen = 'plDetail')),
      history
        ? round(
            'sliders',
            'Filter history',
            action(() => {
              s.pending = { period: s.period, account: s.account, kind: s.kind };
              s.modal = 'plHistoryFilter';
            }),
          )
        : '',
    );
    const title = heading + `<div class="plTitle">${mark(p)}<b>${esc(p.name)}</b></div>`;
    if (history) {
      const matches = rows.filter(
        (m) =>
          (s.account === 'All accounts' || s.account === m.account) &&
          (s.kind === 'All' || s.kind === kind(m)) &&
          norm(m.label).includes(norm(s.query)),
      );
      const filters = [s.period, s.kind, s.account].filter((x) => !x.startsWith('All'));
      return wrap(
        title +
          search('Search transactions', s.query) +
          (filters.length
            ? button(
                esc(filters.join(' · ')) + icon('close', 15),
                () => Object.assign(s, { period: 'All time', account: 'All accounts', kind: 'All' }),
                'plChip',
              )
            : '') +
          sectionLine(count(matches.length)) +
          entries(matches),
      );
    }
    const groups = new Map();
    for (const m of rows) {
      if (m.excludeFromTotals || kind(m) !== 'Expense') continue;
      const name = m.category?.name || 'Uncategorized';
      groups.set(name, (groups.get(name) || 0) + Math.abs(m.value));
    }
    const total = [...groups.values()].reduce((n, x) => n + x, 0);
    const bars = [...groups]
      .sort((a, b) => b[1] - a[1])
      .map(
        ([name, v]) =>
          `<div class="plBar"><div>${esc(name)}<b>${money(v)}</b></div><i style="--pct:${(100 * v) / total}%"></i></div>`,
      )
      .join('');
    const net = rows.reduce((sum, m) => sum + (m.excludeFromTotals ? 0 : m.value), 0);
    return wrap(
      title +
        chips(periods, s.period, (x) => (s.period = x)) +
        totals(rows) +
        box(line('Net amount', (net < 0 ? '−' : '') + money(net)) + line('Transactions', rows.length)) +
        sectionLine('Spending by category') +
        (bars ? box(bars) : '<p>No spending in this period.</p>'),
      foot(button('View history', () => (s.screen = 'plHistory'))),
    );
  }
  const chips = (options, value, choose) =>
    '<div class="pChips">' +
    options.map((x) => button(esc(x), () => choose(x), x === value ? 'picked' : '')).join('') +
    '</div>';
  function overlay(s) {
    const p = s.p;
    const dismiss = () => (s.modal = '');
    if (s.modal === 'plPhoto') {
      const upload = (text, ico, capture = '') =>
        `<label class="pOption">${smallIcon(ico, 'mint')}<span>${text}</span>${icon('next', 16)}<input hidden type="file" accept="image/*" ${capture}></label>`;
      return (
        '<h2>Place photo</h2>' +
        upload('Take a photo', 'camera', 'capture="environment"') +
        upload('Choose from library', 'grid') +
        (s.draft.photo
          ? opt(
              'bin',
              'Remove photo',
              'Use the place illustration',
              action(() => {
                s.draft.photo = '';
                dismiss();
              }),
              'rose',
            )
          : '') +
        button('Cancel', dismiss, 'link')
      );
    }
    if (s.modal === 'plFilter') {
      return (
        '<h2>Place type</h2>' +
        ['All', ...Object.keys(types)]
          .map((t) =>
            row(
              smallIcon(types[t] || 'grid', 'mint'),
              t === 'All' ? 'All types' : t,
              '',
              action(() => (s.pending = t)),
              s.pending === t ? icon('check', 19) : '<i></i>',
            ),
          )
          .join('') +
        foot(
          button('Show places', () => {
            s.type = s.pending;
            dismiss();
          }),
        )
      );
    }
    if (s.modal === 'plHistoryFilter') {
      const f = s.pending;
      const accounts = [...new Set(records(p).map((m) => m.account))];
      const group = (label, key, values) =>
        '<h3>' + label + '</h3>' + chips(values, f[key], (x) => (f[key] = x));
      return (
        '<h2>Filter history</h2>' +
        group('Period', 'period', periods) +
        group('Type', 'kind', ['All', 'Expense', 'Income']) +
        group('Account', 'account', ['All accounts', ...accounts]) +
        foot(
          button('Apply filters', () => {
            Object.assign(s, f);
            dismiss();
          }),
          button(
            'Reset',
            () => (s.pending = { period: 'All time', kind: 'All', account: 'All accounts' }),
            'link',
          ),
        )
      );
    }
    if (s.modal === 'plAdd') {
      const start = (id) =>
        action(() => {
          const lib = tx.library();
          lib.startPlace = p;
          lib.directory = session();
          lib.directory.back = 'tools';
          openDetail(lib.directory, p);
          go(id, true);
        });
      return (
        '<h2>Add transaction</h2><p>At ' +
        esc(p.name) +
        '</p>' +
        opt('outgoing', 'Expense', 'Money you spent', start('txExpense'), 'gold') +
        opt('incoming', 'Income', 'Money you received', start('txIncome')) +
        button('Cancel', dismiss, 'link')
      );
    }
    if (s.modal === 'plMenu')
      return (
        '<h2>' +
        esc(p.name) +
        '</h2>' +
        opt(
          'edit',
          'Edit place',
          'Name, type, photo and color',
          action(() => startForm(s, true)),
          'sky',
        ) +
        (p.archived
          ? opt('archive', 'Restore place', 'Use for new entries', modal(s, 'plRestore'))
          : opt('archive', 'Archive place', 'Keep your history', modal(s, 'plArchive'), 'gold')) +
        opt(
          'bin',
          'Delete place',
          'Only available for unused places',
          modal(s, records(p).length ? 'plBlocked' : 'plDelete'),
          'rose',
        ) +
        button('Cancel', dismiss, 'link')
      );
    const remove = s.modal === 'plDelete',
      blocked = s.modal === 'plBlocked',
      restore = s.modal === 'plRestore';
    const verb = remove ? 'Delete' : restore ? 'Restore' : 'Archive';
    const title = blocked ? 'This place is in use' : verb + ' ' + esc(p.name) + '?';
    const text = blocked
      ? count(records(p).length) +
        ' linked to ' +
        esc(p.name) +
        '. ' +
        (p.archived
          ? 'This place is already archived.'
          : 'Archive it to keep the history and hide it from new entries.')
      : remove
        ? 'This place has no linked transactions. Deleting it can’t be undone.'
        : restore
          ? 'This place will appear in your list and when you record a transaction.'
          : 'Existing transactions will stay linked. You can restore this place at any time.';
    function confirm() {
      const lib = tx.library();
      if (remove) lib.places = lib.places.filter((x) => x !== p);
      else p.archived = !restore;
      if (s.exit) {
        s.exit();
        return;
      }
      Object.assign(s, session(), { archived: remove && !!p.archived, modal: '', created: false });
    }
    return (
      smallIcon(remove ? 'bin' : blocked ? 'warn' : 'archive', remove ? 'rose' : 'gold') +
      '<h2>' +
      title +
      '</h2><p>' +
      text +
      '</p>' +
      foot(
        blocked && p.archived ? '' : button(verb + ' place', confirm, remove ? 'primary pDanger' : 'primary'),
        button('Cancel', dismiss, 'link'),
      )
    );
  }

  let active;
  function draw(s) {
    active = s;
    const content =
      s.screen === 'plNew'
        ? form(s)
        : s.screen === 'plDetail'
          ? detail(s)
          : ['plSummary', 'plHistory'].includes(s.screen)
            ? activity(s)
            : directory(s);
    return root(
      s.modal
        ? sheet(
            content,
            overlay(s),
            action(() => (s.modal = '')),
          )
        : content,
    );
  }
  function setup(id) {
    const s = session(),
      lib = tx.library();
    s.back = stackIds.at(-1) === 'tools' ? 'tools' : goHome;
    if (id === 'plEmpty') {
      lib.places = [];
      for (const m of lib.records) m.place = null;
    }
    if (id === 'plSearch') s.q = 'Akwa';
    if (id === 'plFilter') {
      s.pending = 'Work';
      s.modal = id;
    }
    if (id === 'plArchived') s.archived = true;
    if (['places', 'plEmpty', 'plSearch', 'plFilter', 'plArchived'].includes(id)) return s;
    const index = ['plRestore', 'plInactive'].includes(id)
      ? 6
      : ['plDelete', 'plCreated'].includes(id)
        ? 5
        : id === 'plSummary'
          ? 1
          : 0;
    openDetail(s, lib.places[index]);
    if (['plNew', 'plPhoto', 'plEdit'].includes(id)) {
      startForm(s, id === 'plEdit');
      if (!s.edit)
        Object.assign(s.draft, { name: 'Bonapriso café', note: 'Rue Njo-Njo, Douala', color: colors.Clay });
      if (id === 'plPhoto') s.modal = id;
    } else if (id === 'plCreated') s.created = true;
    else if (id === 'plSummary' || id === 'plHistory') s.screen = id;
    else if (id === 'plHistoryFilter') {
      s.screen = 'plHistory';
      s.pending = { period: 'Dec 2026', kind: 'Expense', account: 'Cash' };
      s.modal = id;
    } else if (!['plDetail', 'plInactive'].includes(id)) s.modal = id;
    return s;
  }
  function prepare(id, s) {
    const [market, , beach] = tx.library().places;
    if (['plFilters', 'plResults'].includes(id)) s.labelsFilter = { ...tx.clone(), place: market };
    else if (['plPicker', 'plMissing', 'plInline'].includes(id))
      pick(s.meta, false, id === 'plPicker' ? '' : 'Kribi Marina', id === 'plInline');
    else {
      s.meta.place = beach;
      if (id === 'plEntry' || id === 'plChange') tx.remember(s.record, s.account.name);
    }
  }
  function bind(phone) {
    const s = active;
    const input = phone.querySelector('.pFind input');
    if (input)
      input.oninput = () => {
        s[s.screen === 'plHistory' ? 'query' : 'q'] = input.value;
        const pos = input.selectionStart;
        render();
        const next = main.querySelector('.pFind input');
        next.focus();
        next.setSelectionRange(pos, pos);
      };
    for (const el of phone.querySelectorAll('[data-pl]'))
      el.oninput = () => (s.draft[el.dataset.pl] = el.value);
    for (const el of phone.querySelectorAll('input[type=file]'))
      el.onchange = () => {
        const file = el.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          s.draft.photo = reader.result;
          s.modal = '';
          render();
        };
        reader.readAsDataURL(file);
      };
  }
  const view = (id) => draw((tx.library().directory ??= setup(id)));
  return { has: (id) => Object.hasOwn(screens, id), examples, seed, view, field, summary, prepare, bind };
})();
