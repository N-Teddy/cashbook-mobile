// Static review data lives alongside the profile's existing transaction examples.
const collections = (() => {
  paths.focus =
    'M9 3H5a2 2 0 0 0-2 2v4m12-6h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m12-6v4a2 2 0 0 1-2 2h-4M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0';
  const catalog = {
    collections: 'Collections',
    coEmpty: 'First collection',
    coSearch: 'Find a collection',
    coFilter: 'Filter collections',
    coClosed: 'Closed projects',
    coCancelled: 'Cancelled events',
    coPresets: 'Choose a starting point',
    coNew: 'Create collection',
    coCover: 'Change cover',
    coDates: 'Event dates',
    coNewFocus: 'Create with focus',
    coFresh: 'No transactions yet',
    coDetail: 'Collection details',
    coBreakdown: 'Spending breakdown',
    coAdd: 'Add transactions',
    coHistory: 'Transaction history',
    coHistoryFilter: 'Filter activity',
    coExisting: 'Add existing entries',
    coSelected: 'Select multiple entries',
    coReview: 'Review selection',
    coConflict: 'Resolve a conflict',
    coAdded: 'Transactions added',
    coActions: 'Manage selected entries',
    coMove: 'Move to another collection',
    coRemove: 'Remove from collection',
    coMenu: 'Collection options',
    coEdit: 'Edit collection',
    coClose: 'Close collection',
    coCancel: 'Cancel event',
    coFinished: 'Completed collection',
    coReopen: 'Reopen collection',
    coArchive: 'Archive collection',
    coArchived: 'Archived collections',
    coRestore: 'Restore collection',
    coDelete: 'Delete unused collection',
    coBlocked: 'Deletion blocked',
  };
  const focusScreens = {
    focusMode: 'Choose a focus',
    focusStart: 'Start Focus Mode',
    focusDuration: 'Choose duration',
    focusDate: 'Custom end date',
    focusList: 'Focused collection pinned',
    focusHome: 'Home with Focus Mode',
    focusDrawer: 'Sidebar with Focus Mode',
    focusActive: 'Manage focus',
    focusSwitch: 'Switch focus',
    focusStop: 'End focus',
    focusExpiry: 'Collection dates ended',
  };
  const examples = {
    coPicker: 'txFilled',
    coExpense: 'txFilled',
    coReceipt: 'txReview',
    coFilters: 'txFilters',
    coResults: 'txFiltered',
    focusEntry: 'txFilled',
    focusSkip: 'txFilled',
    focusOverride: 'txFilled',
  };
  function register(name, items) {
    group(name);
    for (const [id, title] of Object.entries(items)) page(id, title, '', 'app');
  }
  register('Collections', {
    ...catalog,
    coPicker: 'Select collection',
    coExpense: 'Expense in a collection',
    coReceipt: 'Review with collection',
    coFilters: 'Filter by collection',
    coResults: 'Filtered history',
  });
  register('Focus Mode', {
    ...focusScreens,
    focusEntry: 'Automatic selection',
    focusSkip: 'Skip for this expense',
    focusOverride: 'Choose another collection',
  });
  const { head, wrap, box, sheet, row, opt, esc, num, line, blank, msg, search } = fundViews.ui;
  const { action, close } = tx;
  const B = (label, fn, cls) => btn(label, action(fn), cls);
  const money = (v) => (tx.context().hidden ? '••••••' : num(Math.abs(v)) + ' ' + tx.context().unit);
  const plural = (n) => (n === 1 ? '1 transaction' : n + ' transactions');
  const presets = ['Travel', 'Wedding', 'Construction', 'Business', 'Celebration', 'Custom'];
  const colors = ['#19765d', '#ad485f', '#ba6028', '#4167ac', '#8154a7', '#327d83'];
  const statuses = ['Active', 'Closed', 'Cancelled'];
  const until = ['Until I turn it off', 'Today', 'Collection end date', 'Choose a date'];
  const today = '2026-12-17';
  const collection = (name, art, start = '', end = '', status = 'Active', note = '') => ({
    name,
    art,
    start,
    end,
    status,
    note,
    color: colors[art],
  });
  function seed(lib, base) {
    const list =
      base === 'home'
        ? []
        : [
            collection(
              'Trip to Kribi',
              0,
              '2026-12-11',
              '2026-12-22',
              'Active',
              'A week by the sea with family',
            ),
            collection('Wedding plans', 1, '2026-12-02', '2027-03-06'),
            collection('Home renovation', 2, '2026-12-05'),
            collection('December stock', 3, '2026-12-01', '2026-12-31'),
            collection('Mum’s birthday', 4, '2026-11-18', '2026-11-29', 'Closed'),
            collection('Yaoundé weekend', 0, '2026-11-24', '2026-11-26', 'Cancelled'),
            collection('Studio launch', 3, '2026-09-01', '2026-09-30', 'Closed'),
          ];
    if (list.length) list.at(-1).archived = true;
    const links = [null, 0, 0, 2, 3, 0, 1, 0, null, null, null, 4, 5];
    lib.records.forEach((r, i) => (r.collection = list[links[i]] || null));
    lib.collectionBook = { list, focus: null, duration: until[0] };
  }
  const book = () => tx.library().collectionBook;
  const rows = (c) => tx.library().records.filter((r) => r.collection === c);
  const open = (c) => c && c.status === 'Active' && !c.archived;
  const kind = (r) => r.purposeType ?? (r.value > 0 ? 'Income' : 'Expense');
  const totals = (items) => {
    const sum = (k) =>
      items.reduce((n, r) => n + (kind(r) === k && !r.excludeFromTotals ? Math.abs(r.value) : 0), 0);
    const spent = sum('Expense'),
      received = sum('Income');
    return { spent, received, net: received - spent };
  };
  const date = (d) =>
    new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const dates = (c) =>
    c.start && c.end
      ? date(c.start).replace(' ' + c.end.slice(0, 4), '') + ' – ' + date(c.end)
      : c.start
        ? 'From ' + date(c.start)
        : c.end
          ? 'Until ' + date(c.end)
          : 'No dates set';
  const active = (c) => !!c && book().focus === c;
  // Illustrated covers use the same landscape and square crops throughout the preview.
  function art(c) {
    if (c.photo) return `<img class="coArt" alt="" src="${c.photo}">`;
    const [sky, haze, land, dark] = [
      ['#ffcea0', '#ffe6b6', '#5cbcaf', '#174e46'],
      ['#f2bdbb', '#fbe4d1', '#97a880', '#5e5845'],
      ['#98c9ce', '#ffe2b2', '#9aa677', '#44564c'],
      ['#b3cce3', '#fbe0b5', '#94afa0', '#244d52'],
      ['#d5b8de', '#f9d6c3', '#b18ba6', '#594477'],
      ['#b7dcd0', '#ffe3b8', '#6cb7a0', '#265d57'],
    ][c.art];
    const palm = (x, y, k) =>
      `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" fill="${dark}"><path d="M0 0Q-12-33 10-75Q-6-25 8 0Z"/><path d="M10-74Q-17-99-39-66L4-72Q-27-67-27-38L9-70Q7-43 24-35L14-72Q43-42 56-54Q38-80 15-75Q44-90 56-77Q45-108 10-78Q1-106-20-100Z"/></g>`;
    const flowers = Array.from(
      { length: 19 },
      (_, i) =>
        `<circle cx="${180 + 49 * Math.cos(i * 0.175)}" cy="${90 - 53 * Math.sin(i * 0.175)}" r="${5 + (i % 4)}" fill="${['#fff9e4', '#d47672', '#6a865b'][i % 3]}"/>`,
    ).join('');
    const scenes = [
      `<path fill="${land}" d="M0 86h360v54H0z"/><path fill="#ffe6ae" d="M0 116q74-19 170 6t190-25v43H0Z"/>
      <path fill="#fff6cf" d="M154 91h47l-22 3h-39zm14 8h30l-46 3zm-35 9h44l-29 3zM222 58v35h-22zm3 10v25h13z"/><path fill="#b55432" d="M197 96h47l-10 5h-29z"/>
      ${palm(54, 127, 1.14)}${palm(93, 119, 0.72)}${palm(314, 132, -1.24)}${palm(267, 127, -0.65)}`,
      `<path fill="#fff3dd" d="M147 140l29-37h9l37 37z"/><path d="M131 120V90a49 53 0 1 1 98 0v30" stroke="#ad8148" stroke-width="5" fill="none"/>
      <path fill="#fff7eb" d="M127 121q23-24 19-63l-9 10zm109 0q-25-24-20-63l9 10z"/>${flowers}
      <g fill="#a55a42">${[0, 1, 2].map((i) => `<path d="M${30 + i * 7} ${103 + i * 13}h88v8H29ZM243 ${103 + i * 13}h88v8h-88Z"/>`).join('')}</g>`,
      `<path fill="#fff2cc" d="M103 120V71l44-39 43 39v49Z"/><path fill="#e1a16a" d="M190 120V71h70v49Z"/><path fill="#ac5032" d="M89 74l58-50h68l58 50h-85l-41-35-41 35Z"/><path fill="${dark}" d="M133 120V78h28v42zm75-34h33v21h-33z"/><path stroke="#ffe5a3" stroke-width="3" d="M224 86v21m-16-11h33"/>`,
      `<path fill="#ffeac5" d="M102 36h156v86H102z"/><path fill="#315866" d="M117 65h73v42h-73zm89 0h37v57h-37z"/><path fill="#5d9197" d="M119 68h40l-40 36zm90 0h30l-30 32z"/>
      ${Array.from({ length: 11 }, (_, i) => `<path fill="${i % 2 ? '#fff4cf' : '#c55d39'}" d="M${103 + i * 14} 30h14l${(i - 5) * 2} 25q-8 13-16 0Z"/>`).join('')}`,
      `<path fill="#fff8dd" d="M134 123V83h92v40Z"/><path stroke="#cf6661" stroke-width="7" d="M134 98h92"/><path stroke="#a06b39" stroke-width="3" d="M178 83V65"/><path fill="#ef8228" d="M178 48q-13 20 0 17 12 0 0-17Z"/>
      ${[85, 115, 239, 278].map((x, i) => `<path stroke="#fff1dd" d="M${x} 54l8 79"/><ellipse cx="${x}" cy="${35 + (i % 2) * 13}" rx="16" ry="21" fill="${['#ac5583', '#ffcc71', '#e88476', '#9160a0'][i]}"/>`).join('')}`,
      `<path fill="#f4b852" d="M122 110V44h45l10 13h62v53z"/><path fill="#fffcdf" d="M135 107V63h93v44z"/><path fill="#db9144" d="M122 110l12-38h115l-10 38z"/>`,
    ];
    return `<svg class="coArt" viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path fill="${sky}" d="M0 0h360v140H0z"/><path fill="${haze}" d="M0 58q90 12 171-6t189-9v97H0Z"/>
    <circle cx="${c.art === 0 ? 165 : 86}" cy="61" r="29" fill="#fff5c8"/>
    <path fill="#fff8df" d="M18 42q9-10 21-7 18-18 34-1 13-2 25 8zm210-18q11-9 20-6 12-15 31 0 15-3 20 6z"/>
    <path fill="${land}" d="M0 61q42 0 103 32 38 18 133-6 79-31 124-23v76H0Z"/>
    <path fill="${dark}" opacity=".45" d="M0 68q33-5 116 27l-116 21zm360-9q-45 0-98 30l98 19Z"/>
    ${scenes[c.art]}<path fill="${dark}" d="M0 93q18-1 32 16 16-6 33 11 24-4 50 20H0zm360-5q-8 15-32 19-15 21-31 13-35 20-57 20h120Z"/>
    <path stroke="${dark}" fill="none" stroke-width="1.6" d="M111 21q5-1 8 4 4-6 9-5m9 8q4-2 7 2 3-5 7-4"/></svg>`;
  }
  const thumb = (c) => '<span class="coThumb">' + art(c) + '</span>';
  const badge = () => '<span class="coBadge">' + icon('focus', 15) + 'In focus</span>';
  const title = (c) =>
    `<div class="coTitle">${thumb(c)}<div><b>${esc(c.name)}</b><small>${dates(c)}</small></div></div>`;
  const modal = (s, id) =>
    action(() => {
      s.modal = id;
      s.error = '';
    });
  const session = (screen = 'collections') => ({
    screen,
    tab: 'Active',
    q: '',
    selected: new Set(),
    back: goHome,
    filter: 'All',
    sort: 'Name',
    error: '',
  });
  const show = (s, screen) => Object.assign(s, { screen, modal: '', error: '', notice: '', q: '' });
  const jump = (s, screen) => action(() => show(s, screen));
  const setDetail = (s, c) => {
    show(s, 'coDetail');
    Object.assign(s, {
      c,
      expanded: false,
      selected: new Set(),
      labelsFilter: null,
      kind: 'All',
      account: 'All accounts',
      period: 'All time',
      tab: c.archived ? 'Archived' : c.status,
    });
  };
  const backList = (s) => (s.exit ? action(s.exit) : jump(s, 'collections'));
  const dismiss = (s) => {
    s.modal = '';
    s.error = '';
  };
  const find = (c, q) => [c.name, c.note].join(' ').toLowerCase().includes(q.toLowerCase().trim());
  const circle = (ico, label, s, id) => round(ico, label, modal(s, id));
  const chips = (values, value, change) =>
    '<div class="pChips">' +
    values.map((x) => B(esc(x), () => change(x), x === value ? 'picked' : '')).join('') +
    '</div>';
  function card(s, c) {
    const items = rows(c),
      { spent } = totals(items);
    return B(
      `<div class="coPicture">${art(c)}${active(c) ? badge() : ''}</div>
      <div class="coCopy"><b><i style="background:${c.color}"></i>${esc(c.name)}${icon('next', 17)}</b><small>${dates(c)}</small>
      <div><span>${plural(items.length)}</span>${items.length ? '<b>' + money(spent) + ' spent</b>' : ''}</div></div>`,
      () => setDetail(s, c),
      'coCard',
    );
  }
  function directory(s) {
    const b = book(),
      archived = s.tab === 'Archived';
    const top = head(
      archived ? 'Archived collections' : 'Collections',
      archived ? action(() => (s.tab = 'Active')) : s.back,
      archived
        ? ''
        : round('search', 'Search collections', jump(s, 'coSearch')) +
            circle('sliders', 'Filter collections', s, 'coFilter'),
    );
    const add = foot(btn(icon('plus', 19) + 'New collection', jump(s, 'coPresets')));
    if (!b.list.length)
      return wrap(
        top +
          `<div class="coEmpty">${art(collection('', 0))}<h1>Keep related expenses together</h1><p>Group transactions for a trip, a project or a celebration, even across accounts.</p></div>`,
        foot(btn('Create your first collection', jump(s, 'coPresets'))),
      );
    const items = b.list
      .filter((c) => (archived ? c.archived : !c.archived && c.status === s.tab))
      .filter(
        (c) =>
          s.filter === 'All' ||
          (s.filter === 'In focus'
            ? active(c)
            : s.filter === 'With transactions'
              ? rows(c).length
              : !rows(c).length),
      )
      .sort(
        (a, b) =>
          Number(active(b)) - Number(active(a)) ||
          (s.sort === 'Most spent'
            ? totals(rows(b)).spent - totals(rows(a)).spent
            : a.name.localeCompare(b.name)),
      );
    return wrap(
      top +
        (!archived
          ? chips(statuses, s.tab, (v) => {
              s.tab = v;
              s.filter = 'All';
            })
          : '') +
        (s.filter !== 'All' ? B(s.filter + icon('close', 15), () => (s.filter = 'All'), 'plChip') : '') +
        (items.length
          ? items.map((c) => card(s, c)).join('')
          : blank('folder', 'No collections here', 'Try another filter or status.')) +
        (!archived
          ? btn(
              'Archived collections',
              action(() => {
                s.tab = 'Archived';
                s.filter = 'All';
              }),
              'link',
            )
          : ''),
      archived ? '' : add,
    );
  }
  function choose(s) {
    const isFocus = s.screen === 'focusMode',
      searching = s.screen === 'coSearch',
      move = s.screen === 'coMove';
    const b = book();
    const back = searching
      ? jump(s, 'collections')
      : move
        ? jump(s, 'coHistory')
        : s.exit
          ? action(s.exit)
          : s.back;
    const label = searching
      ? 'Search collections'
      : isFocus
        ? 'Focus Mode'
        : move
          ? 'Move transactions'
          : s.filtering
            ? 'Filter by collection'
            : 'Choose collection';
    const options = b.list.filter(
      (c) =>
        (searching || s.filtering || open(c)) &&
        find(c, s.q) &&
        (!move || c !== s.c) &&
        (!isFocus || c !== b.focus),
    );
    function select(c) {
      if (searching) setDetail(s, c);
      else if (move) {
        s.target = c;
        s.modal = 'coConfirmMove';
      } else if (isFocus) {
        s.c = c;
        startFocus(s);
      } else if (
        c &&
        !s.filtering &&
        s.m.collection &&
        c !== s.m.collection &&
        (s.m.editing || tx.library().records.includes(s.m))
      ) {
        s.target = c;
        s.modal = 'coReassign';
      } else {
        s.m.collection = c;
        s.m.manualCollection = true;
        close();
      }
    }
    const choices = options
      .map((c) =>
        row(
          thumb(c),
          esc(c.name),
          c.archived ? 'Archived' : active(c) ? 'In focus' : searching || s.filtering ? c.status : dates(c),
          action(() => select(c)),
          icon(c === s.m?.collection ? 'check' : 'next', 17),
        ),
      )
      .join('');
    const current = b.focus;
    const managing = isFocus && current;
    return wrap(
      head(label, back) +
        (managing
          ? `<div class="coCurrent">${art(current)}${badge()}<h2>${esc(current.name)}</h2><small>${esc(b.duration)}</small>
      <div>${B('View collection', () => setDetail(s, current), 'link')}${B(
        'End focus',
        () => {
          s.c = current;
          s.modal = 'focusStop';
        },
        'link',
      )}</div></div>`
          : isFocus
            ? '<p>Choose a collection to include on new expenses and income. You can skip it on any entry.</p>'
            : '') +
        search('Search collections', s.q) +
        sectionLine(
          managing
            ? 'Switch focus'
            : searching
              ? 'Search results'
              : s.filtering
                ? 'All collections'
                : 'Active collections',
        ) +
        (choices ? box(choices) : blank('search', 'No matching collections', 'Try a different name.')),
      searching || move
        ? ''
        : foot(
            s.filtering
              ? ''
              : B(
                  icon('plus', 18) + 'New collection',
                  () => {
                    s.origin = s.screen;
                    show(s, 'coPresets');
                  },
                  'secondary',
                ),
            s.m ? B(s.filtering ? 'All collections' : 'No collection', () => select(null), 'link') : '',
          ),
    );
  }

  const dateField = (label, key, value) =>
    `<label class="field">${label}<input data-co="${key}" type="date" class="box" value="${value}"></label>`;
  function presetGrid(s) {
    return wrap(
      head('New collection', jump(s, s.origin || 'collections')) +
        '<p>Start with an illustration or add your own cover.</p><div class="coPresets">' +
        presets
          .map((name, i) =>
            B(
              art(collection('', i)) + name,
              () => {
                s.draft = collection('', i);
                s.edit = false;
                s.auto = s.origin === 'focusMode';
                show(s, 'coNew');
              },
              'coPreset',
            ),
          )
          .join('') +
        '</div>',
    );
  }
  function commit(s) {
    const b = book(),
      d = s.draft;
    if (s.edit) Object.assign(s.c, d);
    else b.list.unshift(d);
    if (s.m) {
      s.m.collection = d;
      s.m.manualCollection = true;
      close();
      return;
    }
    setDetail(s, s.edit ? s.c : d);
    s.notice = s.edit ? 'Changes saved' : 'Collection created';
  }
  function form(s) {
    const d = s.draft;
    const input = (label, key, hint) =>
      `<label class="field">${label}<input class="box" maxlength="100" data-co="${key}" value="${esc(d[key])}" placeholder="${hint}"></label>`;
    function save() {
      d.name = d.name.trim();
      if (!d.name) {
        s.error = 'Enter a collection name.';
        return;
      }
      if (s.auto && !s.edit) {
        s.c = d;
        startFocus(s);
      } else commit(s);
    }
    return wrap(
      head(s.edit ? 'Edit collection' : 'New collection', jump(s, s.edit ? 'coDetail' : 'coPresets')) +
        btn(art(d) + '<span>' + icon('camera', 16) + 'Change cover</span>', modal(s, 'coCover'), 'plCover') +
        input('Collection name', 'name', 'e.g. Trip to Kribi') +
        input('Description · Optional', 'note', 'What are you tracking?') +
        '<div class="field">Dates · Optional' +
        box(
          row(
            smallIcon('clock', 'sky'),
            dates(d),
            '',
            action(() => {
              s.range = { start: d.start, end: d.end };
              s.modal = 'coDates';
            }),
          ),
        ) +
        '</div>' +
        '<div class="field">Color<div class="oPalette">' +
        colors
          .map(
            (color, i) =>
              `<button aria-label="${['Green', 'Rose', 'Clay', 'Blue', 'Purple', 'Teal'][i]}" aria-pressed="${color === d.color}" style="--accent:${color}" data-go="${action(() => (d.color = color))}">${color === d.color ? icon('check', 19) : ''}</button>`,
          )
          .join('') +
        '</div></div>' +
        (!s.edit && !s.m
          ? B(
              icon('focus', 22) +
                '<span>Start Focus Mode<small>Preselect this collection on new entries</small></span><i class="toggle ' +
                (s.auto ? 'on' : '') +
                '"></i>',
              () => (s.auto = !s.auto),
              'coToggle',
            )
          : '') +
        (s.error && !s.modal ? msg(s.error, true) : ''),
      foot(
        B(
          s.edit ? 'Save changes' : s.m ? 'Create & select' : s.auto ? 'Continue' : 'Create collection',
          save,
        ),
      ),
      'aForm',
    );
  }
  function financial(items, expanded = false) {
    const { spent, received, net } = totals(items);
    const half = (label, ico, n) =>
      `<div class="pHalf"><div class="pLabel">${icon(ico, 15)}${label}</div><b>${money(n)}</b></div>`;
    const breakdown = (label, group, filter = 'Expense') => {
      const groups = new Map();
      items
        .filter((r) => kind(r) === filter && !r.excludeFromTotals)
        .forEach((r) => groups.set(group(r), (groups.get(group(r)) || 0) + Math.abs(r.value)));
      const total = filter === 'Expense' ? spent : received;
      return !groups.size
        ? ''
        : sectionLine(label) +
            box(
              [...groups]
                .sort((a, b) => b[1] - a[1])
                .map(
                  ([name, v]) =>
                    `<div class="plBar"><div>${esc(name)}<b>${money(v)}</b></div><i style="--pct:${(100 * v) / total}%"></i></div>`,
                )
                .join(''),
            );
    };
    return (
      `<div class="pTotals">${half('Spent', 'outgoing', spent)}${half('Received', 'incoming', received)}
      <div class="coNet">Net amount <b>${net < 0 ? '−' : ''}${money(net)}</b></div></div>` +
      (expanded
        ? breakdown('Spending by category', (r) => r.category?.name || 'Uncategorized') +
          breakdown('Spending by account', (r) => r.account) +
          breakdown('Spending by place', (r) => r.place?.name || 'No place') +
          breakdown('Income by account', (r) => r.account, 'Income')
        : '')
    );
  }
  function detail(s) {
    const c = s.c,
      items = rows(c),
      focused = active(c);
    const control = open(c)
      ? B(
          icon('focus', 18) + (focused ? 'End focus' : 'Start Focus Mode'),
          () => startFocus(s),
          'coFocusButton',
        )
      : '';
    const hero = `<div class="coHero"><div class="coPicture">${art(c)}${focused ? badge() : ''}</div>
      <h1>${esc(c.name)}</h1><small>${dates(c)}</small>${c.note ? '<p>' + esc(c.note) + '</p>' : ''}${control}</div>`;
    const showMore = items.length
      ? sectionLine(plural(items.length), 'Breakdown', jump(s, 'coBreakdown')) +
        financial(items) +
        sectionLine('Recent transactions', 'View all', jump(s, 'coHistory')) +
        entries(s, items.slice(0, 3))
      : blank(
          'ledger',
          'No transactions yet',
          'Record a new entry or bring in transactions you’ve already saved.',
        );
    const cta = open(c)
      ? foot(
          btn(icon('plus', 18) + 'Add transaction', modal(s, 'coAdd')),
          items.length ? '' : btn('Add existing transactions', jump(s, 'coExisting'), 'link'),
        )
      : foot(
          btn(
            c.archived ? 'Restore collection' : 'Reopen collection',
            modal(s, c.archived ? 'coRestore' : 'coReopen'),
          ),
        );
    return wrap(
      head(
        c.archived ? 'Archived collection' : open(c) ? 'Collection' : c.status + ' collection',
        backList(s),
        circle('dotsMore', 'Collection options', s, 'coMenu'),
      ) +
        (s.notice ? '<div class="plSaved">' + icon('check', 17) + esc(s.notice) + '</div>' : '') +
        hero +
        showMore,
      cta,
    );
  }
  function entries(s, items, selectable = false) {
    if (!items.length) return blank('search', 'No transactions found', 'Try another search or filter.');
    return box(
      items
        .map((m) => {
          const selected = s.selected.has(m);
          const toggle = () => {
            if (selectable) {
              if (selected) s.selected.delete(m);
              else s.selected.add(m);
              return;
            }
            tx.receipt(
              tx.library().sources.get(m) || {
                name: m.label,
                date: m.date,
                account: m.account,
                meta: m,
                value: m.value,
                purposeType: kind(m),
              },
            );
          };
          const other = m.collection && m.collection !== s.c;
          return B(
            (selectable
              ? '<i class="coCheck ' +
                (selected ? 'checked' : '') +
                '">' +
                (selected ? icon('check', 16) : '') +
                '</i>'
              : m.category
                ? organize.markItem(m.category, 19)
                : smallIcon('ledger', 'sky')) +
              `<span>${esc(m.label)}<small>${esc(m.date)} · ${esc(m.account)}</small>${other ? '<small class="coOther">' + icon('folder', 13) + esc(m.collection.name) + '</small>' : ''}</span>
        <b class="pValue ${m.value > 0 ? 'pGreen' : ''}">${m.value > 0 ? '+' : '−'}${money(m.value)}</b>`,
            toggle,
            'pRow',
          );
        })
        .join(''),
    );
  }
  const defaultFilters = { period: 'All time', kind: 'All', account: 'All accounts' };
  function history(s) {
    const adding = s.screen === 'coExisting',
      selecting = s.selecting || adding;
    const items = (adding ? tx.library().records.filter((r) => r.collection !== s.c) : rows(s.c)).filter(
      (r) =>
        r.label.toLowerCase().includes(s.q.toLowerCase()) &&
        (s.kind === 'All' || s.kind === kind(r)) &&
        (s.account === 'All accounts' || s.account === r.account) &&
        (s.period === 'All time' || r.date.includes(s.period)) &&
        tx.matches({ meta: r }, s.labelsFilter),
    );
    const n = s.selected.size;
    const back = action(() => {
      s.selecting = false;
      s.selected.clear();
      Object.assign(s, defaultFilters);
      s.labelsFilter = null;
      show(s, 'coDetail');
    });
    const top = head(
      adding ? 'Add existing' : 'Collection history',
      back,
      round(
        'sliders',
        'Filter transactions',
        action(() => {
          s.pending = { kind: s.kind, period: s.period, account: s.account };
          s.modal = 'coHistoryFilter';
        }),
      ),
    );
    const filters = [s.period, s.kind, s.account].filter((x) => !x.startsWith('All'));
    const controls = selecting
      ? foot(
          B(adding ? 'Review selection · ' + n : 'Manage selected · ' + n, () => {
            if (!n) return;
            if (adding) show(s, 'coReview');
            else s.modal = 'coActions';
          }).replace('<button', n ? '<button' : '<button disabled'),
        )
      : '';
    return wrap(
      top +
        title(s.c) +
        search('Search transactions', s.q) +
        tx.filters(s) +
        (filters.length
          ? B(esc(filters.join(' · ')) + icon('close', 14), () => Object.assign(s, defaultFilters), 'plChip')
          : '') +
        sectionLine(
          selecting ? n + ' selected' : plural(items.length),
          adding ? '' : s.selecting ? 'Done' : 'Select',
          action(() => {
            s.selecting = !s.selecting;
            s.selected.clear();
          }),
        ) +
        entries(s, items, selecting),
      controls,
    );
  }
  function assign(s, target, skip = false) {
    let n = 0;
    for (const m of s.selected) {
      if (skip && m.collection) continue;
      m.collection = target;
      n++;
    }
    s.selecting = false;
    setDetail(s, s.c);
    s.notice = plural(n) + (target === s.c ? ' added' : target ? ' moved' : ' removed');
  }
  function review(s) {
    const items = [...s.selected];
    return wrap(
      head('Review selection', jump(s, 'coExisting')) +
        title(s.c) +
        sectionLine(plural(items.length)) +
        financial(items) +
        '<p>Only the collection will change. Account balances stay the same.</p>' +
        entries(s, items),
      foot(
        B('Add to collection', () => {
          if (items.some((m) => m.collection)) s.modal = 'coConflict';
          else assign(s, s.c);
        }),
      ),
    );
  }
  function startFocus(s) {
    const c = s.c;
    s.duration = c.end && c.end >= today ? until[2] : until[0];
    s.deadline = c.end || today;
    s.modal = active(c) ? 'focusStop' : book().focus ? 'focusSwitch' : 'focusStart';
  }
  function activate(s) {
    const b = book();
    b.duration =
      s.duration === until[3]
        ? 'Until ' + date(s.deadline)
        : s.duration === until[2]
          ? 'Until ' + date(s.c.end)
          : s.duration;
    b.focus = s.c;
    if (s.screen === 'coNew') commit(s);
    else setDetail(s, s.c);
    s.notice = 'Focus Mode is on';
  }
  function stop(s) {
    book().focus = null;
    dismiss(s);
    if (s.screen === 'focusMode') s.c = null;
    s.notice = 'Focus Mode ended';
  }
  function confirmStatus(s, id) {
    const c = s.c,
      linked = rows(c).length,
      b = book();
    const choices = {
      coClose: [
        'Close',
        'This project will stop accepting transactions. Your history stays available.',
        'Closed',
      ],
      coCancel: [
        'Cancel',
        'Keep all recorded payments and receipts. Cancelling won’t reverse them.',
        'Cancelled',
      ],
      coReopen: ['Reopen', 'You can add transactions and start Focus Mode again.', 'Active'],
      coArchive: ['Archive', 'Hide this collection from new entries. You can restore it later.'],
      coRestore: ['Restore', 'This collection will return to ' + c.status + '.'],
      coDelete: ['Delete', 'This unused collection will be removed. This can’t be undone.'],
      coBlocked: [
        'Archive',
        plural(linked) + ' still linked. Archive this collection to preserve its history.',
      ],
    };
    const [verb, info, status] = choices[id],
      blocked = id === 'coBlocked',
      danger = id === 'coDelete';
    const confirm = () => {
      if (active(c)) b.focus = null;
      if (status) c.status = status;
      else if (danger) b.list = b.list.filter((x) => x !== c);
      else c.archived = id !== 'coRestore';
      if (status || id === 'coRestore') setDetail(s, c);
      else if (s.exit) s.exit();
      else {
        s.tab = c.status;
        s.filter = 'All';
        show(s, 'collections');
      }
    };
    return (
      smallIcon(danger ? 'bin' : blocked ? 'warn' : status ? 'folder' : 'archive', danger ? 'rose' : 'gold') +
      '<h2>' +
      (blocked ? 'Collection in use' : verb + ' ' + esc(c.name) + '?') +
      '</h2><p>' +
      info +
      (active(c) ? ' Focus Mode will end.' : '') +
      '</p>' +
      foot(
        blocked && c.archived ? '' : B(verb + ' collection', confirm, danger ? 'primary pDanger' : 'primary'),
        B('Go back', () => dismiss(s), 'link'),
      )
    );
  }
  function overlay(s) {
    const id = s.modal,
      c = s.c,
      b = book();
    const cancel = B('Cancel', () => dismiss(s), 'link');
    const error = s.error ? msg(s.error, true) : '';
    if (id === 'coFilter')
      return (
        '<h2>Filter collections</h2><h3>Activity</h3>' +
        chips(['All', 'In focus', 'With transactions', 'Unused'], s.filter, (v) => (s.filter = v)) +
        '<h3>Sort by</h3>' +
        chips(['Name', 'Most spent'], s.sort, (v) => (s.sort = v)) +
        opt(
          'archive',
          'Archived collections',
          'View or restore',
          action(() => {
            s.tab = 'Archived';
            s.filter = 'All';
            dismiss(s);
          }),
          'gold',
        ) +
        foot(
          B('Show collections', () => {
            if (s.filter === 'In focus') s.tab = 'Active';
            dismiss(s);
          }),
          B(
            'Reset',
            () => {
              s.filter = 'All';
              s.sort = 'Name';
              dismiss(s);
            },
            'link',
          ),
        )
      );
    if (id === 'coCover')
      return (
        '<h2>Choose a cover</h2><div class="coCovers">' +
        presets
          .map((name, i) =>
            B(
              art(collection('', i)) + name,
              () => {
                s.draft.art = i;
                s.draft.photo = '';
                dismiss(s);
              },
              'coPreset',
            ),
          )
          .join('') +
        '</div><label class="secondary coUpload">' +
        icon('camera', 19) +
        'Upload a photo<input hidden type="file" accept="image/*"></label>' +
        cancel
      );
    if (id === 'coDates')
      return (
        '<h2>Collection dates</h2><p>These dates describe your event. You can still record late expenses.</p>' +
        dateField('Start date', 'start', s.range.start) +
        dateField('End date', 'end', s.range.end) +
        error +
        foot(
          B('Apply dates', () => {
            if (s.range.end && s.range.start > s.range.end) {
              s.error = 'End date must be on or after the start date.';
              return;
            }
            Object.assign(s.draft, s.range);
            dismiss(s);
          }),
          B(
            'Clear dates',
            () => {
              s.draft.start = s.draft.end = '';
              dismiss(s);
            },
            'link',
          ),
        )
      );
    if (id === 'coHistoryFilter')
      return (
        '<h2>Filter transactions</h2>' +
        [
          ['Period', 'period', ['All time', 'Dec', 'Nov']],
          ['Type', 'kind', ['All', 'Income', 'Expense']],
          ['Account', 'account', ['All accounts', ...new Set(tx.library().records.map((r) => r.account))]],
        ]
          .map(
            ([label, k, values]) =>
              '<h3>' + label + '</h3>' + chips(values, s.pending[k], (v) => (s.pending[k] = v)),
          )
          .join('') +
        foot(
          B('Apply filters', () => {
            Object.assign(s, s.pending);
            dismiss(s);
          }),
          B('Reset', () => (s.pending = { ...defaultFilters }), 'link'),
        )
      );
    if (id === 'coAdd') {
      const start = (to) =>
        action(() => {
          const lib = tx.library();
          lib.startCollection = c;
          const next = session();
          setDetail(next, c);
          b.page = next;
          go(to, true);
        });
      return (
        '<h2>Add transaction</h2>' +
        title(c) +
        opt('outgoing', 'Expense', 'Money spent', start('txExpense'), 'gold') +
        opt('incoming', 'Income', 'Money received', start('txIncome')) +
        opt(
          'ledger',
          'Add existing transactions',
          'Choose one or more entries',
          jump(s, 'coExisting'),
          'sky',
        ) +
        cancel
      );
    }
    if (id === 'coMenu')
      return (
        '<h2>' +
        esc(c.name) +
        '</h2>' +
        opt(
          'edit',
          'Edit collection',
          'Name, cover and dates',
          action(() => {
            s.edit = true;
            s.draft = { ...c };
            show(s, 'coNew');
          }),
          'sky',
        ) +
        (open(c)
          ? opt(
              'focus',
              active(c) ? 'End focus' : 'Start Focus Mode',
              '',
              action(() => startFocus(s)),
            ) +
            opt('ledger', 'Add existing transactions', '', jump(s, 'coExisting')) +
            opt('check', 'Close collection', 'Project completed', modal(s, 'coClose')) +
            opt('close', 'Cancel collection', 'Project called off', modal(s, 'coCancel'), 'gold')
          : c.archived
            ? ''
            : opt('open', 'Reopen collection', '', modal(s, 'coReopen'))) +
        opt(
          'archive',
          c.archived ? 'Restore collection' : 'Archive collection',
          '',
          modal(s, c.archived ? 'coRestore' : 'coArchive'),
          'gold',
        ) +
        opt('bin', 'Delete collection', '', modal(s, rows(c).length ? 'coBlocked' : 'coDelete'), 'rose') +
        cancel
      );
    if (id === 'coReassign')
      return (
        '<h2>Move this transaction?</h2><p>Move this entry from ' +
        esc(s.m.collection.name) +
        ' to ' +
        esc(s.target.name) +
        '? The totals for both collections will change.</p>' +
        foot(
          B('Move transaction', () => {
            s.m.collection = s.target;
            s.m.manualCollection = true;
            close();
          }),
          B('Keep current collection', close, 'link'),
        )
      );
    if (id === 'coConflict') {
      const conflicts = [...s.selected].filter((m) => m.collection);
      return (
        '<h2>Move existing transactions?</h2><p>Each transaction can belong to one collection. These entries will move to ' +
        esc(c.name) +
        '.</p>' +
        entries(s, conflicts) +
        foot(
          B('Move and add all', () => assign(s, c)),
          conflicts.length < s.selected.size
            ? B('Skip conflicts', () => assign(s, c, true), 'secondary')
            : '',
          cancel,
        )
      );
    }
    if (id === 'coActions')
      return (
        '<h2>' +
        plural(s.selected.size) +
        '</h2>' +
        opt('folder', 'Move to another collection', '', jump(s, 'coMove')) +
        opt('close', 'Remove from collection', 'Keep entries in your ledger', modal(s, 'coRemove'), 'gold') +
        cancel
      );
    if (id === 'coRemove' || id === 'coConfirmMove') {
      const target = id === 'coRemove' ? null : s.target;
      return (
        '<h2>' +
        (target ? 'Move to ' + esc(target.name) : 'Remove from ' + esc(c.name)) +
        '?</h2><p>' +
        plural(s.selected.size) +
        ' will stay in your ledger. Account balances won’t change.</p>' +
        foot(
          B(target ? 'Move transactions' : 'Remove from collection', () => assign(s, target)),
          cancel,
        )
      );
    }
    if (id === 'focusStop')
      return (
        smallIcon('focus', 'gold') +
        '<h2>End Focus Mode?</h2><p>New entries will no longer include ' +
        esc(c.name) +
        ' automatically. The collection will stay active.</p>' +
        foot(
          B('End focus', () => stop(s)),
          B('Keep focusing', () => dismiss(s), 'link'),
        )
      );
    if (id === 'focusExpiry')
      return (
        '<h2>Your collection dates have ended</h2>' +
        title(c) +
        '<p>Keep recording late expenses or finish tracking this event.</p>' +
        foot(
          B('End focus', () => stop(s)),
          B(
            'Extend dates',
            () => {
              s.edit = true;
              s.draft = { ...c };
              show(s, 'coNew');
              s.range = { start: c.start, end: c.end };
              s.modal = 'coDates';
            },
            'secondary',
          ),
          btn('Close collection', modal(s, 'coClose'), 'link'),
          B('Continue focusing', () => dismiss(s), 'link'),
        )
      );
    if (id === 'focusDuration' || id === 'focusDate')
      return (
        '<h2>How long should focus last?</h2>' +
        until
          .filter((v) => v !== until[2] || (c.end && c.end >= today))
          .map((v) =>
            row(
              smallIcon('clock', 'mint'),
              v,
              v === until[2] ? date(c.end) : '',
              action(() => {
                s.duration = v;
                s.error = '';
              }),
              s.duration === v ? icon('check', 18) : '<i></i>',
            ),
          )
          .join('') +
        (s.duration === until[3] ? dateField('End focus on', 'deadline', s.deadline) : '') +
        error +
        foot(
          B('Use duration', () => {
            if (s.duration === until[3] && s.deadline < today) {
              s.error = 'Choose today or a later date.';
              return;
            }
            s.modal = b.focus ? 'focusSwitch' : 'focusStart';
          }),
        )
      );
    if (id === 'focusStart' || id === 'focusSwitch')
      return (
        '<h2>' +
        (b.focus ? 'Switch focus?' : 'Start Focus Mode?') +
        '</h2>' +
        title(c) +
        '<p>' +
        (b.focus ? 'Replace ' + esc(b.focus.name) + ' as your focus. ' : '') +
        'New expenses and income will include this collection. You can skip it for any entry.</p>' +
        row(
          smallIcon('clock', 'sky'),
          'Duration',
          s.duration === until[3] ? date(s.deadline) : s.duration,
          modal(s, 'focusDuration'),
        ) +
        foot(
          B(b.focus ? 'Switch focus' : 'Start Focus Mode', () => activate(s)),
          cancel,
        )
      );
    return confirmStatus(s, id);
  }

  let currentForm;
  function draw(s) {
    currentForm = s;
    const main = () => {
      switch (s.screen) {
        case 'collections':
          return directory(s);
        case 'coSearch':
        case 'focusMode':
        case 'coMove':
        case 'coPicker':
          return choose(s);
        case 'coPresets':
          return presetGrid(s);
        case 'coNew':
          return form(s);
        case 'coDetail':
          return detail(s);
        case 'coHistory':
        case 'coExisting':
          return history(s);
        case 'coReview':
          return review(s);
        case 'coBreakdown': {
          const items = rows(s.c);
          return wrap(
            head('Financial breakdown', jump(s, 'coDetail')) +
              title(s.c) +
              financial(items, true) +
              sectionLine('Largest expenses') +
              entries(
                s,
                items
                  .filter((r) => kind(r) === 'Expense' && !r.excludeFromTotals)
                  .sort((a, b) => a.value - b.value)
                  .slice(0, 3),
              ),
            foot(btn('View history', jump(s, 'coHistory'))),
          );
        }
      }
    };
    const html = main();
    return (
      '<div class="pRoot acct plRoot coRoot" data-screen="' +
      s.screen +
      '">' +
      (s.modal
        ? sheet(
            html,
            overlay(s),
            action(() => dismiss(s)),
          )
        : html) +
      '</div>'
    );
  }
  function setup(id) {
    const s = session(),
      b = book(),
      [trip, wedding, renovation, stock, party, cancelled, archived] = b.list;
    if (id === 'coEmpty') {
      b.list = [];
      tx.library().records.forEach((m) => (m.collection = null));
    }
    if (id === 'collections' || id === 'coEmpty') return s;
    if (id === 'coClosed' || id === 'coCancelled' || id === 'coArchived') {
      s.tab = id.slice(2);
      return s;
    }
    if (id === 'coSearch') {
      s.screen = id;
      s.q = 'Trip';
      return s;
    }
    if (id === 'coFilter') {
      s.modal = id;
      s.filter = 'With transactions';
      return s;
    }
    if (id === 'coPresets') {
      s.screen = id;
      return s;
    }
    if (id === 'focusMode') {
      s.screen = id;
      return s;
    }
    if (id === 'focusList') {
      b.focus = trip;
      return s;
    }
    const unused = collection('New apartment', 2, '2027-01-01');
    if (['coFresh', 'coDelete'].includes(id)) b.list.push(unused);
    const c =
      {
        coFresh: unused,
        coDelete: unused,
        coFinished: party,
        coReopen: cancelled,
        coRestore: archived,
        focusSwitch: wedding,
      }[id] || trip;
    setDetail(s, c);
    if (['coNew', 'coDates', 'coCover', 'coEdit', 'coNewFocus'].includes(id)) {
      s.screen = 'coNew';
      s.edit = id === 'coEdit';
      s.auto = id === 'coNewFocus';
      s.draft = s.edit
        ? { ...trip }
        : collection('Limbe getaway', 0, '2026-12-24', '2026-12-27', 'Active', 'Christmas with friends');
      s.range = { start: s.draft.start, end: s.draft.end };
      if (['coDates', 'coCover'].includes(id)) s.modal = id;
    } else if (['coNew', 'coDetail', 'coFinished', 'coFresh'].includes(id)) return s;
    else if (['coExisting', 'coSelected', 'coReview', 'coConflict', 'coAdded'].includes(id)) {
      s.screen = ['coExisting', 'coSelected'].includes(id) ? 'coExisting' : 'coReview';
      if (id !== 'coExisting') s.selected = new Set([0, 3, 8].map((i) => tx.library().records[i]));
      if (id === 'coConflict') s.modal = id;
      if (id === 'coAdded') assign(s, c);
    } else if (['coHistory', 'coHistoryFilter', 'coActions', 'coMove', 'coRemove'].includes(id)) {
      s.screen = id === 'coMove' ? id : 'coHistory';
      if (id === 'coHistoryFilter') {
        s.pending = { ...defaultFilters, kind: 'Expense' };
        s.modal = id;
      }
      if (['coActions', 'coMove', 'coRemove'].includes(id)) {
        s.selected = new Set(rows(c).slice(0, 2));
        s.selecting = true;
        if (id !== 'coMove') s.modal = id;
      }
    } else if (id === 'coBreakdown') s.screen = id;
    else if (id.startsWith('focus')) {
      if (['focusHome', 'focusDrawer', 'focusActive', 'focusSwitch', 'focusStop', 'focusExpiry'].includes(id))
        b.focus = trip;
      if (['focusHome', 'focusDrawer', 'focusActive'].includes(id)) s.screen = 'focusMode';
      else {
        if (id === 'focusExpiry') trip.end = '2026-12-16';
        startFocus(s);
        s.modal = id;
        if (id === 'focusDate') s.duration = until[3];
      }
    } else s.modal = id;
    return s;
  }
  function view(id, state) {
    const b = book();
    const s = (b.page ??= setup(id));
    if (id === 'focusHome' || id === 'focusDrawer')
      return appView(id === 'focusHome' ? 'daily' : 'drawer', state);
    return draw(s);
  }
  function route(to) {
    if (to !== 'collections' && to !== 'focusMode') return;
    const b = book();
    if (to === 'collections' && tx.has(current) && b.page?.screen === 'coDetail') return;
    b.page = session(to);
    b.page.back =
      current === 'tools' ? 'tools' : current === 'drawer' || current === 'focusDrawer' ? 'drawer' : goHome;
    if (to === 'focusMode') b.page.c = b.focus;
  }
  function bind(phone) {
    const s = currentForm;
    const input = phone.querySelector('.coRoot .pFind input');
    if (input)
      input.oninput = () => {
        s.q = input.value;
        const pos = input.selectionStart;
        render();
        const next = main.querySelector('.coRoot .pFind input');
        next.focus();
        next.setSelectionRange(pos, pos);
      };
    for (const el of phone.querySelectorAll('[data-co]'))
      el.oninput = () => {
        const key = el.dataset.co;
        const target = key === 'deadline' ? s : ['start', 'end'].includes(key) ? s.range : s.draft;
        target[key] = el.value;
      };
    const upload = phone.querySelector('.coUpload input');
    if (upload)
      upload.onchange = () => {
        const f = upload.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          s.draft.photo = reader.result;
          dismiss(s);
          render();
        };
        reader.readAsDataURL(f);
      };
  }
  function inherit(m) {
    if (!m.collection && !m.manualCollection && open(book().focus)) {
      m.collection = book().focus;
      m.defaultCollection = true;
    }
  }
  function clearDefault(m) {
    if (m.defaultCollection && !m.manualCollection) m.collection = null;
  }
  function picker(m, filtering) {
    const s = { ...session('coPicker'), exit: close, m, filtering };
    tx.open(() => draw(s));
  }
  function field(m, filtering = false) {
    const c = m.collection;
    const pick = () => picker(m, filtering);
    if (!c)
      return B(
        icon('folder', 17) +
          (filtering
            ? 'All collections'
            : m.manualCollection && book().focus
              ? 'No collection this time'
              : 'Add collection') +
          icon('next', 15),
        pick,
        'coChoose',
      );
    const focused = active(c) && !filtering;
    return `<div class="coField ${focused ? 'coAuto' : ''}">${B(thumb(c) + '<span><small>' + (focused ? icon('focus', 14) + 'Focus Mode' : 'Collection') + '</small>' + esc(c.name) + '</span>', pick, 'coPick')}
      <button aria-label="Remove collection from this entry" data-go="${action(() => {
        m.collection = null;
        m.manualCollection = true;
      })}">${icon('close', 18)}</button></div>`;
  }
  function summary(c, interactive, prefix) {
    if (!c) return '';
    const label = icon('folder', 16) + esc(c.name);
    const showLinked = () => {
      const s = session();
      s.exit = close;
      setDetail(s, c);
      tx.open(() => draw(s));
    };
    return `<div class="pLine txSummary"><span>${prefix}Collection</span>${interactive ? B(label + icon('next', 15), showLinked, 'txChoice') : '<b class="txChoice">' + label + '</b>'}</div>`;
  }
  function prepare(id, s) {
    const b = book(),
      [trip, wedding] = b.list;
    if (id.startsWith('focus')) b.focus = trip;
    if (id === 'coPicker') picker(s.meta, false);
    else if (id === 'coFilters' || id === 'coResults') s.labelsFilter = { ...tx.clone(), collection: trip };
    else if (id === 'focusSkip') s.meta.manualCollection = true;
    else s.meta.collection = id === 'focusOverride' ? wedding : trip;
  }
  function homeCard() {
    const c = book().focus;
    if (!c) return '';
    const detail = () => {
      const s = session();
      setDetail(s, c);
      s.exit = close;
      tx.open(() => draw(s));
    };
    return `<div class="coHome">${B(thumb(c) + '<span><small>' + icon('focus', 14) + 'Focus Mode</small><b>' + esc(c.name) + '</b><small>' + money(totals(rows(c)).spent) + ' spent</small></span>', detail, 'coPick')}${round('dotsMore', 'Manage focus', 'focusMode')}</div>`;
  }
  return {
    has: (id) => Object.hasOwn(catalog, id) || Object.hasOwn(focusScreens, id),
    view,
    bind,
    route,
    examples,
    prepare,
    seed,
    homeCard,
    focusLabel: () => esc(book().focus?.name || 'Off'),
    inherit,
    clearDefault,
    field,
    summary,
  };
})();
