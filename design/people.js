// People is a self-contained preview. Each gallery tile starts with its own example data.
const people = (() => {
  Object.assign(paths, {
    archive: 'M3 4h18v5H3ZM5 9v11h14V9M10 13h4',
    address: 'M5 3h15v18H5ZM3 7h3m-3 5h3m-3 5h3M15 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M9 17q3-6 7 0',
    gift: 'M3 8h18v4H3ZM5 12v9h14v-9M12 21V8Q6 0 5 5Q4 8 12 8Q20 8 19 5Q18 0 12 8',
    minus: 'M4 12h16',
    bin: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    dotsMore: 'M5 12h.5M12 12h.5M19 12h.5',
    calendar: 'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 14h1m4 0h1m-6 3h1',
    warn: 'M12 2 1 21h22ZM12 9v5m0 3v.2',
    addFriend: 'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 20a7 6 0 0 1 14 0M19 6v8m-4-4h8',
  });
  const screens = {
    people: 'People',
    pNew: 'No transactions yet',
    pClear: 'All debts settled',
    pOwed: 'Owes you',
    pMenu: 'Person · More options',
    pHistory: 'History',
    pOwing: 'You owe',
    pEmpty: 'First person',
    pSearch: 'Search & filters',
    pSettled: 'Settled',
    pSource: 'Add a person',
    pAccess: 'Contact access',
    pContacts: 'Choose contacts',
    pCreate: 'New person',
    pPhoto: 'Adjust photo',
    pEdit: 'Edit person',
    pActions: 'Money actions',
    pLend: 'Lend money',
    pBorrow: 'Borrow money',
    pRepay: 'Repayment',
    pExcess: 'Overpayment',
    pGift: 'Gift',
    pFunds: 'Choose money source',
    pFundIn: 'Receive into a fund',
    pFundLow: 'Insufficient allocation',
    pFundReview: 'Loan from a fund',
    pFundHistory: 'Linked fund activity',
    pAccounts: 'Choose an account',
    pMany: 'Search 10 accounts',
    pLimited: 'Insufficient funds',
    pReview: 'Review entry',
    pSuccess: 'Entry saved',
    pWrite: 'Write off debt',
    pConfirm: 'Review write-off',
    pArchive: 'Archive person',
    pArchived: 'Archived people',
    pRead: 'Archived profile',
    pRestore: 'Restore person',
    pDelete: 'Delete person',
    pLow: 'Insufficient balance',
    pMissing: 'No active account',
    pDebt: 'Outstanding debt',
    pKeep: 'History retained',
  };
  group('People');
  for (const [id, label] of Object.entries(screens)) page(id, label, '', 'app');
  const has = (id) => Object.hasOwn(screens, id);
  const escape = (value) =>
    String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const number = (value) => Math.abs(value).toLocaleString('en-US');
  const first = (p) => escape(p.name.split(' ')[0]);
  const direction = (n) => (n > 0 ? 'Owes you' : n < 0 ? 'You owe' : 'Settled');
  const tone = (n) => (n > 0 ? 'pGreen' : n < 0 ? 'pRust' : 'pGray');
  const contacts = [
    ['Alain Talla', '670 214 598', 5],
    ['Belinda Ngo', '691 425 021', 0],
    ['Chris Muna', '675 513 202', 3],
    ['Dina Bella', '699 172 808', 2],
    ['Eric Njie', '652 731 201', 1],
    ['Grace Eno', '678 923 644', 4],
    ['Jean Paul', '690 728 494', 6],
  ].map(([name, phone, face]) => ({ name, phone: '+237 ' + phone, face, net: 0, history: [] }));
  function sample(id, base) {
    const list = [
      ['Amélie Njoya', 'Friend', 35000, 0],
      ['Brice Tamo', 'Colleague', -12500, 1],
      ['Clara Ekane', 'Sister', 0, 2],
      ['David Ewane', 'Friend', 50000, 3],
      ['Elise Mbah', 'Cousin', 18000, 4],
      ['Franck Ojong', 'Brother', -30000, 5],
      ['Gloria Ngu', 'Friend', 12000, 6],
      ['Henri Sama', 'Neighbour', 0, null],
      ['Irene Foka', 'Colleague', 0, 4],
    ].map(([name, relation, net, face], i) => ({
      name,
      relation,
      net,
      face,
      archived: i === 8,
      history: net ? [[net > 0 ? 'You lent' : 'You borrowed', -net, '10 Dec', 'Cash']] : [],
    }));
    list[0].phone = '+237 670 521 873';
    list[0].note = 'Met at university';
    list[0].history = [
      ['Repayment', 15000, '16 Dec', 'MTN MoMo'],
      ['You lent', -50000, '12 Dec', 'Cash'],
      ['Gift sent', -5000, '5 Dec', 'MTN MoMo'],
      ['Repayment', 10000, '28 Nov', 'Cash'],
      ['You lent', -10000, '21 Nov', 'Cash'],
    ];
    for (const i of [2, 8])
      list[i].history = [
        ['Repayment', 20000, '9 Dec', 'Cash'],
        ['You lent', -20000, '4 Dec', 'Cash'],
      ];
    if (id === 'pNew' || id === 'pClear') {
      list.length = id === 'pNew' ? 3 : 5;
      for (const p of list) {
        if (id === 'pNew') p.history = [];
        else if (p.net) p.history.unshift(['Repayment', p.net, '17 Dec', 'Cash']);
        p.net = 0;
      }
    }
    for (const p of list)
      for (const item of p.history) {
        const [name, value, date, account] = item;
        item[6] = {
          name,
          value,
          date,
          account,
          purposeType: name.includes('Gift') ? (value > 0 ? 'Income' : 'Expense') : '',
          meta: name.includes('Gift')
            ? tx.labels('Gifts', 'Family')
            : tx.labels(null, name.includes('lent') ? 'School fees' : 'Personal'),
        };
      }
    const index =
      { pOwing: 1, pSettled: 2, pArchive: 2, pKeep: 2, pRead: 8, pRestore: 8, pDelete: 7 }[id] || 0;
    const type =
      {
        pBorrow: 'Borrow',
        pFundIn: 'Borrow',
        pRepay: 'Repay',
        pGift: 'Gift',
        pWrite: 'Write',
        pConfirm: 'Write',
        pMissing: 'Write',
        pExcess: 'Repay',
        pReview: 'Repay',
        pSuccess: 'Repay',
      }[id] || 'Lend';
    if (id === 'pSuccess') {
      list[0].net -= 15000;
      list[0].history.unshift(['Repayment', 15000, '17 Dec', 'MTN MoMo']);
    }
    return {
      fund: ['pFundReview', 'pFundLow'].includes(id) ? 0 : undefined,
      list: id === 'pEmpty' || base === 'home' ? [] : list,
      person: list[index],
      type,
      meta: type === 'Gift' ? tx.labels('Gifts', 'Family') : tx.labels(null, 'School fees'),
      value: { pExcess: 40000, pLow: 300000, pLimited: 300000, pWrite: 35000, pConfirm: 35000 }[id] || 15000,
      manyAccounts: id === 'pMany',
      filter: 'All',
      query: id === 'pSearch' ? 'Friend' : '',
      selections: [],
      account: 0,
      day: '2026-12-17',
      note: type === 'Write' ? 'Agreed to forgive the remaining balance.' : '',
      form:
        id === 'pEdit'
          ? { ...list[0] }
          : id === 'pPhoto'
            ? { ...contacts[1] }
            : { name: '', net: 0, history: [] },
      editing: id === 'pEdit',
      zoom: 1,
      overlay: '',
      queue: [],
    };
  }

  // Small illustrated portraits share the palette and linework of the Home profile.
  function avatar(p) {
    const i = p.face;
    if (p.url)
      return `<span class="pFace"><img src="${p.url}" alt="" style="transform:scale(${p.scale || 1})"></span>`;
    if (i == null)
      return `<span class="pFace pLetters">${
        escape(
          p.name
            .split(' ')
            .map((x) => x[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
        ) || icon('user', 34)
      }</span>`;
    const [bg, skin, shirt] = [
      ['#ffcf94', '#a65c38', '#276553'],
      ['#bcdce8', '#754334', '#f5ad4a'],
      ['#ecc5dd', '#cb804d', '#763c62'],
      ['#c5dbb3', '#995532', '#34497c'],
      ['#dbcef7', '#77402e', '#e39561'],
      ['#ffd0bb', '#c17c50', '#405c54'],
      ['#b2e4da', '#8f4b36', '#cc6161'],
    ][i];
    const hair = [
      'M12 43Q4 32 10 21Q8 8 21 9Q30 0 39 8Q52 7 51 20Q59 28 49 43Z',
      'M15 28V15Q16 7 24 9Q30 4 38 9Q47 8 45 27Z',
      'M10 48Q2 8 29 9Q53 6 50 48ZM19 12a11 11 0 1 1 22 0a11 11 0 1 1-22 0',
      'M15 26Q6 8 23 8Q28 1 37 7Q51 6 45 26Z',
      'M11 47Q6 11 23 10Q31 1 42 10Q55 14 49 47Z',
      'M15 28Q10 8 30 8Q50 8 45 28Z',
      'M13 40Q4 22 16 14Q12 4 23 4Q31 2 31 11Q40-1 47 9Q49 14 45 17Q56 34 44 42Z',
    ][i];
    return `<svg class="pFace" viewBox="0 0 60 60" aria-hidden="true" style="background:${bg}">
      <path fill="#29242a" d="${hair}"/>
      <path fill="${skin}" d="M23 34h14v17H23Z"/><path fill="#391f2244" d="M23 38h14v5l-14 4Z"/>
      <path fill="${skin}" d="M16 26Q10 22 13 31Q14 34 17 33Q19 43 30 43T43 33Q48 34 48 28Q47 24 44 26L43 19${i % 2 ? 'Q29 16 17 19' : 'Q32 19 28 13Q25 21 17 22'}Z"/>
      <path fill="${shirt}" d="M5 61Q8 46 23 45Q30 53 37 45Q52 46 55 61Z"/>
      ${i === 3 || i === 5 ? '<path fill="#33262a" d="M16 29Q30 47 44 29Q42 45 30 44T16 29"/>' : ''}
      <path stroke="#291c1b" stroke-width="2.6" stroke-linecap="round" d="M24 27v1m12-1v1"/>
      <path fill="none" stroke="#fff3d8" stroke-width="1.9" stroke-linecap="round" d="M26 34q4 4 8 0"/>
      ${i === 1 || i === 4 ? '<path fill="none" stroke="#272229" stroke-width="1.5" d="M29 27a5.5 5.5 0 1 1-11 0a5.5 5.5 0 1 1 11 0h2a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0"/>' : i % 2 ? '' : '<path stroke="#ffda8c" stroke-width="3" stroke-linecap="round" d="M15 34v1m30-1v1"/>'}
    </svg>`;
  }

  const head = (label, back, extra = '') =>
    `<div class="pHead">${back ? round('back', 'Back', back) : ''}<h1>${label}</h1>${extra}</div>`;
  const wrap = (body, bottom = '') => `<div class="pScreen"><div class="pBody">${body}</div>${bottom}</div>`;
  const sheet = (base, content, back) =>
    `<div class="pUnder" inert>${base}</div><button class="scrim" aria-label="Dismiss" data-go="${back}"></button><div class="tray pTray"><i></i>${content}</div>`;
  const money = (s, n) => (s.hidden ? '••••••' : number(n) + ' ' + s.unit);
  const focusId = (p) => (p.archived ? 'pRead' : p.net > 0 ? 'pOwed' : p.net < 0 ? 'pOwing' : 'pSettled');
  const identity = (p) =>
    `<div class="pIdentity">${avatar(p)}<div>${escape(p.name)}<small>${escape(p.relation || p.phone || 'Personal contact')}</small></div></div>`;
  const option = (ico, label, desc, to, tint = 'mint') =>
    btn(
      smallIcon(ico, tint) + `<span>${label}<small>${desc}</small></span>` + icon('next', 17),
      to,
      'pOption',
    );
  function fromList(s) {
    const active = s.list.filter((p) => !p.archived);
    if (!active.length) return 'pEmpty';
    if (active.some((p) => p.net)) return 'people';
    return active.some((p) => p.history.length) ? 'pClear' : 'pNew';
  }
  function totals(s) {
    const half = (sign, label) => {
      const group = s.list.filter((p) => !p.archived && p.net * sign > 0);
      const total = group.reduce((n, p) => n + p.net, 0);
      const faces =
        group.slice(0, 3).map(avatar).join('') +
        (group.length > 3 ? `<span>+${group.length - 3}</span>` : '');
      return btn(
        `<span class="pLabel">${icon(sign < 0 ? 'outgoing' : 'incoming', 16)}${label}</span>
        ${amount(s.hidden ? '••••••' : number(total), s.unit, 24, 103)}
        <span class="pStack">${faces || 'No one'}${icon('next', 16)}</span>`,
        'filter:' + direction(sign),
        'pHalf',
      );
    };
    return `<section class="pTotals">${half(-1, 'You owe')}${half(1, 'People owe you')}</section>`;
  }
  const filters = ['All', 'Owes you', 'You owe', 'Settled'];
  const chips = (s) =>
    `<div class="pChips">${filters.map((f) => btn(f, 'filter:' + f, s.filter === f ? 'picked' : '')).join('')}</div>`;
  const search = (value, placeholder) =>
    `<label class="pFind">${icon('search', 19)}<input type="search" aria-label="${placeholder}" placeholder="${placeholder}" value="${escape(value)}"></label>`;
  function personStatus(s, p) {
    if (p.archived) return icon('next', 17);
    if (!p.history.length) return '<span class="pValue pGray"><small>No transactions yet</small></span>';
    return `<span class="pValue ${tone(p.net)}">${p.net ? money(s, p.net) : icon('check', 16)}<small>${direction(p.net)}</small></span>`;
  }
  function rows(s, archived = false) {
    const matches = s.list.filter(
      (p) =>
        !!p.archived === archived &&
        (archived || s.filter === 'All' || (p.history.length && s.filter === direction(p.net))) &&
        (archived || [p.name, p.relation].join(' ').toLowerCase().includes(s.query.trim().toLowerCase())),
    );
    return matches.length
      ? `<div class="pBox">${matches.map((p) => btn(identity(p) + personStatus(s, p), 'person:' + s.list.indexOf(p), 'pRow')).join('')}</div>`
      : `<div class="pBlank">${icon(archived ? 'archive' : 'search', 30)}<h2>${archived ? 'No archived people' : 'No matches'}</h2>${archived ? '' : link('Clear search and filters', 'clearPeople')}</div>`;
  }
  function overview(s, id) {
    if (id === 'pArchived')
      return wrap(
        head('Archived people', fromList(s)) +
          '<p>Restore someone to record new entries.</p>' +
          rows(s, true),
      );
    if (id === 'pSearch')
      return wrap(
        head('Find someone', 'people') +
          search(s.query, 'Name or relationship') +
          (fromList(s) === 'people' ? chips(s) : '') +
          `<div class="pResults">${rows(s)}</div>`,
      );
    const top = head(
      'People',
      '',
      round('archive', 'Archived people', 'pArchived') +
        (id === 'pEmpty' ? '' : round('search', 'Search people', 'pSearch')),
    );
    const empty = `<div class="pBlank pFirst"><div class="pArt">${[3, 0, 2].map((face) => avatar({ face })).join('')}${spark()}</div>
      <h1>Who’s in your circle?</h1><p>Add someone to keep track of loans, repayments and gifts together.</p>
      ${btn(icon('address') + 'Choose from contacts', 'pAccess')}${link('Add manually', 'manual')}</div>`;
    const add = `<button class="pAdd" aria-label="Add person" data-go="pSource">${icon('addFriend', 26)}</button>`;
    if (id === 'pEmpty') return wrap(top + empty, add + tabs('People'));
    const summary =
      id === 'pNew'
        ? '<p>Choose someone to record your first loan or gift.</p>'
        : id === 'pClear'
          ? `<div class="pClear">${smallIcon('check', 'mint')}<span>You’re all settled up<small>No outstanding balances</small></span></div>`
          : totals(s) + chips(s);
    return wrap(top + summary + rows(s), add + tabs('People'));
  }

  function contactRows(s, q = '') {
    return (
      contacts
        .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
        .map((c) => {
          const exists = s.list.some((p) => p.phone === c.phone);
          const selected = s.selections.includes(c);
          return btn(
            identity(c) +
              (exists
                ? '<small>Added</small>'
                : `<span class="pTick">${selected ? icon('check', 15) : ''}</span>`),
            exists ? '' : 'choose:' + contacts.indexOf(c),
            'pRow' + (selected ? ' picked' : ''),
          );
        })
        .join('') || '<p>No matching contacts</p>'
    );
  }
  const input = (label, key, val, placeholder, type = 'text') =>
    `<label class="field">${label}<input type="${type}" data-field="${key}" class="box" value="${escape(val || '')}" placeholder="${placeholder}"></label>`;
  function addView(s, id) {
    const back = fromList(s);
    if (id === 'pSource')
      return sheet(
        overview(s, back),
        '<h2>Add a person</h2>' +
          option('address', 'Choose from contacts', 'Select one or more people', 'pAccess') +
          option('edit', 'Add manually', 'Enter their details yourself', 'manual', 'gold'),
        back,
      );
    if (id === 'pAccess')
      return sheet(
        overview(s, back),
        `<div class="pArt">${[1, 2, 5].map((face) => avatar({ face })).join('')}${spark()}</div>
      <h2>Choose who to add</h2><p>Use your phone’s contacts to fill in names, numbers and photos. Only the people you select will be added to this profile.</p>` +
          foot(btn('Choose contacts', 'pContacts'), link('Add manually instead', 'manual')),
        back,
      );
    if (id === 'pContacts')
      return wrap(
        head('Choose contacts', 'pAccess') +
          search('', 'Search contacts') +
          `<div class="pBox pResults">${contactRows(s)}</div>`,
        foot(btn('Review selection', 'importPeople')),
      );
    const f = s.form;
    if (id === 'pPhoto')
      return wrap(
        head('Adjust photo', s.editing ? 'pEdit' : 'pCreate') +
          `<div class="pCrop">${avatar(f)}</div>
      <label class="pZoom">${icon('minus')}<input aria-label="Zoom" type="range" min="1" max="2" step=".05" value="${s.zoom}">${icon('plus')}</label>
      <label class="pUpload">${icon('camera')} Choose a photo<input type="file" accept="image/*"></label>`,
        foot(btn('Use photo', 'usePhoto'), link('Remove photo', 'removePhoto')),
      );
    const title = s.editing ? 'Edit person' : s.importing ? 'Review contact' : 'Add person';
    return wrap(
      head(title, s.editing ? focusId(s.person) : s.importing ? 'pContacts' : back) +
        `<div class="pForm"><button class="pPhoto" data-go="pPhoto" aria-label="Change photo">${avatar(f)}${smallIcon('camera', 'mint')}</button>
      ${s.importing ? `<small>${s.queue.length ? 'Review each contact before saving.' : 'From your phone contacts'}</small>` : ''}
      ${input('Full name', 'name', f.name, 'Enter their name')}
      ${input('Phone number · Optional', 'phone', f.phone, '+237 6XX XXX XXX', 'tel')}
      ${input('Relationship · Optional', 'relation', f.relation, 'Friend, family, colleague…')}
      ${input('Notes · Optional', 'note', f.note, 'Add a note')}</div>`,
      foot(
        btn(
          s.editing ? 'Save changes' : s.queue.length ? 'Save and review next' : 'Save person',
          'savePerson',
        ),
      ),
    );
  }
  function history(s, full = false) {
    const p = s.person;
    if (!p.history.length)
      return '<div class="pBlank"><h2>No entries yet</h2><p>Loans, repayments and gifts will appear here.</p></div>';
    const rows = p.history.filter((item) => !full || tx.matches(item[4] || item[6] || {}, s.labelsFilter));
    if (!rows.length) return '<p>No entries match these filters.</p>';
    return `<div class="pBox">${rows
      .slice(0, full ? undefined : 3)
      .map((item) => {
        const [name, n, date, acc, record, fid] = item;
        const r = record || (item[6] ??= { name, value: n, date, account: acc, meta: tx.clone() });
        const to = fundViews.entryLink(fid, record);
        const gift = name.includes('Gift'),
          write = name === 'Write-off';
        const body = `${smallIcon(gift ? 'gift' : write ? 'edit' : n > 0 ? 'incoming' : 'outgoing', gift ? 'lilac' : write ? 'stone' : n > 0 ? 'mint' : 'gold')}
        <span>${name}<small>${date} · ${escape(acc)}</small>${full ? tx.trail(r) : ''}</span><span class="pValue ${n > 0 && !write ? 'pGreen' : ''}">${write || s.hidden ? '' : n > 0 ? '+' : '−'}${money(s, n)}</span>`;
        return to
          ? btn(body, to, 'pRow' + (record.reversed ? ' fVoid' : ''))
          : btn(
              body,
              tx.action(() => tx.receipt(r)),
              'pRow',
            );
      })
      .join('')}</div>`;
  }
  function historyView(s) {
    const p = s.person;
    const totals = ['You lent', 'You borrowed', 'Repayment', 'Write-off'].map((key, i) => {
      const sum = p.history.reduce((total, [kind, n]) => (kind === key ? total + Math.abs(n) : total), 0);
      return `<div><small>${['Lent', 'Borrowed', 'Repaid', 'Written off'][i]}</small>${money(s, sum)}</div>`;
    });
    return wrap(
      head('History', focusId(p)) +
        identity(p) +
        line('Balance', netLabel(s, p.net)) +
        `<div class="pStats">${totals.join('')}</div>` +
        tx.filters(s) +
        sectionLine('All entries') +
        history(s, true),
    );
  }
  function detail(s) {
    const p = s.person;
    const label = p.archived
      ? 'Archived'
      : p.net > 0
        ? first(p) + ' owes you'
        : p.net < 0
          ? 'You owe ' + first(p)
          : 'All settled';
    const summary = `<section class="pSummary ${p.net < 0 ? 'pWarm' : ''}"><span>${label}</span>
      ${p.net ? amount(s.hidden ? '••••••' : number(p.net), s.unit, 33, 248) : '<small>No outstanding balance</small>'}
      ${p.archived ? '<p>Restore this person to make changes.</p>' : p.net ? btn(icon('swap', 18) + (p.net > 0 ? 'Record repayment' : 'Record payment'), 'pRepay', 'pPay') : ''}</section>`;
    return wrap(
      head('Person', p.archived ? 'pArchived' : 'people', round('dotsMore', 'More options', 'pMenu')) +
        `<div class="pBio">${avatar(p)}<h1>${escape(p.name)}</h1><small>${[p.relation, p.phone].filter(Boolean).map(escape).join(' · ')}</small></div>` +
        (p.archived || p.history.length ? summary : '') +
        (p.history.length
          ? sectionLine('Recent entries', 'View history' + icon('next', 15), 'pHistory')
          : '') +
        history(s),
      foot(
        p.archived
          ? btn('Restore person', 'pRestore')
          : btn(icon('plus', 20) + 'Record a transaction', 'pActions'),
      ),
    );
  }
  const types = {
    Lend: ['outgoing', 'Lend money', 'Money you give as a loan', 'gold'],
    Borrow: ['incoming', 'Borrow money', 'Money you take as a loan', 'mint'],
    Repay: ['swap', 'Repayment', 'Record money paid back', 'sky'],
    Gift: ['gift', 'Gift', 'Give or receive without changing debt', 'lilac'],
    Write: ['edit', 'Write off debt', 'Reduce debt without moving money', 'stone'],
  };
  function actions(s) {
    const p = s.person;
    const rows = Object.entries(types)
      .filter(([k]) => p.net || !['Repay', 'Write'].includes(k))
      .map(([k, [ico, label, desc, tint]]) => option(ico, label, desc, 'p' + k, tint));
    return sheet(detail(s), `<h2>Record with ${first(p)}</h2>` + rows.join(''), focusId(p));
  }
  const manyAccounts = [
    ...variants.daily.accounts,
    ['mobile', 'Orange Money', '65,000', 'rose'],
    ['bank', 'Savings', '620,000', 'lilac'],
    ['wallet', 'Travel wallet', '80,000', 'mint'],
    ['card', 'Visa prepaid', '42,000', 'sky'],
    ['cash', 'Household cash', '32,000', 'gold'],
    ['bank', 'Business bank', '425,000', 'mint'],
    ['wallet', 'School fees', '185,000', 'lilac'],
  ];
  const accountTypes = {
    mobile: 'Mobile money',
    bank: 'Bank account',
    cash: 'Cash',
    wallet: 'Wallet',
    card: 'Card',
  };
  const pickerIds = ['pAccounts', 'pMany', 'pLimited'];
  const accounts = (s) => (s.manyAccounts ? manyAccounts : variants[s.base].accounts);
  const available = (s, index = s.account) => Number(accounts(s)[index][2].replaceAll(',', ''));
  const tooLow = (s, index = s.account) => !entry(s).incoming && s.value > available(s, index);
  function accountField(s, incoming) {
    const [ico, name, , shade] = accounts(s)[s.account];
    const content = accountStamp(ico, shade) + `<b>${name}</b><span>${money(s, available(s))}</span>`;
    const control =
      accounts(s).length === 1
        ? `<div class="box pAccountField">${content}</div>`
        : btn(content + icon('down', 16), 'pickAccount', 'box pAccountField');
    return `<div class="field">${incoming ? 'To' : 'From'} account${control}</div>`;
  }
  function accountRows(s, query = '') {
    const items = accounts(s).map(([ico, name, , shade], index) => {
      const type = accountTypes[ico];
      if (!`${name} ${type}`.toLowerCase().includes(query.trim().toLowerCase())) return '';
      const blocked = tooLow(s, index);
      const selected = !blocked && index === s.account;
      const status = blocked ? '<small>Insufficient funds</small>' : '';
      return `<button class="pRow pAccountRow" data-go="accountChoice:${index}" aria-pressed="${selected}" ${blocked ? 'disabled' : ''}>
        ${accountStamp(ico, shade)}<span>${name}<small>${type}</small></span>
        <span class="pFunds">${money(s, available(s, index))}${status}</span>
        ${blocked ? icon('lock', 17) : `<span class="pRadio">${selected ? icon('check', 14) : ''}</span>`}</button>`;
    });
    if (!items.some(Boolean))
      return '<div class="pBlank"><h2>No accounts found</h2><p>Try a different name or account type.</p></div>';
    const group = (label, rows) =>
      rows.some(Boolean) ? `<h3>${label}</h3><div class="pBox">${rows.join('')}</div>` : '';
    return items.length > 5 && !query.trim()
      ? group('Recently used', items.slice(0, 2)) + group('Other accounts', items.slice(2))
      : `<div class="pBox">${items.join('')}</div>`;
  }
  function accountPicker(s) {
    const expanded = accounts(s).length > 5;
    const incoming = entry(s).incoming;
    const title = incoming ? 'Receiving account' : 'Pay from';
    const caption = s.hidden
      ? 'Choose an account'
      : money(s, s.value) + (incoming ? ' from ' : ' to ') + first(s.person);
    const contents = `<div class="pPicker ${expanded ? 'pExpanded' : ''}">
      <div class="pPickerHead"><div><h2>${title}</h2><small>${caption}</small></div>${round('close', 'Close accounts', 'closeAccounts')}</div>
      ${expanded ? search('', 'Search accounts') : ''}
      <div class="pAccountList">${accountRows(s)}</div></div>`;
    return sheet(form(s, tooLow(s) ? 'pLow' : 'p' + s.type), contents, 'closeAccounts');
  }
  function entry(s) {
    const { type: t, person: p, value: v } = s;
    const incoming = t === 'Borrow' || (t === 'Repay' && p.net > 0) || (t === 'Gift' && s.received);
    const gift = t === 'Gift',
      write = t === 'Write',
      repay = t === 'Repay';
    const excess = repay ? Math.max(v - Math.abs(p.net), 0) : 0;
    const change = gift
      ? 0
      : write
        ? -Math.sign(p.net) * v
        : (incoming ? -1 : 1) * (v - (s.excessGift ? excess : 0));
    const net = p.net + change;
    const name = gift
      ? incoming
        ? 'Gift received'
        : 'Gift sent'
      : write
        ? 'Write-off'
        : repay
          ? 'Repayment'
          : incoming
            ? 'You borrowed'
            : 'You lent';
    return { incoming, gift, write, repay, excess, net, name };
  }
  const netLabel = (s, n) => (n ? direction(n) + ' · ' + money(s, n) : 'Settled');
  function fundField(s, incoming) {
    const data = fundViews.peopleFunds(s);
    if (!data) return '';
    const f = data.options.find((x) => x.id === s.fund);
    const text =
      (f ? fundViews.mark(f) : smallIcon('coin', 'stone')) +
      `<b>${escape(f?.name || 'Unallocated')}</b><span>${money(s, f?.value ?? data.free)}</span>`;
    return `<div class="field">${incoming ? 'Allocate to' : 'Money source'} · Optional${btn(text + icon('down', 16), incoming ? 'pFundIn' : 'pFunds', 'box pAccountField')}</div>`;
  }
  function fundPicker(s) {
    const data = fundViews.peopleFunds(s),
      incoming = entry(s).incoming;
    const options = [{ ico: 'coin', tint: 'stone', name: 'Unallocated', value: data.free }, ...data.options];
    const rows = options
      .map((x) => {
        const low = !incoming && x.value < s.value;
        const selected = x.id === s.fund;
        return `<button class="pRow pAccountRow" aria-pressed="${selected}" ${low ? 'disabled' : ''} data-go="peopleFund:${x.id ?? 'none'}">${fundViews.mark(x)}<span>${escape(x.name)}</span><span class="pFunds">${money(s, x.value)}${low ? '<small>Insufficient funds</small>' : ''}</span><span class="pRadio">${selected ? icon('check', 14) : ''}</span></button>`;
      })
      .join('');
    return sheet(
      form(s, 'p' + s.type),
      `<div class="pPicker"><h2>${incoming ? 'Allocate to' : 'Choose money source'}</h2><p>${escape(data.a.name)} · ${money(s, s.value)}</p><div class="pBox">${rows}</div></div>`,
      'closeFunds',
    );
  }
  const line = (label, v) => `<div class="pLine"><span>${label}</span><b>${v}</b></div>`;
  function form(s, id) {
    const { person: p, type: t, value: v } = s;
    const { incoming, gift, repay, write, net } = entry(s);
    const low = id === 'pLow',
      missing = id === 'pMissing';
    const title = repay ? (incoming ? 'Repayment received' : 'Repayment paid') : types[t][1];
    const toggle = gift
      ? `<div class="pToggle">${btn('I gave', 'give', incoming ? '' : 'picked')}${btn('I received', 'receive', incoming ? 'picked' : '')}</div>`
      : '';
    const info = write || repay ? line(direction(p.net), money(s, p.net)) : '';
    const acct = write ? '' : accountField(s, incoming);
    const amountField = `<div class="pMoney"><label>Amount in ${s.unit}<input inputmode="numeric" value="${number(v)}" aria-label="Amount"></label>
      ${write || repay ? link('Use full balance', 'fullBalance') : ''}</div>`;
    const message = low
      ? 'This account has only ' +
        money(s, available(s)) +
        (accounts(s).length > 1
          ? ' available. Choose another account or lower the amount.'
          : ' available. Lower the amount.')
      : missing
        ? 'You need an active default account to record a write-off. No money will move.'
        : s.error;
    return wrap(
      head(title, focusId(p)) +
        identity(p) +
        toggle +
        info +
        amountField +
        acct +
        (write ? '' : fundField(s, incoming)) +
        tx.fields(s.meta, gift ? (incoming ? 'Income' : 'Expense') : '', false, gift) +
        (message ? `<div class="pNotice pError">${icon('warn', 19)}${message}</div>` : '') +
        input('Date', 'day', s.day, '', 'date') +
        input(
          write ? 'Reason' : 'Note · Optional',
          'note',
          s.note,
          write ? 'Why are you writing this off?' : 'What was this for?',
        ) +
        (!message
          ? `<div class="pNotice">${icon('ledger', 18)}<span>${gift ? 'Gifts don’t change your balance with ' + first(p) + '.' : write ? 'Only the debt changes. No money moves.' : 'After this entry · ' + netLabel(s, net)}</span></div>`
          : ''),
      foot(
        btn(
          missing ? 'Back to person' : write ? 'Review write-off' : 'Review entry',
          missing ? focusId(p) : 'checkEntry',
        ),
      ),
    );
  }

  function review(s, id) {
    const { person: p, type: t, value: v } = s;
    const { incoming, write, net, name, excess } = entry(s);
    if (id === 'pExcess')
      return sheet(
        form(s, id),
        `<h2>${money(s, excess)} extra</h2><p>The repayment is more than the outstanding ${money(s, p.net)}. How should the difference be recorded?</p>` +
          option('gift', 'As a gift', 'The debt will be settled.', 'excessGift', 'lilac') +
          option(
            'swap',
            'As a new loan',
            incoming
              ? 'You’ll owe ' + first(p) + ' the difference.'
              : first(p) + ' will owe you the difference.',
            'excessLoan',
          ),
        'pRepay',
      );
    const done = id === 'pSuccess';
    const details =
      line('Entry', name) +
      tx.summary(s.meta) +
      (write ? '' : line(incoming ? 'Received in' : 'Paid from', accounts(s)[s.account][1])) +
      (!write && s.fund != null ? line('Fund', escape(fundViews.peopleFunds(s).f.name)) : '') +
      line(
        'Date',
        new Date(s.day + 'T12:00').toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      ) +
      (s.note ? line(write ? 'Reason' : 'Note', escape(s.note)) : '') +
      (!done && excess ? line(s.excessGift ? 'Includes gift' : 'New loan', money(s, excess)) : '') +
      line(done ? 'Current balance' : 'After this entry', netLabel(s, done ? p.net : net));
    return wrap(
      (done ? '' : head(write ? 'Review write-off' : 'Review entry', 'p' + t)) +
        `<div class="pReceipt">${done ? badge('check') : avatar(p)}<h2>${done ? 'Entry saved' : escape(p.name)}</h2>
      ${amount(number(v), s.unit, 34, 248)}<p>${write ? 'No money moved' : incoming ? 'From ' : 'To '}${write ? '' : escape(p.name)}</p></div>
      <div class="pBox">${details}</div>` +
        (write && !done
          ? '<p>This reduces the outstanding debt without changing any account balance.</p>'
          : ''),
      done
        ? foot(btn('Back to ' + first(p), focusId(p)), link('All people', 'people'))
        : foot(btn(write ? 'Confirm write-off' : 'Save entry', 'postEntry'), link('Edit entry', 'p' + t)),
    );
  }
  function management(s, id) {
    const p = s.person,
      name = first(p);
    if (id === 'pMenu')
      return sheet(
        detail(s),
        '<h2>Manage ' +
          name +
          '</h2>' +
          (p.history.length
            ? option('clock', 'View history', 'All entries and balance totals', 'pHistory', 'sky')
            : '') +
          (p.archived
            ? option('archive', 'Restore person', 'Return to active people', 'pRestore')
            : option('edit', 'Edit person', 'Photo, contact details and notes', 'pEdit') +
              option('archive', 'Archive person', 'Keep their history', 'pArchive', 'gold')) +
          option('bin', 'Delete person', 'Remove from this profile', 'pDelete', 'rose') +
          link('Cancel', focusId(p)),
        focusId(p),
      );
    const [ico, title, desc, label, target, tint] = {
      pArchive: [
        'archive',
        'Archive ' + name + '?',
        'Their entries will stay in your history. Restore them anytime from Archived people.',
        'Archive person',
        'doArchive',
        'gold',
      ],
      pRestore: [
        'archive',
        'Restore ' + name + '?',
        'They’ll appear in People again and you can record new transactions together.',
        'Restore person',
        'doRestore',
        'mint',
      ],
      pDelete: [
        'bin',
        'Delete ' + name + '?',
        'This removes their details from this profile. Your phone contacts won’t change.',
        'Delete person',
        'doDelete',
        'rose',
      ],
      pDebt: [
        'lock',
        'Settle the balance first',
        netLabel(s, p.net) +
          '. Record a repayment or write off the debt before archiving or deleting this person.',
        'View money actions',
        'pActions',
        'gold',
      ],
      pKeep: [
        'ledger',
        'Keep the history',
        name + ' has recorded transactions and can’t be deleted. Archiving keeps these entries available.',
        p.archived ? 'View history' : 'Archive instead',
        p.archived ? 'pHistory' : 'pArchive',
        'gold',
      ],
    }[id];
    return sheet(
      detail(s),
      smallIcon(ico, tint) +
        `<h2>${title}</h2><p>${desc}</p>` +
        foot(
          btn(label, target, id === 'pDelete' ? 'primary pDanger' : 'primary'),
          link('Cancel', focusId(p)),
        ),
      focusId(p),
    );
  }
  let live;
  function view(id, state) {
    const s = mode === 'gallery' ? sample(id) : (live ??= sample(id, state.base));
    Object.assign(s, { base: state.base, unit: state.unit, hidden: state.hidden });
    if (id === 'pFundHistory') {
      if (mode === 'gallery') s.person.history.unshift(['Deposit', 20000, '17 Dec', 'MTN MoMo · Emergency']);
      else fundViews.peopleFunds(s);
    }
    if (id === 'pFundLow') {
      s.value = 75000;
      s.error =
        'Emergency has 50,000 ' + s.unit + ' in this account. Choose another source or lower the amount.';
    }
    let content;
    if (s.overlay === 'quick')
      content =
        '<div class="pUnder" inert>' +
        overview(s, id) +
        '</div>' +
        popup('quickAdd').replace('data-go="returnHome"', `data-go="${id}"`);
    else if (['people', 'pNew', 'pClear', 'pSearch', 'pEmpty', 'pArchived'].includes(id))
      content = overview(s, id);
    else if (['pSource', 'pAccess', 'pContacts', 'pCreate', 'pPhoto', 'pEdit'].includes(id))
      content = addView(s, id);
    else if (['pOwed', 'pOwing', 'pSettled', 'pRead'].includes(id)) content = detail(s);
    else if (id === 'pActions') content = actions(s);
    else if (id === 'pHistory' || id === 'pFundHistory') content = historyView(s);
    else if (id === 'pFunds' || id === 'pFundIn') content = fundPicker(s);
    else if (id === 'pFundLow') content = form(s, id);
    else if (id === 'pFundReview') content = review(s, id);
    else if (pickerIds.includes(id)) content = accountPicker(s);
    else if (['pLow', 'pMissing'].includes(id) || types[id.slice(1)]) content = form(s, id);
    else if (['pExcess', 'pConfirm', 'pReview', 'pSuccess'].includes(id)) content = review(s, id);
    else content = management(s, id);
    return `<div class="pRoot">${content}</div>`;
  }
  function route(to, inside) {
    if (!inside) {
      live = null;
      return to;
    }
    if (!has(current)) {
      if (to === 'people') {
        if (!live || live.base !== demo.base) live = sample(to, demo.base);
        return fromList(live);
      }
      return to;
    }
    const s = live,
      p = s.person;
    s.overlay = '';
    s.error = '';
    if (to === 'quickAdd') {
      s.overlay = 'quick';
      return current;
    }
    if (to === 'people' || to === 'clearPeople') {
      s.query = '';
      s.filter = 'All';
      return fromList(s);
    }
    if (to.startsWith('filter:')) {
      s.filter = to.slice(7);
      return current;
    }
    if (to.startsWith('person:')) {
      s.person = s.list[Number(to.slice(7))];
      return focusId(s.person);
    }
    if (to === 'pContacts' && current === 'pAccess') s.selections = [];
    if (to === 'manual' || to === 'importPeople' || (to === 'pEdit' && current !== 'pPhoto')) {
      s.editing = to === 'pEdit';
      s.importing = to === 'importPeople';
      s.queue = s.importing ? [...s.selections] : [];
      s.form = s.editing
        ? { ...p }
        : s.importing
          ? { ...s.queue.shift() }
          : { name: '', history: [], net: 0 };
      return s.editing ? 'pEdit' : 'pCreate';
    }
    if (to === 'pPhoto') {
      s.zoom = s.form.scale || 1;
      s.photoDraft = '';
    }
    if (to === 'usePhoto' || to === 'removePhoto') {
      if (to === 'usePhoto') {
        s.form.scale = s.zoom;
        if (s.photoDraft) s.form.url = s.photoDraft;
      } else {
        s.form.url = '';
        s.form.face = null;
      }
      return s.editing ? 'pEdit' : 'pCreate';
    }
    if (to === 'savePerson') {
      s.form.name = s.form.name.trim();
      if (s.editing) Object.assign(p, s.form);
      else {
        s.person = { ...s.form, history: [] };
        s.list.push(s.person);
        s.list.sort((a, b) => a.name.localeCompare(b.name));
      }
      if (s.queue.length) {
        s.form = { ...s.queue.shift() };
        return 'pCreate';
      }
      s.query = '';
      s.filter = 'All';
      return s.editing ? focusId(s.person) : fromList(s);
    }
    if (to === 'pArchive' || to === 'pDelete') {
      if (p.net) return 'pDebt';
      if (to === 'pDelete' && p.history.length) return 'pKeep';
    }
    if (to === 'doDelete' || to === 'doArchive' || to === 'doRestore') {
      if (to === 'doDelete') s.list = s.list.filter((x) => x !== p);
      else p.archived = to === 'doArchive';
      s.query = '';
      s.filter = 'All';
      return to === 'doRestore' ? focusId(p) : fromList(s);
    }
    if (to === 'pickAccount') {
      if (accounts(s).length > 5) return 'pMany';
      return accounts(s).some((_, i) => tooLow(s, i)) ? 'pLimited' : 'pAccounts';
    }
    if (to === 'closeAccounts' || to.startsWith('accountChoice:')) {
      if (to !== 'closeAccounts') s.fund = undefined;
      if (to !== 'closeAccounts') s.account = Number(to.slice('accountChoice:'.length));
      return tooLow(s) ? 'pLow' : 'p' + s.type;
    }
    if (to.startsWith('peopleFund:') || to === 'closeFunds') {
      if (to !== 'closeFunds') s.fund = to === 'peopleFund:none' ? undefined : Number(to.split(':')[1]);
      return 'p' + s.type;
    }
    if (
      types[to.slice(1)] &&
      to.startsWith('p') &&
      !['pReview', 'pFundReview', 'pExcess', 'pConfirm', 'pLow'].includes(current)
    ) {
      Object.assign(s, {
        type: to.slice(1),
        meta: tx.clone(),
        fund: undefined,
        value: ['pRepay', 'pWrite'].includes(to) ? Math.abs(p.net) : 15000,
        received: false,
        note: '',
        account: 0,
        day: '2026-12-17',
        excessGift: false,
      });
    }
    if (to === 'give' || to === 'receive') {
      s.received = to === 'receive';
      if (s.meta.category?.purpose === (s.received ? 'Expense' : 'Income')) s.meta.category = null;
      return 'pGift';
    }
    if (to === 'fullBalance') {
      s.value = Math.abs(p.net);
      return 'p' + s.type;
    }
    if (to === 'checkEntry') {
      const e = entry(s);
      if (!s.value) s.error = 'Enter an amount greater than zero.';
      else if (!s.day) s.error = 'Choose a date for this entry.';
      else if (e.write && s.value > Math.abs(p.net))
        s.error = 'Enter an amount up to the outstanding balance.';
      else if (e.write && !s.note.trim()) s.error = 'Add a reason for the write-off.';
      if (s.error) return 'p' + s.type;
      if (!e.incoming && !e.write && s.value > available(s)) return 'pLow';
      if (!e.incoming && !e.write) {
        const data = fundViews.peopleFunds(s);
        const chosen = data?.options.find((x) => x.id === s.fund);
        if (data && s.value > (chosen?.value ?? data.free)) {
          s.error =
            'This source has only ' +
            money(s, chosen?.value ?? data.free) +
            '. Choose another source or lower the amount.';
          return 'p' + s.type;
        }
      }
      if (e.excess) return 'pExcess';
      return e.write ? 'pConfirm' : 'pReview';
    }
    if (to === 'excessGift' || to === 'excessLoan') {
      s.excessGift = to === 'excessGift';
      return 'pReview';
    }
    if (to === 'postEntry') {
      const e = entry(s),
        sign = e.incoming ? 1 : -1;
      const date = new Date(s.day + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      const account = e.write ? 'No cash moved' : accounts(s)[s.account][1];
      if (e.excess) {
        const kind = s.excessGift
          ? e.incoming
            ? 'Gift received'
            : 'Gift sent'
          : e.incoming
            ? 'You borrowed'
            : 'You lent';
        p.history.unshift([kind, sign * e.excess, date, account]);
      }
      const record = !e.write && s.fund != null ? fundViews.postPerson(s, e, sign * s.value, date) : null;
      const label = record ? account + ' · ' + fundViews.peopleFunds(s).f.name : account;
      const r = record || {
        name: e.name,
        value: sign * (s.value - e.excess),
        account: label,
        date,
        note: s.note,
        meta: s.meta,
        purposeType: e.gift ? (e.incoming ? 'Income' : 'Expense') : '',
      };
      tx.remember(r, label);
      p.history.unshift([e.name, sign * (s.value - e.excess), date, label, record, s.fund, r]);
      p.net = e.net;
      return 'pSuccess';
    }
    return to;
  }

  function bind(phone) {
    const s = live;
    const find = (sel) => phone.querySelector('.pScreen ' + sel);
    if (s.overlay) return;
    if (pickerIds.includes(current)) {
      const search = phone.querySelector('.pPicker input');
      if (search)
        search.oninput = () => {
          const results = phone.querySelector('.pAccountList');
          results.innerHTML = accountRows(s, search.value);
          results.scrollTop = 0;
        };
      return;
    }
    const searchBox = find('input[type=search]');
    if (searchBox) {
      const update = () => {
        const q = searchBox.value;
        if (current === 'pContacts') {
          const button = find('[data-go=importPeople]');
          button.disabled = !s.selections.length;
          button.textContent = s.selections.length
            ? 'Review selected (' + s.selections.length + ')'
            : 'Select contacts';
          find('.pResults').innerHTML = contactRows(s, q);
        } else {
          s.query = q;
          find('.pResults').innerHTML = rows(s);
        }
      };
      searchBox.oninput = update;
      if (current === 'pContacts') {
        find('.pResults').onclick = (e) => {
          const key = e.target.closest('button')?.dataset.go;
          if (!key?.startsWith('choose:')) return;
          e.stopPropagation();
          const c = contacts[Number(key.slice(7))];
          if (s.selections.includes(c)) s.selections = s.selections.filter((x) => x !== c);
          else s.selections.push(c);
          update();
        };
        update();
      }
    }
    const save = find('[data-go=savePerson]');
    if (save) save.disabled = !s.form.name.trim();
    phone.querySelectorAll('[data-field]').forEach(
      (el) =>
        (el.oninput = () => {
          (save ? s.form : s)[el.dataset.field] = el.value;
          if (save) save.disabled = !s.form.name.trim();
        }),
    );
    const zoom = find('input[type=range]');
    if (zoom) {
      const use = find('[data-go=usePhoto]');
      use.disabled = !s.form.url && s.form.face == null;
      const update = () => (find('.pCrop .pFace').style.transform = 'scale(' + s.zoom + ')');
      zoom.oninput = () => {
        s.zoom = Number(zoom.value);
        update();
      };
      find('input[type=file]').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        s.photoDraft = URL.createObjectURL(file);
        use.disabled = false;
        find('.pCrop').innerHTML = avatar({ url: s.photoDraft });
        s.zoom = 1;
        zoom.value = 1;
        update();
      };
      update();
    }
    const value = find('.pMoney input');
    if (value) {
      const fit = () =>
        value.style.setProperty('--valueSize', Math.floor(452 / Math.max(1, value.value.length)) + 'px');
      fit();
      value.onfocus = () => value.select();
      value.oninput = () => {
        const digits = value.value.replace(/\D/g, '').slice(0, 13);
        s.value = Number(digits);
        value.value = digits ? number(s.value) : '';
        fit();
        const info = find('.pNotice:not(.pError) span');
        if (info && !entry(s).gift && !entry(s).write)
          info.textContent = entry(s).excess
            ? 'Choose how to record the extra amount next.'
            : 'After this entry · ' + netLabel(s, entry(s).net);
      };
    }
  }
  function workspace(base) {
    if (mode === 'gallery') return sample('people', base);
    if (!live || live.base !== base) live = { ...sample('people', base), base };
    return live;
  }
  return { has, view, route, bind, avatar, contacts, workspace };
})();
