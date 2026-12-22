export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const shownIn = new Set<ParentNode>();

const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && target instanceof HTMLVideoElement) {
        observer.unobserve(target);
        load(target);
      }
    }
  },
  { rootMargin: "200px" },
);

function load(video: HTMLVideoElement) {
  video.autoplay = !reducedMotion.matches;
  video.src = video.dataset.src ?? "";
}

export function showVideos(content: ParentNode) {
  shownIn.add(content);
  for (const video of content.querySelectorAll<HTMLVideoElement>("video[data-src]")) {
    video.hidden = false;
    observer.observe(video);
  }
}

reducedMotion.addEventListener("change", () => {
  if (!reducedMotion.matches) return;
  for (const content of shownIn)
    for (const video of content.querySelectorAll("video")) {
      video.autoplay = false;
      video.pause();
    }
});

showVideos(document);
