/* Bag page: change a quantity or remove a product without reloading the page.
   Shopify works out all prices. This file sends the new quantities and shows
   the new version of the section. */

const cart = document.querySelector('[data-cart]');
const unsaved = new Map(); // product line -> new quantity
let lastChange = 0;
let timer;

// Wait a moment, so quick clicks on + become one request
function saveSoon(input) {
  // An empty box goes back to the old quantity
  unsaved.set(input.dataset.line, input.value || input.defaultValue);
  lastChange += 1;
  clearTimeout(timer);
  timer = setTimeout(() => save(lastChange), 350);
}

async function save(thisChange) {
  const changes = [...unsaved];
  unsaved.clear();
  cart.setAttribute('aria-busy', 'true');

  let message = '';
  let html;
  try {
    for (const [line, quantity] of changes) {
      const body = new FormData();
      body.append('id', line);
      body.append('quantity', quantity);
      const response = await fetch(`${cart.dataset.url}/change.js`, { method: 'POST', body });
      // For example: not enough in stock. Shopify then saves the highest possible quantity.
      if (!response.ok) message = (await response.json()).description;
    }
    const page = await fetch(`${cart.dataset.url}?section_id=${cart.dataset.sectionId}`);
    if (!page.ok) throw new Error(page.status);
    html = await page.text();
  } catch (error) {
    window.location.reload();
    return;
  }
  if (thisChange !== lastChange) return; // changed again while saving

  const newCart = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-cart]');
  const focusId = cart.contains(document.activeElement) && (document.activeElement.id || 'cart-title');
  cart.innerHTML = newCart.innerHTML;
  cart.removeAttribute('aria-busy');

  cart.querySelector('[data-cart-error]').textContent = message;
  window.updateBagCount(Number(newCart.dataset.count));

  // Keep the keyboard position. If that product is gone, go to the title.
  if (focusId) (document.getElementById(focusId) || document.getElementById('cart-title')).focus();
}

cart.addEventListener('click', (event) => {
  const stepButton = event.target.closest('[data-step]');
  const removeLink = event.target.closest('[data-remove]');
  if (!stepButton && !removeLink) return;

  event.preventDefault();
  const input = event.target.closest('.cart-item').querySelector('.quantity__input');
  input.value = removeLink ? 0 : Math.max(0, Number(input.value) + Number(stepButton.dataset.step));
  saveSoon(input);
});

cart.addEventListener('change', (event) => saveSoon(event.target));

// Enter in a quantity box saves it. Without this it would open the checkout.
cart.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || !event.target.matches('.quantity__input')) return;
  event.preventDefault();
  saveSoon(event.target);
});
