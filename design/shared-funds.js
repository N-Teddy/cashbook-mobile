// Shared Funds screen studies. These are visual routes only, with no live transactions.
const sharedFundViews = (() => {
  const screens = {
    sfOverview: 'Shared funds',
    sfExpanded: 'Shared balance breakdown',
    sfHidden: 'Hidden balances',
    sfTools: 'Shared fund tools',
    sfEmpty: 'No shared funds',
    sfSearch: 'Find a shared fund',
    sfFilter: 'Filter shared funds',
    sfCreate: 'New shared fund',
    sfStyle: 'Fund appearance',
    sfRules: 'Collection rules',
    sfCreateAccount: 'Receiving account',
    sfCreateReview: 'Review shared fund',
    sfCreated: 'Shared fund created',
    sfFirst: 'First contribution',
    sfInfo: 'Fund information',
    sfDetail: 'Holiday house',
    sfContributors: 'Contributors',
    sfContributor: 'Contributor details',
    sfContribution: 'Add contribution',
    sfContributionPerson: 'Choose contributor',
    sfGuest: 'New name',
    sfAccount: 'Contribution account',
    sfContributionReview: 'Review contribution',
    sfContributionDone: 'Contribution recorded',
    sfWithdraw: 'Withdraw from fund',
    sfWithdrawHandoff: 'Hand money to a beneficiary',
    sfWithdrawRecipient: 'Who is it for?',
    sfWithdrawReview: 'Review withdrawal',
    sfWithdrawDone: 'Withdrawal recorded',
    sfHistory: 'Shared fund history',
    sfEntry: 'Entry details',
    sfWithdrawalEntry: 'Withdrawal details',
    sfRefundEntry: 'Refund details',
    sfRefundContributors: 'Refund a contributor',
    sfRefundContributor: 'Contributor balance',
    sfRefundAmount: 'Refund amount',
    sfRefundPartial: 'Partial refund',
    sfRefundLimit: 'Over the refund limit',
    sfRefundAccount: 'Refund from account',
    sfRefundReview: 'Review refund',
    sfRefundDone: 'Refund recorded',
    sfOptions: 'Fund options',
    sfClose: 'Close shared fund',
    sfArchive: 'Archive shared fund',
    sfArchived: 'Archived shared funds',
    sfRestore: 'Restore shared fund',
    sfArchivedDetail: 'Archived fund details',
  };
  group('Shared funds');
  for (const [id, name] of Object.entries(screens)) page(id, name, '', 'app');
  const has = (id) => Object.hasOwn(screens, id);

  const {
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
  } = fundViews.ui;
  const { mark } = fundViews;
  const { avatar } = people;
  paths.refund = 'M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v3';
  const types = {
    Contribution: ['incoming', 'mint', 'sfContribution'],
    Withdrawal: ['outgoing', 'gold', 'sfWithdraw'],
    Refund: ['refund', 'lilac', 'sfRefundAmount'],
  };
  const looks = [
    ['plane', 'sky'],
    ['folder', 'lilac'],
    ['bag', 'rose'],
    ['star', 'gold'],
    ['shield', 'mint'],
    ['wallet', 'stone'],
  ];
  const style = (i) => ({ ico: looks[i][0], tint: looks[i][1] });
  const fresh = (name, description, goal, look, account) => ({
    name,
    description,
    goal,
    ...style(look),
    account,
    rows: [],
    refunds: true,
    withdrawals: true,
  });
  const total = (rows, kind) =>
    rows.reduce(
      (v, r) => v + (kind ? (r.kind === kind ? r.value : 0) : r.kind === 'Contribution' ? r.value : -r.value),
      0,
    );
  const members = (f) => [...new Set(f.rows.filter((r) => r.kind === 'Contribution').map((r) => r.person))];
  function summary(f, p) {
    const rows = f.rows.filter((r) => r.person === p && r.kind !== 'Withdrawal');
    const count = rows.filter((r) => r.kind === 'Contribution').length;
    return {
      rows,
      count,
      paid: total(rows, 'Contribution'),
      returned: total(rows, 'Refund'),
      left: total(rows),
    };
  }
  const funds = (s) => s.list.filter((f) => !f.archived);
  const accounts = (s) => s.book.list.filter((a) => !a.archived);
  const home = (f) => (f.archived ? 'sfArchivedDetail' : 'sfDetail');
  const status = (f) => (f.closed ? 'Closed' : 'Open');
  const plural = (n, label) => n + ' ' + label + (n === 1 ? '' : 's');
  const match = (text, q) => text.toLowerCase().includes(q.trim().toLowerCase());
  const accountIcon = (a) => accountStamp(a.icon, a.tint);
  function example(id, base, large) {
    const book = accountViews.workspace(base, large);
    const ac = book.list.filter((a) => !a.archived);
    const a = ac.find((x) => x.default) || ac[0];
    const bank = ac[2] || a;
    const roster = people.workspace(base).list.filter((p) => !p.archived);
    const names = ['Amélie Njoya', 'Brice Tamo', 'Clara Ekane', 'David Ewane', 'Elise Mbah', 'Franck Ojong'];
    const [amelie, brice, clara, david, elise, franck] = names.map(
      (name, face) => roster.find((p) => p.name === name) || { name, face },
    );
    const guest = { name: 'Thomas M.', temporary: true };
    const f = fresh('Holiday house', 'Weekend in Kribi', 1200000, 0, bank);
    const garden = fresh('Community garden', 'Tools and seedlings', 900000, 1, a);
    const school = fresh('School trip', 'Transport and lunch', 150000, 3, bank);
    const add = (person, value, date, account = a) => ({
      person,
      value,
      date,
      account,
      kind: 'Contribution',
    });
    f.rows = [
      add(amelie, 50000, '17 Dec'),
      {
        kind: 'Withdrawal',
        value: 120000,
        date: '16 Dec',
        account: bank,
        person: brice,
        purpose: 'Hotel deposit',
        note: 'Weekend accommodation',
      },
      {
        kind: 'Refund',
        value: 100000,
        date: '15 Dec',
        account: bank,
        person: amelie,
        note: 'Change of plans',
      },
      add(clara, 100000, '14 Dec'),
      add(brice, 190000, '13 Dec', bank),
      add(guest, 80000, '12 Dec'),
      add(amelie, 150000, '11 Dec', bank),
      add(elise, 110000, '10 Dec'),
      add(david, 130000, '9 Dec'),
      add(amelie, 250000, '8 Dec', bank),
    ];
    garden.rows = [add(franck, 105000, '14 Dec'), add(david, 150000, '11 Dec'), add(elise, 150000, '3 Dec')];
    school.rows = [
      { kind: 'Withdrawal', value: 150000, date: '5 Nov', account: bank, purpose: 'Bus hire' },
      add(clara, 75000, '4 Nov'),
      add(david, 75000, '3 Nov'),
    ];
    school.archived = school.closed = true;
    const draft = fresh('Family reunion', 'Lunch with the family', 300000, 3, a);
    const kind = id.startsWith('sfWithdraw')
      ? 'Withdrawal'
      : id.startsWith('sfRefund')
        ? 'Refund'
        : 'Contribution';
    const s = {
      book,
      roster,
      list: [f, garden, school],
      f,
      draft,
      kind,
      unit: 'XAF',
      person: amelie,
      recipient: brice,
      amount: kind === 'Withdrawal' ? 120000 : kind === 'Refund' ? 350000 : 50000,
      account: kind === 'Contribution' ? a : bank,
      purpose: 'Hotel deposit',
      note: kind === 'Withdrawal' ? 'Weekend accommodation' : '',
      q: '',
      filter: 'All',
      activity: 'All',
      name: 'Thomas M.',
      entry: f.rows[0],
      expanded: id === 'sfExpanded',
      hidden: id === 'sfHidden',
      error: '',
    };
    s.meta =
      kind === 'Withdrawal' ? tx.labels('Accommodation', 'Weekend', 'Family') : tx.labels(null, 'Family');
    if (id === 'sfWithdrawHandoff') {
      s.handoff = true;
      s.purpose = 'Family support';
      s.note = '';
      s.meta.category = null;
    }
    for (const fund of s.list)
      for (const r of fund.rows) {
        r.shared = true;
        r.purposeType = r.kind === 'Withdrawal' ? 'Expense' : '';
        r.meta = r.purposeType
          ? tx.labels(r.purpose === 'Bus hire' ? 'Transportation' : 'Accommodation', 'Weekend', 'Family')
          : tx.labels(null, 'Family');
      }
    if (id === 'sfEmpty' || (base === 'home' && id === 'sfOverview')) s.list = [];
    if (['sfArchivedDetail', 'sfRestore'].includes(id)) s.f = school;
    if (['sfCreated', 'sfFirst'].includes(id)) {
      s.f = draft;
      s.list.unshift(draft);
    }
    if (id === 'sfSearch') s.q = 'Holiday';
    if (id === 'sfRefundPartial') s.amount = 125000;
    if (id === 'sfRefundLimit') s.amount = 400000;
    if (id === 'sfWithdrawalEntry') s.entry = f.rows[1];
    if (id === 'sfRefundEntry') s.entry = f.rows[2];
    if (id.endsWith('Done')) record(s);
    return s;
  }

  function progress(s, f, detail = false) {
    if (!f.goal || s.hidden || f.closed) return '';
    const collected = total(f.rows, 'Contribution') - total(f.rows, 'Refund');
    const pct = Math.min(100, Math.floor((collected * 100) / f.goal));
    return `<div class="fProgress"><div><span style="width:${pct}%"></span></div><small>${pct === 100 ? 'Target reached' : pct + '% of ' + cash(s, f.goal)}</small>${detail ? '<small>' + cash(s, collected) + ' raised after refunds</small>' : ''}</div>`;
  }
  function hero(s, f) {
    const open = funds(s).filter((x) => !x.closed);
    const rows = f ? f.rows : open.flatMap((x) => x.rows);
    const balance = total(rows),
      collected = total(rows, 'Contribution'),
      spent = collected - balance;
    const metric = (title, value) => `<div><span>${title}</span>${big(s, value, 16, 102)}</div>`;
    const split = (name, value) => `<div><span>${name}</span><b>${cash(s, value)}</b></div>`;
    const breakdown = f
      ? split('Contributions', collected) +
        split('Withdrawals', total(rows, 'Withdrawal')) +
        split('Refunds', total(rows, 'Refund'))
      : open.map((x) => split(esc(x.name), total(x.rows))).join('');
    return `<section class="aBalance fHero"><div class="aTop"><button data-go="sf:hide">${f ? 'Available balance' : 'Shared balance'}${icon(s.hidden ? 'hide' : 'eye', 17)}</button><span>${f ? status(f) : plural(open.length, 'open fund')}</span></div>
      ${big(s, balance)}
      ${s.hidden ? '' : f ? progress(s, f, true) : collected ? `<div class="aBar"><i style="width:${(balance * 100) / collected}%"></i></div><div class="aLegend">${metric('Collected', collected)}${metric('Spent & refunded', spent)}</div>` : ''}
      ${!s.hidden && collected ? `${s.expanded ? '<div class="sfBreakdown">' + breakdown + '</div>' : ''}<button class="aExpand" aria-expanded="${s.expanded}" data-go="sf:expand">${s.expanded ? 'Hide' : 'View'} ${f ? 'balance' : 'fund'} breakdown${icon('down', 16)}</button>` : ''}</section>`;
  }
  function faces(list) {
    return `<span class="sfFaces" aria-hidden="true">${list.slice(0, 3).map(avatar).join('')}${list.length > 3 ? '<b>+' + (list.length - 3) + '</b>' : ''}</span>`;
  }
  function cards(s, archive = false) {
    const list = s.list.filter(
      (f) =>
        !!f.archived === archive &&
        (archive || s.filter === 'All' || status(f) === s.filter) &&
        match([f.name, f.description, ...members(f).map((p) => p.name)].join(' '), s.q),
    );
    return (
      list
        .map((f) => {
          const list = members(f);
          return btn(
            `<span class="aTop">${mark(f)}<span class="fName">${esc(f.name)}<small>${f.closed ? 'Closed · ' : ''}${plural(list.length, 'contributor')}</small></span>${big(s, total(f.rows), 16, 112)}${icon('next', 15)}</span>` +
              progress(s, f),
            'sf:open:' + s.list.indexOf(f),
            'aCard',
          );
        })
        .join('') ||
      (archive
        ? blank('archive', 'No archived funds', 'Archived shared funds will appear here.')
        : blank('search', 'No matching funds', 'Try a different name or filter.') +
          link('Clear search and filters', 'sfOverview'))
    );
  }
  function overview(s) {
    const any = funds(s).length;
    const title = head(
      'My money',
      '',
      round('search', 'Search shared funds', 'sfSearch') + round('dotsMore', 'Shared fund tools', 'sfTools'),
    );
    const empty =
      `<div class="oEmpty fFirst"><div class="pArt">${[3, 0, 2].map((face) => avatar({ face })).join('')}${spark()}</div><h2>Start a shared fund</h2><p>Keep track of everyone’s contributions and what you spend together.</p></div>` +
      btn('Create shared fund', 'sf:new');
    return wrap(
      title +
        hero(s) +
        moneyTabs('sfOverview') +
        (any
          ? sectionLine(
              'Shared funds',
              icon('sliders', 16) + (s.filter === 'All' ? 'Filter' : s.filter),
              'sfFilter',
            ) + `<div class="aResults">${cards(s)}</div>`
          : empty),
      (any
        ? `<button class="pAdd" aria-label="Create shared fund" data-go="sf:new">${icon('shared', 25)}${icon('plus', 15)}</button>`
        : '') + tabs('Account'),
      'aList',
    );
  }
  const identity = (f) =>
    `<span class="aIdentity">${mark(f)}<span>${esc(f.name)}<small>${esc(f.description) || status(f)}</small></span></span>`;
  function detail(s) {
    const f = s.f,
      list = members(f),
      locked = f.closed || f.archived;
    const actions = [
      ['plus', 'Contribute', 'mint', 'sf:start:Contribution'],
      ['outgoing', 'Withdraw', 'gold', 'sf:start:Withdrawal'],
      ['refund', 'Refund', 'lilac', 'sfRefundContributors'],
    ];
    const buttons = actions
      .map(
        ([i, l, t, to], index) =>
          `<button class="shortcut" data-go="${to}" ${(index === 1 && (!total(f.rows) || !f.withdrawals)) || (index === 2 && (!total(f.rows) || !f.refunds)) ? 'disabled' : ''}>${smallIcon(i, t)}${l}</button>`,
      )
      .join('');
    return wrap(
      head(
        f.archived ? 'Archived fund' : 'Shared fund',
        f.archived ? 'sfArchived' : 'sfOverview',
        round('dotsMore', 'Fund options', 'sfOptions'),
      ) +
        btn(identity(f) + icon('next', 18), 'sfInfo', 'aDetailName') +
        hero(s, f) +
        (locked
          ? msg(f.archived ? 'Archived · History is still available.' : 'This fund is closed.')
          : '<div class="aActions">' + buttons + '</div>') +
        (list.length
          ? btn(
              faces(list) + `<span>${plural(list.length, 'contributor')}</span>${icon('next', 17)}`,
              'sfContributors',
              'sfRoster',
            ) +
            sectionLine('Recent activity', 'See all' + icon('next', 15), 'sfHistory') +
            entries(s, f.rows.slice(0, 3))
          : blank(
              'people',
              'No contributions yet',
              'Record the first contribution to start tracking this fund.',
            )),
      f.archived ? foot(btn('Restore fund', 'sfRestore')) : '',
    );
  }
  function entries(s, rows, full = false) {
    return rows.length
      ? box(
          rows
            .map((r) => {
              const [ico, tint] = types[r.kind],
                incoming = r.kind === 'Contribution';
              const title = r.purpose || (r.kind === 'Withdrawal' ? r.kind : r.person.name);
              const sub = r.kind === 'Withdrawal' && r.person ? 'To ' + r.person.name : r.kind;
              return btn(
                (r.kind === 'Withdrawal' ? smallIcon(ico, tint) : avatar(r.person)) +
                  `<span>${esc(title)}<small>${esc(sub)} · ${r.date}</small>${full ? tx.trail(r) : ''}</span><span class="pValue ${incoming ? 'pGreen' : ''}">${s.hidden ? '' : incoming ? '+' : '−'}${cash(s, r.value)}</span>`,
                'sf:entry:' + s.f.rows.indexOf(r),
                'pRow',
              );
            })
            .join(''),
        )
      : blank('ledger', 'No entries found', 'Try a different search or filter.');
  }
  function history(s) {
    const rows = s.f.rows.filter(
      (r) =>
        tx.matches(r, s.labelsFilter) &&
        (s.activity === 'All' || r.kind === s.activity) &&
        match([r.person?.name, r.kind, r.purpose, r.note, r.account.name].join(' '), s.q),
    );
    return entries(s, rows, true);
  }

  function personList(s, mode) {
    const refund = mode === 'refund',
      directory = mode === 'recipient' || mode === 'contribution';
    const list = directory ? [...new Set([...members(s.f), ...s.roster])] : members(s.f);
    const rows = list
      .map((p, i) => {
        if (!match(p.name, s.q)) return '';
        const { count, left, paid } = summary(s.f, p);
        const sub =
          (p.temporary ? 'Guest · ' : '') + (count ? plural(count, 'contribution') : p.relation || 'Contact');
        const disabled = refund && !left;
        const tail = directory
          ? icon('next', 17)
          : `<span class="pValue">${cash(s, refund ? left : paid)}<small>${refund ? (disabled ? 'Fully refunded' : 'Refundable') : 'Contributed'}</small></span>`;
        return `<button class="pRow" data-go="sf:${mode}:${i}" ${disabled ? 'disabled' : ''}>${avatar(p)}<span>${esc(p.name)}<small>${esc(sub)}</small></span>${tail}</button>`;
      })
      .join('');
    return rows ? box(rows) : blank('search', 'No matches', 'Try another name.');
  }
  function picker(s, mode) {
    const refund = mode === 'refund',
      giving = mode === 'recipient',
      directory = giving || mode === 'contribution';
    const title = {
      refund: 'Refund a contributor',
      recipient: 'Given to',
      contribution: 'Choose contributor',
      member: 'Contributors',
    }[mode];
    const back = directory ? types[s.kind][2] : home(s.f);
    return wrap(
      head(title, back) +
        (refund ? '<p>Choose who to refund. You can adjust the amount on the next screen.</p>' : '') +
        search(directory ? 'Search people' : 'Search contributors', s.q) +
        (directory ? opt('addFriend', 'Use a new name', 'For this shared fund only', 'sfGuest', 'sky') : '') +
        `<div class="sfResults">${personList(s, mode)}</div>`,
      giving ? foot(link('Continue without a recipient', 'sf:skip')) : '',
    );
  }
  function contributor(s, refund) {
    const f = s.f,
      p = s.person,
      { rows, count, paid, returned, left } = summary(f, p);
    const allowed = f.refunds && !f.closed && !f.archived;
    return wrap(
      head(refund ? 'Contributor balance' : 'Contributor', refund ? 'sfRefundAmount' : 'sfContributors') +
        `<div class="pBio">${avatar(p)}<h1>${esc(p.name)}</h1><small>${plural(count, 'contribution')} · ${esc(f.name)}</small></div>` +
        box(
          line('Contributed', cash(s, paid)) +
            line('Already refunded', cash(s, returned)) +
            (f.refunds ? line('Refundable balance', cash(s, left)) : ''),
        ) +
        sectionLine('Activity') +
        entries(s, rows),
      refund
        ? foot(btn('Back to refund', 'sfRefundAmount'))
        : allowed && left && total(f.rows)
          ? foot(btn('Refund contributor', 'sf:start:Refund'))
          : '',
    );
  }
  function accountPicker(s, setup) {
    const receiving = setup || s.kind === 'Contribution';
    const selected = setup ? s.draft.account : s.account;
    return wrap(
      head(
        receiving ? 'Receiving account' : s.kind === 'Refund' ? 'Refund from' : 'Withdraw from',
        setup ? 'sfRules' : types[s.kind][2],
      ) +
        box(
          accounts(s)
            .map((a, i) =>
              row(
                accountIcon(a),
                esc(a.name),
                kinds[a.type][1],
                'sf:account:' + i,
                icon(a === selected ? 'check' : 'next', 18),
              ),
            )
            .join(''),
        ),
    );
  }
  function validation(s) {
    if (!s.amount) return 'Enter an amount above zero.';
    if (s.kind === 'Refund' && s.amount > summary(s.f, s.person).left)
      return 'The refundable balance is ' + cash(s, summary(s.f, s.person).left) + '.';
    if (s.kind !== 'Contribution' && s.amount > total(s.f.rows))
      return 'Only ' + cash(s, total(s.f.rows)) + ' is available in this fund.';
    if (s.kind === 'Contribution' && !s.person) return 'Choose a contributor.';
    if (s.handoff && !s.recipient) return 'Choose who received the money.';
    if (s.kind === 'Withdrawal' && !s.purpose.trim() && !s.recipient)
      return 'Add a purpose or choose who received the money.';
    return '';
  }
  function movement(s) {
    const f = s.f,
      refund = s.kind === 'Refund',
      out = s.kind === 'Withdrawal',
      p = out ? s.recipient : s.person;
    const left = refund ? summary(f, p).left : total(f.rows);
    const max = refund ? Math.min(left, total(f.rows)) : out ? left : 0;
    const label = refund ? 'Refund amount' : out ? 'Withdraw from fund' : 'Add contribution';
    const accountLabel = out ? 'Withdraw from' : refund ? 'Refund from' : 'Receiving account';
    const personField = choice(
      out ? (s.handoff ? 'Beneficiary' : 'Given to · Optional') : 'Contributor',
      p ? avatar(p) : smallIcon('user', 'mint'),
      esc(p?.name) || 'Choose a person',
      out ? 'sfWithdrawRecipient' : 'sfContributionPerson',
    );
    const lead = refund
      ? btn(
          avatar(p) +
            `<span class="fName">${esc(p.name)}<small>${plural(summary(f, p).count, 'contribution')} · ${esc(f.name)}</small></span>` +
            icon('next', 17),
          'sfRefundContributor',
          'aStatement',
        ) + box(line('Refundable balance', cash(s, left)) + line('Available in fund', cash(s, total(f.rows))))
      : `<div class="aStatement">${mark(f)}<span class="fName">${esc(f.name)}<small>${cash(s, total(f.rows))} available</small></span></div>`;
    return wrap(
      head(label, s.back || (refund ? 'sfRefundContributors' : 'sfDetail')) +
        lead +
        (out
          ? '<div class="oSegment">' +
            btn('For spending', 'sf:use:spend', s.handoff ? '' : 'selected') +
            btn('To a beneficiary', 'sf:use:handoff', s.handoff ? 'selected' : '') +
            '</div>'
          : '') +
        moneyInput(s, 'amount', refund ? 'Amount to refund' : 'Amount', max, 'sf:all') +
        (refund
          ? '<small class="sfHint">Edit the amount for a partial refund.</small>'
          : out
            ? field(
                'Purpose',
                'purpose',
                s.purpose,
                s.handoff ? 'What was this for?' : 'What was the money used for?',
              ) + personField
            : personField) +
        choice(
          accountLabel,
          accountIcon(s.account),
          esc(s.account.name),
          refund ? 'sfRefundAccount' : 'sfAccount',
        ) +
        tx.fields(s.meta, out && !s.handoff ? 'Expense' : '', false, out && !s.handoff) +
        field('Note · Optional', 'note', s.note, 'Add a note') +
        (out && p ? '<small class="sfHint">This won’t change their debt balance.</small>' : ''),
      foot(
        `<div class="pNotice pError sfError" role="alert" ${s.error ? '' : 'hidden'}>${icon('warn', 18)}${s.error}</div>`,
        btn('Review ' + s.kind.toLowerCase(), 'sf:review'),
      ),
      'aForm',
    );
  }
  function record(s) {
    const r = {
      meta: s.meta,
      purposeType: s.kind === 'Withdrawal' && !s.handoff ? 'Expense' : '',
      handoff: s.handoff,
      shared: true,
      kind: s.kind,
      value: s.amount,
      account: s.account,
      note: s.note,
      date: '17 Dec',
      person: s.kind === 'Withdrawal' ? s.recipient : s.person,
      purpose: s.kind === 'Withdrawal' ? s.purpose : '',
    };
    s.f.rows.unshift(r);
    tx.remember(r, s.f.name, true);
    s.entry = r;
  }
  function receipt(s, review, done) {
    const r = review
      ? {
          value: s.amount,
          handoff: s.handoff,
          kind: s.kind,
          person: s.kind === 'Withdrawal' ? s.recipient : s.person,
          account: s.account,
          purpose: s.kind === 'Withdrawal' ? s.purpose : '',
          note: s.note,
          date: '17 Dec',
        }
      : s.entry;
    const { kind, person, value, account } = r,
      [ico, tint, form] = types[kind];
    const incoming = kind === 'Contribution',
      withdraw = kind === 'Withdrawal';
    const label = kind.toLowerCase(),
      title = done ? kind + ' recorded' : review ? 'Review ' + label : kind + ' details';
    const balance = total(s.f.rows) + (review ? (incoming ? value : -value) : 0);
    const left = kind === 'Refund' ? summary(s.f, person).left - (review ? value : 0) : 0;
    const who = incoming
      ? 'Contributor'
      : withdraw
        ? r.handoff
          ? 'Beneficiary'
          : 'Given to'
        : review
          ? 'Refund to'
          : 'Refunded to';
    return wrap(
      (done ? '' : head(title, review ? form : s.entryBack || 'sfHistory')) +
        `<div class="fReceipt">${done ? badge('check') : smallIcon(ico, tint)}<h2>${done ? title : esc(s.f.name)}</h2>${big(s, value, 31, 228)}</div>` +
        box(
          (done ? line('Shared fund', esc(s.f.name)) : '') +
            (person
              ? `<div class="pLine"><span>${who}</span><b class="sfPerson">${avatar(person)}${esc(person.name)}</b></div>`
              : '') +
            (r.purpose ? line('Purpose', esc(r.purpose)) : '') +
            line(incoming ? 'Receiving account' : 'Source account', esc(account.name)) +
            line('Date', r.date + ' 2026') +
            (review || done ? tx.summary(s.meta) : tx.details(r, r.purposeType, s.f.archived || s.f.closed)) +
            (r.note ? line('Note', esc(r.note)) : '') +
            (review || done
              ? (kind === 'Refund' ? line('Still refundable', cash(s, left)) : '') +
                line('Fund balance after', cash(s, balance))
              : ''),
        ),
      review
        ? foot(btn('Record ' + label, 'sf:record'), link('Edit ' + label, form))
        : done
          ? foot(btn('Back to fund', 'sfDetail'), link('View history', 'sfHistory'))
          : '',
    );
  }
  function editor(s) {
    const d = s.draft;
    return wrap(
      head('New shared fund', 'sfOverview') +
        btn(
          `<span class="aIdentity">${mark(d)}<span>Appearance<small>Icon and colour</small></span></span>` +
            icon('palette', 21),
          'sfStyle',
          'aStyle',
        ) +
        field('Fund name', 'name', d.name, 'Family reunion') +
        field('Description · Optional', 'description', d.description, 'What are you collecting for?') +
        field('Target · ' + s.unit + ' · Optional', 'goal', d.goal ? num(d.goal) : '', 'No target') +
        (s.error ? msg(s.error, true) : ''),
      foot(btn('Continue', 'sf:rules')),
      'aForm',
    );
  }
  function rules(s) {
    const d = s.draft;
    const toggle = (key, label, sub) =>
      `<button class="aSwitch" role="switch" aria-checked="${d[key]}" data-go="sf:toggle:${key}"><span>${label}<small>${sub}</small></span><i class="toggle ${d[key] ? 'on' : ''}"></i></button>`;
    return wrap(
      head('Collection rules', 'sfCreate') +
        choice(
          'Default receiving account',
          accountIcon(d.account),
          esc(d.account.name),
          'sfCreateAccount',
          'You can change it for each entry',
        ) +
        toggle('refunds', 'Allow refunds', 'Return all or part of a contributor’s money.') +
        msg('You can’t change the refund rule once the fund opens.') +
        toggle('withdrawals', 'Allow withdrawals', 'Record spending and who received the money.'),
      foot(btn('Review shared fund', 'sfCreateReview')),
      'aForm',
    );
  }
  function info(s, id) {
    const done = id === 'sfCreated',
      review = id === 'sfCreateReview';
    const f = review ? s.draft : s.f;
    return wrap(
      (done
        ? `<div class="aSuccess">${badge('check')}<h1>Shared fund created</h1><p>${esc(f.name)} is ready for its first contribution.</p></div>`
        : head(review ? 'Review shared fund' : 'Fund information', review ? 'sfRules' : home(f)) +
          `<div class="fReceipt">${mark(f)}<h2>${esc(f.name)}</h2></div>`) +
        box(
          (f.description ? line('Description', esc(f.description)) : '') +
            line('Target', f.goal ? cash(s, f.goal) : 'None') +
            line('Receiving account', esc(f.account.name)) +
            line('Refunds', f.refunds ? 'Allowed' : 'Off') +
            line('Withdrawals', f.withdrawals ? 'Allowed' : 'Off'),
        ),
      done
        ? foot(btn('View fund', 'sfDetail'), link('All shared funds', 'sfOverview'))
        : review
          ? foot(btn('Open shared fund', 'sf:create'), link('Edit details', 'sfCreate'))
          : '',
    );
  }

  function screen(s, id) {
    const f = s.f,
      back = home(f),
      name = esc(f.name);
    switch (id) {
      case 'sfOverview':
      case 'sfExpanded':
      case 'sfHidden':
      case 'sfEmpty':
        return overview(s);
      case 'sfTools':
        return sheet(
          overview(s),
          '<h2>Shared fund tools</h2>' +
            opt('plus', 'New shared fund', 'Collect for a group goal', 'sf:new') +
            opt('archive', 'Archived funds', 'View history or restore a fund', 'sfArchived', 'stone') +
            link('Cancel', 'sfOverview'),
          'sfOverview',
        );
      case 'sfFilter':
        return sheet(
          overview(s),
          '<h2>Filter by status</h2>' +
            ['All', 'Open', 'Closed'].map((x) => check(x, s.filter === x, 'sf:filter:' + x)).join('') +
            link('Cancel', 'sfOverview'),
          'sfOverview',
        );
      case 'sfSearch':
      case 'sfArchived':
        return wrap(
          head(id === 'sfSearch' ? 'Find a shared fund' : 'Archived funds', 'sfOverview') +
            (id === 'sfSearch' ? search('Fund, description or contributor', s.q) : '') +
            `<div class="sfResults aResults">${cards(s, id === 'sfArchived')}</div>`,
        );
      case 'sfCreate':
        return editor(s);
      case 'sfStyle':
        return sheet(
          editor(s),
          '<h2>Fund appearance</h2><div class="sfStyles">' +
            looks
              .map(
                ([ico], i) =>
                  `<button aria-label="${ico}" aria-pressed="${s.draft.ico === ico}" data-go="sf:style:${i}">${mark(style(i))}</button>`,
              )
              .join('') +
            '</div>',
          'sfCreate',
        );
      case 'sfRules':
        return rules(s);
      case 'sfCreateAccount':
      case 'sfRefundAccount':
      case 'sfAccount':
        return accountPicker(s, id === 'sfCreateAccount');
      case 'sfCreated':
      case 'sfInfo':
      case 'sfCreateReview':
        return info(s, id);
      case 'sfDetail':
      case 'sfFirst':
      case 'sfArchivedDetail':
        return detail(s);
      case 'sfContributors':
        return picker(s, 'member');
      case 'sfRefundContributors':
        return picker(s, 'refund');
      case 'sfWithdrawRecipient':
        return picker(s, 'recipient');
      case 'sfContributionPerson':
        return picker(s, 'contribution');
      case 'sfGuest':
        return wrap(
          head('Use a new name', s.kind === 'Withdrawal' ? 'sfWithdrawRecipient' : 'sfContributionPerson') +
            field('Full name', 'name', s.name, 'Enter a name') +
            '<p>This name stays in this shared fund.</p>' +
            (s.error ? msg(s.error, true) : ''),
          foot(btn('Use name', 'sf:guest')),
          'aForm',
        );
      case 'sfContributor':
      case 'sfRefundContributor':
        return contributor(s, id === 'sfRefundContributor');
      case 'sfRefundLimit':
        s.error = validation(s);
        return movement(s);
      case 'sfContribution':
      case 'sfWithdraw':
      case 'sfWithdrawHandoff':
      case 'sfRefundAmount':
      case 'sfRefundPartial':
        return movement(s);
      case 'sfHistory':
        return wrap(
          head('Fund history', back) +
            `<div class="aStatement">${mark(f)}<span class="fName">${name}</span>${big(s, total(f.rows), 16, 110)}</div>` +
            search('Person, purpose or account', s.q) +
            '<div class="fChips">' +
            ['All', ...Object.keys(types)]
              .map((x) => btn(x, 'sf:activity:' + x, s.activity === x ? 'picked' : ''))
              .join('') +
            '</div>' +
            tx.filters(s) +
            '<div class="sfResults">' +
            history(s) +
            '</div>',
        );
      case 'sfOptions':
        return sheet(
          detail(s),
          '<h2>' +
            name +
            '</h2>' +
            opt('list', 'Fund information', 'Target, rules and receiving account', 'sfInfo', 'sky') +
            (f.rows.length
              ? opt('people', 'Contributors', 'View individual balances', 'sfContributors') +
                opt(
                  'ledger',
                  'Fund history',
                  'All contributions, withdrawals and refunds',
                  'sfHistory',
                  'lilac',
                )
              : '') +
            (f.archived
              ? opt('archive', 'Restore fund', 'Return to Shared funds', 'sfRestore')
              : (!f.closed ? opt('lock', 'Close fund', 'Stop accepting entries', 'sfClose', 'gold') : '') +
                opt('archive', 'Archive fund', 'Keep history and hide from the list', 'sfArchive', 'stone')) +
            link('Cancel', back),
          back,
        );
      case 'sfClose':
      case 'sfArchive':
      case 'sfRestore': {
        const close = id === 'sfClose',
          restore = id === 'sfRestore',
          blocked = close && total(f.rows) > 0;
        const action = close ? 'Close' : restore ? 'Restore' : 'Archive';
        const text = blocked
          ? 'Withdraw or refund the remaining ' + cash(s, total(f.rows)) + ' before closing this fund.'
          : close
            ? 'You can still view contributions and history. New entries will be disabled.'
            : restore
              ? 'This fund will appear in Shared funds again.'
              : 'The fund will move to Archived funds with its history. You can restore it later.';
        return sheet(
          detail(s),
          smallIcon(close ? 'lock' : 'archive', close ? 'gold' : 'mint') +
            '<h2>' +
            (blocked ? 'Money remaining' : action + ' ' + name + '?') +
            '</h2><p>' +
            text +
            '</p>' +
            foot(
              blocked ? btn('Back to fund', back) : btn(action + ' fund', 'sf:' + action.toLowerCase()),
              blocked
                ? f.refunds
                  ? link('Refund a contributor', 'sfRefundContributors')
                  : ''
                : link('Cancel', back),
            ),
          back,
        );
      }
      default:
        return receipt(s, id.endsWith('Review'), id.endsWith('Done'));
    }
  }
  let live;
  function view(id, state) {
    const s =
      mode === 'gallery'
        ? example(id, state.base, state.large)
        : (live ??= example(id, state.base, state.large));
    s.unit = state.unit;
    return `<div class="pRoot acct funds sf">${screen(s, id)}</div>`;
  }
  function route(to, inside) {
    if (!inside) {
      live = null;
      return to;
    }
    if (!has(current)) {
      if (has(to)) {
        if (!live || live.book !== accountViews.workspace(demo.base, demo.large))
          live = example(to, demo.base, demo.large);
        live.hidden = demo.hidden;
      }
      return to;
    }
    const s = live,
      f = s.f;
    s.error = '';
    if (!to.startsWith('sf:')) {
      if (to === 'sfOverview') {
        s.q = '';
        s.filter = 'All';
        s.expanded = false;
      }
      if (to === 'sfHistory' && !current.endsWith('Entry')) {
        s.q = '';
        s.activity = 'All';
      }
      if (
        [
          'sfRefundContributors',
          'sfContributors',
          'sfSearch',
          'sfWithdrawRecipient',
          'sfContributionPerson',
          'sfArchived',
        ].includes(to)
      )
        s.q = '';
      if (to === 'sfGuest') s.name = '';
      return to;
    }
    const [, cmd, value] = to.split(':');
    const form = types[s.kind][2];
    switch (cmd) {
      case 'hide':
        s.hidden = demo.hidden = !s.hidden;
        break;
      case 'expand':
        s.expanded = !s.expanded;
        break;
      case 'filter':
        s.filter = value;
        return 'sfOverview';
      case 'activity':
        s.activity = value;
        break;
      case 'open':
        s.f = s.list[value];
        s.expanded = false;
        s.q = '';
        return home(s.f);
      case 'new':
        s.draft = fresh('', '', 0, 3, accounts(s).find((a) => a.default) || accounts(s)[0]);
        return s.draft.account ? 'sfCreate' : 'aType';
      case 'style':
        Object.assign(s.draft, style(value));
        return 'sfCreate';
      case 'toggle':
        s.draft[value] = !s.draft[value];
        break;
      case 'rules':
        if (!s.draft.name.trim()) {
          s.error = 'Give this fund a name.';
          break;
        }
        return 'sfRules';
      case 'create':
        s.f = s.draft;
        s.list.unshift(s.f);
        s.expanded = false;
        return 'sfCreated';
      case 'member':
      case 'refund':
        s.person = members(f)[value];
        return cmd === 'refund' ? route('sf:start:Refund', true) : 'sfContributor';
      case 'use':
        if (value === 'handoff') collections.clearDefault(s.meta);
        if (value === 'handoff' && !s.handoff) {
          s.spendCategory = s.meta.category;
          s.meta.category = null;
        }
        if (value === 'spend' && s.handoff) s.meta.category = s.spendCategory;
        s.handoff = value === 'handoff';
        return 'sfWithdraw';
      case 'start':
        s.handoff = false;
        s.meta = tx.clone();
        s.kind = value;
        s.note = '';
        s.purpose = '';
        s.recipient = null;
        s.back = current;
        s.account = accounts(s).includes(f.account) ? f.account : accounts(s)[0];
        if (!s.account) return 'aType';
        if (value !== 'Refund') s.person = null;
        s.amount = value === 'Refund' ? summary(f, s.person).left : 0;
        return types[value][2];
      case 'account':
        if (current === 'sfCreateAccount') {
          s.draft.account = accounts(s)[value];
          return 'sfRules';
        }
        s.account = accounts(s)[value];
        return form;
      case 'guest':
      case 'recipient':
      case 'contribution': {
        const list = [...new Set([...members(f), ...s.roster])];
        const name = s.name.trim();
        if (cmd === 'guest' && !name) {
          s.error = 'Enter a name.';
          break;
        }
        const p =
          cmd === 'guest'
            ? list.find((x) => x.name.toLowerCase() === name.toLowerCase()) || { name, temporary: true }
            : list[value];
        if (s.kind === 'Withdrawal') s.recipient = p;
        else s.person = p;
        return form;
      }
      case 'skip':
        s.recipient = null;
        return form;
      case 'all':
        s.amount = Math.min(total(f.rows), s.kind === 'Refund' ? summary(f, s.person).left : Infinity);
        return form;
      case 'review':
        s.error = validation(s);
        return s.error ? form : form.replace('Amount', '') + 'Review';
      case 'record':
        record(s);
        return form.replace('Amount', '') + 'Done';
      case 'entry':
        s.entry = f.rows[value];
        s.entryBack = current;
        return s.entry.kind === 'Withdrawal'
          ? 'sfWithdrawalEntry'
          : s.entry.kind === 'Refund'
            ? 'sfRefundEntry'
            : 'sfEntry';
      case 'archive':
        f.archived = true;
        s.q = '';
        return 'sfArchived';
      case 'restore':
        f.archived = false;
        return 'sfDetail';
      case 'close':
        f.closed = true;
        return 'sfDetail';
    }
    return current;
  }
  function bind(phone) {
    const root = phone.querySelector('.aSheet') || phone.querySelector('.sf'),
      s = live;
    const searchInput = root.querySelector('input[type=search]');
    if (searchInput)
      searchInput.oninput = () => {
        s.q = searchInput.value;
        const pick = {
          sfRefundContributors: 'refund',
          sfContributors: 'member',
          sfContributionPerson: 'contribution',
          sfWithdrawRecipient: 'recipient',
        };
        root.querySelector('.sfResults').innerHTML =
          current === 'sfHistory'
            ? history(s)
            : current === 'sfSearch'
              ? cards(s)
              : personList(s, pick[current]);
      };
    for (const input of root.querySelectorAll('[data-f]')) {
      const key = input.dataset.f,
        numeric = ['amount', 'goal'].includes(key);
      const target = current === 'sfCreate' ? s.draft : s;
      const fit = () =>
        input.style.setProperty('--valueSize', Math.floor(440 / Math.max(1, input.value.length)) + 'px');
      if (numeric) {
        fit();
        input.inputMode = 'numeric';
        input.onfocus = () => input.select();
      }
      input.oninput = () => {
        if (numeric) {
          const digits = input.value.replace(/\D/g, '').slice(0, 13);
          target[key] = Number(digits);
          input.value = digits ? num(target[key]) : '';
          fit();
        } else target[key] = input.value;
        const err = root.querySelector('.sfError');
        if (err) err.hidden = true;
      };
    }
  }
  return { has, view, route, bind };
})();
