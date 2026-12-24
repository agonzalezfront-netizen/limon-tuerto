(() => {
  const root = document.documentElement;
  const all = (s) => [...document.querySelectorAll(s)];
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };

  // Keeps the dish the guest is reading in place while the page changes around it.
  function holding(change) {
    const seen = all('.item, .label').find((e) => e.offsetParent && e.getBoundingClientRect().bottom > 80);
    const before = seen ? seen.getBoundingClientRect().top : 0;
    change();
    if (seen && seen.offsetParent && scrollY > 0) {
      scrollBy({ top: seen.getBoundingClientRect().top - before, behavior: 'instant' });
    }
  }

  // Language
  const langs = all('.langs button');
  function setLang(lang) {
    root.lang = lang;
    document.title = root.dataset[lang];
    langs.forEach((b) => b.setAttribute('aria-pressed', b.value === lang));
  }
  const asked = new URLSearchParams(location.search).get('lang');
  const phone = (navigator.language || '').slice(0, 2);
  setLang([asked, read('lang'), phone, root.lang].find((l) => l === 'en' || l === 'es'));
  langs.forEach((b) => b.addEventListener('click', () => {
    holding(() => { setLang(b.value); filter(); });
    save('lang', b.value);
    const face = document.querySelector('.face');
    face.classList.remove('wink');
    void face.offsetWidth;
    face.classList.add('wink');
  }));

  // Filters: vegetarian only, and allergens to leave out
  const veg = document.querySelector('.veg-only');
  const avoid = document.querySelector('.avoid');
  const chips = all('.chips button');
  const pressed = (b) => b.getAttribute('aria-pressed') === 'true';
  function filter() {
    const out = chips.filter(pressed).map((b) => b.value);
    const items = all('.item');
    items.forEach((i) => {
      const has = i.dataset.has.split(' ');
      i.classList.toggle('off', (pressed(veg) && !('veg' in i.dataset)) || out.some((a) => has.includes(a)));
    });
    all('.group').forEach((g) => g.classList.toggle('none', !g.querySelector('.item:not(.off)')));
    const left = items.filter((i) => !i.classList.contains('off')).length;
    const say = { en: `${left} of ${items.length} dishes and drinks`, es: `${left} de ${items.length} platos y bebidas` };
    document.querySelector('.left').textContent = left < items.length ? say[root.lang] : '';
    const count = avoid.querySelector('b');
    count.hidden = !out.length;
    count.textContent = out.length;
  }
  [veg, ...chips].forEach((b) => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', !pressed(b));
    holding(filter);
    mark();
  }));
  avoid.addEventListener('click', () => {
    const open = avoid.getAttribute('aria-expanded') !== 'true';
    avoid.setAttribute('aria-expanded', open);
    document.getElementById('avoid').hidden = !open;
    mark();
  });
  document.querySelector('.print').addEventListener('click', () => print());

  // Highlights the category on screen
  const links = all('.bar a');
  const groups = all('.group');
  function mark() {
    const end = innerHeight + scrollY >= root.scrollHeight - 4;
    const now = end ? groups[groups.length - 1]
      : groups.filter((g) => g.getBoundingClientRect().top < innerHeight * 0.4).pop();
    links.forEach((a) => {
      if (now && a.hash === '#' + now.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  let waiting = false;
  addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; mark(); });
  }, { passive: true });
  addEventListener('resize', mark);
  mark();
})();
