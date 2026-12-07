type Motion = "horizontal" | "vertical" | "zoomIn" | "zoomOut";

const MIN_SHOT_MS = 8000;
const MAX_SHOT_MS = 14000;
const ZOOM = 1.15;
const PAN_DISTANCE = 0.09;

const motions: Motion[] = ["horizontal", "vertical", "zoomIn", "zoomOut"];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function choose<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function getKeyframes(motion: Motion): Keyframe[] {
  if (motion === "zoomIn" || motion === "zoomOut") {
    const scales = motion === "zoomIn" ? [1, ZOOM] : [ZOOM, 1];
    return scales.map((scale) => ({ transform: `scale(${scale})` }));
  }

  const axis = motion === "horizontal" ? "X" : "Y";
  const halfDistance = (PAN_DISTANCE * 100) / 2;
  const direction = Math.random() < 0.5 ? -1 : 1;

  return [-direction, direction].map((sign) => ({
    transform:
      `translate${axis}(${sign * halfDistance}%) scale(${1 + PAN_DISTANCE})`,
  }));
}

async function loadPhoto(src: string) {
  const image = new Image();
  image.alt = "";
  image.decoding = "async";
  image.src = src;
  await image.decode();
  return image;
}

function setupCard(card: HTMLElement) {
  const frames: string[] = JSON.parse(card.dataset.frames ?? "[]");
  const poster = card.querySelector<HTMLImageElement>(".poster");
  const hoverLayer = card.querySelector<HTMLElement>(".hover-layer");

  if (!frames.length || !poster || !hoverLayer) return;

  // 表示済みの表紙画像をそのまま動かす。canvasでの再描画は不要。
  card.querySelector(".pixel-frame")?.remove();

  const cover = new URL(poster.src).pathname;
  let currentSrc = cover;
  let currentImage = poster;
  let remaining = frames.filter((src) => src !== cover);
  let lastMotion: Motion | null = null;
  let animation: Animation | null = null;
  let visible = false;
  let hovering = false;
  let loadingNext = false;
  let readyPhoto: HTMLImageElement | null = null;
  let readySrc = "";
  let hoverRequest = 0;
  let lastHover = "";
  let retryTimer = 0;

  function canPlay() {
    return visible && !hovering && !document.hidden && !reducedMotion.matches;
  }

  function takeNextPhoto() {
    if (!remaining.length) {
      remaining = frames.filter((src) => frames.length === 1 || src !== currentSrc);
    }

    const index = Math.floor(Math.random() * remaining.length);
    return remaining.splice(index, 1)[0];
  }

  function startShot() {
    const firstFujisaki = lastMotion === null && cover.endsWith("/fujisaki-1.jpg");
    const motion = firstFujisaki
      ? "zoomIn"
      : choose(motions.filter((item) => item !== lastMotion));

    lastMotion = motion;
    animation?.cancel();

    animation = currentImage.animate(getKeyframes(motion), {
      duration: MIN_SHOT_MS + Math.random() * (MAX_SHOT_MS - MIN_SHOT_MS),
      easing: "linear",
      fill: "both",
    });

    animation.onfinish = updatePlayback;
  }

  async function advance() {
    if (!canPlay() || loadingNext || retryTimer) return;

    if (!readyPhoto) {
      loadingNext = true;
      const src = takeNextPhoto();

      try {
        readyPhoto = await loadPhoto(src);
        readySrc = src;
      } catch {
        retryTimer = window.setTimeout(() => {
          retryTimer = 0;
          updatePlayback();
        }, 1500);
      } finally {
        loadingNext = false;
      }
    }

    if (!readyPhoto || !canPlay()) return;

    // 既存の.posterと同じクラス・AstroのCSS属性を持つ要素を使い続ける。
    currentImage.src = readyPhoto.src;
    currentSrc = readySrc;
    readyPhoto = null;
    startShot();
  }

  function updatePlayback() {
    if (!canPlay()) {
      if (animation?.playState === "running") animation.pause();
      return;
    }

    if (!animation) {
      startShot();
    } else if (animation.playState === "finished") {
      void advance();
    } else if (animation.playState === "paused") {
      animation.play();
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  });

  observer.observe(card);
  document.addEventListener("visibilitychange", updatePlayback);
  reducedMotion.addEventListener("change", updatePlayback);

  card.addEventListener("pointerenter", async (event) => {
    if (event.pointerType === "touch") return;

    hovering = true;
    updatePlayback();

    const request = ++hoverRequest;
    const options = frames.length > 1
      ? frames.filter((src) => src !== lastHover)
      : frames;
    const selected = choose(options);

    try {
      const image = await loadPhoto(selected);
      if (request !== hoverRequest) return;

      hoverLayer.replaceChildren(image);
      card.classList.add("show-photo");
      lastHover = selected;
    } catch {
      // 写真が開けない場合は、現在の画像をそのまま見せる。
    }
  });

  card.addEventListener("pointerleave", () => {
    hovering = false;
    hoverRequest++;
    card.classList.remove("show-photo");
    updatePlayback();
  });
}

document
  .querySelectorAll<HTMLElement>(".home-grid .work-item[data-frames]")
  .forEach(setupCard);