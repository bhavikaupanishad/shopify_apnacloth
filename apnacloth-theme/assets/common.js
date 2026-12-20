/* common.js - loaded on every page.
   1. Opens and closes every dropdown menu (Account, Sort).
   2. Opens and closes the mobile menu sidebar.
   3. Smooth scrolling.

   To make a dropdown:
   - button: add data-dropdown-toggle and aria-controls="ID-OF-THE-MENU"
   - menu:   add class="dropdown__panel", the same id, and the hidden attribute */

let openButton = null; // the button whose menu is open now

function setDropdown(button, isOpen) {
  const menuId = button.getAttribute('aria-controls');
  document.getElementById(menuId).hidden = !isOpen;

  // A menu can have two buttons (desktop and mobile), so update both
  document.querySelectorAll(`[data-dropdown-toggle][aria-controls="${menuId}"]`).forEach((toggle) => {
    toggle.setAttribute('aria-expanded', isOpen);
  });

  openButton = isOpen ? button : null;
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-dropdown-toggle]');
  const previousButton = openButton;

  // Click inside an open menu, but not on one of its rows: keep it open
  const isInsideMenu = event.target.closest('.dropdown__panel');
  const isRow = event.target.closest('.dropdown__item');
  if (isInsideMenu && !isRow) return;

  if (previousButton) {
    setDropdown(previousButton, false);
    if (isRow) previousButton.focus();
  }

  // Open the clicked menu, unless this click was meant to close it
  if (button && button !== previousButton) setDropdown(button, true);
});

// Close with the Escape key
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && openButton) {
    const button = openButton;
    setDropdown(button, false);
    button.focus();
  }
});

// Mobile menu sidebar.
// showModal() also keeps keyboard focus inside and closes with Escape.
const mobileMenu = document.querySelector('[data-mobile-menu]');

if (mobileMenu) {
  document.querySelector('[data-menu-open]').addEventListener('click', () => mobileMenu.showModal());

  mobileMenu.addEventListener('click', (event) => {
    const isOutside = event.clientX > mobileMenu.getBoundingClientRect().right;
    if (isOutside || event.target.closest('a, [data-menu-close]')) mobileMenu.close();
  });
}

// Smooth scrolling with the mouse wheel (Locomotive Scroll).
// Pop-ups and the filter sidebar keep normal scrolling, so they can scroll on their own.
if (window.LocomotiveScroll) {
  new LocomotiveScroll({
    lenisOptions: { prevent: (element) => element.matches('dialog') },
  });
}
