export function renderMuseum(siteRoot: string): string {
  return `<a class="skip-link" href="${siteRoot}catalogue/">Skip the Museum and go to the Catalogue</a>
<div class="ways-out"><a href="${siteRoot}catalogue/">Catalogue</a></div>
<main>
  <canvas id="museum" role="img" aria-label="The Lamplight Museum by daylight"></canvas>
  <div class="walk-hint" id="walk-hint" aria-hidden="true" hidden>
    <span class="walk-keys">
      <kbd>W</kbd>
      <kbd>A</kbd>
      <kbd>S</kbd>
      <kbd>D</kbd>
    </span>
    <span>to walk</span>
  </div>
  <dialog class="plaque" id="plaque" aria-labelledby="plaque-title">
    <header>
      <h2 id="plaque-title"></h2>
      <form method="dialog"><button>Close</button></form>
    </header>
    <div class="plaque-details"></div>
  </dialog>
</main>`;
}
