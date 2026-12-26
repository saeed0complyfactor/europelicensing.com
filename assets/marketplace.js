// Marketplace filters: search, toggle buttons with live counts, state kept in the URL. Without JS every listing shows.
(() => {
  const bar = document.querySelector('.mk-filters');
  const cards = [...document.querySelectorAll('.mk .card')];
  if (!bar || !cards.length) return;
  const search = bar.querySelector('input');
  const chips = [...bar.querySelectorAll('.mk-chip')];
  const count = bar.querySelector('[data-count]');
  const clear = bar.querySelector('[data-clear]');
  const keys = [...new Set(chips.map((c) => c.dataset.key))];
  const texts = new Map(cards.map((c) => [c, c.textContent.toLowerCase()]));
  const has = (card, key, value) => card.dataset[key].split('|').includes(value);
  const on = (key) => chips.filter((c) => c.dataset.key === key && c.getAttribute('aria-pressed') === 'true').map((c) => c.dataset.value);

  // Within a row any choice matches; across rows all must match. `skip` leaves one row out, for its own counts.
  const matches = (card, picked, words, skip) => words.every((w) => texts.get(card).includes(w))
    && keys.every((k) => k === skip || !picked[k].length || picked[k].some((v) => has(card, k, v)));

  const render = () => {
    const picked = Object.fromEntries(keys.map((k) => [k, on(k)]));
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach((c) => { c.hidden = !matches(c, picked, words); if (!c.hidden) shown++; });
    chips.forEach((c) => {
      const { key, value } = c.dataset;
      const n = cards.filter((card) => has(card, key, value) && matches(card, picked, words, key)).length;
      c.querySelector('[data-n]').textContent = n;
      c.disabled = n === 0 && c.getAttribute('aria-pressed') !== 'true';
    });
    const active = words.length > 0 || keys.some((k) => picked[k].length);
    count.textContent = active ? `${shown} of ${cards.length} listings` : `${cards.length} listings`;
    clear.hidden = !active;
    document.querySelector('[data-empty]').hidden = shown > 0;
    const q = new URLSearchParams();
    if (search.value.trim()) q.set('q', search.value.trim());
    keys.forEach((k) => picked[k].forEach((v) => q.append(k, v)));
    history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash);
  };

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const animate = () => {
    if (!document.startViewTransition || still.matches) return render();
    cards.forEach((c, i) => { c.style.viewTransitionName = `mk-${i}`; });
    document.documentElement.classList.add('mk-moving');
    document.startViewTransition(render).finished.finally(() => {
      cards.forEach((c) => { c.style.viewTransitionName = ''; });
      document.documentElement.classList.remove('mk-moving');
    });
  };

  const start = new URLSearchParams(location.search);
  search.value = start.get('q') || '';
  chips.forEach((c) => c.setAttribute('aria-pressed', start.getAll(c.dataset.key).includes(c.dataset.value)));
  search.addEventListener('input', render);
  chips.forEach((c) => c.addEventListener('click', () => {
    c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
    animate();
  }));
  clear.addEventListener('click', () => {
    search.value = '';
    chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
    animate();
    search.focus();
  });
  bar.hidden = false;
  render();
})();
