<template>
  <div class="grid lg:grid-cols-[minmax(0,1fr)_21rem]">
    <div ref="frame" class="plan min-w-0">
      <svg
        ref="svg"
        :viewBox="`0 0 ${W} ${H}`"
        class="block h-auto w-full select-none"
        role="group"
        aria-label="Sample cadastral plan with three parcels and movable beacons"
      >
        <!-- Grid crosses every 20 m, with their values on the edges -->
        <g class="grid-marks">
          <template v-for="e in gridE" :key="e">
            <path
              v-for="n in gridN"
              :key="n"
              :d="`M${x(e) - 5} ${y(n)}h10M${x(e)} ${y(n) - 5}v10`"
            />
          </template>
        </g>
        <g v-if="roomy" class="grid-text" :font-size="11 * k" text-anchor="middle">
          <text v-for="e in gridE" :key="e" :x="x(e)" :y="H - 12">{{ e }} mE</text>
          <text
            v-for="n in gridN"
            :key="n"
            :transform="`translate(18 ${y(n)}) rotate(-90)`"
          >
            {{ n }} mN
          </text>
        </g>

        <path
          v-for="(p, i) in parcels"
          :key="p.name"
          :d="outline(p.beacons)"
          class="parcel"
          :class="{ 'is-active': i === active }"
          @click="active = i"
        />
        <path :d="outline(current.beacons)" class="verge" />

        <g
          v-for="p in parcels"
          :key="`${p.name}-label`"
          class="pointer-events-none"
          text-anchor="middle"
          :transform="`translate(${x(centre(p.beacons).e)} ${y(centre(p.beacons).n)})`"
        >
          <text class="name" :font-size="17 * k">{{ p.name }}</text>
          <text class="soft" :dy="18 * k" :font-size="13.5 * k">{{ area(p.beacons) }}</text>
        </g>

        <!-- Bearing and distance along each side of the selected parcel -->
        <g v-if="roomy" class="pointer-events-none" :font-size="12 * k" text-anchor="middle">
          <text
            v-for="l in legLabels"
            :key="l.key"
            :transform="l.transform"
            :dy="l.dy"
          >
            {{ l.text }}
          </text>
        </g>

        <g
          v-for="b in beacons"
          :key="b.id"
          class="beacon"
          :class="{ 'is-held': held === b.id, 'in-parcel': activeIds.has(b.id) }"
          tabindex="0"
          role="button"
          :aria-label="`Beacon ${b.id}. Use the arrow keys to move it.`"
          @pointerdown="grab($event, b)"
          @pointermove="drag"
          @pointerup="held = null"
          @pointercancel="held = null"
          @keydown="nudge($event, b)"
        >
          <circle :cx="x(b.e)" :cy="y(b.n)" :r="18 * k" fill="transparent" />
          <circle class="ring" :cx="x(b.e)" :cy="y(b.n)" :r="5.5 * k" />
          <circle class="dot" :cx="x(b.e)" :cy="y(b.n)" :r="1.6 * k" />
        </g>
        <g v-if="roomy" class="pointer-events-none" :font-size="11.5 * k">
          <text
            v-for="b in beacons"
            :key="b.id"
            class="soft"
            :x="x(b.e) + offset(b).x * k"
            :y="y(b.n) + offset(b).y * k"
            :text-anchor="offset(b).anchor"
          >
            {{ b.id }}
          </text>
        </g>

        <g :transform="`translate(${W - 30} 22)`" class="north">
          <path d="M0 0 8 34 0 27 -8 34ZM0 27V50" />
        </g>
      </svg>
    </div>

    <div
      class="flex flex-col border-t border-gray-200 lg:border-t-0 lg:border-l dark:border-slate-700"
    >
      <div class="flex border-b border-gray-200 dark:border-slate-700">
        <button
          v-for="(p, i) in parcels"
          :key="p.name"
          type="button"
          class="flex-1 border-b-2 px-2 py-3 font-medium"
          :aria-pressed="i === active"
          :class="
            i === active
              ? 'border-verge text-gray-900 dark:text-white'
              : 'border-transparent text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
          "
          @click="active = i"
        >
          {{ p.name }}
        </button>
      </div>

      <table class="w-full font-plan">
        <thead class="text-left text-sm text-gray-500 dark:text-gray-400">
          <tr>
            <th class="py-2.5 pl-5 font-medium">From</th>
            <th class="py-2.5 font-medium">To</th>
            <th class="py-2.5 text-right font-medium">Bearing</th>
            <th class="py-2.5 pr-5 text-right font-medium">Distance</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="leg in legs"
            :key="leg.from.id"
            class="border-t border-gray-100 dark:border-slate-700"
          >
            <td class="py-2 pl-5">{{ short(leg.from.id) }}</td>
            <td class="py-2">{{ short(leg.to.id) }}</td>
            <td class="py-2 text-right">{{ formatBearing(leg.bearing) }}</td>
            <td class="py-2 pr-5 text-right">{{ leg.distance.toFixed(2) }} m</td>
          </tr>
        </tbody>
      </table>

      <div
        class="mt-auto flex items-end justify-between gap-4 border-t border-gray-200 px-5 py-4 dark:border-slate-700"
      >
        <div>
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Area of {{ current.name }}
          </p>
          <p class="text-2xl font-semibold text-gray-900 tabular-nums dark:text-white">
            {{ area(current.beacons) }}
          </p>
        </div>
        <button v-if="moved" type="button" class="link pb-1 text-sm" @click="reset">
          Put beacons back
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { Beacon } from "~/utils/surveyMath";
import { formatBearing, parcelArea, parcelLegs } from "~/utils/surveyMath";

/** test-data/cadastral_coordinates.csv: 1.1 ha in Ikeja, UTM zone 31N. */
const SURVEY: Beacon[] = [
  { id: "SBD 1201", e: 538420, n: 729310 },
  { id: "SBD 1202", e: 538462.315, n: 729316.842 },
  { id: "SBD 1203", e: 538508.774, n: 729321.235 },
  { id: "SBD 1204", e: 538551.442, n: 729328.671 },
  { id: "SBD 1205", e: 538548.917, n: 729372.448 },
  { id: "SBD 1206", e: 538544.653, n: 729408.224 },
  { id: "SBD 1207", e: 538504.291, n: 729405.512 },
  { id: "SBD 1208", e: 538461.774, n: 729401.883 },
  { id: "SBD 1209", e: 538417.639, n: 729398.146 },
  { id: "SBD 1210", e: 538419.155, n: 729368.417 },
  { id: "SBD 1211", e: 538420.512, n: 729339.633 },
  { id: "SBD 1212", e: 538464.108, n: 729359.377 },
  { id: "SBD 1213", e: 538506.517, n: 729363.361 },
];

const PARCELS = [
  { name: "Parcel A", ids: [1201, 1202, 1212, 1208, 1209, 1210, 1211] },
  { name: "Parcel B", ids: [1202, 1203, 1213, 1207, 1208, 1212] },
  { name: "Parcel C", ids: [1203, 1204, 1205, 1206, 1207, 1213] },
];

const W = 860;
const H = 600;
const SCALE = 5.05;
const MID = { e: 538484.5, n: 729357.6 };
/** How far in metres a beacon may move. Keeps parcels from folding over. */
const REACH = 13;

const x = (e: number) => +(W / 2 + (e - MID.e) * SCALE).toFixed(2);
const y = (n: number) => +(H / 2 - (n - MID.n) * SCALE).toFixed(2);

const gridE = [538420, 538440, 538460, 538480, 538500, 538520, 538540];
const gridN = [729320, 729340, 729360, 729380, 729400];

const beacons = ref<Beacon[]>(SURVEY.map((b) => ({ ...b })));
const active = ref(1);
const held = ref<string | null>(null);

const surveyed = (id: string) => SURVEY.find((b) => b.id === id)!;
const parcels = computed(() =>
  PARCELS.map((p) => ({
    name: p.name,
    beacons: p.ids.map((id) => beacons.value.find((b) => b.id === `SBD ${id}`)!),
  }))
);
const current = computed(() => parcels.value[active.value]!);
const legs = computed(() => parcelLegs(current.value.beacons));
const activeIds = computed(() => new Set(current.value.beacons.map((b) => b.id)));
const moved = computed(() =>
  beacons.value.some((b) => b.e !== surveyed(b.id).e || b.n !== surveyed(b.id).n)
);

const short = (id: string) => id.replace("SBD ", "");
const area = (bs: Beacon[]) => `${parcelArea(bs).toFixed(1)} m²`;
const outline = (bs: Beacon[]) =>
  `M${bs.map((b) => `${x(b.e)} ${y(b.n)}`).join("L")}Z`;
const centre = (bs: Beacon[]) => ({
  e: bs.reduce((s, b) => s + b.e, 0) / bs.length,
  n: bs.reduce((s, b) => s + b.n, 0) / bs.length,
});

// Text keeps its printed size as the drawing shrinks. On phones the side labels
// drop off, because the schedule underneath already lists every side.
const frame = ref<HTMLElement | null>(null);
const { width } = useElementSize(frame, { width: W, height: H });
const k = computed(() => Math.min(2.1, Math.max(1, W / (width.value || W))));
const roomy = computed(() => (width.value || W) > 560);

const legLabels = computed(() => {
  const c = centre(current.value.beacons);
  return legs.value.map((leg) => {
    const [ax, ay, bx, by] = [x(leg.from.e), y(leg.from.n), x(leg.to.e), y(leg.to.n)];
    let angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    if (angle > 90) angle -= 180;
    if (angle <= -90) angle += 180;
    const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
    const rad = (angle * Math.PI) / 180;
    // Positive when the inside of the parcel lies below the text baseline.
    const inside = (mx - x(c.e)) * Math.sin(rad) + (y(c.n) - my) * Math.cos(rad);
    return {
      key: leg.from.id,
      transform: `translate(${mx.toFixed(2)} ${my.toFixed(2)}) rotate(${angle.toFixed(2)})`,
      dy: inside > 0 ? 17 * k.value : -9 * k.value,
      text: `${formatBearing(leg.bearing)}, ${leg.distance.toFixed(2)} m`,
    };
  });
});

/** Beacon names sit outside the site, on the side the beacon was surveyed. */
function offset(b: Beacon) {
  const o = surveyed(b.id);
  if (o.n > 729395) return { x: 0, y: -13, anchor: "middle" as const };
  if (o.n < 729330) return { x: 0, y: 22, anchor: "middle" as const };
  if (o.e < 538425) return { x: -11, y: 4, anchor: "end" as const };
  if (o.e > 538540) return { x: 11, y: 4, anchor: "start" as const };
  return { x: 0, y: -14, anchor: "middle" as const };
}

function place(b: Beacon, e: number, n: number) {
  const o = surveyed(b.id);
  const [dE, dN] = [e - o.e, n - o.n];
  const f = Math.min(1, REACH / (Math.hypot(dE, dN) || 1));
  b.e = o.e + dE * f;
  b.n = o.n + dN * f;
}

/** Selects a parcel the beacon belongs to, unless one already is. */
function show(b: Beacon) {
  if (activeIds.value.has(b.id)) return;
  active.value = parcels.value.findIndex((p) => p.beacons.includes(b));
}

const svg = ref<SVGSVGElement | null>(null);

function grab(ev: PointerEvent, b: Beacon) {
  (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
  held.value = b.id;
  show(b);
}

function drag(ev: PointerEvent) {
  const b = beacons.value.find((p) => p.id === held.value);
  const m = svg.value?.getScreenCTM();
  if (!b || !m) return;
  const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
  place(b, MID.e + (p.x - W / 2) / SCALE, MID.n - (p.y - H / 2) / SCALE);
}

const STEPS: Record<string, [number, number]> = {
  ArrowUp: [0, 0.5],
  ArrowDown: [0, -0.5],
  ArrowLeft: [-0.5, 0],
  ArrowRight: [0.5, 0],
};

function nudge(ev: KeyboardEvent, b: Beacon) {
  const step = STEPS[ev.key];
  if (!step) return;
  ev.preventDefault();
  show(b);
  place(b, b.e + step[0], b.n + step[1]);
}

function reset() {
  beacons.value = SURVEY.map((b) => ({ ...b }));
}
</script>

<style scoped>
text {
  font-family: var(--font-plan);
  fill: var(--ink);
}
.soft {
  fill: var(--ink-soft);
}
.name {
  font-weight: 500;
}
.grid-marks path {
  stroke: var(--color-gray-300);
}
.grid-text text {
  fill: var(--color-gray-500);
}
.dark .grid-marks path {
  stroke: var(--color-slate-600);
}
.dark .grid-text text {
  fill: var(--color-gray-400);
}
.parcel {
  fill: transparent;
  stroke: var(--ink);
  stroke-width: 1.4;
  stroke-linejoin: round;
  cursor: pointer;
}
.parcel:not(.is-active):hover {
  fill: color-mix(in srgb, var(--ink) 4%, transparent);
}
.parcel.is-active {
  fill: color-mix(in srgb, var(--verge) 6%, transparent);
}
.verge {
  fill: none;
  stroke: var(--verge);
  stroke-width: 3;
  stroke-linejoin: round;
  pointer-events: none;
}
.beacon {
  cursor: grab;
  touch-action: none;
  outline: none;
}
.beacon.is-held {
  cursor: grabbing;
}
.ring {
  fill: var(--sheet);
  stroke: var(--ink);
  stroke-width: 1.5;
}
.dot {
  fill: var(--ink);
}
.in-parcel .ring {
  stroke: var(--verge);
  stroke-width: 2;
}
.beacon:hover .ring,
.is-held .ring {
  fill: var(--verge);
}
.beacon:focus-visible .ring {
  stroke: var(--color-blue-500);
  stroke-width: 5;
}
.north path {
  fill: var(--ink);
  stroke: var(--ink);
}
</style>
