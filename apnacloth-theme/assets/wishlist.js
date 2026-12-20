/* wishlist.js - loaded on every page.
   1. Heart buttons save and remove products.
   2. The Wishlist page shows the saved products.
   The list is product ids, saved in this browser only (localStorage), newest first. */

const STORAGE_KEY = 'apnacloth-wishlist';
const MAX_PRODUCTS = 50; // the Wishlist page shows up to 50
const page = document.querySelector('[data-wishlist-page]');

/* ---------- The saved list ---------- */
function getIds() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return []; // storage is blocked or broken
  }
}

function saveIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_PRODUCTS)));
  } catch (error) {
    // Storage is blocked or full: the heart stays empty
  }
  showHearts();
}

/* ---------- Hearts and the number in the header ---------- */
function showHearts() {
  const ids = getIds();
  document.querySelectorAll('[data-wishlist-id]').forEach((button) => {
    const isSaved = String(ids.includes(button.dataset.wishlistId));
    if (button.getAttribute('aria-pressed') !== isSaved) button.setAttribute('aria-pressed', isSaved);
  });
  document.querySelectorAll('[data-wishlist-count]').forEach((badge) => {
    badge.textContent = ids.length;
    badge.hidden = ids.length === 0;
  });
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-wishlist-id]');
  if (!button) return;

  const id = button.dataset.wishlistId;
  const ids = getIds();
  const isSaved = ids.includes(id);
  saveIds(isSaved ? ids.filter((savedId) => savedId !== id) : [id, ...ids]);

  if (isSaved && page) {
    button.closest('.product-card').remove();
    showCount();
    page.querySelector('[data-wishlist-title]').focus(); // the heart is gone
  }
});

/* ---------- Wishlist page ---------- */
function showCount() {
  const count = page.querySelectorAll('.product-card').length;
  page.querySelector('[data-wishlist-total]').textContent = count ? `(${count})` : '';
  page.querySelector('[data-wishlist-empty]').hidden = count > 0;
}

async function showProducts() {
  const status = page.querySelector('[data-wishlist-status]');
  const list = page.querySelector('[data-wishlist-products]');
  const ids = getIds();

  if (ids.length > 0) {
    const url = new URL(page.dataset.searchUrl, window.location.origin);
    url.searchParams.set('q', ids.map((id) => `id:${id}`).join(' OR '));
    url.searchParams.set('type', 'product');
    url.searchParams.set('section_id', 'wishlist');

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(response.status);
      const result = new DOMParser().parseFromString(await response.text(), 'text/html');
      list.innerHTML = result.querySelector('[data-wishlist-products]').innerHTML;
    } catch (error) {
      status.textContent = status.dataset.error;
      return;
    }

    // Newest first, and forget products that are no longer in the shop
    const cards = [...list.querySelectorAll('.product-card')];
    const getId = (card) => card.querySelector('[data-wishlist-id]').dataset.wishlistId;
    cards.sort((a, b) => ids.indexOf(getId(a)) - ids.indexOf(getId(b)));
    list.append(...cards);
    if (cards.length > 0) {
      const shownIds = cards.map(getId);
      saveIds(getIds().filter((id) => shownIds.includes(id)));
    }
  }
  status.textContent = '';
  showCount();
}

/* ---------- Start ---------- */
showHearts();
if (page) showProducts();

// Filters, "Load more" and product options add new hearts later
new MutationObserver(showHearts).observe(document.querySelector('main'), { childList: true, subtree: true });

window.addEventListener('storage', showHearts); // changed in another tab
window.addEventListener('pageshow', showHearts); // opened again with the Back button
