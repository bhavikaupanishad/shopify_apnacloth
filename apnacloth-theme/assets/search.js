/* Search box in the header: shows matching products while you type.
   Shopify finds the products and sections/predictive-search.liquid draws the list.
   Without JavaScript the Search button still opens the results page. */

const form = document.querySelector('[data-search]');
const input = form.querySelector('[name="q"]');
const panel = form.querySelector('[data-search-panel]');
const status = form.querySelector('[data-search-status]'); // read by screen readers
let lastSearch = 0;
let timer;

function closePanel() {
  clearTimeout(timer);
  lastSearch += 1; // a search that is still loading must not open the list again
  panel.hidden = true;
  status.textContent = '';
}

async function showSuggestions(words) {
  lastSearch += 1;
  const thisSearch = lastSearch;

  const url = new URL(form.dataset.suggestUrl, window.location.origin);
  url.searchParams.set('q', words);
  url.searchParams.set('resources[type]', 'product');
  url.searchParams.set('resources[limit]', 4);
  url.searchParams.set('section_id', 'predictive-search');

  let html;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(response.status);
    html = await response.text();
  } catch (error) {
    if (thisSearch === lastSearch) closePanel(); // the Search button still works
    return;
  }
  if (thisSearch !== lastSearch) return; // the customer typed more

  const list = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-suggestions]');
  panel.innerHTML = list.innerHTML;
  panel.hidden = false;
  status.textContent = list.dataset.status;
}

// Wait until the customer stops typing for a moment
function searchSoon() {
  const words = input.value.trim();
  if (words.length < 2) {
    closePanel();
    return;
  }
  clearTimeout(timer);
  timer = setTimeout(() => showSuggestions(words), 250);
}

input.addEventListener('input', searchSoon);
input.addEventListener('focus', () => {
  if (panel.hidden) searchSoon();
});

form.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || panel.hidden) return;
  event.preventDefault(); // keeps the typed words
  input.focus();
  closePanel();
});

// Close after a click outside, or when the Tab key leaves the search box
document.addEventListener('click', (event) => {
  if (!form.contains(event.target)) closePanel();
});
form.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !form.contains(event.relatedTarget)) closePanel();
});
