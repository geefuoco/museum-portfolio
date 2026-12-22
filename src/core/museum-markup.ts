export function renderMuseum(siteRoot: string): string {
  return `<a class="skip-link" href="${siteRoot}">Skip the Museum and go to the Catalogue</a>
<div class="ways-out"><a href="${siteRoot}">Catalogue</a></div>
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
  <p class="webgl-missing" id="webgl-missing" hidden>
    <span>
      Your browser cannot draw the Museum because WebGL2 is not available.
      <a href="${siteRoot}">Visit the Catalogue</a> to see every Exhibit.
    </span>
  </p>
  <noscript>
    <p class="webgl-missing">
      <span>
        The Museum needs JavaScript. <a href="${siteRoot}">Visit the Catalogue</a> to see every Exhibit.
      </span>
    </p>
  </noscript>
  <dialog class="plaque" id="plaque" aria-labelledby="plaque-title">
    <header>
      <h2 id="plaque-title"></h2>
      <form method="dialog"><button>Close</button></form>
    </header>
    <div class="plaque-details"></div>
  </dialog>
</main>`;
}
