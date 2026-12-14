/* Small UI affordance for the illustration-only ARC game selector. */
(() => {
  const cards = [...document.querySelectorAll("[data-game]")];
  const selected = document.querySelector("[data-selected-game]");
  if (!cards.length || !selected) return;

  cards.forEach((card) => {
    card.setAttribute("aria-label", `Select game ${card.dataset.game}`);
    card.addEventListener("click", () => {
      cards.forEach((item) => item.setAttribute("aria-pressed", String(item === card)));
      selected.textContent = card.dataset.game;
    });
  });
})();
