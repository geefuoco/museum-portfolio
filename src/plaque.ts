import type { Exhibit } from "./core/exhibit";
import { renderExhibitArticle } from "./core/exhibit-article";
import { showVideos } from "./exhibit-video";

export interface Plaque {
  isOpen(): boolean;
  open(exhibit: Exhibit): void;
}

export function createPlaque(dialog: HTMLDialogElement, museum: HTMLElement): Plaque {
  const title = dialog.querySelector("h2");
  const details = dialog.querySelector(".plaque-details");
  if (!title || !details) throw Error("The Plaque needs a heading and a place for its details");
  dialog.addEventListener("close", () => {
    details.replaceChildren();
    museum.focus();
  });
  return {
    isOpen: () => dialog.open,
    open(exhibit) {
      title.textContent = exhibit.title;
      details.innerHTML = renderExhibitArticle(exhibit, "../", "");
      if (!dialog.open) dialog.showModal();
      showVideos(details);
      dialog.scrollTop = 0;
    },
  };
}
