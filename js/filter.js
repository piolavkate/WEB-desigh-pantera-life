// Фильтр направлений: только показывает/прячет карточки по категории.
// Раскладка от ширины окна здесь не переключается — этим занимается CSS.
const chips = document.querySelectorAll('[data-filter]');
const items = document.querySelectorAll('[data-cat]');

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const value = chip.dataset.filter;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    items.forEach((item) => {
      item.hidden = !(value === 'all' || item.dataset.cat === value);
    });
  });
});
