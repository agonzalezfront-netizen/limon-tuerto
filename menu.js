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
    holding(() => setLang(b.value));
    save('lang', b.value);
    const face = document.querySelector('.face');
    face.classList.remove('wink');
    void face.offsetWidth;
    face.classList.add('wink');
  }));

  // Vegetarian only
  const veg = document.querySelector('.veg-only');
  veg.addEventListener('click', () => {
    const on = veg.getAttribute('aria-pressed') !== 'true';
    veg.setAttribute('aria-pressed', on);
    holding(() => document.body.classList.toggle('veg', on));
    mark();
  });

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
