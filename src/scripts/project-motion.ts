type Camera = {
  zoom: number;
  x: number;
  y: number;
};

type Shot = {
  image: HTMLImageElement;
  from: Camera;
  to: Camera;
  duration: number;
};

// 日英のトップページに共通する設定
const PIXEL_WIDTH = 75;
const PIXEL_HEIGHT = Math.round(PIXEL_WIDTH * 1.5);
const MIN_SHOT_MS = 5000;
const MAX_SHOT_MS = 15000;
const FRAME_MS = 1000 / 30;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function choose<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

async function loadPhoto(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

const movements = [
  {
    // 全体から細部へ寄る
    from: { zoom: 1.02, x: 0.5, y: 0.5 },
    to:   { zoom: 1.72, x: 0.72, y: 0.32 },
  },
  {
    // 細部から全体へ引く
    from: { zoom: 1.8, x: 0.3, y: 0.65 },
    to:   { zoom: 1.03, x: 0.5, y: 0.5 },
  },
  {
    // 寄ったまま横に移動する
    from: { zoom: 1.52, x: 0.04, y: 0.53 },
    to:   { zoom: 1.58, x: 0.96, y: 0.46 },
  },
  {
    // 下から上へ見上げる
    from: { zoom: 1.35, x: 0.56, y: 0.98 },
    to:   { zoom: 1.66, x: 0.42, y: 0.02 },
  },
  {
    // 対角線に沿って移動する
    from: { zoom: 1.6, x: 0.06, y: 0.1 },
    to:   { zoom: 1.42, x: 0.94, y: 0.9 },
  },
];

function drawShot(
  context: CanvasRenderingContext2D,
  shot: Shot,
  elapsed: number
) {
  const { width, height } = context.canvas;
  const t = Math.min(1, elapsed / shot.duration);
  const progress = 0.65 * t + 0.35 * t * t * (3 - 2 * t);
  const mix = (a: number, b: number) => a + (b - a) * progress;

  const zoom = mix(shot.from.zoom, shot.to.zoom);
  const x = mix(shot.from.x, shot.to.x);
  const y = mix(shot.from.y, shot.to.y);

  const scale = Math.max(
    width / shot.image.naturalWidth,
    height / shot.image.naturalHeight
  ) * zoom;

  const drawWidth = shot.image.naturalWidth * scale;
  const drawHeight = shot.image.naturalHeight * scale;

  context.clearRect(0, 0, width, height);
  context.drawImage(
    shot.image,
    (width - drawWidth) * x,
    (height - drawHeight) * y,
    drawWidth,
    drawHeight
  );
}

function setupCard(card: HTMLElement) {
  const frames: string[] = JSON.parse(card.dataset.frames ?? "[]");
  const canvas = card.querySelector<HTMLCanvasElement>(".pixel-frame");
  const layer = card.querySelector<HTMLElement>(".hover-layer");

  if (!frames.length || !canvas || !layer) return;

  // 描画解像度だけを設定。画面上の大きさは既存のCSSが決める
  canvas.width = PIXEL_WIDTH;
  canvas.height = PIXEL_HEIGHT;

  const context = canvas.getContext("2d");
  if (!context) return;

  let photoIndex = Math.floor(Math.random() * frames.length);
  let lastMovement = -1;

  function makeShot(image: HTMLImageElement): Shot {
    const options = movements
      .map((_, index) => index)
      .filter((index) => index !== lastMovement);

    lastMovement = choose(options);
    const movement = movements[lastMovement];
    const reverse = Math.random() < 0.5;

    return {
      image,
      from: reverse ? movement.to : movement.from,
      to: reverse ? movement.from : movement.to,
      duration: random(MIN_SHOT_MS, MAX_SHOT_MS),
    };
  }

  let current: Shot | null = null;
  let next: Shot | null = null;
  let loading = false;
  let elapsed = 0;
  let previousTime = 0;
  let lastDraw = 0;
  let animation = 0;
  let visible = false;
  let hovering = false;
  let hoverRequest = 0;
  let lastHover = "";
  let retryAfter = 0;

  const canPlay = () =>
    visible && !hovering && !document.hidden && !reducedMotion.matches;

  async function preparePhoto() {
    if (loading || next || !canPlay() || performance.now() < retryAfter) return;
    loading = true;

    try {
      for (let attempt = 0; attempt < frames.length && canPlay(); attempt++) {
        const src = frames[photoIndex];
        photoIndex = (photoIndex + 1) % frames.length;

        try {
          const shot = makeShot(await loadPhoto(src));

          if (current) {
            next = shot;
          } else {
            current = shot;
            elapsed = 0;
          }
          return;
        } catch {
          // 読めなかった写真は飛ばす
        }
      }

      if (canPlay()) retryAfter = performance.now() + 5000;
    } finally {
      loading = false;
    }
  }

  const tick = (now: number) => {
    if (!canPlay()) return;

    const delta = previousTime ? now - previousTime : 0;
    previousTime = now;

    if (current) {
      elapsed = Math.min(elapsed + delta, current.duration);

      // 次の写真が準備できたら、重ねずに1回で切り替える
      if (next && elapsed >= current.duration) {
        current = next;
        next = null;
        elapsed = 0;
      }

      if (now - lastDraw >= FRAME_MS) {
        lastDraw = now;
        drawShot(context, current, elapsed);
        canvas.classList.add("ready");
      }
    }

    if (!next && !loading) void preparePhoto();
    animation = requestAnimationFrame(tick);
  };

  function updatePlayback() {
    cancelAnimationFrame(animation);
    previousTime = 0;
    if (canPlay()) animation = requestAnimationFrame(tick);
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

      image.alt = "";
      layer.replaceChildren(image);
      card.classList.add("show-photo");
      lastHover = selected;
    } catch {
      // 読み込めなければ、今のコマを表示し続ける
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