/* Category page: Sort choice and the mobile Filter pop-up.
   Opening and closing the Sort menu is done in common.js.
   It does not sort or filter products yet. */

/* ---------- Sort menu ---------- */
const sortMenu = document.getElementById('sort-menu');
const sortLabel = document.querySelector('[data-sort-label]');

// Choose an option: move the tick and update the button text
sortMenu.addEventListener('click', (event) => {
  const item = event.target.closest('.dropdown__item');
  if (!item) return;

  sortMenu.querySelector('[aria-current]').removeAttribute('aria-current');
  item.setAttribute('aria-current', 'true');
  sortLabel.textContent = item.querySelector('.dropdown__text').textContent;
});

/* ---------- Filter pop-up (mobile) ---------- */
const filters = document.getElementById('filters');

// showModal() also keeps keyboard focus inside and closes with Escape
document.querySelector('[data-filters-open]').addEventListener('click', () => filters.showModal());

filters.querySelectorAll('[data-filters-close]').forEach((button) => {
  button.addEventListener('click', () => filters.close());
});

// Close the pop-up if the screen becomes wide enough for the sidebar
window.matchMedia('(min-width: 768px)').addEventListener('change', (screen) => {
  if (screen.matches) filters.close();
});
