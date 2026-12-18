document.addEventListener('click', (e) => {
  const tab = e.target.closest('.apna-cat__tab');
  if (!tab) return;

  const section = tab.closest('.apna-cat');
  const targetId = tab.dataset.tab;

  // Update active tab style
  section.querySelectorAll('.apna-cat__tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn === tab);
  });

  // Show matching product grid, hide others
  section.querySelectorAll('.apna-cat__grid').forEach((grid) => {
    grid.hidden = grid.dataset.panel !== targetId;
  });
});
