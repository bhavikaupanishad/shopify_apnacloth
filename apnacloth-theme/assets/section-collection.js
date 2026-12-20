/* Category page: filters, sorting, "Load more" and the mobile Filter sheet.
   Shopify does the filtering and sorting. This file asks for the section again
   with the new choice, and swaps only the parts that changed.
   Opening and closing the Sort menu is done in common.js. */

const collection = document.querySelector('[data-collection]');
const filters = document.getElementById('filters');
const form = collection.querySelector('[data-filters-form]');
let lastRequest = 0;

const getPart = (page, name) => page.querySelector(`[data-update="${name}"]`);

// Ask Shopify for this section, as it looks at the given address
async function getSection(url) {
  const sectionUrl = new URL(url, window.location.href);
  sectionUrl.searchParams.set('section_id', collection.dataset.sectionId);

  const response = await fetch(sectionUrl);
  if (!response.ok) throw new Error(response.status);
  return new DOMParser().parseFromString(await response.text(), 'text/html');
}

/* ---------- Filter and sort ---------- */
async function showProducts(url) {
  // If the customer clicks quickly, only the last choice counts
  lastRequest += 1;
  const thisRequest = lastRequest;
  const products = getPart(collection, 'products');
  products.setAttribute('aria-busy', 'true');

  let newPage;
  try {
    newPage = await getSection(url);
  } catch (error) {
    window.location.href = url; // could not update: open the page instead
    return;
  }
  if (thisRequest !== lastRequest) return;

  const focused = document.activeElement;
  collection.querySelectorAll('[data-update]').forEach((part) => {
    // Do not replace a price box while the customer is typing in it
    if (part.contains(focused) && focused.type === 'number') return;

    const newPart = getPart(newPage, part.dataset.update);
    if (newPart) part.innerHTML = newPart.innerHTML;
  });
  products.removeAttribute('aria-busy');

  // Keep the keyboard position, also when the clicked item was replaced
  if (!focused.isConnected) {
    const target = document.getElementById(focused.id) || document.getElementById('products-heading');
    target.focus({ preventScroll: true });
  }

  // Go back up if the customer was far down the list
  if (products.getBoundingClientRect().top < 0) collection.scrollIntoView();
}

// Put the choice in the address, so Back works and the link can be shared
function openUrl(url) {
  window.history.pushState({}, '', url);
  showProducts(url);
}

// Address for the ticked filters and the sort order
function getUrl(sortBy) {
  const params = new URLSearchParams();
  new FormData(form).forEach((value, name) => {
    if (value !== '') params.append(name, value);
  });
  if (sortBy) params.set('sort_by', sortBy);
  return `${form.action}?${params}`;
}

const currentSort = () => new URLSearchParams(window.location.search).get('sort_by');

form.addEventListener('change', () => openUrl(getUrl(currentSort())));
form.addEventListener('submit', (event) => event.preventDefault()); // Enter key in a price box
window.addEventListener('popstate', () => showProducts(window.location.href));

/* ---------- Load more ---------- */
async function loadMore(link) {
  const thisRequest = lastRequest;
  link.setAttribute('aria-disabled', 'true');

  let newPage;
  try {
    newPage = await getSection(link.href);
  } catch (error) {
    window.location.href = link.href;
    return;
  }
  if (thisRequest !== lastRequest) return; // a filter was changed while loading

  const newCards = [...getPart(newPage, 'products').children];
  getPart(collection, 'products').append(...newCards);
  getPart(collection, 'more').innerHTML = getPart(newPage, 'more').innerHTML;
  newCards[0].querySelector('a').focus({ preventScroll: true });
}

/* ---------- Clicks ---------- */
collection.addEventListener('click', (event) => {
  const filterLink = event.target.closest('[data-filter-link]');
  const moreLink = event.target.closest('[data-load-more]');
  const sortItem = event.target.closest('[data-sort]');

  if (filterLink) {
    event.preventDefault();
    openUrl(filterLink.href);
  }
  if (moreLink) {
    event.preventDefault();
    if (!moreLink.hasAttribute('aria-disabled')) loadMore(moreLink);
  }
  if (sortItem) openUrl(getUrl(sortItem.dataset.sort));

  // showModal() also keeps keyboard focus inside and closes with Escape
  if (event.target.closest('[data-filters-open]')) filters.showModal();
  if (event.target.closest('[data-filters-close]')) filters.close();
});

// A tap on the dark area above the sheet closes it
filters.addEventListener('click', (event) => {
  if (event.target === filters && event.clientY < filters.getBoundingClientRect().top) filters.close();
});

// Screen became wide enough for the sidebar: close the sheet and open every group
window.matchMedia('(min-width: 768px)').addEventListener('change', (screen) => {
  if (!screen.matches) return;
  filters.close();
  filters.querySelectorAll('details').forEach((group) => {
    group.open = true;
  });
});
