const STAY = 8000;
const FADE = 1200;

export function showWalkHint(hint: HTMLElement): () => void {
  let fading = false;
  function fade() {
    if (fading) return;
    fading = true;
    hint.classList.add("fading");
    setTimeout(() => {
      hint.hidden = true;
    }, FADE);
  }
  hint.hidden = false;
  setTimeout(fade, STAY);
  return fade;
}
