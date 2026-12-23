import { renderMuseum } from "./core/museum-markup";
import { reducedMotion } from "./exhibit-video";
import { openMuseum } from "./open-museum";
import exhibitStyles from "./styles/exhibit.css?inline";
import museumStyles from "./styles/museum.css?inline";

function isPlayingOrWaitingToPlay({ paused, autoplay, played }: HTMLVideoElement) {
  return !paused || (autoplay && played.length === 0);
}

export async function prepareMuseum() {
  const cover = document.createElement("div");
  const root = cover.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${exhibitStyles}${museumStyles}</style>${renderMuseum("../../")}`;
  const { dialog, greet, show } = await openMuseum(root, "../../");
  dialog.addEventListener("close", greet, { once: true });

  const enterButton = document.createElement("button");
  enterButton.className = "enter-museum";
  enterButton.textContent = "See it in the Museum";
  const leaveButton = document.createElement("button");
  leaveButton.textContent = "Read as a page";
  root.querySelector(".ways-out")?.prepend(leaveButton);

  const heading = document.querySelector("h1");
  let returnTo: HTMLElement | null = heading;
  let scrolled = 0;
  let toResume: HTMLVideoElement[] = [];

  function offer() {
    document.body.prepend(enterButton);
  }

  function enter() {
    scrolled = scrollY;
    const videos = [...document.querySelectorAll("video")];
    toResume = videos.filter(isPlayingOrWaitingToPlay);
    for (const video of videos) video.pause();
    offer();
    for (const content of document.body.children) content.toggleAttribute("inert", true);
    document.documentElement.style.overflow = "hidden";
    document.body.append(cover);
    show();
  }

  function leave() {
    cover.remove();
    document.documentElement.style.overflow = "";
    for (const content of document.body.children) content.toggleAttribute("inert", false);
    scrollTo(0, scrolled);
    returnTo?.focus({ preventScroll: true });
    if (!reducedMotion.matches) for (const video of toResume) video.play().catch(() => undefined);
  }

  if (heading) heading.tabIndex = -1;
  enterButton.addEventListener("click", () => {
    returnTo = enterButton;
    enter();
  });
  leaveButton.addEventListener("click", leave);
  return { enter, offer };
}
