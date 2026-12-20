/* Category page: opens and closes the Sort menu and the mobile Filter pop-up.
   It does not sort or filter products yet. */

/* ---------- Sort menu ---------- */
const sortMenu = document.getElementById('sort-menu');
const sortLabel = document.querySelector('[data-sort-label]');
// Two buttons open the same menu: one on desktop, one in the mobile bar
const sortButtons = document.querySelectorAll('[data-sort-toggle]');
let lastSortButton = null;

function setSortMenu(isOpen) {
  sortMenu.hidden = !isOpen;
  sortButtons.forEach((button) => button.setAttribute('aria-expanded', isOpen));
}

sortButtons.forEach((button) => {
  button.addEventListener('click', () => {
    lastSortButton = button;
    setSortMenu(sortMenu.hidden); // closed -> open, open -> closed
  });
});

// Choose an option: move the tick, update the button text, close the menu
sortMenu.addEventListener('click', (event) => {
  const item = event.target.closest('.dropdown__item');
  if (!item) return;

  sortMenu.querySelector('[aria-current]').removeAttribute('aria-current');
  item.setAttribute('aria-current', 'true');
  sortLabel.textContent = item.querySelector('.dropdown__text').textContent;
  setSortMenu(false);
  lastSortButton.focus();
});

// Close when clicking anywhere else
document.addEventListener('click', (event) => {
  if (!event.target.closest('#sort-menu, [data-sort-toggle]')) setSortMenu(false);
});

// Close with the Escape key
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !sortMenu.hidden) {
    setSortMenu(false);
    lastSortButton.focus();
  }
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
