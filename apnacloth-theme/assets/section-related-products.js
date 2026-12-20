/* "You may also like": gets similar products from Shopify and shows them.
   If that does not work the section stays empty, and the rest of the page still works. */

const related = document.querySelector('[data-related]');

try {
  const response = await fetch(related.dataset.url);
  if (!response.ok) throw new Error(response.status);
  const newPage = new DOMParser().parseFromString(await response.text(), 'text/html');
  related.innerHTML = newPage.querySelector('[data-related]').innerHTML;
} catch (error) {
  // Nothing to show
}
