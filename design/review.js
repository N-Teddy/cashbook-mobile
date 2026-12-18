const header = document.querySelector('header'),
  main = document.querySelector('main');
let recoveryProfile = 'My shop',
  extra = 0,
  activeShop = false;
const initialScreen = location.hash.slice(1);
let current = Object.hasOwn(pages, initialScreen) ? initialScreen : 'daily',
  mode = 'gallery',
  account = 1,
  fromSettings = false,
  stackIds = [];
let previewTheme = (() => {
  try {
    return localStorage.getItem('cashbook-preview-theme') === 'Dark' ? 'Dark' : 'Light';
  } catch {
    return 'Light';
  }
})();
const all = Object.keys(pages);
let selectedCountry = defaultCountry;
let photoUrl = '';
const num = (i) => String(i + 1).padStart(2, '0');
function device(id) {
  const p = pages[id];
  let content = p.html;
  if (p.cls === 'app') {
    const state =
      mode === 'gallery'
        ? sceneState(id)
        : { ...demo, unit: selectedCountry.currency, country: selectedCountry.name, photo: photoUrl };
    if (id === 'customize' && draft && mode === 'view') state.shortcuts = draft;
    tx.begin(state);
    const screen = places.has(id) ? places.view(id) : tx.has(id) ? tx.view(id) : appView(id, state);
    content = tx.render(screen);
    if (mode === 'view' && !places.has(id) && !people.has(id) && !organize.has(id) && !accountViews.has(id) && !fundViews.has(id) && !sharedFundViews.has(id) && state.base === 'home' && account !== 1)
      content = content
        .replaceAll('MTN MoMo', names[account])
        .replace(accountArt('mobile'), accountArt(kinds[account][0]));
  }
  if (mode === 'view') {
    if (id === 'profile') content = profileForm(selectedCountry, photoUrl);
    if (id === 'forgot' && stackIds.at(-1) === 'welcome')
      content = content.replace('data-go="login"', 'data-go="welcome"');
    if (id === 'another')
      content = details(extra, true).replace(
        'Personal',
        activeShop ? 'My shop' : demo.base === 'family' ? 'Family' : 'Personal',
      );
    if (['pinhelp', 'pincode', 'newpin', 'repeat'].includes(id) && recoveryProfile === 'Personal') {
      content = content
        .replaceAll('My shop', 'Personal')
        .replaceAll('data-go="shop"', 'data-go="home"')
        .replaceAll('data-go="unlock"', 'data-go="personalpin"');
    }
    if (
      ['protect', 'oldpin', 'changePin', 'changeConfirm', 'remove', 'enable', 'enroll'].includes(id) &&
      ['shop', 'family'].includes(demo.base)
    )
      content = content.replaceAll('Personal', variants[demo.base].title);
    if (fromSettings && id === 'enable')
      content = content.replace('data-go="confirmbio"', 'data-go="protect"');
    if (['type', 'account', 'ready', 'home', 'another', 'resume'].includes(id) || id.startsWith('kind'))
      content = content.replaceAll('XAF', selectedCountry.currency);
  }
  return `<div class="frame"><article class="phone ${p.cls} ${previewTheme === 'Dark' ? 'night' : ''}" data-id="${id}">${statusbar}<div class="body">${content}</div><div class="handle"></div></article></div>`;
}
function groupBar(section) {
  const arrow = (step, label) =>
    `<button class="groupArrow" data-step="${step}" aria-label="${label}" aria-controls="groups">${icon(step < 0 ? 'back' : 'next', 17)}</button>`;
  const buttons = sections.map(({name}, i) =>
    `<button data-go="section${i}" ${i === section ? 'class="active" aria-current="page"' : ''}>${name}</button>`,
  ).join('');
  return `<nav class="groupBar" aria-label="Page groups">${arrow(-1, 'Scroll to earlier groups')}<div id="groups" class="tabs">${buttons}</div>${arrow(1, 'Scroll to later groups')}</nav>`;
}
function bindGroupBar() {
  const strip = header.querySelector('.tabs');
  const [left, right] = header.querySelectorAll('.groupArrow');
  function update() {
    const end = strip.scrollWidth - strip.clientWidth;
    left.disabled = strip.scrollLeft <= 1;
    right.disabled = strip.scrollLeft >= end - 1;
    strip.parentElement.classList.toggle('fits', end <= 1);
  }
  for (const arrow of [left, right]) {
    arrow.onclick = () => strip.scrollBy({
      left: Number(arrow.dataset.step) * Math.max(100, strip.clientWidth * 0.75),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  strip.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const before = strip.scrollLeft;
    strip.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    if (before !== strip.scrollLeft) event.preventDefault();
  }, { passive: false });
  strip.onscroll = update;
  strip.querySelector('.active').scrollIntoView({ block: 'nearest', inline: 'center' });
  update();
}
function render() {
  let { section, name } = pages[current];
  const group = sections[section];
  const themeButton = btn(
    icon(previewTheme === 'Dark' ? 'sun' : 'moon', 16) + (previewTheme === 'Dark' ? 'Light' : 'Dark'),
    'toggleTheme',
    'themeToggle',
  );
  const modeButton =
    mode === 'gallery'
      ? btn(icon('play', 16) + 'Preview', 'view', 'view')
      : btn(icon('grid', 16) + 'Gallery', 'gallery', 'view');
  header.innerHTML =
    btn(logo, 'start', 'brand') +
    groupBar(section) +
    `<div class="headerActions">${themeButton}${modeButton}</div>`;
  document.body.className = mode + (previewTheme === 'Dark' ? ' night' : '');
  bindGroupBar();
  if (mode === 'gallery') {
    main.innerHTML = `<div class="grid">${group.ids.map((id, i) => `<div class="card">${btn(`<span>${num(all.indexOf(id))}</span>${pages[id].name}${icon('expand', 17)}`, id, 'caption')}${device(id)}<button class="open" data-go="${id}" aria-label="Preview ${pages[id].name}"></button></div>`).join('')}</div>`;
  } else {
    main.innerHTML = `<div class="preview">${btn(icon('back'), 'prev', 'move')}${device(current)}${btn(icon('next'), 'next', 'move')}</div>
   <div class="controls">${btn(icon('back', 17), 'prev', 'smallmove')}<select aria-label="Choose screen">${sections.map((g) => `<optgroup label="${g.name}">${g.ids.map((id) => `<option value="${id}" ${id === current ? 'selected' : ''}>${num(all.indexOf(id))} · ${pages[id].name}</option>`).join('')}</optgroup>`).join('')}</select>${btn(icon('next', 17), 'next', 'smallmove')}</div>`;
    main.querySelector('.controls select').onchange = (e) => go(e.target.value);
    if (current === 'country') {
      const list = main.querySelector('.choices');
      const filter = (query) => {
        list.innerHTML = countryOptions(selectedCountry, query);
        list.scrollTop = 0;
      };
      filter('');
      main.querySelector('.search input').oninput = (e) => filter(e.target.value);
      list.onclick = (e) => {
        const option = e.target.closest('[data-country]');
        if (!option) return;
        selectedCountry = countries.find((c) => c.code === option.dataset.country);
        go('profile', true);
      };
    }
    if (current === 'profile') {
      main.querySelector('.photo input').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = URL.createObjectURL(file);
        render();
      };
    }
    if (current === 'ready') {
      const chosen = names[account];
      const body = main.querySelector('.body');
      body.innerHTML = body.innerHTML
        .replace('MTN MoMo', chosen)
        .replace('Mobile money', kinds[account][1])
        .replace(icon('mobile', 25), icon(kinds[account][0], 25));
    }
    if (current === 'set' || current === 'confirm' || current === 'enable') {
      if (fromSettings) main.querySelector('.steps')?.remove();
    }
    if (current === 'picker' && !stackIds.length) fromSettings = false;
    main.querySelectorAll('button[data-go=""]').forEach((el) => (el.disabled = true));
  }
  document
    .querySelectorAll('.dots button')
    .forEach((el, i) => el.setAttribute('aria-label', 'Intro ' + ((i % 3) + 1)));
  document
    .querySelectorAll('.back,.smallmove,.move')
    .forEach((el) => el.setAttribute('aria-label', el.dataset.go === 'next' ? 'Next' : 'Back'));
  document
    .querySelectorAll('.scan')
    .forEach((el) => el.setAttribute('aria-label', 'Simulate successful fingerprint'));
  document.querySelectorAll('.gallery article').forEach((el) => (el.inert = true));
  if (mode === 'view') {
    if(!tx.bind()) bindApp();
  }
  else {
    const recent = main.querySelector('[data-id="recent"] .homeScroll');
    if (recent) recent.scrollTop = 9999;
  }
  resize();
  window.scrollTo(0, 0);
  if (mode === 'gallery' && group.ids.indexOf(current) > 0)
    main
      .querySelector('[data-id="' + current + '"]')
      .closest('.card')
      .scrollIntoView({ block: 'nearest' });
}
function resize() {
  const first = document.querySelector('.frame');
  if (!first) return;
  const maxHeight =
    mode === 'gallery' ? Math.max(548, innerHeight - 170) : innerHeight - (innerWidth <= 1100 ? 166 : 145);
  let scale = Math.min(first.parentElement.clientWidth / 390, maxHeight / 844, 1);
  if (mode === 'view') scale = Math.min((innerWidth - 28) / 390, Math.max(480, maxHeight) / 844, 1);
  document.documentElement.style.setProperty('--scale', scale);
}
function go(to, inside = false) {
  if (!to) return;
  if (inside && tx.handle(to)) return;
  if (inside && to !== 'toggleTheme') collections.route(to);
  if (to !== 'toggleTheme') tx.navigate(to,inside);
  if (to === 'toggleTheme') {
    previewTheme = previewTheme === 'Dark' ? 'Light' : 'Dark';
    try {
      localStorage.setItem('cashbook-preview-theme', previewTheme);
    } catch {}
    render();
    return;
  }
  if (to === 'erase') {
    const last = [...main.querySelectorAll('.pin .filled')].at(-1);
    last?.classList.remove('filled');
    return;
  }
  if (!inside) {
    fromSettings = false;
    stackIds = [];
    recoveryProfile = 'My shop';
    activeShop = false;
    account = 1;
    extra = 0;
  }
  if (to === 'view') routeApp('view', false);
  if (to === 'start') {
    mode = 'gallery';
    current = 'intro0';
  } else if (to.startsWith('section')) {
    current = sections[Number(to.slice(7))].ids[0];
    if (mode === 'view') routeApp('view', false);
  } else if (to === 'gallery' || to === 'view') {
    mode = to;
  } else {
    mode = 'view';
    if (to === 'prev' || to === 'next')
      to = all[(all.indexOf(current) + all.length + (to === 'prev' ? -1 : 1)) % all.length];
    to = routeApp(inside ? tx.next(to) : to, inside);
    if (inside) {
      if (to.startsWith('extra')) {
        extra = Number(to.slice(5));
        to = 'another';
      }
      if (to === 'pinhelp') recoveryProfile = current === 'personalpin' ? 'Personal' : 'My shop';
      if (current === 'protect' && to === 'enable') fromSettings = true;

      if (to === 'protect' || to === 'welcome') fromSettings = false;
      if (fromSettings && to === 'type') to = 'protect';
      if (to === 'six' && current === 'setbio') to = 'sixbio';
      if (to === 'confirmbio' && current === 'enable' && stackIds.at(-1) === 'confirm6bio')
        to = 'confirm6bio';
      if (to === 'back') to = stackIds.at(-1) || 'verify';
      if (to === stackIds.at(-1)) stackIds.pop();
      else stackIds.push(current);
    }
    if (to === 'account') account = 1;
    if (to.startsWith('kind')) account = Number(to.slice(4));
    if (pages[to]) current = to;
    activeShop = demo.base === 'shop';
  }
  render();
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-go]');
  if (el) go(el.dataset.go, !!el.closest('article'));
});
window.addEventListener('resize', () => {
  resize();
  header.querySelector('.active').scrollIntoView({ block: 'nearest', inline: 'center' });
  header.querySelector('.tabs').onscroll();
});
document.addEventListener('keydown', (e) => {
  if (e.target.matches('select, input, textarea')) return;
  if (e.key === 'Escape') {
    if (mode === 'view' && ['switchPin', 'switchScan'].includes(current)) go('switch', true);
    else if (mode === 'view' && panels.includes(current))
      go(current === 'drawer' || current === 'partial' ? goHome : 'drawer', true);
    else go('gallery');
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    if (e.target.closest('.groupBar')) {
      e.preventDefault();
      const buttons = [...header.querySelectorAll('.tabs button')];
      const index = buttons.indexOf(e.target);
      const next = (index < 0 ? pages[current].section : index) + dir;
      buttons[Math.max(0, Math.min(buttons.length - 1, next))].focus();
      return;
    }
    go(
      mode === 'view'
        ? dir > 0
          ? 'next'
          : 'prev'
        : 'section' + ((pages[current].section + dir + sections.length) % sections.length),
    );
  }
});
render();
document.fonts.ready.then(() => {
  header.querySelector('.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  header.querySelector('.tabs').onscroll();
});
