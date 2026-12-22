import type { Exhibit } from "./core/exhibit";
import { renderExhibitDetails } from "./core/exhibit-details";

export interface Plaque {
  isOpen(): boolean;
  open(exhibit: Exhibit): void;
}

export function createPlaque(dialog: HTMLDialogElement, museum: HTMLElement): Plaque {
  const title = dialog.querySelector("h2");
  const details = dialog.querySelector("article");
  if (!title || !details) throw Error("The Plaque needs a heading and an article");
  dialog.addEventListener("close", () => {
    details.replaceChildren();
    museum.focus();
  });
  return {
    isOpen: () => dialog.open,
    open(exhibit) {
      title.textContent = exhibit.title;
      details.innerHTML = renderExhibitDetails(exhibit, "../");
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    },
  };
}
