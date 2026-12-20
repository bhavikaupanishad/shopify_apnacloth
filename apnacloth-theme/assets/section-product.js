/* Product page: when a size or colour is chosen, ask Shopify for this section
   again with the new choice, and swap only the parts that changed.
   Price, stock and photos are always worked out in sections/product.liquid. */

const product = document.querySelector('[data-product]');
let lastRequest = 0;

product.addEventListener('change', async (event) => {
  if (!event.target.matches('[data-option]')) return;

  const focusId = event.target.id;
  const chosen = [...product.querySelectorAll('[data-option]:checked')].map((input) => input.value);
  const url = `${product.dataset.url}?option_values=${chosen.join(',')}`;

  // If the customer clicks quickly, only the last choice counts
  lastRequest += 1;
  const thisRequest = lastRequest;

  let html;
  try {
    const response = await fetch(`${url}&section_id=${product.dataset.sectionId}`);
    if (!response.ok) throw new Error(response.status);
    html = await response.text();
  } catch (error) {
    window.location.href = url; // could not update: open the page with this choice instead
    return;
  }
  if (thisRequest !== lastRequest) return;

  const newPage = new DOMParser().parseFromString(html, 'text/html');
  product.querySelectorAll('[data-update]').forEach((part) => {
    const newPart = newPage.querySelector(`[data-update="${part.dataset.update}"]`);
    if (newPart && newPart.innerHTML !== part.innerHTML) part.innerHTML = newPart.innerHTML;
  });

  // Keep the keyboard position, and put the choice in the address so it can be shared
  document.getElementById(focusId)?.focus();
  const variantId = product.querySelector('[data-variant-id]').dataset.variantId;
  window.history.replaceState({}, '', `${product.dataset.url}?variant=${variantId}`);
});
