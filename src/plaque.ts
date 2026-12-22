import profile from "#content/profile.json";
import cornerstone from "../data/cornerstone.json";
import { renderCornerstone } from "./core/cornerstone";
import type { Exhibit } from "./core/exhibit";
import { renderExhibitArticle } from "./core/exhibit-article";
import { renderFounder } from "./core/profile";
import { showVideos } from "./exhibit-video";
import { smallTouchScreen } from "./small-touch-screen";

export interface Plaque {
  isOpen(): boolean;
  open(exhibit: Exhibit): void;
  openCornerstone(): void;
  openFounderStatue(): void;
}

export function createPlaque(
  dialog: HTMLDialogElement,
  museum: HTMLElement,
  siteRoot: string,
): Plaque {
  const title = dialog.querySelector("h2");
  const close = dialog.querySelector("button");
  const details = dialog.querySelector(".plaque-details");
  if (!title || !close || !details)
    throw Error("The Plaque needs a heading, a Close button and a place for its details");

  function run(name: string, product: string) {
    const loading = document.createElement("p");
    loading.setAttribute("role", "status");
    loading.textContent = `Loading ${name}...`;
    const frame = document.createElement("iframe");
    frame.title = name;
    frame.allow = "clipboard-write";
    frame.src = product;
    frame.addEventListener("load", () => loading.remove());
    dialog.classList.add("running");
    details?.replaceChildren(loading, frame);
    close?.focus();
  }

  function runButton(name: string, product: string) {
    const button = document.createElement("button");
    button.className = "try-it";
    button.textContent = "Run it here";
    button.addEventListener("click", () => run(name, product));
    return button;
  }

  function liveSiteLink(site: string) {
    const link = document.createElement("a");
    link.className = "try-it";
    link.textContent = "Open live site";
    link.href = site;
    return link;
  }

  function show() {
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  dialog.addEventListener("close", () => {
    dialog.classList.remove("running");
    details.replaceChildren();
    museum.focus();
  });
  return {
    isOpen: () => dialog.open,
    open(exhibit) {
      const { embed, links } = exhibit;
      const linksOut = embed && smallTouchScreen.matches;
      const shown = linksOut ? { ...exhibit, links: { repo: links.repo } } : exhibit;
      title.textContent = exhibit.title;
      details.innerHTML = renderExhibitArticle(shown, siteRoot, "");
      if (embed) {
        const tryIt = linksOut
          ? liveSiteLink(links.live ?? embed)
          : runButton(exhibit.title, embed);
        details.querySelector(".tagline")?.after(tryIt);
      }
      show();
      showVideos(details);
    },
    openCornerstone() {
      title.textContent = cornerstone.title;
      details.innerHTML = renderCornerstone(cornerstone);
      show();
    },
    openFounderStatue() {
      title.textContent = profile.name;
      details.innerHTML = renderFounder(profile);
      show();
    },
  };
}
