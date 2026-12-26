// Marketplace filters. Without JS the filters stay hidden and every listing shows.
(() => {
  const bar = document.querySelector('.mk-filters');
  const cards = [...document.querySelectorAll('.mk .card')];
  if (!bar || !cards.length) return;
  const selects = [...bar.querySelectorAll('select')];
  const apply = () => {
    let n = 0;
    cards.forEach((c) => {
      c.hidden = !selects.every((s) => !s.value || c.dataset[s.dataset.filter] === s.value);
      if (!c.hidden) n++;
    });
    bar.querySelector('[data-count]').textContent = n === 1 ? '1 listing' : `${n} listings`;
    document.querySelector('[data-empty]').hidden = n > 0;
  };
  selects.forEach((s) => s.addEventListener('change', apply));
  bar.hidden = false;
  apply();
})();
