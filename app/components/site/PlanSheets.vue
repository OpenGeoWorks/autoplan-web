<template>
  <div ref="root" class="grid gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-x-14">
    <div class="flex flex-col">
      <h2 class="sr-only">Four kinds of plan</h2>
      <div role="tablist" aria-label="Plan types" aria-orientation="vertical" class="-ml-1 flex flex-col items-start"
        @keydown="onKey"
        @pointerenter="held = $event.pointerType === 'mouse'"
        @pointerleave="held = false"
        @focusin="held = true"
        @focusout="held = false"
      >
        <button
          v-for="(p, i) in plans"
          :id="`plan-tab-${i}`"
          :key="p.type"
          role="tab"
          type="button"
          class="tab"
          :aria-selected="i === active"
          aria-controls="plan-sheet"
          :tabindex="i === active ? 0 : -1"
          @click="pick(i)"
        >
          {{ p.title }}
        </button>
      </div>
      <div class="notes mt-8 max-w-sm text-xl leading-snug text-gray-600 lg:mt-auto lg:pt-10 dark:text-gray-400">
        <p v-for="(p, i) in plans" :key="p.type" :class="{ 'is-shown': i === active }">{{ p.text }}</p>
      </div>
    </div>

    <div id="plan-sheet" role="tabpanel" :aria-labelledby="`plan-tab-${active}`" class="sheet">
      <div class="frame">
        <div class="drawing">
          <SitePlanFigure :key="current.type" :type="current.type" :label="current.alt" class="drawn" />
        </div>
        <!-- Fills while this plan is up. When it is full, the next plan is drawn. -->
        <div v-if="playing" class="relative" aria-hidden="true">
          <span
            :key="active"
            class="clock"
            :class="{ 'is-paused': held || !seen }"
            @animationend="active = (active + 1) % plans.length"
          />
        </div>
        <dl class="title-block">
          <div class="title">
            <dt class="sr-only">Title</dt>
            <dd>{{ current.sheet }}</dd>
          </div>
          <div v-for="f in current.facts" :key="f[0]"><dt>{{ f[0] }}</dt><dd>{{ f[1] }}</dd></div>
        </dl>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
/** Every figure below comes from the sample surveys in /test-data. */
const plans = [
  {
    type: "cadastral",
    title: "Cadastral",
    sheet: "Cadastral plan",
    text: "Define parcels from your beacons. Each side gets its bearing and distance, and each parcel its area.",
    alt: "Three adjoining parcels edged in red with their beacons",
    facts: [["Area", "1.1 ha"], ["Parcels", "3"], ["Beacons", "13"]],
  },
  {
    type: "topographic",
    title: "Topographic",
    sheet: "Topographic plan",
    text: "Contours from your spot heights, inside the perimeter survey, at the interval you set.",
    alt: "Contour plan of a 4 hectare site with spot heights",
    facts: [["Area", "4.1 ha"], ["Spot heights", "344"], ["Contours", "0.5 m"]],
  },
  {
    type: "layout",
    title: "Layout",
    sheet: "Layout plan",
    text: "Subdivide a site automatically into plots, roads and open space, or enter a layout you have designed.",
    alt: "Estate layout with 127 plots coloured by land use",
    facts: [["Area", "8.75 ha"], ["Plots", "127"], ["Roads", "4"]],
  },
  {
    type: "route",
    title: "Route",
    sheet: "Longitudinal section",
    text: "Alignment and longitudinal section from your chainages and levels, at the vertical scale you choose.",
    alt: "Longitudinal section of a 2 kilometre road with levels and chainages",
    facts: [["Length", "2.0 km"], ["Stations", "101"], ["Interval", "20 m"]],
  },
] as const;

const active = ref(0);
const current = computed(() => plans[active.value]!);

/** The plans take turns until someone picks one. */
const playing = ref(true);
/** Waits while the pointer or keyboard is on the names. */
const held = ref(false);
/** Waits until the section is on screen. */
const seen = ref(false);
const root = ref<HTMLElement | null>(null);
useIntersectionObserver(root, ([entry]) => (seen.value = !!entry?.isIntersecting), { threshold: 0.35 });

function pick(i: number) {
  playing.value = false;
  active.value = i;
}

function onKey(e: KeyboardEvent) {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  pick((active.value + step + plans.length) % plans.length);
  nextTick(() => document.getElementById(`plan-tab-${active.value}`)?.focus());
}
</script>

<style scoped>
.tab {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: clamp(3.25rem, 6.3vw, 6rem);
  line-height: 0.92;
  letter-spacing: -0.01em;
  padding: 0 0.25rem 0.04em;
  color: var(--color-gray-300);
  transition: color 0.2s ease, translate 0.3s var(--ease-out);
}
.dark .tab {
  color: var(--color-slate-600);
}
.tab:hover {
  color: var(--color-gray-500);
}
@media (min-width: 64rem) and (hover: hover) {
  .tab:hover:not([aria-selected="true"]) {
    translate: 0.5rem 0;
  }
}
.tab[aria-selected="true"] {
  color: var(--ink);
}
.clock {
  position: absolute;
  inset: -1.5px 0 auto;
  z-index: 1;
  height: 3px;
  background: var(--verge);
  transform-origin: left;
  /* How long each plan stays up. */
  animation: fill 5s linear both;
}
.clock.is-paused {
  animation-play-state: paused;
}
@keyframes fill {
  from {
    transform: scaleX(0);
  }
}
/* The descriptions share one space, so nothing below moves when they change. */
.notes {
  display: grid;
}
.notes p {
  grid-area: 1 / 1;
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.3s ease, visibility 0.3s;
}
@media (min-width: 64rem) {
  .notes p {
    align-self: end;
  }
}
.notes .is-shown {
  visibility: visible;
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .clock {
    display: none;
  }
}
/* The sheet is paper in both themes. */
.sheet {
  --ink: #141c22;
  --ink-soft: #48545d;
  --sheet: #fff;
  --verge: #c5352c;
  padding: clamp(0.5rem, 1.2vw, 1rem);
  background: #fff;
  color: var(--ink);
  box-shadow: 0 1px 1px rgb(12 27 45 / 0.12), 0 30px 60px -28px rgb(12 27 45 / 0.45);
}
.frame {
  display: grid;
  grid-template-rows: 1fr;
  grid-auto-rows: auto;
  height: 100%;
  border: 1.5px solid var(--ink);
  font-family: var(--font-plan);
}
.drawing {
  display: grid;
  align-items: center;
  padding: clamp(0.75rem, 2vw, 2rem);
}
.title-block {
  display: grid;
  grid-template-columns: 1.8fr repeat(3, 1fr);
  border-top: 1.5px solid var(--ink);
}
.title-block > div {
  padding: 0.7rem 1rem;
}
.title-block > div + div {
  border-left: 1px solid var(--ink);
}
.title-block .title {
  align-content: center;
  font-size: 1.25rem;
  font-weight: 500;
}
.title-block dt {
  font-size: 0.875rem;
  color: var(--ink-soft);
}
.title-block dd {
  font-weight: 500;
  font-size: 1.125rem;
}
/* The plotter: linework runs across the sheet when a plan is picked. */
.drawn {
  animation: plot 1.1s var(--ease-in-out);
}
@keyframes plot {
  from {
    clip-path: inset(0 100% 0 0);
  }
  to {
    clip-path: inset(0 0 0 0);
  }
}
@media (max-width: 639px) {
  .title-block {
    grid-template-columns: repeat(3, 1fr);
  }
  .title-block .title {
    grid-column: 1 / -1;
    border-bottom: 1px solid var(--ink);
  }
  .title-block > div {
    padding: 0.5rem 0.625rem;
  }
  .title-block .title + div {
    border-left: 0;
  }
}
</style>
