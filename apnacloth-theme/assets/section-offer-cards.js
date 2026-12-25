/* Offer cards: "Copy code" puts the discount code on the clipboard.
   One listener on the page, so it also works after the theme editor redraws the section. */

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy-code]');
  if (!button) return;

  try {
    await navigator.clipboard.writeText(button.dataset.copyCode);
  } catch (error) {
    // Copy is blocked: select the code, so the shopper can copy it by hand
    getSelection().selectAllChildren(button.previousElementSibling);
    return;
  }

  button.textContent = button.dataset.copied;
  button.closest('.offer-cards').querySelector('[data-copy-status]').textContent = button.dataset.copied;
  setTimeout(() => {
    button.textContent = button.dataset.label;
  }, 2000);
});
