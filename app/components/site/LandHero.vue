<template>
  <section ref="track" class="track bg-plan text-white" :class="{ still: !live }">
    <div class="stage">
      <canvas ref="canvas" class="absolute inset-0 h-full w-full" :class="ready ? 'opacity-100' : 'opacity-0'" role="img" aria-label="A layered model of a 4 hectare site standing on its survey sheet" />
      <div v-if="failed" class="fallback"><SitePlanFigure type="topographic" label="Contour plan of a 4 hectare site" /></div>

      <div class="wrap relative h-full">
        <div class="copy" :style="live ? { opacity: first, transform: `translateY(${(1 - first) * -24}px)`, visibility: first < 0.02 ? 'hidden' : 'visible' } : undefined">
          <h1 class="mega">The land, drawn to scale</h1>
          <p class="mt-6 max-w-[21rem] text-xl leading-snug text-white/85">
            AutoPlan turns field coordinates into finished survey plans. It runs
            online, so there is nothing to install.
          </p>
          <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <NuxtLink to="/dashboard" class="btn btn-lg bg-white text-plan">Start a project</NuxtLink>
            <NuxtLink to="/demo" class="link py-2 font-semibold !text-white">Watch the demos</NuxtLink>
          </div>
        </div>

        <div v-if="live" class="copy" aria-hidden="true" :style="{ opacity: second, transform: `translateY(${(1 - second) * 24}px)`, visibility: second < 0.02 ? 'hidden' : 'visible' }">
          <p class="mega !text-[clamp(3.75rem,7.2vw,7rem)]">344 heights, one plan</p>
          <p class="mt-6 max-w-[23rem] text-xl leading-snug text-white/85">
            The same ground, now with its contours, beacons, grid and title block.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import type { createLandModel, Relief } from "~/utils/landModel";

const track = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const ready = ref(false);
const failed = ref(false);
/** Scroll drives the model only when motion is welcome. */
const live = ref(false);
const progress = ref(0);

const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const first = computed(() => 1 - ramp(progress.value, 0.12, 0.4));
const second = computed(() => ramp(progress.value, 0.52, 0.7));

let model: ReturnType<typeof createLandModel> | undefined;
let frame = 0;
let started = 0;
let turn = 0;
let aim = 0;
let last = 0;
let slow = 0;

function draw(now: number) {
  frame = 0;
  if (!model) return;
  // Several late frames in a row while it rises means this machine is struggling.
  slow = last && now - last > 30 ? slow + 1 : 0;
  last = now;
  if (slow === 6 && now - started < 1650) model.lighten();
  // The land rises off the sheet once, on arrival.
  const intro = live.value ? ramp(now - started, 150, 1650) : 1;
  const p = progress.value;
  turn += (aim - turn) * 0.09;
  model.render({
    rise: (1 - (1 - intro) ** 4) * (1 - ramp(p, 0.22, 0.72)),
    above: ramp(p, 0.14, 0.78),
    turn,
  });
  if (intro < 1 || Math.abs(aim - turn) > 0.002) queue();
}
function queue() {
  if (!frame) frame = requestAnimationFrame(draw);
}

function onScroll() {
  const el = track.value;
  if (!el || !live.value) return;
  const r = el.getBoundingClientRect();
  if (r.bottom < 0) return;
  const p = ramp(-r.top, 0, r.height - window.innerHeight);
  if (p === progress.value) return;
  progress.value = p;
  queue();
}
function onPointer(e: PointerEvent) {
  if (!live.value || e.pointerType !== "mouse" || progress.value > 0.7) return;
  aim = (e.clientX / window.innerWidth) * 2 - 1;
  queue();
}

let observer: ResizeObserver | undefined;
let gone = false;
onMounted(async () => {
  live.value = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const [{ createLandModel }, relief] = await Promise.all([
      import("~/utils/landModel"),
      import("~/assets/data/relief.json"),
      document.fonts.load('600 16px "Barlow Semi Condensed"'),
      document.fonts.load('400 16px "Barlow Semi Condensed"'),
    ]);
    if (gone || !canvas.value) return;
    model = createLandModel(canvas.value, relief.default as unknown as Relief);
  } catch {
    failed.value = true;
    live.value = false;
    return;
  }
  observer = new ResizeObserver(([entry]) => {
    model?.resize(entry!.contentRect.width, entry!.contentRect.height);
    // Setting the canvas size clears it, so paint in the same frame.
    draw(performance.now());
  });
  started = performance.now();
  observer.observe(canvas.value);
  ready.value = true;
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
});

onBeforeUnmount(() => {
  gone = true;
  cancelAnimationFrame(frame);
  observer?.disconnect();
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("pointermove", onPointer);
});
</script>

<style scoped>
.track {
  height: 270vh;
}
.track.still {
  height: auto;
}
.stage {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100svh;
  min-height: 38rem;
  overflow: hidden;
}
canvas {
  transition: opacity 0.5s var(--ease-out);
}
.copy {
  position: absolute;
  inset: 0 auto 0 clamp(1.25rem, 4vw, 2.5rem);
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: min(41%, 33rem);
  padding-top: 4rem;
}
.fallback {
  position: absolute;
  right: 4%;
  top: 50%;
  width: 50%;
  translate: 0 -50%;
  background: var(--sheet);
}
@media (max-width: 1023px), (max-aspect-ratio: 105/100) {
  .copy {
    justify-content: flex-start;
    right: clamp(1.25rem, 4vw, 2.5rem);
    width: auto;
    padding-top: 6.25rem;
  }
  .fallback {
    top: auto;
    bottom: 2rem;
    right: 1.25rem;
    left: 1.25rem;
    width: auto;
    translate: none;
  }
}
</style>
