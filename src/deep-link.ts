import { smallTouchScreen } from "./small-touch-screen";

let reading = false;
for (const sign of ["scroll", "wheel", "pointerdown", "keydown"])
  addEventListener(sign, () => (reading = true), { once: true, passive: true });

function isBeingRead() {
  return reading || scrollY > 0 || document.activeElement !== document.body;
}

async function offerMuseum() {
  const { prepareMuseum } = await import("./museum-over-page");
  const museum = await prepareMuseum();
  if (isBeingRead()) museum.offer();
  else museum.enter();
}

if (!smallTouchScreen.matches) offerMuseum().catch((error) => console.error(error));
