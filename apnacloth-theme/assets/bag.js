/* bag.js - loaded on every page.
   Adds a product to the bag without leaving the page, updates the number
   on the Bag icon, and shows a small "Added to your bag" box. */

const notice = document.querySelector('[data-bag-notice]');
const noticeBox = notice.querySelector('.bag-notice__box');
let hideTimer;

// Also used by section-cart.js
window.updateBagCount = (count) => {
  document.querySelectorAll('[data-bag-count]').forEach((badge) => {
    badge.textContent = count;
    badge.hidden = count === 0;
  });
};

function showNotice(title, item) {
  notice.querySelector('[data-notice-title]').textContent = title;
  notice.querySelector('[data-notice-product]').hidden = !item;

  if (item) {
    const image = notice.querySelector('[data-notice-image]');
    image.hidden = !item.image;
    if (item.image) {
      const imageUrl = new URL(item.image, window.location.href);
      imageUrl.searchParams.set('width', 160);
      image.src = imageUrl;
    }
    notice.querySelector('[data-notice-name]').textContent = item.product_title;
    notice.querySelector('[data-notice-variant]').textContent = item.variant_title || '';
  }

  noticeBox.hidden = false;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hideNotice, 6000);
}

// Stays open while the customer points at it or uses it with the keyboard
function hideNotice() {
  if (noticeBox.matches(':hover, :focus-within')) {
    hideTimer = setTimeout(hideNotice, 2000);
    return;
  }
  noticeBox.hidden = true;
}

notice.querySelector('[data-notice-close]').addEventListener('click', () => {
  noticeBox.hidden = true;
});

const getCart = async () => (await fetch(`${notice.dataset.cartUrl}.js`)).json();

// Shopify can add more than there is in stock. Asking it to set the same
// quantity again corrects that. Returns a message if it had to be lowered.
async function checkStock(line) {
  if (line.quantity === 1) return '';

  const body = new FormData();
  body.append('id', line.key);
  body.append('quantity', line.quantity);
  const response = await fetch(`${notice.dataset.cartUrl}/change.js`, { method: 'POST', body });
  return response.ok ? '' : (await response.json()).description;
}

document.addEventListener('submit', async (event) => {
  const form = event.target.closest('[data-bag-form]');
  if (!form) return;
  event.preventDefault();

  const button = form.querySelector('[type="submit"]');
  if (button.hasAttribute('aria-busy')) return; // already adding
  button.setAttribute('aria-busy', 'true');

  try {
    const response = await fetch(`${form.action}.js`, { method: 'POST', body: new FormData(form) });
    const result = await response.json();

    if (response.ok) {
      let bag = await getCart();
      const stockMessage = await checkStock(bag.items.find((line) => line.key === result.key));
      if (stockMessage) bag = await getCart();

      window.updateBagCount(bag.item_count);
      showNotice(stockMessage || notice.querySelector('[data-notice-title]').dataset.addedText, result);
    } else {
      showNotice(result.description); // for example: sold out
    }
  } catch (error) {
    form.submit(); // could not add here: let the browser open the bag page
  }
  button.removeAttribute('aria-busy');
});
