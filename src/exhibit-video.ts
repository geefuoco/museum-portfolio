const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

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

for (const video of document.querySelectorAll<HTMLVideoElement>("video[data-src]")) {
  video.hidden = false;
  observer.observe(video);
}
