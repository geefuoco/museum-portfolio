import { createPlaque } from "./plaque";
import { openStation } from "./station";
import { showWalkHint } from "./walk-hint";

export async function openMuseum(root: ParentNode, siteRoot: string) {
  const canvas = root.querySelector("canvas");
  const dialog = root.querySelector("dialog");
  const hint = root.querySelector<HTMLElement>(".walk-hint");
  if (!canvas || !dialog || !hint)
    throw Error("The Museum needs a canvas, a Plaque and a walking hint");
  canvas.classList.add("station");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute(
    "aria-label",
    "The Lamplight Museum. Walk with arrow keys or WASD. Press E or Enter at a Display or the Founder Statue to open its Plaque.",
  );
  let fadeHint = () => {};
  const plaque = createPlaque(dialog, canvas, siteRoot);
  const { exhibit, wake } = await openStation(canvas, plaque, siteRoot, () => fadeHint());
  return {
    canvas,
    dialog,
    greet() {
      fadeHint = showWalkHint(hint);
    },
    show() {
      wake();
      if (exhibit) plaque.open(exhibit);
      else canvas.focus();
    },
  };
}
