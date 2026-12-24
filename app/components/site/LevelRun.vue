<template>
  <div class="-mx-5 overflow-x-auto px-5 pb-3 md:mx-0 md:px-0" tabindex="0" role="region" aria-label="Level run from BM1 to BM2">
    <svg :viewBox="`0 0 ${W} ${H}`" class="block w-full min-w-[60rem]" @pointerleave="on = null">
      <!-- Each back sight sets the line of sight that the next staffs are read against -->
      <g v-for="s in sights" :key="s.from">
        <path :d="`M${x(s.from)} ${y(s.hi)}H${x(s.to)}`" class="sight" />
        <text :x="(x(s.from) + x(s.to)) / 2" :y="y(s.hi) - 12" class="hi" text-anchor="middle">{{ s.hi.toFixed(3) }}</text>
      </g>

      <path :d="`${ground}V${BASE}H${x(0)}Z`" class="earth" />
      <path :d="ground" class="ground" />

      <g v-for="(r, i) in rows" :key="r.station" :class="{ dim: on !== null && on !== i }">
        <path v-for="top in r.staffs" :key="top" :d="`M${x(i)} ${y(r.rl)}V${y(top)}`" class="staff" />
        <circle v-for="top in r.staffs" :key="`c${top}`" :cx="x(i)" :cy="y(top)" r="4.5" class="read" />
        <circle :cx="x(i)" :cy="y(r.rl)" r="4" class="foot" />
      </g>

      <!-- The level book sits under the ground it was read from -->
      <g class="book">
        <g v-for="(label, k) in ['Back', 'Inter.', 'Fore', 'Level']" :key="label">
          <path :d="`M0 ${BASE + 44 + k * 36}H${W}`" />
          <text x="0" :y="BASE + 68 + k * 36" class="label">{{ label }}</text>
        </g>
        <path :d="`M0 ${BASE + 188}H${W}`" />
        <g v-for="(r, i) in rows" :key="r.station" text-anchor="middle" :class="{ dim: on !== null && on !== i }">
          <text :x="x(i)" :y="BASE + 28" class="station">{{ r.station }}</text>
          <text :x="x(i)" :y="BASE + 68">{{ f(r.bs) }}</text>
          <text :x="x(i)" :y="BASE + 104">{{ f(r.is) }}</text>
          <text :x="x(i)" :y="BASE + 140">{{ f(r.fs) }}</text>
          <text :x="x(i)" :y="BASE + 176" class="level">{{ r.rl.toFixed(3) }}</text>
        </g>
      </g>

      <rect
        v-for="(r, i) in rows"
        :key="r.station"
        :x="x(i) - GAP / 2"
        y="0"
        :width="GAP"
        :height="H"
        fill="transparent"
        @pointerenter="on = i"
      />
    </svg>
  </div>
</template>

<script lang="ts" setup>
/** test-data/differential_leveling.csv, from a benchmark at 100.000. */
const BOOK: { station: string; bs?: number; is?: number; fs?: number }[] = [
  { station: "BM1", bs: 1.5 },
  { station: "A", is: 0.65 },
  { station: "B", is: 1.6 },
  { station: "CP1", bs: 1.7, fs: 1.2 },
  { station: "C", is: 0.9 },
  { station: "D", is: 1.6 },
  { station: "CP2", bs: 1.5, fs: 2.3 },
  { station: "E", is: 0.6 },
  { station: "F", is: 1.8 },
  { station: "CP3", bs: 2.2, fs: 1.1 },
  { station: "G", is: 0.8 },
  { station: "H", is: 1.35 },
  { station: "CP4", bs: 2, fs: 2.45 },
  { station: "I", is: 0.85 },
  { station: "J", is: 1.35 },
  { station: "BM2", fs: 1.65 },
];

const W = 1296;
const BASE = 372;
const H = BASE + 192;
const LEFT = 104;
const GAP = (W - LEFT - 34) / (BOOK.length - 1);
const x = (i: number) => +(LEFT + i * GAP).toFixed(1);
const y = (level: number) => +(50 + (102.6 - level) * 82).toFixed(1);

let hi = 0;
const sights: { from: number; to: number; hi: number }[] = [];
const rows = BOOK.map((r, i) => {
  const rl = i === 0 ? 100 : hi - (r.is ?? r.fs ?? 0);
  const staffs = i === 0 ? [] : [hi];
  if (sights.length) sights[sights.length - 1]!.to = i;
  if (r.bs !== undefined) {
    hi = rl + r.bs;
    staffs.push(hi);
    sights.push({ from: i, to: i, hi });
  }
  return { ...r, rl, staffs };
});
const ground = `M${rows.map((r, i) => `${x(i)} ${y(r.rl)}`).join("L")}`;
const f = (v?: number) => (v === undefined ? "" : v.toFixed(3));

const on = ref<number | null>(null);
</script>

<style scoped>
text {
  font-family: var(--font-plan);
  font-size: 17px;
  font-variant-numeric: tabular-nums;
  fill: var(--ink-soft);
}
.earth {
  fill: #b9835a;
  opacity: 0.22;
}
.ground {
  fill: none;
  stroke: var(--ink);
  stroke-width: 3.5;
  stroke-linejoin: round;
}
.sight {
  stroke: var(--verge);
  stroke-width: 2;
}
.hi {
  fill: var(--verge);
  font-weight: 500;
}
.staff {
  stroke: var(--ink);
  stroke-width: 2;
}
.read {
  fill: var(--verge);
}
.foot {
  fill: var(--sheet);
  stroke: var(--ink);
  stroke-width: 2;
}
.book path {
  stroke: var(--hairline);
}
.station {
  font-weight: 500;
  font-size: 19px;
  fill: var(--ink);
}
.level {
  font-weight: 500;
  fill: var(--ink);
}
.dim {
  opacity: 0.28;
}
g {
  transition: opacity 0.15s ease;
}
</style>
